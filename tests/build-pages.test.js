import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

// Runs scripts/build-pages.js in throwaway copies of the site, with GitHub
// replaced by a stub, to cover what the committed output cannot show: the
// README/metadata path, rebuilds, and bad input.

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-build-"));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const GITHUB_STUB = path.join(tmp, "github-stub.mjs");
fs.writeFileSync(GITHUB_STUB, `
const { setTimeout: later } = globalThis;
globalThis.setTimeout = (fn, ms, ...args) => later(fn, 0, ...args);
globalThis.fetch = async (url, { body } = {}) => {
  if (process.env.README_DOWN && url.includes(process.env.README_DOWN)) return new Response("", { status: 451 });
  if (url.endsWith("/readme")) return new Response("# Hello\\n\\n[License](LICENSE) ![shot](docs/a.png)");
  const { variables } = JSON.parse(body);
  const data = {};
  for (let i = 0; variables["name" + i]; i++) {
    data["repo" + i] = {
      stargazerCount: 100 + i,
      description: "Live description " + "word ".repeat(40),
      homepageUrl: null,
      primaryLanguage: { name: "Python" },
      licenseInfo: { spdxId: "MIT" },
      pushedAt: "2026-01-01T00:00:00Z",
    };
  }
  return Response.json({ data });
};
`);

// The catalog minus most repos no curated file refers to, to keep builds quick.
function smallCatalog(all) {
  const curated = JSON.stringify([
    JSON.parse(fs.readFileSync(path.join(ROOT, "data/skills.json"))).skills,
    JSON.parse(fs.readFileSync(path.join(ROOT, "data/use-cases.json"))).map((uc) => uc.stack),
  ]);
  const kept = {};
  return all.filter((r) =>
    r.official || curated.includes(`"${r.repo}"`) || (kept[r.category] = (kept[r.category] || 0) + 1) <= 10
  );
}

function site() {
  const dir = fs.mkdtempSync(path.join(tmp, "site-"));
  const skip = new Set([".git", "node_modules", "projects", "research", "assets", "repos", "tests"]);
  for (const name of fs.readdirSync(ROOT)) {
    if (!skip.has(name)) fs.cpSync(path.join(ROOT, name), path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(ROOT, "node_modules"), path.join(dir, "node_modules"));
  const read = (rel) => fs.readFileSync(path.join(dir, rel), "utf8");
  const write = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  };
  write("data/repos.json", JSON.stringify(smallCatalog(JSON.parse(read("data/repos.json")))));
  return {
    dir,
    read,
    write,
    exists: (rel) => fs.existsSync(path.join(dir, rel)),
    page: (rel) => new JSDOM(read(rel)).window.document,
    json: (file) => JSON.parse(read(`data/${file}`)),
    editJson(file, edit) {
      const data = JSON.parse(read(`data/${file}`));
      write(`data/${file}`, `${JSON.stringify(edit(data) ?? data, null, 2)}\n`);
    },
    commit(date) {
      const git = (...args) => execFileSync("git", args, {
        cwd: dir,
        env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
      });
      if (!fs.existsSync(path.join(dir, ".git"))) git("init", "-q");
      git("add", "-A");
      git("-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "fixture");
    },
    build({ online = false, readmeDown = "" } = {}) {
      const env = { ...process.env, README_DOWN: readmeDown };
      delete env.GITHUB_TOKEN;
      if (online) env.GITHUB_TOKEN = "stub";
      const args = online ? ["--import", GITHUB_STUB] : [];
      return spawnSync(process.execPath, [...args, path.join(dir, "scripts/build-pages.js")], { env, encoding: "utf8" });
    },
  };
}

function buildOk(s, options) {
  const res = s.build(options);
  assert.equal(res.status, 0, res.stderr);
}

const jsonLd = (document) =>
  [...document.querySelectorAll('script[type="application/ld+json"]')].map((el) => JSON.parse(el.textContent));

const online = site();
online.editJson("latest-release.json", (release) => { release.publishedAt = "2026-03-05T10:00:00Z"; });
online.editJson("reports.json", (reports) => { reports[0].title = "Loops </script><b> & agents"; });
buildOk(online, { online: true });
const repos = online.json("repos.json");
const projectPage = (r) => online.page(`projects/${r.owner}/${r.repo}.html`);

test("READMEs are rendered with GitHub metadata, and stars are written back", () => {
  const document = projectPage(repos[1]);
  assert.equal(repos[1].stars, 101);
  assert.match(document.querySelector(".meta-row").textContent, /★ 101\s+langPython\s+licenseMIT/);
  assert.equal(
    document.querySelector(".readme a").getAttribute("href"),
    `https://github.com/${repos[1].owner}/${repos[1].repo}/blob/HEAD/LICENSE`
  );
  assert.equal(document.querySelectorAll("h1").length, 1);
});

test("related repos are the category's eight most-starred others", () => {
  const repo = repos.find((r) => r.category === "Plugins & Extensions");
  const expected = repos
    .filter((r) => r.category === repo.category && r !== repo)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 8)
    .map((r) => `/projects/${r.owner}/${r.repo}`);
  const shown = [...projectPage(repo).querySelectorAll(".related-row")].map((a) => a.getAttribute("href"));
  assert.deepEqual(shown, expected);
});

test("only Nous Research's own projects are credited to Nous Research", () => {
  const maintainer = (r) => /maintainer/.test(projectPage(r).querySelector(".meta-row").textContent);
  for (const r of repos.filter((r) => r.official)) {
    assert.equal(maintainer(r), r.owner === "NousResearch", `${r.owner}/${r.repo}`);
  }
  const claims = online.read("llms-full.txt").match(/^Official: Yes \(maintained by Nous Research\)$/gm).length;
  assert.equal(claims, repos.filter((r) => r.owner === "NousResearch").length);
});

test("breadcrumbs read as plain text and lead to the category", () => {
  const listed = repos.find((r) => r.category === "Memory & Context");
  const unlisted = repos.find((r) => r.category === "Plugins & Extensions");
  for (const [repo, href] of [
    [listed, "/lists/best-memory-providers"],
    [unlisted, "/ecosystem/#plugins-extensions"],
  ]) {
    const document = projectPage(repo);
    const crumb = document.querySelectorAll(".breadcrumb a")[1];
    assert.equal(crumb.getAttribute("href"), href);
    const ld = jsonLd(document).find((node) => node["@type"] === "BreadcrumbList").itemListElement[1];
    assert.deepEqual([ld.name, ld.item], [repo.category.toLowerCase(), `https://hermesatlas.com${href}`]);
  }
  assert.ok(online.page("ecosystem/index.html").getElementById("plugins-extensions"));
});

test("structured data describes each project and survives markup in the data", () => {
  const app = (category) =>
    jsonLd(projectPage(repos.find((r) => r.category === category))).find((node) => /Application|SourceCode/.test(node["@type"]));
  assert.equal(app("Plugins & Extensions").applicationCategory, "DeveloperApplication");
  for (const node of [app("Plugins & Extensions"), app("Memory & Context")]) {
    assert.deepEqual(Object.keys(node.author).sort(), ["name", "url"], "owner may be a person or an organisation");
    assert.equal(node.operatingSystem, undefined);
  }
  assert.ok(JSON.stringify(jsonLd(online.page("reports/index.html"))).includes("Loops </script><b> & agents"));
});

test("shortened descriptions end on a whole word", () => {
  for (const el of online.page("lists/top-skills.html").querySelectorAll(".list-cell-desc")) {
    assert.match(el.textContent, / word…$/);
  }
});

test("llms-full.txt carries every report", () => {
  const text = online.read("llms-full.txt");
  for (const r of online.json("reports.json")) {
    assert.ok(text.includes(`# ${r.title}\n\nCanonical URL: https://hermesatlas.com/reports/${r.slug}\n`), r.slug);
  }
});

test("both homepage repo counts follow the catalog size", () => {
  const document = online.page("index.html");
  assert.equal(document.querySelector("#meta-count").textContent, `${repos.length}·repos`);
  assert.equal(document.querySelector("#stat-total-repos").textContent, String(repos.length));
});

test("the use-cases index counts each cited story once", () => {
  const cited = new Set(online.json("use-cases.json").flatMap((uc) => uc.evidence));
  assert.match(online.read("use-cases/index.html"), new RegExp(` ${cited.size} cited stories`));
});

test("the skills FAQ keeps the product name capitalised", () => {
  for (const file of fs.readdirSync(path.join(online.dir, "skills")).filter((f) => f.startsWith("for-"))) {
    const question = online.page(`skills/${file}`).querySelector(".sk-faq-q").textContent;
    assert.doesNotMatch(question, /\bhermes\b/, file);
  }
});

test("the handbook dates the latest release by its publication month", () => {
  assert.match(online.read("guide/index.html"), /\(latest release, March 2026\)/);
});

test("a rebuild re-dates only what changed", () => {
  const s = site();
  buildOk(s);
  const today = new Date().toISOString().slice(0, 10);
  s.write("lists/retired-list.html", "<p>frozen ranking</p>");
  s.commit("2026-02-01T00:00:00Z");

  const [first] = s.json("repos.json");
  const added = { ...first, owner: "new-owner", repo: "new-repo", category: "Guides & Docs", stars: 1 };
  s.editJson("repos.json", (data) => [...data, added]);
  s.commit("2026-02-02T00:00:00Z");
  // Later than UTC midnight on the 3rd, though its local date reads the 2nd.
  s.editJson("repos.json", (data) => [...data, { ...added, repo: "newest-repo" }]);
  s.commit("2026-02-02T20:00:00-05:00");
  s.editJson("repos.json", (data) => [...data, { ...added, repo: "older-repo" }]);
  s.commit("2026-02-03T00:30:00Z");
  buildOk(s);

  const lastmod = (url) => s.read("sitemap.xml").match(new RegExp(`<loc>https://hermesatlas.com${url}</loc>.*<lastmod>(.*?)</lastmod>`))[1];
  const unrelated = s.json("repos.json").find((r) => r.category === "Memory & Context");
  assert.equal(lastmod(`/projects/${unrelated.owner}/${unrelated.repo}`), "2026-02-01");
  assert.equal(lastmod("/dev/glossary"), "2026-02-01");
  assert.equal(lastmod("/ecosystem/"), today);

  assert.equal(s.exists("lists/retired-list.html"), false);
  assert.ok(s.exists("lists/index.html"));

  const feed = [...s.read("rss.xml").matchAll(/<link>.*\/projects\/new-owner\/(\S+)<\/link>/g)].map((m) => m[1]);
  assert.deepEqual(feed, ["newest-repo", "older-repo", "new-repo"]);
});

test("the handbook keeps its dates when only the day has moved on", () => {
  const s = online;
  buildOk(s);
  const today = new Date().toISOString().slice(0, 10);
  const guide = s.read("guide/index.html").replaceAll(today, "2026-02-01");
  assert.match(guide, /2026-02-01/);
  s.write("guide/index.html", guide);
  buildOk(s);
  assert.equal(s.read("guide/index.html"), guide);

  s.editJson("repos.json", (data) => { data.find((r) => r.repo === "hermes-agent").stars += 1; });
  buildOk(s);
  assert.match(s.read("guide/index.html"), new RegExp(`"dateModified": "${today}`));
});

test("broken or missing input fails the build", () => {
  const s = site();
  for (const [file, content, message] of [
    ["data/summaries.json", "{ bad", /JSON/],
    ["data/list-summaries.json", "{ bad", /JSON/],
    ["data/handbook-mentions.json", "{ bad", /JSON/],
    ["data/latest-release.json", "{}", /latest-release\.json needs a version/],
    ["data/use-cases.json", null, /use-cases\.json/],
    ["drafts/guide-memory.md", null, /guide-memory\.md/],
  ]) {
    const original = s.read(file);
    if (content === null) fs.unlinkSync(path.join(s.dir, file));
    else s.write(file, content);
    const res = s.build();
    assert.notEqual(res.status, 0, `${file} must fail the build`);
    assert.match(res.stderr, message);
    s.write(file, original);
  }
});

test("one README GitHub refuses keeps its last version; many stop the build", () => {
  const s = site();
  buildOk(s, { online: true });
  const [, { owner, repo }] = s.json("repos.json");
  const page = `projects/${owner}/${repo}.html`;
  s.write(page, s.read(page).replace(">Hello<", ">Kept from last time<"));
  buildOk(s, { online: true, readmeDown: `/${owner}/${repo}/` });
  assert.match(s.page(page).querySelector(".readme").textContent, /Kept from last time/);

  const res = s.build({ online: true, readmeDown: "/readme" });
  assert.notEqual(res.status, 0);
  assert.match(res.stderr, /Failed to fetch README/);
});

test("a new release restamps the install drafts, not only the pages", () => {
  const s = site();
  s.editJson("latest-release.json", (release) => { release.version = "v99.1.0"; });
  buildOk(s);
  for (const os of ["windows", "macos", "linux", "raspberry-pi", "vps"]) {
    assert.match(s.read(`drafts/guide-install-${os}.md`), /This guide covers Hermes Agent \*\*v99\.1\.0\*\*/, os);
  }
});
