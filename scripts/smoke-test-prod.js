#!/usr/bin/env node
/**
 * smoke-test-prod.js
 *
 * Post-deploy smoke test for the Hermes Atlas production site (or any preview
 * deploy). Confirms the deploy is functionally healthy before we walk away from
 * it. Designed to be cheap, fast (< 60s typical), and reusable on every push.
 *
 * What it checks (in order, stops on first hard failure unless --continue):
 *
 *   1. Critical pages return 2xx (homepage + guide + lists + reports + privacy
 *      + sitemap.xml + rss.xml).
 *   2. Public API contracts are semantically healthy: Ask the Atlas responds,
 *      stars are fresh and complete, history has a recent snapshot, and both
 *      regular and Twitterbot OG requests return an image.
 *   3. Generated discovery artifacts are current: sitemap dates are recent
 *      and llms.txt states this checkout's catalog size.
 *   4. /ecosystem/ category counts match the `data/repos.json` grouping
 *      (catches a catalog page that was not rebuilt).
 *   5. Sample of project pages return 2xx. Covers the worst failure mode:
 *      build-pages.js skipped an entry and the project page 404s on prod.
 *      Checks the 25 newest entries plus 25 random others.
 *   6. Sitemap.xml lists every /projects/<owner>/<repo> URL in repos.json.
 *      Catches build-pages.js / generate-sitemap drift.
 *   7. RSS feed parses as valid XML.
 *   8. Sample of internal links on the homepage and /ecosystem/ resolve (no
 *      404 anchors pointing at renamed/deleted projects).
 *
 * Each check prints a single-line PASS/FAIL with a count. Failures get
 * appended to a report block at the end so the run-log stays scannable.
 *
 * Exit codes:
 *   0  - all checks passed
 *   1  - at least one check failed, or the script aborted (CI gate)
 *
 * Usage:
 *   node scripts/smoke-test-prod.js
 *   node scripts/smoke-test-prod.js --base https://hermes-ecosystem-git-xxx.vercel.app
 *   node scripts/smoke-test-prod.js --sample 50
 *   node scripts/smoke-test-prod.js --continue   # don't stop on first failure
 *   node scripts/smoke-test-prod.js --verbose
 *   node scripts/smoke-test-prod.js --preview    # deployment is the same commit
 *       as this checkout: repos.json entries whose projects/<owner>/<repo>.html
 *       hasn't been generated yet (added by this PR; built post-merge) are
 *       excluded from page/sitemap/link expectations, with the skip count
 *       logged. Never use on prod — there every entry must have a page.
 *
 * Vercel deployment protection: if VERCEL_AUTOMATION_BYPASS_SECRET is set in
 * the environment, it's sent as the x-vercel-protection-bypass header on every
 * request so the test can reach auth-protected preview deployments.
 *
 * Acknowledging known-broken checks (downgrade FAIL → WARN, exit stays 0):
 *   SMOKE_ALLOW_FAILURES='/lists/,Core & Official count' node scripts/smoke-test-prod.js
 *   node scripts/smoke-test-prod.js --allow '/lists/,Core & Official count'
 *
 * Windows/Git-Bash note: MSYS path conversion will mangle tokens that start
 * with a slash (e.g. `/lists/` becomes `C:/Program Files/Git/lists/`). Prefix
 * the invocation with `MSYS_NO_PATHCONV=1` or run from cmd.exe / PowerShell.
 * Linux runners (GitHub Actions) are unaffected.
 *
 * No external runtime deps required beyond what's already in package.json
 * (uses node-html-parser for HTML; built-in fetch + DOMParser-less XML check).
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseHtml } from "node-html-parser";
import { latestStableRelease } from "../lib/release-sync.js";
import { mapWithConcurrency } from "../lib/bounded-concurrency.js";
import { expectedCatalogCounts, findPendingRemovals } from "../lib/smoke-catalog.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// ---------- CLI args ----------

const args = process.argv.slice(2);
function flag(name) {
  return args.includes(`--${name}`);
}
function opt(name, def) {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}

const BASE = (opt("base", "https://hermesatlas.com")).replace(/\/$/, "");
const SAMPLE_SIZE = parseInt(opt("sample", "25"), 10);
const CONCURRENCY = parseInt(opt("concurrency", "10"), 10);
const TIMEOUT_MS = parseInt(opt("timeout", "15000"), 10);
// Matches the api/ maxDuration in vercel.json: a slow answer is still an answer.
const CHAT_TIMEOUT_MS = parseInt(opt("chat-timeout", "60000"), 10);
const MAX_GENERATED_AGE_DAYS = parseInt(opt("max-generated-age", "30"), 10);
const CONTINUE_ON_FAIL = flag("continue");
const VERBOSE = flag("verbose");
const PREVIEW_MODE = flag("preview");
const USER_AGENT = "HermesAtlas-SmokeTest/1.0";
const BYPASS_SECRET = process.env.VERCEL_AUTOMATION_BYPASS_SECRET || "";
const HERMES_RELEASES_URL = process.env.HERMES_RELEASES_URL ||
  "https://api.github.com/repos/NousResearch/hermes-agent/releases?per_page=20";

// Acknowledged failures: substring-matched against the `check` name. Anything
// matched becomes a WARN instead of a FAIL (still printed, doesn't affect exit
// code). Use to acknowledge known-broken-but-deferred issues so the test stays
// green on green while we fix them. Source via env or --allow.
const ALLOW_LIST = (
  process.env.SMOKE_ALLOW_FAILURES ||
  opt("allow", "")
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

// ---------- Helpers ----------

const supportsColor = process.stdout.isTTY && !process.env.NO_COLOR;
const c = {
  green: (s) => (supportsColor ? `\x1b[32m${s}\x1b[0m` : s),
  red: (s) => (supportsColor ? `\x1b[31m${s}\x1b[0m` : s),
  yellow: (s) => (supportsColor ? `\x1b[33m${s}\x1b[0m` : s),
  dim: (s) => (supportsColor ? `\x1b[2m${s}\x1b[0m` : s),
  bold: (s) => (supportsColor ? `\x1b[1m${s}\x1b[0m` : s),
};

const failures = [];
const warnings = [];
let passed = 0;

function isAllowed(check) {
  return ALLOW_LIST.some((token) => check.includes(token));
}

function pass(check, message) {
  passed++;
  console.log(`  ${c.green("PASS")}  ${check} ${c.dim(`- ${message}`)}`);
}
function fail(check, message, detail) {
  if (isAllowed(check)) return warn(check, `${message} [acknowledged]`, detail);
  failures.push({ check, message, detail });
  console.log(`  ${c.red("FAIL")}  ${check} ${c.dim(`- ${message}`)}`);
  if (VERBOSE && detail) console.log(c.dim(`        ${detail}`));
}
// A condition that is real but not a production defect — a shared-runner rate
// limit, say. Recorded and printed like any other result so it can never pass
// unnoticed, but kept out of `failures` so it does not fail the run.
function warn(check, message, detail) {
  warnings.push({ check, message, detail });
  console.log(`  ${c.yellow("WARN")}  ${check} ${c.dim(`- ${message}`)}`);
  if (VERBOSE && detail) console.log(c.dim(`        ${detail}`));
}
function info(msg) {
  if (VERBOSE) console.log(c.dim(`  ${msg}`));
}

// Runs one check; a request that throws (timeout, connection error) fails that
// check instead of ending the run.
async function attempt(check, fn) {
  try {
    await fn();
  } catch (error) {
    fail(check, error.message, error.cause?.message);
  }
}

// The signal stays armed after the headers arrive, so it also bounds reading
// the body.
function fetchWithTimeout(url, opts = {}, timeoutMs = TIMEOUT_MS) {
  return fetch(url, {
    ...opts,
    signal: AbortSignal.timeout(timeoutMs),
    redirect: "follow",
    headers: {
      "User-Agent": USER_AGENT,
      ...(BYPASS_SECRET ? { "x-vercel-protection-bypass": BYPASS_SECRET } : {}),
      ...(opts.headers || {}),
    },
  });
}

function askAtlas(message, timeoutMs) {
  return fetchWithTimeout(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  }, timeoutMs);
}

async function head(url) {
  // Many CDNs return 405 to HEAD; fall back to GET if needed.
  try {
    const r = await fetchWithTimeout(url, { method: "HEAD" });
    if (r.status === 405) {
      return await fetchWithTimeout(url, { method: "GET" });
    }
    return r;
  } catch (e) {
    return { ok: false, status: 0, statusText: e.message };
  }
}

async function readJson(response, check) {
  try {
    return await response.json();
  } catch (error) {
    fail(check, "response is not valid JSON", error.message);
    return null;
  }
}

function isFreshTimestamp(value, maxAgeMs) {
  const timestamp = Date.parse(value || "");
  return Number.isFinite(timestamp) && Date.now() - timestamp <= maxAgeMs;
}

async function checkPaths(paths) {
  const results = [];
  await mapWithConcurrency(paths, CONCURRENCY, async (p, i) => {
    const { status, ok } = await head(`${BASE}${p}`);
    results[i] = { path: p, status, ok };
  });
  return results;
}

function sample(arr, n) {
  if (arr.length <= n) return [...arr];
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

// ---------- Load reference data ----------

const repos = JSON.parse(
  await fs.readFile(path.join(ROOT, "data/repos.json"), "utf8")
);
const checkoutLatestRelease = JSON.parse(
  await fs.readFile(path.join(ROOT, "data/latest-release.json"), "utf8")
);

// Preview mode: a preview deploy serves exactly this commit, so an entry
// whose project page hasn't been generated yet (a repo-add PR; build-pages
// runs post-merge) will 404 there legitimately. Compute that set from the
// local checkout and exclude it from page/sitemap/link expectations. The
// skip is always logged loudly — a silent cap here would recreate the exact
// class of fake-green this script exists to prevent.
const pendingProjectPaths = new Set();
if (PREVIEW_MODE) {
  for (const r of repos) {
    try {
      await fs.access(path.join(ROOT, "projects", r.owner, `${r.repo}.html`));
    } catch {
      pendingProjectPaths.add(`/projects/${r.owner}/${r.repo}`);
    }
  }
}
function isPending(repo) {
  return pendingProjectPaths.has(`/projects/${repo.owner}/${repo.repo}`);
}
// The mirror image: project pages still on disk for entries this checkout
// removed. The un-rebuilt deployment still renders them, so the catalog
// counts in sections 3 and 4 must include them (see lib/smoke-catalog.js).
let pendingRemovalPaths = [];
if (PREVIEW_MODE) {
  const pagePaths = [];
  for (const owner of await fs.readdir(path.join(ROOT, "projects"), { withFileTypes: true })) {
    if (!owner.isDirectory()) continue;
    for (const file of await fs.readdir(path.join(ROOT, "projects", owner.name))) {
      if (file.endsWith(".html")) pagePaths.push(`/projects/${owner.name}/${file.slice(0, -5)}`);
    }
  }
  pendingRemovalPaths = findPendingRemovals(pagePaths, repos);
}

// ---------- Section runners ----------

console.log(c.bold(`\nHermes Atlas smoke test`));
console.log(c.dim(`  base: ${BASE}`));
console.log(c.dim(`  repos.json entries: ${repos.length}`));
if (PREVIEW_MODE) {
  console.log(c.dim(`  preview mode: on (deployment == this checkout)`));
  if (pendingProjectPaths.size > 0) {
    console.log(
      c.yellow(
        `  ${pendingProjectPaths.size} entries have no generated project page yet ` +
          `(added by this PR, built post-merge) — excluded from page/sitemap/link checks:`
      )
    );
    for (const p of pendingProjectPaths) console.log(c.yellow(`    - ${p}`));
  }
  if (pendingRemovalPaths.length > 0) {
    console.log(
      c.yellow(
        `  ${pendingRemovalPaths.length} project pages have no repos.json entry ` +
          `(removed by this PR, pruned post-merge) — still counted in catalog checks:`
      )
    );
    for (const p of pendingRemovalPaths) console.log(c.yellow(`    - ${p}`));
  }
}
if (BYPASS_SECRET) console.log(c.dim(`  deployment-protection bypass: header set`));
console.log(c.dim(`  sample size: ${SAMPLE_SIZE}`));
console.log("");

let aborted = false;

async function section(title, fn) {
  if (aborted) return;
  console.log(c.bold(title));
  const before = failures.length;
  const t0 = Date.now();
  await attempt(title, fn);
  const dt = Date.now() - t0;
  console.log(c.dim(`  (${dt}ms)\n`));
  if (failures.length > before && !CONTINUE_ON_FAIL) {
    aborted = true;
    console.log(c.yellow(`  aborting remaining checks - rerun with --continue to see everything`));
  }
}

await section("1. Critical pages return 2xx", async () => {
  const results = await checkPaths([
    "/",
    "/ecosystem/",
    "/guide/",
    "/lists/",
    "/skills/",
    "/plugins/",
    "/use-cases/",
    "/reports/",
    "/privacy/",
    "/sitemap.xml",
    "/rss.xml",
    "/robots.txt",
  ]);
  for (const r of results) {
    if (r.ok) {
      pass(r.path, `HTTP ${r.status}`);
    } else {
      fail(r.path, `HTTP ${r.status}`, `${BASE}${r.path}`);
    }
  }
});

await section("2. Public API contracts are semantically healthy", async () => {
  // api/chat.js answers HTTP 200 even when every model failed, so status and a
  // non-empty body prove nothing. The trailer names the model that answered.
  await attempt("Ask the Atlas", async () => {
    const chat = await askAtlas("What is Hermes Agent?", CHAT_TIMEOUT_MS);
    if (!chat.ok) {
      fail("Ask the Atlas", `HTTP ${chat.status}`, `${BASE}/api/chat`);
      return;
    }
    const body = await chat.text();
    const trailer = body.match(/\u200E__META__(.*?)__META__\u200E/);
    const model = trailer && JSON.parse(trailer[1]).model;
    if (model) {
      pass("Ask the Atlas", `HTTP ${chat.status}, answered by ${model}`);
    } else {
      fail("Ask the Atlas", `HTTP ${chat.status}, but no model answered`, body.slice(0, 200));
    }
  });

  // Asserts on the matched slugs in the response header rather than on the
  // model's prose, which is non-deterministic.
  await attempt("use-case bundle injection", async () => {
    const chat = await askAtlas("I want to build a telegram bot to chat with my agent from my phone");
    const matched = chat.headers.get("x-atlas-use-cases");
    if (!chat.ok) {
      fail("use-case bundle injection", `HTTP ${chat.status}`, `${BASE}/api/chat`);
    } else if (matched && matched !== "none") {
      pass("use-case bundle injection", `matched ${matched}`);
    } else {
      fail(
        "use-case bundle injection",
        "no bundle matched a canonical build query; check data/use-cases.json and lib/use-case-match.js",
        `${BASE}/api/chat`
      );
    }
  });

  await attempt("latest release freshness", async () => {
    const releaseArtifactResponse = await fetchWithTimeout(`${BASE}/data/latest-release.json`);
    if (!releaseArtifactResponse.ok) {
      fail("latest release freshness", `artifact HTTP ${releaseArtifactResponse.status}`, `${BASE}/data/latest-release.json`);
    } else {
      const releaseArtifact = await readJson(releaseArtifactResponse, "latest release freshness");
      if (releaseArtifact) {
        if (PREVIEW_MODE) {
          if (releaseArtifact.tag === checkoutLatestRelease.tag) {
            pass("latest release freshness", `preview matches checkout ${releaseArtifact.tag}`);
          } else {
            fail(
              "latest release freshness",
              `preview has ${releaseArtifact.tag || "no tag"}; checkout has ${checkoutLatestRelease.tag || "no tag"}`,
              `${BASE}/data/latest-release.json`,
            );
          }
        } else {
          // Authenticate when a token is available: unauthenticated GitHub allows
          // 60 requests/hour per IP, and Actions runners share IPs, so this call
          // was intermittently 403ing and reporting production as stale when the
          // only thing wrong was the rate limit.
          const ghToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
          const upstreamResponse = await fetchWithTimeout(HERMES_RELEASES_URL, {
            headers: {
              Accept: "application/vnd.github+json",
              ...(ghToken ? { Authorization: `Bearer ${ghToken}` } : {}),
            },
          });
          const rateLimited =
            (upstreamResponse.status === 403 || upstreamResponse.status === 429) &&
            upstreamResponse.headers.get("x-ratelimit-remaining") === "0";
          if (rateLimited) {
            // Not a production defect — the site artifact was never inspected.
            // Warn rather than fail, but stay loud about which check was skipped.
            warn(
              "latest release freshness",
              `upstream rate limit (HTTP ${upstreamResponse.status}${ghToken ? "" : ", unauthenticated"}) — freshness not verified`,
              HERMES_RELEASES_URL,
            );
          } else if (!upstreamResponse.ok) {
            fail("latest release freshness", `upstream HTTP ${upstreamResponse.status}`, HERMES_RELEASES_URL);
          } else {
            const upstreamReleases = await readJson(upstreamResponse, "latest release freshness");
            // Same tag recognition as the ingester (lib/release-sync.js), so the
            // two cannot drift apart and agree on a stale "latest".
            const upstreamLatest = Array.isArray(upstreamReleases)
              ? latestStableRelease(upstreamReleases)
              : null;
            if (!upstreamLatest) {
              fail("latest release freshness", "upstream returned no stable release with a recognized tag", HERMES_RELEASES_URL);
            } else if (releaseArtifact.tag === upstreamLatest.tag_name) {
              pass("latest release freshness", `${releaseArtifact.version} (${releaseArtifact.tag})`);
            } else {
              fail(
                "latest release freshness",
                `production has ${releaseArtifact.tag || "no tag"}; upstream has ${upstreamLatest.tag_name}`,
                `${BASE}/data/latest-release.json`,
              );
            }
          }
        }
      }
    }
  });

  await attempt("stars API", async () => {
    const stars = await fetchWithTimeout(`${BASE}/api/stars`);
    if (!stars.ok) {
      fail("stars API", `HTTP ${stars.status}`, `${BASE}/api/stars`);
    } else {
      const data = await readJson(stars, "stars API");
      if (data) {
        const actualCount = data.repos && typeof data.repos === "object" ? Object.keys(data.repos).length : 0;
        const snapshotFresh = isFreshTimestamp(data.fetchedAt, 36 * 60 * 60 * 1000);
        if (data.stale === false && data.complete === true && actualCount === repos.length &&
            data.totals?.count === repos.length && snapshotFresh &&
            Array.isArray(data.unavailableRepos) && data.unavailableRepos.length === 0) {
          pass("stars freshness", `${actualCount} repos, fresh complete snapshot`);
        } else {
          fail(
            "stars freshness",
            `expected fresh complete ${repos.length}-repo snapshot; got ${actualCount} repos, stale=${data.stale}, complete=${data.complete}`,
            `${BASE}/api/stars`,
          );
        }
      }
    }
  });

  await attempt("stars history", async () => {
    const history = await fetchWithTimeout(`${BASE}/api/stars-history?days=7`);
    if (!history.ok) {
      fail("stars history", `HTTP ${history.status}`, `${BASE}/api/stars-history?days=7`);
    } else {
      const data = await readJson(history, "stars history");
      if (data) {
        if (data.stale === false && data.days >= 1 && Array.isArray(data.history) &&
            isFreshTimestamp(data.latestSnapshotAt, 36 * 60 * 60 * 1000)) {
          pass("stars history", `${data.days} snapshot day${data.days === 1 ? "" : "s"}, fresh`);
        } else {
          fail("stars history", "no current non-stale snapshot", `${BASE}/api/stars-history?days=7`);
        }
      }
    }
  });

  for (const [label, headers] of [
    ["OG image", {}],
    ["OG image (Twitterbot)", { "User-Agent": "Twitterbot/1.0" }],
  ]) {
    await attempt(label, async () => {
      const image = await fetchWithTimeout(`${BASE}/api/og`, { headers });
      const contentType = image.headers?.get?.("content-type") || "";
      const bytes = image.ok ? (await image.arrayBuffer()).byteLength : 0;
      if (image.ok && /^image\//i.test(contentType) && bytes > 0) {
        pass(label, `HTTP ${image.status}, ${contentType}, ${bytes} bytes`);
      } else {
        fail(label, `HTTP ${image.status}, ${contentType || "missing content type"}, ${bytes} bytes`, `${BASE}/api/og`);
      }
    });
  }
});

await section("3. Generated discovery artifacts are current", async () => {
  const sitemap = await fetchWithTimeout(`${BASE}/sitemap.xml`);
  if (!sitemap.ok) {
    fail("sitemap freshness", `HTTP ${sitemap.status}`, `${BASE}/sitemap.xml`);
  } else {
    const xml = await sitemap.text();
    const dates = Array.from(xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g))
      .map((match) => Date.parse(match[1]))
      .filter(Number.isFinite);
    const newest = dates.length > 0 ? Math.max(...dates) : NaN;
    if (Number.isFinite(newest) && Date.now() - newest <= MAX_GENERATED_AGE_DAYS * 24 * 60 * 60 * 1000) {
      pass("sitemap freshness", `latest lastmod ${new Date(newest).toISOString().slice(0, 10)}`);
    } else {
      fail("sitemap freshness", `no lastmod within ${MAX_GENERATED_AGE_DAYS} days`, `${BASE}/sitemap.xml`);
    }
  }

  const llms = await fetchWithTimeout(`${BASE}/llms.txt`);
  if (!llms.ok) {
    fail("llms.txt freshness", `HTTP ${llms.status}`, `${BASE}/llms.txt`);
  } else {
    const text = await llms.text();
    const { total } = expectedCatalogCounts({
      repos,
      pendingPaths: pendingProjectPaths,
      removals: pendingRemovalPaths,
    });
    const pendingNote = total === repos.length ? "" : ` (repos.json has ${repos.length}; built count pending post-merge rebuild)`;
    const catalogCount = new RegExp(`\\b${total}\\+?\\s+(?:tracked\\s+)?(?:tools|projects|repos)\\b`, "i");
    if (catalogCount.test(text)) {
      pass("llms.txt freshness", `states ${total}-project catalog${pendingNote}`);
    } else {
      fail("llms.txt freshness", `does not state the ${total}-project catalog this checkout builds${pendingNote}`, `${BASE}/llms.txt`);
    }
  }
});

// 4. Catalog category counts match repos.json (the catalog lives on the
//    generated /ecosystem/ page since the homepage redesign)
await section("4. /ecosystem/ category counts match data/repos.json", async () => {
  const r = await fetchWithTimeout(`${BASE}/ecosystem/`);
  if (!r.ok) {
    fail("/ecosystem/ fetch", `HTTP ${r.status}`, `${BASE}/ecosystem/`);
    return;
  }
  const html = await r.text();
  const root = parseHtml(html);

  const sections = root.querySelectorAll('section.cat[data-category]');
  if (sections.length === 0) {
    fail("/ecosystem/ sections", "no <section.cat[data-category]> found on /ecosystem/", "is the catalog page structure unchanged?");
    return;
  }

  // A preview may predate this checkout's catalog edits. Entries it still
  // renders are counted in the section that links to their page.
  const renderedCategories = new Map();
  if (PREVIEW_MODE) {
    for (const sec of sections) {
      for (const a of sec.querySelectorAll('a[href^="/projects/"]')) {
        renderedCategories.set(a.getAttribute("href"), sec.getAttribute("data-category"));
      }
    }
  }
  const { byCat } = expectedCatalogCounts({
    repos,
    pendingPaths: pendingProjectPaths,
    removals: pendingRemovalPaths,
    renderedCategories,
  });

  const seenCats = new Set();
  for (const sec of sections) {
    const cat = sec.getAttribute("data-category");
    seenCats.add(cat);
    const span = sec.querySelector(".cat-count-n");
    const rendered = span ? parseInt(span.text, 10) : NaN;
    const expected = byCat.get(cat) || 0;
    if (rendered === expected) {
      pass(`${cat} count`, `${rendered}`);
    } else {
      fail(
        `${cat} count`,
        `/ecosystem/ shows ${rendered}, repos.json has ${expected}`,
        "the page is generated: rerun scripts/build-pages.js (build-pages.yml)"
      );
    }
  }

  // Cats in JSON but not on the page:
  for (const cat of byCat.keys()) {
    if (!seenCats.has(cat)) {
      fail(
        `${cat} section`,
        `category exists in repos.json (${byCat.get(cat)} entries) but no <section> for it on /ecosystem/`,
        `add the category to data/categories.json (renderEcosystemPage fails loud without it)`
      );
    }
  }
});

await section("5. Project pages return 2xx (newest + random)", async () => {
  // New entries are appended to repos.json, so the tail is the newest.
  const eligible = repos.filter((r) => !isPending(r));
  const split = Math.max(0, eligible.length - SAMPLE_SIZE);
  const checkSet = [...eligible.slice(split), ...sample(eligible.slice(0, split), SAMPLE_SIZE)];
  info(
    `testing ${checkSet.length} project pages` +
      (pendingProjectPaths.size > 0 ? ` (${pendingProjectPaths.size} pending-page entries skipped)` : "")
  );

  const checked = await checkPaths(checkSet.map((repo) => `/projects/${repo.owner}/${repo.repo}`));

  const dead = checked.filter((r) => !r.ok);
  if (dead.length === 0) {
    pass(`project pages`, `${checked.length}/${checked.length} returned 2xx`);
  } else {
    for (const d of dead) {
      fail(d.path, `HTTP ${d.status}`, `${BASE}${d.path}`);
    }
  }
});

await section("6. Sitemap covers every /projects/<owner>/<repo> in repos.json", async () => {
  const r = await fetchWithTimeout(`${BASE}/sitemap.xml`);
  if (!r.ok) {
    fail("sitemap fetch", `HTTP ${r.status}`, `${BASE}/sitemap.xml`);
    return;
  }
  const xml = await r.text();

  // Cheap XML extraction - we don't need a full parser for <loc> elements.
  const locs = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  const projectLocs = new Set(
    locs
      .map((u) => {
        try {
          return new URL(u).pathname.replace(/\/$/, "");
        } catch {
          return null;
        }
      })
      .filter((p) => p && p.startsWith("/projects/"))
  );

  const expected = repos
    .filter((r) => !isPending(r))
    .map((r) => `/projects/${r.owner}/${r.repo}`);
  if (pendingProjectPaths.size > 0) {
    info(`${pendingProjectPaths.size} pending-page entries excluded from sitemap expectation`);
  }
  const missing = expected.filter((p) => !projectLocs.has(p));

  if (missing.length === 0) {
    pass("sitemap coverage", `${expected.length}/${expected.length} project URLs present`);
  } else {
    for (const m of missing.slice(0, 5)) {
      fail("sitemap missing", m);
    }
    if (missing.length > 5) {
      fail("sitemap missing (rollup)", `${missing.length} project URLs missing from sitemap (showing first 5)`);
    }
  }
});

await section("7. RSS feed is well-formed", async () => {
  const r = await fetchWithTimeout(`${BASE}/rss.xml`);
  if (!r.ok) {
    fail("rss fetch", `HTTP ${r.status}`, `${BASE}/rss.xml`);
    return;
  }
  const xml = await r.text();
  // Minimal well-formedness check - count opening/closing item tags, ensure <rss> wrapper.
  if (!/<rss\b/.test(xml) || !/<\/rss>/.test(xml)) {
    fail("rss wrapper", "missing <rss>...</rss> wrapper", `${BASE}/rss.xml`);
    return;
  }
  const opens = (xml.match(/<item\b/g) || []).length;
  const closes = (xml.match(/<\/item>/g) || []).length;
  if (opens !== closes) {
    fail("rss items", `mismatched <item> tags (${opens} open vs ${closes} close)`, `${BASE}/rss.xml`);
    return;
  }
  pass("rss.xml", `well-formed, ${opens} items`);
});

await section("8. Sample of internal links from homepage + /ecosystem/ resolve", async () => {
  const internal = new Set();
  for (const page of ["/", "/ecosystem/"]) {
    const r = await fetchWithTimeout(`${BASE}${page}`);
    if (!r.ok) {
      fail(`${page} fetch (links check)`, `HTTP ${r.status}`);
      return;
    }
    const html = await r.text();
    const root = parseHtml(html);
    for (const a of root.querySelectorAll("a[href]")) {
      const href = a.getAttribute("href") || "";
      if (href.startsWith("/") && !href.startsWith("//")) internal.add(href.split("#")[0].split("?")[0]);
    }
  }
  const list = Array.from(internal)
    .filter(Boolean)
    .filter((p) => !pendingProjectPaths.has(p.replace(/\/$/, "")));
  const checked = sample(list, Math.min(SAMPLE_SIZE, list.length));
  info(
    `sampling ${checked.length}/${list.length} internal links` +
      (pendingProjectPaths.size > 0 ? ` (pending-page links excluded)` : "")
  );

  const results = await checkPaths(checked);
  const broken = results.filter((r) => !r.ok);
  if (broken.length === 0) {
    pass("internal links", `${checked.length}/${checked.length} resolved`);
  } else {
    for (const b of broken.slice(0, 5)) {
      fail(`link ${b.path}`, `HTTP ${b.status}`, `${BASE}${b.path}`);
    }
    if (broken.length > 5) {
      fail("link rollup", `${broken.length} broken links (showing first 5)`);
    }
  }
});

// ---------- Final report ----------

console.log(c.bold("\nSummary"));
const parts = [c.green(`${passed} passed`)];
if (warnings.length > 0) parts.push(c.yellow(`${warnings.length} warned`));
parts.push(failures.length > 0 ? c.red(`${failures.length} failed`) : c.dim("0 failed"));
console.log(`  ${parts.join(", ")}`);

if (warnings.length > 0) {
  // Covers both allow-listed acknowledgements and checks that could not be
  // run (e.g. an upstream rate limit). Neither blocks, both stay visible.
  console.log(c.bold("\nWarnings (not blocking)"));
  for (const w of warnings) {
    console.log(`  ${c.yellow("!")} ${w.check}: ${w.message}`);
    if (w.detail) console.log(c.dim(`     ${w.detail}`));
  }
}

if (failures.length > 0) {
  console.log(c.bold("\nFailures"));
  for (const f of failures.slice(0, 20)) {
    console.log(`  ${c.red("X")} ${f.check}: ${f.message}`);
    if (f.detail) console.log(c.dim(`     ${f.detail}`));
  }
  if (failures.length > 20) {
    console.log(c.dim(`  ... and ${failures.length - 20} more`));
  }
  process.exit(1);
}

console.log(c.green("\n  all checks passed\n"));
process.exit(0);
