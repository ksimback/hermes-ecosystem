import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repos = JSON.parse(await readFile(path.join(ROOT, "data/repos.json"), "utf8"));
const today = new Date().toISOString().slice(0, 10);

// The catalog (category sections + counts) lives on /ecosystem/ since the
// homepage redesign; smoke section 4 parses it there.
function catalogPage(entries = repos) {
  const sections = Map.groupBy(entries, (repo) => repo.category);
  return `<!doctype html><html><body>${[...sections]
    .map(([category, members]) => `<section class="cat" data-category="${category}"><span class="cat-count-n">${members.length}</span>${
      members.map((repo) => `<a href="/projects/${repo.owner}/${repo.repo}"></a>`).join("")
    }</section>`)
    .join("")}</body></html>`;
}

const answeredChat = `\u200BHermes Agent is ready.\u200E__META__${JSON.stringify({ model: "test/model" })}__META__\u200E`;

function sitemap(base) {
  return `<?xml version="1.0"?><urlset>${repos
    .map((repo) => `<url><loc>${base}/projects/${repo.owner}/${repo.repo}</loc><lastmod>${today}</lastmod></url>`)
    .join("")}</urlset>`;
}

function runSmoke(base, extraArgs) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [
      "scripts/smoke-test-prod.js", "--base", base, "--sample", "1", "--concurrency", "1", "--timeout", "2000", "--chat-timeout", "2000", "--continue", ...extraArgs,
    ], {
      cwd: ROOT,
      env: { ...process.env, HERMES_RELEASES_URL: `${base}/upstream-releases` },
    });
    let output = "";
    child.stdout.on("data", (data) => { output += data; });
    child.stderr.on("data", (data) => { output += data; });
    child.once("error", reject);
    child.once("close", (code) => resolve({ code, output }));
  });
}

async function withAtlasFixture({
  stars = {},
  releaseTag = "v2026.7.7.2",
  chat = (res) => res.end(answeredChat),
  catalog = repos,
  missingPage,
  args = [],
} = {}) {
  const seenTwitterbot = [];
  const server = createServer((req, res) => {
    const base = `http://${req.headers.host}`;
    const url = new URL(req.url, base);
    const send = (status, type, body) => {
      res.writeHead(status, { "content-type": type });
      res.end(body);
    };

    if (url.pathname === "/") return send(200, "text/html", "<!doctype html><html><body>home</body></html>");
    if (url.pathname === "/ecosystem/") return send(200, "text/html", catalogPage(catalog));
    if (["/guide/", "/lists/", "/skills/", "/plugins/", "/use-cases/", "/reports/", "/privacy/", "/robots.txt"].includes(url.pathname)) return send(200, "text/plain", "ok");
    if (url.pathname.startsWith("/projects/") && url.pathname !== missingPage) return send(200, "text/html", "ok");
    if (url.pathname === "/sitemap.xml") return send(200, "application/xml", sitemap(base));
    if (url.pathname === "/rss.xml") return send(200, "application/xml", "<rss><channel><item>ok</item></channel></rss>");
    if (url.pathname === "/llms.txt") return send(200, "text/plain", `All ${repos.length} tracked projects across 12 categories.`);
    if (url.pathname === "/data/latest-release.json") {
      return send(200, "application/json", JSON.stringify({
        version: releaseTag === "v2026.7.7.2" ? "v0.18.2" : "v0.18.0",
        tag: releaseTag,
      }));
    }
    if (url.pathname === "/upstream-releases") {
      return send(200, "application/json", JSON.stringify([{
        tag_name: "v2026.7.7.2",
        published_at: "2026-07-08T03:11:22Z",
        draft: false,
        prerelease: false,
      }]));
    }
    if (url.pathname === "/api/chat") {
      res.setHeader("x-atlas-use-cases", "hermes-in-your-pocket");
      return chat(res);
    }
    if (url.pathname === "/api/stars") {
      const response = {
        stale: false,
        complete: true,
        fetchedAt: new Date().toISOString(),
        unavailableRepos: [],
        totals: { count: repos.length },
        repos: Object.fromEntries(repos.map((repo) => [`${repo.owner}/${repo.repo}`, { stars: repo.stars }])),
        ...stars,
      };
      return send(200, "application/json", JSON.stringify(response));
    }
    if (url.pathname === "/api/stars-history") {
      return send(200, "application/json", JSON.stringify({
        stale: false,
        days: 1,
        latestSnapshotAt: new Date().toISOString(),
        history: [{ date: today, fetchedAt: new Date().toISOString(), data: {} }],
      }));
    }
    if (url.pathname === "/api/og") {
      seenTwitterbot.push(req.headers["user-agent"] || "");
      return send(200, "image/png", Buffer.from([137, 80, 78, 71]));
    }
    return send(404, "text/plain", "not found");
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  try {
    return { ...(await runSmoke(`http://127.0.0.1:${port}`, args)), seenTwitterbot };
  } finally {
    server.close();
    server.closeAllConnections();
    await once(server, "close");
  }
}

test("production smoke accepts complete fresh API contracts", async () => {
  const { code, output, seenTwitterbot } = await withAtlasFixture();
  assert.equal(code, 0, output);
  assert.match(output, /PASS\s+Ask the Atlas - HTTP 200, answered by test\/model/);
  assert.match(output, /stars freshness/);
  assert.match(output, /OG image \(Twitterbot\)/);
  assert.match(output, /llms\.txt freshness/);
  assert.match(output, /0 failed/);
  assert.ok(seenTwitterbot.some((userAgent) => userAgent.includes("Twitterbot")));
});

test("production smoke rejects a stale stars response even when HTTP is 200", async () => {
  const { code, output } = await withAtlasFixture({
    stars: { stale: true, complete: false, fetchedAt: "2020-01-01T00:00:00Z" },
  });
  assert.equal(code, 1, output);
  assert.match(output, /FAIL\s+stars freshness/);
});

test("production smoke rejects a stale release artifact even when HTTP is 200", async () => {
  const { code, output } = await withAtlasFixture({ releaseTag: "v2026.7.1" });
  assert.equal(code, 1, output);
  assert.match(output, /FAIL\s+latest release freshness/);
  assert.match(output, /production has v2026\.7\.1; upstream has v2026\.7\.7\.2/);
});

test("production smoke fails when the chatbot answers 200 without any model", async () => {
  const { code, output } = await withAtlasFixture({
    chat: (res) => res.end("\u200BThe AI service is temporarily unavailable. Please try again in a moment."),
  });
  assert.equal(code, 1, output);
  assert.match(output, /FAIL\s+Ask the Atlas - .*no model answered/);
});

test("a stalled chat answer fails its own check and the rest still runs", async () => {
  const { code, output } = await withAtlasFixture({ chat: (res) => res.write("\u200B") });
  assert.equal(code, 1, output);
  assert.match(output, /FAIL\s+Ask the Atlas/);
  assert.match(output, /PASS\s+stars freshness/);
  assert.match(output, /PASS\s+rss\.xml/);
  assert.match(output, /1 failed/);
});

test("a dropped connection fails its own check and the rest still runs", async () => {
  const { code, output } = await withAtlasFixture({ chat: (res) => res.destroy() });
  assert.equal(code, 1, output);
  assert.match(output, /FAIL\s+use-case bundle injection/);
  assert.match(output, /PASS\s+rss\.xml/);
  assert.match(output, /2 failed/);
});

test("an acknowledged failure is a warning and does not fail the run", async () => {
  const { code, output } = await withAtlasFixture({
    chat: (res) => res.destroy(),
    args: ["--allow", "Ask the Atlas,use-case bundle"],
  });
  assert.equal(code, 0, output);
  assert.match(output, /WARN\s+Ask the Atlas .*\[acknowledged\]/);
  assert.match(output, /2 warned, 0 failed/);
});

test("the newest catalog entry's page is always checked", async () => {
  const newest = repos.at(-1);
  const missingPage = `/projects/${newest.owner}/${newest.repo}`;
  const { code, output } = await withAtlasFixture({ missingPage });
  assert.equal(code, 1, output);
  assert.ok(output.includes(`FAIL  ${missingPage} - HTTP 404`), output);
});

test("a preview that still renders a repo under its old category passes the counts", async () => {
  const moved = repos.find((repo) => repo.category === "Developer Tools");
  const catalog = repos.map((repo) => (repo === moved ? { ...repo, category: "Memory & Context" } : repo));

  const preview = await withAtlasFixture({ catalog, args: ["--preview"] });
  assert.doesNotMatch(preview.output, /FAIL .* count/);
  assert.match(preview.output, /PASS\s+Memory & Context count/);

  const production = await withAtlasFixture({ catalog });
  assert.match(production.output, /FAIL\s+Developer Tools count - \/ecosystem\/ shows/);
  assert.match(production.output, /FAIL\s+Memory & Context count/);
});
