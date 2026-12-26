import assert from "node:assert/strict";
import { test } from "node:test";

import { loadPage, read } from "./pages.js";

const masterclass = read("masterclass/index.html");
const document = loadPage("masterclass/index.html");

const VIDEO_IDS = [
  "R3YOGfTBcQg",
  "dcXmUUZvDLE",
  "ZKZLko9kLm4",
  "L3WdVeMaYZM",
  "1oaaOWy7wSI",
  "U140gP-1bEI",
  "grMNnzCv2gY",
  "_6DtQkDpcEs",
  "KPsMThlFb8Y",
  "KtlY6ETPyKo",
];

test("masterclass presents all ten modules in order with privacy-enhanced embeds", () => {
  const episodes = [...document.querySelectorAll("article.episode")];
  assert.equal(episodes.length, 10);
  assert.deepEqual(episodes.map((el) => el.id), VIDEO_IDS.map((_, i) => `episode-${i + 1}`));

  const embeds = episodes.map((el) => el.querySelector("iframe")?.getAttribute("src"));
  assert.deepEqual(
    embeds,
    VIDEO_IDS.map((id) => `https://www.youtube-nocookie.com/embed/${id}?rel=0`),
  );
  for (const iframe of document.querySelectorAll("iframe")) {
    assert.ok(iframe.hasAttribute("title"), "every iframe has a title");
    assert.ok(iframe.hasAttribute("allowfullscreen"), "every iframe allows fullscreen");
  }
});

test("every episode has useful expandable notes and timestamp links", () => {
  const episodes = [...document.querySelectorAll("article.episode")];
  for (const [index, episode] of episodes.entries()) {
    const details = episode.querySelector("details.episode-notes");
    assert.ok(details, `episode ${index + 1} has expandable notes`);
    assert.ok(details.querySelector(".notes-tldr")?.textContent.trim().length > 80);
    assert.ok(details.querySelectorAll(".takeaways li").length >= 6);
    assert.ok(details.querySelectorAll("a.timecode").length >= 6);
  }
});

test("Tonbi attribution and source links are prominent", () => {
  assert.ok(masterclass.includes("https://www.youtube.com/@TonbisAIGarage"));
  assert.ok(masterclass.includes("PLmpUb_PWAkDx-VWjh00tVCji794xAa_IX"));
  assert.ok(masterclass.includes("https://x.com/tonbistudio"));
});

test("shared navigation links every hub and uses compact theme icons", () => {
  const repos = JSON.parse(read("data/repos.json"));
  const samples = [
    "index.html",
    "guide/index.html",
    "lists/index.html",
    "reports/index.html",
    "skills/index.html",
    "use-cases/index.html",
    `projects/${repos[0].owner}/${repos[0].repo}.html`,
    "masterclass/index.html",
  ];

  for (const rel of samples) {
    const doc = loadPage(rel);
    for (const href of ["/masterclass/", "/skills/", "/plugins/", "/ecosystem/"]) {
      assert.ok(doc.querySelector(`.mast-nav a[href="${href}"]`), `${rel} nav links ${href}`);
    }
    const toggle = doc.querySelector("#theme-toggle");
    assert.ok(toggle, `${rel} has a theme toggle`);
    assert.equal(toggle.querySelectorAll("svg").length, 2, `${rel} uses two theme icons`);
    assert.equal(toggle.textContent.trim(), "", `${rel} has no visible Light / Dark text`);
  }
});

test("CSP explicitly allows only the privacy-enhanced YouTube frame origin", () => {
  const vercel = JSON.parse(read("vercel.json"));
  const staticHeaders = vercel.headers.find((entry) => entry.source === "/((?!api/).*)");
  const csp = staticHeaders?.headers.find((header) => header.key === "Content-Security-Policy")?.value;
  const frameSrc = csp.split(";").map((directive) => directive.trim()).filter((directive) => directive.startsWith("frame-src"));
  assert.deepEqual(frameSrc, ["frame-src https://www.youtube-nocookie.com"]);
});
