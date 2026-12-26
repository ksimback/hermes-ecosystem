import fs from "node:fs";
import path from "node:path";

import { JSDOM } from "jsdom";

export const ROOT = path.resolve(import.meta.dirname, "..");
export const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
export const loadPage = (rel) => new JSDOM(read(rel)).window.document;
export const squash = (text) => text.replace(/\s+/g, " ").trim();

export const jsonLd = (document) =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((s) => JSON.parse(s.textContent));

const redirects = JSON.parse(read("vercel.json")).redirects.map((r) => r.source.replace("{/}?", ""));

/** Site-internal hrefs that neither a file on disk nor a redirect serves. */
export function brokenLinks(document) {
  const paths = Array.from(document.querySelectorAll('a[href^="/"]:not([href^="//"])'), (a) => a.getAttribute("href").split(/[?#]/)[0].replace(/\/$/, ""));
  return [...new Set(paths)].filter((p) =>
    !redirects.includes(p) &&
    ![`${p}/index.html`, `${p}.html`, p].some((file) => fs.existsSync(path.join(ROOT, file))));
}
