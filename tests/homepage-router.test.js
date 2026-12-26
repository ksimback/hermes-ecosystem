import test from "node:test";
import assert from "node:assert/strict";

import { brokenLinks, loadPage, read } from "./pages.js";

// The homepage is a decision router since the redesign: hero + three journey
// doors (New to Hermes / Power user / Explore), with the catalog moved to the
// generated /ecosystem/ page. These tests pin the router contract: doors
// render and every door destination exists on disk.

test("three journey doors render with links", () => {
  const document = loadPage("index.html");
  const doors = document.querySelectorAll(".doors .door");
  assert.equal(doors.length, 3, "exactly three doors");
  for (const door of doors) {
    assert.ok(door.querySelector(".door-title"), "door has a title");
    const links = door.querySelectorAll(".door-links a[href]");
    assert.ok(links.length >= 3, "door has at least three links");
  }
});

test("every internal homepage link resolves to a file on disk", () => {
  assert.deepEqual(brokenLinks(loadPage("index.html")), []);
});

test("the brand mark is the homepage nav item", () => {
  const document = loadPage("index.html");
  assert.equal(document.querySelector(".mast-nav a.active"), null, "no nav item is active on the homepage");
  assert.ok(document.querySelector('a.brand[href="/"]'), "brand mark links home");
});

test("featured-week rotation markers survive the redesign", () => {
  const html = read("index.html");
  assert.ok(html.includes("<!-- BEGIN featured-week"), "BEGIN marker present");
  assert.ok(html.includes("<!-- END featured-week -->"), "END marker present");
});

test("'pick your mode' door routes to /guide/modes/", () => {
  const link = Array.from(loadPage("index.html").querySelectorAll(".door-links a")).find((a) =>
    /pick your mode/i.test(a.textContent),
  );
  assert.equal(link?.getAttribute("href"), "/guide/modes/");
});
