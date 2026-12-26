import test from "node:test";
import assert from "node:assert/strict";

import { JSDOM } from "jsdom";

import { read } from "./pages.js";

// Runs the scripts of the catalog, use-case and other inner pages against the
// committed pages with a stubbed network.

const settle = () => new Promise((resolve) => setTimeout(resolve));

function runPage(page, script, responses = {}) {
  const { window } = new JSDOM(read(page), {
    url: "https://hermesatlas.com/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  window.fetch = async (url) => {
    const body = responses[url.split("?")[0]];
    if (!body) throw new Error("network disabled in test");
    return { ok: true, json: () => body };
  };
  window.eval(read(script));
  return window;
}

const loadCatalog = (stars) => runPage("ecosystem/index.html", "assets/js/ecosystem.js", { "/api/stars": stars });
const keyOf = (row) => row.getAttribute("href").replace("/projects/", "");
const rowsOf = (list) => Array.from(list.querySelectorAll(".repo-row"));

function liveStars(document, updatedAt) {
  const repos = {};
  rowsOf(document).forEach((row, i) => { repos[keyOf(row)] = { stars: i + 1, updatedAt: updatedAt(i) }; });
  return { repos };
}

const isoDay = (i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString();

test("the catalog keeps its star order on load", () => {
  const { document } = loadCatalog();
  for (const list of document.querySelectorAll(".cat-list")) {
    const stars = rowsOf(list).map((row) => Number(row.getAttribute("data-stars")));
    assert.ok(stars[0] > 0);
    assert.deepEqual(stars, stars.toSorted((a, b) => b - a));
  }
});

test("the 'active' sort is applied when the dates it needs arrive", async () => {
  const stars = Promise.withResolvers();
  const { document } = loadCatalog(stars.promise);
  const sort = document.getElementById("catalog-sort");
  const active = sort.querySelector('option[value="active"]');
  assert.equal(active.disabled, true, "not offered before the dates arrive");

  sort.value = "active";
  stars.resolve(liveStars(document, isoDay));
  await settle();

  assert.equal(active.disabled, false);
  for (const list of document.querySelectorAll(".cat-list")) {
    const dates = rowsOf(list).map((row) => row.getAttribute("data-updated"));
    assert.deepEqual(dates, dates.toSorted().reverse());
  }
});

test("the 'active' sort stays off when the stars fallback has no dates", async () => {
  const stars = Promise.withResolvers();
  const { document } = loadCatalog(stars.promise);
  stars.resolve(liveStars(document, () => null));
  await settle();
  assert.equal(document.querySelector('#catalog-sort option[value="active"]').disabled, true);
  assert.match(document.querySelector(".repo-stars").textContent, /^★ \d/);
});

test("the tooltip shows the repository name without its badge", () => {
  const window = loadCatalog();
  const { document } = window;
  const titleFor = (row) => {
    row.dispatchEvent(new window.MouseEvent("mouseenter"));
    return document.getElementById("tt-name").textContent.replace(/\s+/g, "");
  };
  const official = rowsOf(document).filter((row) => row.querySelector(".repo-flag") && row.hasAttribute("data-desc"));
  assert.ok(official.some((row) => keyOf(row).includes("official")), "covers a repo named 'official'");
  for (const row of official) assert.equal(titleFor(row), keyOf(row));
});

test("inner pages show the version from the release file, not from a cached /api/stars", async () => {
  const { document } = runPage("about/index.html", "assets/js/masthead-fetch.js", {
    "/api/stars": { hermes: { version: "v0.0.1" }, atlas: { stars: 77 }, totals: { count: 5 } },
    "/data/latest-release.json": { version: "v9.9.9" },
  });
  await settle();
  assert.equal(document.getElementById("meta-version").textContent, "hermes·v9.9.9");
  assert.equal(document.getElementById("meta-count").textContent, "5·repos");
  assert.match(document.getElementById("meta-atlas").textContent, /77/);
});

test("inner pages keep the baked masthead when both requests fail", async () => {
  const { document } = runPage("about/index.html", "assets/js/masthead-fetch.js");
  const baked = document.getElementById("meta-version").textContent;
  await settle();
  assert.match(baked, /^hermes·v/);
  assert.equal(document.getElementById("meta-version").textContent, baked);
});

async function searchUseCases(query) {
  const window = runPage("use-cases/index.html", "assets/js/use-cases.js");
  const input = window.document.getElementById("uc-search");
  input.value = query;
  input.dispatchEvent(new window.Event("input"));
  await new Promise((resolve) => window.requestAnimationFrame(resolve));
  return Array.from(window.document.querySelectorAll(".uc-index-row:not([hidden])"), (row) => row.getAttribute("href"));
}

test("use-case search ignores filler words", async () => {
  const all = await searchUseCases("");
  assert.ok(all.length > 5);
  assert.deepEqual(await searchUseCases("what should I use"), all);
  assert.deepEqual(await searchUseCases("what is the best telegram bot"), await searchUseCases("telegram bot"));
  assert.equal((await searchUseCases("telegram bot")).length, 1);
});

test("the use-case page and the chat drop the same filler words", () => {
  const words = (file) => read(file).match(/STOP_WORDS = new Set\(\[([\s\S]*?)\]\)/)[1].match(/[a-z]+/g).toSorted();
  assert.deepEqual(words("assets/js/use-cases.js"), words("lib/use-case-match.js"));
});
