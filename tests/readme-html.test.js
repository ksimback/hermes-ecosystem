import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { prepareReadmeHtml, renderReadme } from "../lib/readme-html.js";

const BLOB = "https://github.com/o/r/blob/HEAD";
const RAW = "https://raw.githubusercontent.com/o/r/HEAD";
const render = (markdown) => new JSDOM(renderReadme(markdown, "o", "r")).window.document.body;
const hrefs = (markdown) => [...render(markdown).querySelectorAll("a")].map((a) => a.getAttribute("href"));

test("relative links go to the repo on GitHub, whatever their form", () => {
  assert.deepEqual(
    hrefs('[a](LICENSE) [b](docs/) [c](./flake.nix) [d](/docs/x.md#top) [e](docs/a.md "My title") <a href="docs/my file.md">f</a>'),
    ["LICENSE", "docs/", "flake.nix", "docs/x.md#top", "docs/a.md", "docs/my%20file.md"].map((p) => `${BLOB}/${p}`)
  );
  assert.equal(render('[e](docs/a.md "My title")').querySelector("a").title, "My title");
});

test("absolute links are left alone", () => {
  const urls = ["https://example.com/a", "mailto:a@b.c", "//cdn.example.com/x"];
  assert.deepEqual(hrefs(urls.map((u) => `<a href="${u}">x</a>`).join(" ")), urls);
});

test("relative images and media load from the repo's default branch", () => {
  const body = render([
    '![shot](docs/a.png "Title")',
    '<picture><source srcset="docs/dark.svg 1x, https://example.com/y,w_3.svg 2x"><img src="./docs/light.svg"></picture>',
    '<video src="demo.mp4" poster="/poster.png"></video>',
  ].join("\n\n"));
  assert.deepEqual([...body.querySelectorAll("img")].map((i) => i.getAttribute("src")), [`${RAW}/docs/a.png`, `${RAW}/docs/light.svg`]);
  assert.equal(body.querySelector("img").title, "Title");
  assert.equal(body.querySelector("source").getAttribute("srcset"), `${RAW}/docs/dark.svg 1x, https://example.com/y,w_3.svg 2x`);
  assert.equal(body.querySelector("video").getAttribute("src"), `${RAW}/demo.mp4`);
  assert.equal(body.querySelector("video").getAttribute("poster"), `${RAW}/poster.png`);
});

test("Markdown inside code samples is not rewritten", () => {
  assert.equal(render("```md\n[x](docs/a.md)\n```").querySelector("code").textContent, "[x](docs/a.md)\n");
});

test("a table of contents links to the headings it names", () => {
  const body = render("[Quick start](#quick-start--setup) [Again](#usage-1)\n\n## Quick start & setup\n\n## Usage\n\n## Usage");
  const targets = [...body.querySelectorAll("a")].map((a) => body.querySelector(a.getAttribute("href")));
  assert.deepEqual(targets.map((el) => el?.textContent), ["Quick start & setup", "Usage"]);
  assert.equal(targets[1], [...body.querySelectorAll("h3")].at(-1));
});

test("README ids cannot clash with each other or with the page's own", () => {
  const body = render('<a id="main"></a>\n\n# Main\n\n[up](#main)');
  assert.deepEqual([...body.querySelectorAll("[id]")].map((el) => el.id), ["readme-main"]);
  assert.equal(body.querySelector("a[href]").getAttribute("href"), "#readme-main");
});

test("a README never adds a second h1", () => {
  const body = render('<h1 align="center">Raw</h1>\n\n# Markdown\n\n## Section');
  assert.equal(body.querySelector("h1"), null);
  assert.deepEqual([...body.querySelectorAll("h2")].map((h) => h.textContent), ["Raw", "Markdown"]);
  assert.equal(body.querySelector("h2").getAttribute("align"), "center");
  assert.equal(body.querySelector("h3").textContent, "Section");
});

test("GitHub alerts get a readable label", () => {
  const body = render("> [!WARNING]\n> Back up first.\n\n> plain quote");
  const [alert, plain] = body.querySelectorAll("blockquote");
  assert.equal(alert.textContent.trim(), "Warning: Back up first.");
  assert.equal(alert.querySelector("strong").textContent, "Warning:");
  assert.equal(plain.textContent.trim(), "plain quote");
});

test("scripts, handlers, javascript: links and inline styles are dropped", () => {
  const html = renderReadme('<script>alert(1)</script><img src="x.png" onerror="alert(1)" style="width:1px"><a href="javascript:alert(1)">x</a>', "o", "r");
  assert.doesNotMatch(html, /script|onerror|style=/);
});

test("running it on its own output changes nothing", () => {
  const once = renderReadme('# T\n\n[a](LICENSE) [t](#t)\n\n<h1 id="x">Raw</h1>\n\n> [!TIP]\n> hi\n\n![i](a.png)', "o", "r");
  assert.equal(prepareReadmeHtml(once, "o", "r"), once);
});
