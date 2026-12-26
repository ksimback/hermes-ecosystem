import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { crawl, extractContent, normalizePath, syncMirror } from "../scripts/scrape-hermes-docs.js";

const prose = "This page explains one feature of Hermes Agent in enough words.";
const page = (title, links = []) =>
  `<main><h1>${title}</h1><p>${prose}</p>${links.map((l) => `<a href="${l}">${l}</a>`).join(" ")}</main>`;

function mirror(t, files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-docs-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [rel, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), content);
  }
  return dir;
}
const listing = (dir) => fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".md")).sort();

test("normalizePath gives each docs page one path", () => {
  for (const href of [
    "/docs/integrations",
    "/docs/integrations/",
    "/docs/integrations/?tab=a#top",
    "https://hermes-agent.nousresearch.com/docs/integrations/",
    "https://hermesagent.com/docs/integrations",
  ]) {
    assert.equal(normalizePath(href), "/docs/integrations", href);
  }
  for (const href of ["", "#top", "relative", "mailto:a@b.c", "https://example.com/docs/x"]) {
    assert.equal(normalizePath(href), null, href);
  }
});

test("crawl follows links and the page index, once per page, without the duplicate bundles", async (t) => {
  const site = {
    "/docs": page("Home", ["/docs/a", "/docs/a/", "/docs/skills", "/docs/llms-full.txt", "/docs/gone"]),
    "/docs/a": page("A", ["/docs/"]),
    "/docs/unlinked": page("Unlinked"),
    "/docs/llms.txt": "- [A](https://hermesagent.com/docs/a): x\n- [U](https://hermesagent.com/docs/unlinked)",
  };
  const requested = [];
  t.mock.method(console, "log", () => {});
  t.mock.method(globalThis, "fetch", async (url) => {
    const { pathname } = new URL(url);
    requested.push(pathname);
    return site[pathname] ? new Response(site[pathname]) : new Response("", { status: 404 });
  });
  const pages = await crawl();
  assert.deepEqual([...pages.keys()].sort(), ["/docs", "/docs/a", "/docs/unlinked"]);
  assert.deepEqual(requested.sort(), ["/docs", "/docs/a", "/docs/gone", "/docs/llms.txt", "/docs/unlinked"]);
});

test("extractContent drops button labels, heading anchors, the edit link and the pager", () => {
  const { title, body } = extractContent(
    `<main>
      <h1>Secrets<button>Copy Anchor Link</button></h1>
      <div><button>Copy Markdown</button><button>Open in AI</button></div>
      <p>${prose}</p>
      <h2><a href="#multiple-sources">Multiple sources</a><button>Copy Anchor Link</button></h2>
      <h2><a href="#core"></a><a href="/docs/core">Core API</a><button>Copy Anchor Link</button></h2>
      <div><button>Copy Text</button><pre><code>hermes setup</code></pre></div>
      <p>Use the Copy Text button to copy.</p>
      <p><a href="https://github.com/NousResearch/hermes-agent/edit/main/x.md">Edit on GitHub</a></p>
      <a href="/docs/prev"><p>1Password</p><p>Previous Page</p></a><a href="/docs/next"><p>Proxy</p><p>Next Page</p></a>
    </main>`,
    "/docs/secrets",
  );
  assert.equal(title, "Secrets");
  assert.equal(
    body,
    `${prose}\n\n## Multiple sources\n\n## [Core API](/docs/core)\n\n` +
      "```\nhermes setup\n```\n\nUse the Copy Text button to copy.",
  );
});

test("code blocks keep their language wherever the class sits", () => {
  for (const html of [
    '<pre><code class="language-yaml">a: 1</code></pre>',
    '<pre class="prism-code language-yaml"><code>a: 1</code></pre>',
    '<div class="language-yaml box"><pre><code>a: 1</code></pre></div>',
  ]) {
    assert.equal(extractContent(`<main>${html}</main>`, "/docs/x").body, "```yaml\na: 1\n```", html);
  }
});

test("syncMirror writes changed pages and removes pages the crawl no longer finds", (t) => {
  t.mock.method(console, "log", () => {});
  const dir = mirror(t, { "a.md": "old", "b.md": "old", "a/index.md": "stale duplicate" });
  const pages = new Map([["/docs", page("Home")], ["/docs/a", page("A")], ["/docs/b", page("B")]]);
  assert.deepEqual(syncMirror(pages, dir), { updated: 3, unchanged: 0, skipped: 0, removed: 1 });
  assert.deepEqual(listing(dir), ["a.md", "b.md", "index.md"]);
  assert.equal(
    fs.readFileSync(path.join(dir, "a.md"), "utf-8"),
    `# A\n\n**Source:** https://hermes-agent.nousresearch.com/docs/a\n\n${prose}\n`,
  );
  assert.deepEqual(syncMirror(pages, dir), { updated: 0, unchanged: 3, skipped: 0, removed: 0 });
});

test("syncMirror keeps the old copy of a page that has lost its content", (t) => {
  t.mock.method(console, "log", () => {});
  const dir = mirror(t, { "a.md": "old", "b.md": "old" });
  syncMirror(new Map([["/docs/a", page("A")], ["/docs/b", "<main><h1>B</h1>Loading…</main>"]]), dir);
  assert.equal(fs.readFileSync(path.join(dir, "b.md"), "utf-8"), "old");
});

test("syncMirror leaves the mirror alone when the crawl looks incomplete", (t) => {
  const dir = mirror(t, { "a.md": "a", "b.md": "b", "c.md": "c", "d.md": "d" });
  const pages = new Map([["/docs/a", page("A")], ["/docs/b", page("B")]]);
  assert.throws(() => syncMirror(pages, dir), /found 2 pages but the mirror has 4/);
  assert.throws(() => syncMirror(new Map(), mirror(t)), /found 0 pages/);
  assert.equal(fs.readFileSync(path.join(dir, "a.md"), "utf-8"), "a");
  assert.equal(listing(dir).length, 4);
});

test("syncMirror fails and removes nothing when a page cannot be converted", (t) => {
  t.mock.method(console, "log", () => {});
  t.mock.method(console, "error", () => {});
  const dir = mirror(t, { "a.md": "a", "gone.md": "gone" });
  // A path that is both a page file and a directory cannot be written.
  fs.mkdirSync(path.join(dir, "b.md"));
  const pages = new Map([["/docs/a", page("A")], ["/docs/b", page("B")]]);
  assert.throws(() => syncMirror(pages, dir), /could not convert 1 pages: \/docs\/b/);
  assert.ok(fs.existsSync(path.join(dir, "gone.md")));
});
