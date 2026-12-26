import test from "node:test";
import assert from "node:assert/strict";

import { loadPage, read } from "./pages.js";

// /guide/plugins/ targets the "hermes agent plugins" / "hermes plugin not
// loading" queries. Checks shared with the other handbook pages are in
// guide-pages.test.js.

const version = JSON.parse(read("data/latest-release.json")).version;
const PAGE = "guide/plugins/index.html";

test(`${PAGE} markup contract`, () => {
  const document = loadPage(PAGE);

  assert.equal(document.querySelectorAll("h1").length, 1);

  // Freshness pass (build-pages.js factRules) re-stamps this exact phrasing.
  assert.match(read(PAGE), new RegExp(`Current release is ${version.replace(/\./g, "\\.")} \\(as of \\d{4}-\\d{2}-\\d{2}\\)`));
  assert.ok(document.querySelectorAll(".article-table-scroll table").length >= 2, "comparison tables present");
  assert.ok(document.querySelector('.article-header a[href="https://x.com/ksimback"]'), "byline links to X");

  assert.equal(document.querySelectorAll("style").length, 0, "the CSP blocks <style> elements");

  // In-page anchors resolve.
  for (const a of document.querySelectorAll('a[href^="#"]')) {
    assert.ok(document.getElementById(a.getAttribute("href").slice(1)), `anchor ${a.getAttribute("href")} exists`);
  }

  // External official-docs links open in a new tab.
  for (const a of document.querySelectorAll('a[href^="https://hermes-agent.nousresearch.com/docs/"]')) {
    assert.equal(a.getAttribute("target"), "_blank");
    assert.equal(a.getAttribute("rel"), "noopener");
  }
});

test(`${PAGE} links the pages readers need next`, () => {
  const document = loadPage(PAGE);
  for (const required of ["/guide/memory/", "/guide/desktop/", "/skills/", "/ecosystem/", "/dev/building-on-hermes"]) {
    assert.ok(document.querySelector(`a[href="${required}"], a[href^="${required}#"]`), `links ${required}`);
  }
});

test("plugins guide is wired into the handbook, dev tutorial and llms.txt", () => {
  assert.ok(read("guide/index.html").includes('href="/guide/plugins/"'), "handbook hub links it");
  assert.ok(read("guide/desktop/index.html").includes('href="/guide/plugins/"'), "desktop guide links it");
  assert.ok(read("dev/building-on-hermes.html").includes('href="/guide/plugins/"'), "dev tutorial links it");
  const pages = read("scripts/build-pages.js");
  assert.ok(pages.includes("${SITE_URL}/guide/plugins/):"), "llms.txt Guide bullet");
  assert.ok(pages.includes('"guide-plugins.md"'), "llms-full section");
});

test("desktop guide and its chat draft name the Desktop plugin SDK", () => {
  for (const rel of ["guide/desktop/index.html", "drafts/guide-desktop.md"]) {
    assert.ok(read(rel).includes("@hermes/plugin-sdk"), rel);
  }
});
