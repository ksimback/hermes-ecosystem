import { readFileSync } from "fs";
import { join } from "path";
import { fetchGitHubStars, validateStarSnapshot } from "../lib/github-stars.js";
import { kvGet, kvSet } from "../lib/redis.js";

export const STAR_KEYS = {
  current: "stars:current",
  lastGood: "stars:last-good",
};
export const CACHE_TTL_SECONDS = 8 * 60 * 60;
const HISTORY_TTL_SECONDS = 366 * 24 * 60 * 60;

let reposCache;
function loadRepos() {
  if (reposCache) return reposCache;
  reposCache = JSON.parse(readFileSync(join(process.cwd(), "data", "repos.json"), "utf8"));
  return reposCache;
}

let latestReleaseCache;
function loadLatestRelease() {
  if (latestReleaseCache !== undefined) return latestReleaseCache;
  try {
    const release = JSON.parse(
      readFileSync(join(process.cwd(), "data", "latest-release.json"), "utf8"),
    );
    latestReleaseCache = release?.version
      ? {
          version: release.version,
          tag: release.tag,
          name: release.name,
          publishedAt: release.publishedAt,
        }
      : null;
  } catch (error) {
    console.error("Failed to load latest-release.json:", error.message);
    latestReleaseCache = null;
  }
  return latestReleaseCache;
}

function isAuthorized(req, env) {
  const expected = env.CRON_SECRET ? `Bearer ${env.CRON_SECRET}` : null;
  return Boolean(expected && req.headers.authorization === expected);
}

function wantsRefresh(req) {
  return req.query?.cron === "true" || req.query?.cron === "1";
}

function repoKey({ owner, repo }) {
  return `${owner}/${repo}`;
}

function staticSnapshot(repoList) {
  return repoList.map((repo) => ({
    owner: repo.owner,
    repo: repo.repo,
    stars: repo.stars,
    updatedAt: null,
  }));
}

export function buildStarsResponse({
  starData,
  hermesRelease = null,
  atlasStars = null,
  fetchedAt = null,
  source,
  stale,
  degradedReason = null,
  complete = true,
  unavailableRepos = [],
}) {
  const repos = Object.fromEntries(
    starData.map((item) => [
      repoKey(item),
      { stars: item.stars, updatedAt: item.updatedAt },
    ]),
  );
  return {
    source,
    stale,
    complete,
    unavailableRepos,
    fetchedAt,
    degradedReason:
      degradedReason ||
      (complete ? null : `${unavailableRepos.length} catalog repositories were unavailable`),
    repos,
    totals: {
      stars: starData.reduce((total, item) => total + item.stars, 0),
      count: starData.length,
      updated: fetchedAt,
    },
    hermes: hermesRelease,
    atlas: { stars: atlasStars },
  };
}

function storedResponseIsValid(value, repoList) {
  if (!value || typeof value !== "object" || !value.repos) return false;
  const starData = Object.entries(value.repos).map(([key, item]) => {
    const separator = key.indexOf("/");
    return {
      owner: key.slice(0, separator),
      repo: key.slice(separator + 1),
      stars: item?.stars,
      updatedAt: item?.updatedAt,
    };
  });
  try {
    validateStarSnapshot({
      starData,
      atlasStars: value.atlas?.stars,
      complete: value.complete,
      unavailableRepos: value.unavailableRepos,
    }, repoList);
    return Boolean(value.fetchedAt && !Number.isNaN(Date.parse(value.fetchedAt)));
  } catch {
    return false;
  }
}

// The catalog may have changed since the snapshot was stored. Removed repos are
// dropped; added ones get their catalog count and are listed as unavailable.
function lastGoodResponse(stored, repoList, degradedReason) {
  if (!stored?.repos) return null;
  const missing = repoList.filter((repo) => !stored.repos[repoKey(repo)]);
  if (missing.length === repoList.length) return null;
  const catalogKeys = new Set(repoList.map(repoKey));
  const unavailableRepos = [
    ...(stored.unavailableRepos || []).filter((item) => catalogKeys.has(repoKey(item))),
    ...missing.map(({ owner, repo }) => ({ owner, repo, reason: "Not in the last stored snapshot" })),
  ];
  const response = buildStarsResponse({
    starData: staticSnapshot(repoList).map((item) => ({ ...item, ...stored.repos[repoKey(item)] })),
    hermesRelease: stored.hermes,
    atlasStars: stored.atlas?.stars,
    fetchedAt: stored.fetchedAt,
    source: "last-good",
    stale: true,
    degradedReason,
    complete: unavailableRepos.length === 0,
    unavailableRepos,
  });
  return storedResponseIsValid(response, repoList) ? response : null;
}

export function createStarsHandler({
  kvGetImpl = kvGet,
  kvSetImpl = kvSet,
  fetchImpl = fetch,
  loadReposImpl = loadRepos,
  loadLatestReleaseImpl = loadLatestRelease,
  env = process.env,
  now = () => new Date(),
} = {}) {
  async function publishSnapshot(snapshot, source) {
    const fetchedAt = now().toISOString();
    const response = buildStarsResponse({
      ...snapshot,
      hermesRelease: snapshot.hermesRelease || loadLatestReleaseImpl(),
      fetchedAt,
      source,
      stale: false,
    });
    // Unavailable repos carry a catalog count, which would show up later as a
    // false jump in weekly growth.
    const unavailableKeys = new Set(snapshot.unavailableRepos.map(repoKey));
    const history = {
      fetchedAt,
      data: Object.fromEntries(
        snapshot.starData
          .filter((item) => !unavailableKeys.has(repoKey(item)))
          .map((item) => [repoKey(item), item.stars]),
      ),
    };
    const historyKey = `stars:history:${fetchedAt.slice(0, 10)}`;
    const writes = await Promise.all([
      kvSetImpl(STAR_KEYS.current, response, { ex: CACHE_TTL_SECONDS }),
      kvSetImpl(STAR_KEYS.lastGood, response),
      kvSetImpl(historyKey, history, { ex: HISTORY_TTL_SECONDS }),
    ]);
    return { response, persisted: writes.every((written) => written === true) };
  }

  return async function starsHandler(req, res) {
    let repoList;
    try {
      repoList = loadReposImpl();
      if (!Array.isArray(repoList) || repoList.length === 0) {
        throw new Error("Repo list unavailable");
      }

      const refresh = wantsRefresh(req);
      if ((refresh || req.method === "POST") && !isAuthorized(req, env)) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(401).json({ error: "Unauthorized" });
      }

      if (req.method === "POST") {
        res.setHeader("Cache-Control", "no-store");
        if (!refresh) return res.status(400).json({ error: "Missing cron refresh flag" });
        if (!req.body || typeof req.body !== "object") {
          return res.status(400).json({ error: "Invalid star snapshot" });
        }
        const unavailableRepos = req.body.unavailableRepos || [];
        const snapshot = {
          ...req.body,
          complete: req.body.complete ?? unavailableRepos.length === 0,
          unavailableRepos,
        };
        try {
          validateStarSnapshot(snapshot, repoList);
        } catch (error) {
          return res.status(422).json({ error: "Invalid star snapshot", reason: error.message });
        }
        const { response, persisted } = await publishSnapshot(snapshot, "github-actions");
        if (!persisted) {
          return res.status(503).json({
            error: "Stars service unavailable",
            reason: "Star snapshot persistence failed",
            stale: true,
          });
        }
        return res.status(200).json(response);
      }

      if (req.method !== "GET" && req.method !== "HEAD") {
        res.setHeader("Allow", "GET, HEAD, POST");
        res.setHeader("Cache-Control", "no-store");
        return res.status(405).json({ error: "Method not allowed" });
      }

      const cached = await kvGetImpl(STAR_KEYS.current);
      if (!refresh && storedResponseIsValid(cached, repoList)) {
        return res.status(200).json(cached);
      }

      // Names why the response is degraded, for example an expired GITHUB_TOKEN.
      let refreshError = null;

      if (env.GITHUB_TOKEN) {
        try {
          const snapshot = await fetchGitHubStars({
            repoList,
            token: env.GITHUB_TOKEN,
            fetchImpl,
          });
          const { response, persisted } = await publishSnapshot(snapshot, "github-api");
          if (!persisted) {
            if (refresh) throw new Error("Star snapshot persistence failed");
            // Fresh counts still beat old ones. The short CDN lifetime keeps a
            // Redis outage from turning every page view into a GitHub fetch.
            response.degradedReason = "Star snapshot could not be stored";
            res.setHeader("Cache-Control", "public, max-age=60, s-maxage=300");
          }
          return res.status(200).json(response);
        } catch (error) {
          refreshError = error.message;
          console.error("Live star refresh failed:", refreshError);
          if (refresh) {
            res.setHeader("Cache-Control", "no-store");
            return res
              .status(503)
              .json({ error: "Star refresh failed", reason: refreshError, stale: true });
          }
        }
      } else if (refresh) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(503).json({ error: "GitHub token unavailable", stale: true });
      } else {
        refreshError = "GITHUB_TOKEN is not configured";
      }

      res.setHeader("Cache-Control", "no-store");
      const lastGood = lastGoodResponse(
        await kvGetImpl(STAR_KEYS.lastGood),
        repoList,
        `Live refresh failed: ${refreshError}`,
      );
      if (lastGood) return res.status(200).json(lastGood);

      return res.status(200).json(
        buildStarsResponse({
          starData: staticSnapshot(repoList),
          hermesRelease: loadLatestReleaseImpl(),
          atlasStars:
            repoList.find(
              (repo) => repo.owner === "ksimback" && repo.repo === "hermes-ecosystem",
            )?.stars ?? null,
          source: "static",
          stale: true,
          complete: false,
          unavailableRepos: repoList.map((repo) => ({
            owner: repo.owner,
            repo: repo.repo,
            reason: "No live star snapshot is available",
          })),
          degradedReason: `No live star snapshot is available: ${refreshError}`,
        }),
      );
    } catch (error) {
      console.error("Stars API error:", error);
      res.setHeader("Cache-Control", "no-store");
      return res.status(503).json({ error: "Stars service unavailable", stale: true });
    }
  };
}

export default createStarsHandler();
