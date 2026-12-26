import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { ROOT, brokenLinks, jsonLd, loadPage, read, squash } from "./pages.js";

// Hand-authored handbook pages under /guide/.

const PLATFORMS = ["windows", "macos", "linux", "raspberry-pi", "vps"];
const INSTALL_PAGES = PLATFORMS.map((p) => `guide/install/${p}/`);
const HANDBOOK_PAGES = [...INSTALL_PAGES, "guide/modes/", "guide/desktop/", "guide/plugins/"];

for (const page of HANDBOOK_PAGES) {
  test(`/${page} has the guide-page anatomy`, () => {
    const document = loadPage(`${page}index.html`);

    assert.equal(document.querySelector('link[rel="canonical"]').getAttribute("href"), `https://hermesatlas.com/${page}`);

    const types = jsonLd(document).map((block) => block["@type"]);
    for (const type of ["Article", "FAQPage", "BreadcrumbList"]) {
      assert.ok(types.includes(type), `${type} JSON-LD present`);
    }

    assert.ok(document.querySelector("header.masthead"), "masthead present");
    assert.ok(document.querySelector("main.article"), "article layout");
    assert.ok(document.querySelector(".article-table-scroll table"), "table present");
    assert.ok(document.querySelector("#theme-toggle"), "theme toggle present");
  });

  test(`/${page} FAQ JSON-LD matches the visible FAQ`, () => {
    const document = loadPage(`${page}index.html`);
    const faq = jsonLd(document).find((block) => block["@type"] === "FAQPage");
    const visible = [];
    for (let el = document.getElementById("frequently-asked-questions").nextElementSibling; el; el = el.nextElementSibling) {
      if (el.tagName === "H3") visible.push({ q: squash(el.textContent), a: squash(el.nextElementSibling.textContent) });
    }
    assert.ok(visible.length >= 5, "at least five FAQ entries");
    // JSON-LD uses backticks for code; the body renders <code>.
    assert.deepEqual(
      faq.mainEntity.map((entry) => ({ q: entry.name, a: squash(entry.acceptedAnswer.text.replace(/`/g, "")) })),
      visible,
    );
  });
}

const guideFiles = fs.readdirSync(path.join(ROOT, "guide"), { recursive: true }).filter((file) => file.endsWith(".html"));
for (const rel of guideFiles.map((file) => `guide/${file}`)) {
  test(`${rel} internal links resolve`, () => {
    assert.deepEqual(brokenLinks(loadPage(rel)), []);
  });
}

test("install hub and platform pages link to each other, and the hub keeps its HowTo anchors", () => {
  const hub = loadPage("guide/install/index.html");
  for (const page of INSTALL_PAGES) {
    assert.ok(hub.querySelector(`a[href="/${page}"]`), `hub links to /${page}`);
    assert.ok(
      loadPage(`${page}index.html`).querySelector('a[href="/guide/install/"], a[href^="/guide/install/#"]'),
      `/${page} links back to the hub`,
    );
  }

  // The hub's HowTo JSON-LD steps anchor to these fragments; the platform
  // pages deep-link #verify/#first-run/#troubleshooting. Keep them stable.
  for (const id of ["install-macos", "install-linux", "install-windows", "verify", "first-run", "troubleshooting"]) {
    assert.ok(hub.getElementById(id), `hub keeps #${id}`);
  }
});

test("sitemap reaches the nested install pages", () => {
  const sitemap = read("sitemap.xml");
  for (const page of INSTALL_PAGES) {
    assert.ok(sitemap.includes(`https://hermesatlas.com/${page}`), `sitemap.xml contains /${page}`);
  }
});

// build-chunks.js skips a missing draft without an error, so a rename or an
// unregistered draft would silently drop out of Ask the Atlas.
test("every guide draft is registered for the chat knowledge base", () => {
  const registered = Array.from(
    read("scripts/build-chunks.js").matchAll(/\{ file: "([^"]+)", source: "(guide\/[^"]*)" \}/g),
    ([, file, source]) => ({ file, source }),
  );
  assert.deepEqual(registered.map(({ file }) => file).sort(), fs.readdirSync(path.join(ROOT, "drafts")).sort());
  for (const { source } of registered) {
    assert.ok(fs.existsSync(path.join(ROOT, source, "index.html")), `/${source} exists`);
  }
});
