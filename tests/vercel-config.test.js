import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const config = JSON.parse(fs.readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));

// Vercel's path syntax: "{/}?" is an optional slash, "(…)" is a plain group.
const matches = (source, url) => new RegExp(`^${source.replaceAll("{/}?", "/?")}$`).test(url);

function header(url, key) {
  return config.headers
    .filter((rule) => matches(rule.source, url))
    .flatMap((rule) => rule.headers)
    .findLast((item) => item.key === key)?.value;
}

test("renamed pages redirect with and without a trailing slash", () => {
  for (const { source } of config.redirects) {
    const url = source.replace("{/}?", "");
    assert.ok(matches(source, url), source);
    assert.ok(matches(source, `${url}/`), `${source} must end in {/}?`);
  }
});

test("working files are kept out of search; pages and data are not", () => {
  for (const url of ["/drafts/guide-memory.md", "/research/docs/index.md", "/scripts/build-pages.js"]) {
    assert.equal(header(url, "X-Robots-Tag"), "noindex", url);
  }
  for (const url of ["/", "/guide/memory/", "/projects/a/b", "/reports/", "/data/repos.json"]) {
    assert.equal(header(url, "X-Robots-Tag"), undefined, url);
  }
});

test("project pages may play videos hosted on GitHub", () => {
  assert.match(header("/projects/vectorize-io/hindsight", "Content-Security-Policy"), /media-src 'self' https:;/);
});
