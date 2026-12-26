#!/usr/bin/env node
/**
 * scrape-hermes-docs.js
 *
 * Mirrors every page under https://hermes-agent.nousresearch.com/docs into
 * research/docs/, preserving the URL hierarchy as a directory tree.
 *
 * Idempotent: rewrites a file only when its content changes, and deletes files
 * for pages a complete crawl no longer finds. Skips SKIP_PREFIXES.
 *
 * Usage: node scripts/scrape-hermes-docs.js
 */

import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { parse } from "node-html-parser";
import TurndownService from "turndown";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "research", "docs");

const BASE = "https://hermes-agent.nousresearch.com";
// The docs link to themselves under either domain.
const ORIGINS = [BASE, "https://hermesagent.com"];
// Upstream's page list. It names a few pages that no other page links to.
const PAGE_INDEX = "/docs/llms.txt";
const SKIP_PREFIXES = [
  "/docs/zh-Hans", // Chinese mirror — same content, redundant for KB
  "/docs/ko",      // Korean mirror — same reason; left unfiltered until 2026-05-25 when it pushed chunks.json past GitHub's 100MB limit
  "/docs/api/",    // JSON data endpoints, not docs — skills.json alone (63 MB) pushed chunks-meta.json past GitHub's 100 MB limit on 2026-12-20
  "/docs/assets/", // static assets (images etc.)
  "/docs/llms",    // llms.txt and llms-full.txt — the whole docs site concatenated, duplicating every page here
  "/docs/skills",  // the same Marketplace page as /docs/plugins
];

// A crawl that finds fewer pages than this share of the mirror is treated as an
// upstream outage: nothing is written or deleted.
const MIN_CRAWL_COVERAGE = 2 / 3;

const USER_AGENT = "HermesAtlasBot/1.0 (+https://hermesatlas.com)";

const STRIP_SELECTORS = [
  "nav",
  "footer",
  ".theme-edit-this-page",
  ".theme-edit-meta",
  ".theme-doc-toc-mobile",
  ".theme-doc-toc-desktop",
  ".theme-doc-footer",
  ".theme-doc-footer-edit-meta-row",
  ".theme-doc-footer-tags-row",
  ".theme-last-updated",
  ".theme-doc-version-badge",
  ".pagination-nav",
  "[class*='tableOfContents']",
  "[class*='breadcrumb']",
  "[class*='hash-link']",
];

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
  emDelimiter: "_",
});

// Docusaurus wraps each code line in <span class="token-line"> with no newline
// between them; .textContent collapses to a single line. Walk those wrappers
// and join with \n so the rendered code block keeps its original lines.
function extractCodeText(codeEl) {
  const lineWrappers = codeEl.querySelectorAll(".token-line");
  if (lineWrappers.length > 1) {
    return lineWrappers.map((l) => l.textContent || "").join("\n");
  }
  // Fallback: split on <br> if present
  const html = codeEl.innerHTML || "";
  if (/<br\s*\/?>/i.test(html)) {
    const parts = html.split(/<br\s*\/?>/i).map((p) => parse(p).textContent);
    return parts.join("\n");
  }
  return codeEl.textContent || "";
}

turndown.addRule("fencedCodeBlock", {
  filter: (node) =>
    node.nodeName === "PRE" &&
    node.firstChild &&
    node.firstChild.nodeName === "CODE",
  replacement: (_content, node) => {
    const code = node.firstChild;
    const lang = [code, node, node.parentNode]
      .map((el) => (el.getAttribute("class") || "").match(/\blanguage-(\S+)/)?.[1])
      .find(Boolean) || "";
    const text = extractCodeText(code).replace(/\n+$/, "");
    return `\n\n\`\`\`${lang}\n${text}\n\`\`\`\n\n`;
  },
});

// Upstream returns sporadic 503s that outlast a few seconds; one unrecovered
// page fails the whole mirror run. Exponential backoff (2s..16s, ~30s worst
// case per page) rides those out, and a Retry-After header wins when sent.
const MAX_ATTEMPTS = 5;

async function fetchHtml(urlPath) {
  const url = BASE + urlPath;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let retryAfterMs = 0;
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
        redirect: "follow",
      });
      if (res.status === 404) return null;
      if (!res.ok) {
        retryAfterMs = Math.min(Number(res.headers.get("retry-after")) * 1000 || 0, 60000);
        throw new Error(`HTTP ${res.status}`);
      }
      return await res.text();
    } catch (e) {
      if (attempt === MAX_ATTEMPTS) throw new Error(`fetch ${url}: ${e.message}`);
      const delay = retryAfterMs || 1000 * 2 ** attempt;
      console.warn(`  retry ${attempt}/${MAX_ATTEMPTS - 1} ${urlPath} after ${e.message} (${delay}ms)`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

function shouldSkip(p) {
  if (!p.startsWith("/docs")) return true;
  for (const s of SKIP_PREFIXES) if (p.startsWith(s)) return true;
  return false;
}

export function normalizePath(href) {
  if (!href) return null;
  const clean = href.split("#")[0].split("?")[0];
  if (!clean) return null;
  const origin = ORIGINS.find((o) => clean.startsWith(`${o}/`)) || "";
  const urlPath = clean.slice(origin.length);
  if (!urlPath.startsWith("/")) return null;
  // /docs/x and /docs/x/ are the same page.
  return urlPath.replace(/\/+$/, "") || "/";
}

function pathToFile(p, outDir) {
  let rel = p.replace(/^\/docs\/?/, "") || "index";
  if (!rel.endsWith(".md")) rel += ".md";
  return path.join(outDir, rel);
}

function discoverLinks(html) {
  return parse(html)
    .querySelectorAll("a[href]")
    .map((a) => normalizePath(a.getAttribute("href")))
    .filter(Boolean);
}

// The docs site renders its button labels, heading anchors and pager as text.
export function stripPageChrome(markdown) {
  return markdown
    .replace(/^((?:> ?)*#{1,6} .*?)\s*Copy Anchor Link$/gm, "$1")
    .replace(/^((?:> ?)*#{1,6} )\[\]\(#[^)]*\)/gm, "$1")
    .replace(/^((?:> ?)*#{1,6} )\[(.+)\]\(#[^)]*\)$/gm, "$1$2")
    .replace(/^[> ]*Copy Text\n[> ]*\n(?=[> ]*```)/gm, "")
    .replace(/^Copy MarkdownOpen in AI\n+/m, "")
    .replace(/\n+\[Edit (?:this page )?on GitHub\]\([^)]*\)(?:\s*\[\n+[^\]]*\n(?:Previous|Next) Page\n+\]\([^)]*\))*\s*$/, "");
}

export function extractContent(html, urlPath) {
  const root = parse(html);
  const main =
    root.querySelector("article") ||
    root.querySelector("main") ||
    root.querySelector("#__docusaurus_skipToContent_fallback") ||
    root;

  for (const sel of STRIP_SELECTORS) {
    for (const el of main.querySelectorAll(sel)) el.remove();
  }

  const h1 = main.querySelector("h1");
  const title = h1 ? h1.text.trim().replace(/\s*Copy Anchor Link$/, "") : urlPath;
  // Drop the article's own H1 — we add one synthetically with the source URL,
  // and keeping both produces a duplicate heading.
  if (h1) h1.remove();
  const body = stripPageChrome(turndown.turndown(main.innerHTML)).trim();
  return { title, body };
}

export async function crawl() {
  const pages = new Map();
  const seen = new Set();
  const index = (await fetchHtml(PAGE_INDEX)) || "";
  const indexed = [...index.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => normalizePath(m[1])).filter(Boolean);
  const queue = ["/docs", ...indexed];

  while (queue.length) {
    const p = queue.shift();
    if (seen.has(p) || shouldSkip(p)) continue;
    seen.add(p);

    const html = await fetchHtml(p);
    if (!html) {
      console.log(`  skip ${p} (404)`);
      continue;
    }
    pages.set(p, html);
    queue.push(...discoverLinks(html));
  }

  return pages;
}

/** Make outDir hold exactly the crawled pages. Throws on a partial result. */
export function syncMirror(pages, outDir) {
  const existing = fs.existsSync(outDir)
    ? fs.readdirSync(outDir, { recursive: true }).filter((f) => f.endsWith(".md")).map((f) => path.join(outDir, f))
    : [];
  if (pages.size === 0 || pages.size < existing.length * MIN_CRAWL_COVERAGE) {
    throw new Error(`crawl found ${pages.size} pages but the mirror has ${existing.length}; leaving it unchanged`);
  }

  const counts = { updated: 0, unchanged: 0, skipped: 0, removed: 0 };
  const current = new Set();
  const failed = [];
  for (const [p, html] of pages) {
    const file = pathToFile(p, outDir);
    current.add(file);
    try {
      const { title, body } = extractContent(html, p);
      if (body.length < 50) {
        counts.skipped++;
        continue;
      }
      const content = `# ${title}\n\n**Source:** ${BASE + p}\n\n${body}\n`;
      if (fs.existsSync(file) && fs.readFileSync(file, "utf-8") === content) {
        counts.unchanged++;
        continue;
      }
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
      counts.updated++;
      console.log(`  wrote  ${p}`);
    } catch (e) {
      failed.push(p);
      console.error(`  ERROR  ${p}: ${e.message}`);
    }
  }
  if (failed.length > 0) throw new Error(`could not convert ${failed.length} pages: ${failed.join(", ")}`);

  for (const file of existing) {
    if (current.has(file)) continue;
    fs.rmSync(file);
    counts.removed++;
    console.log(`  removed ${path.relative(outDir, file)}`);
  }
  return counts;
}

async function main() {
  console.log(`Scraping ${BASE}/docs ...`);
  const pages = await crawl();
  console.log(`Discovered ${pages.size} doc pages`);

  const { updated, unchanged, skipped, removed } = syncMirror(pages, OUT_DIR);
  console.log(`\nDone. ${updated} updated, ${unchanged} unchanged, ${skipped} skipped, ${removed} removed.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("Fatal:", err);
    process.exit(1);
  });
}
