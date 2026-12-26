#!/usr/bin/env node
/**
 * build-pages.js
 *
 * Generates the templated half of the site from data/*.json and the GitHub API:
 *   - projects/, lists/, ecosystem/, use-cases/, skills/, plugins/ and
 *     reports/index.html
 *   - sitemap.xml, robots.txt, rss.xml, llms.txt and llms-full.txt
 *   - star counts in data/repos.json
 *
 * It also re-stamps the masthead, footer and version/star/date facts in the
 * hand-authored pages.
 *
 * Usage: GITHUB_TOKEN=... node scripts/build-pages.js
 */

import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";
import { githubHeaders, fetchReadme, fetchAllMetadata } from "../lib/github.js";
import { escapeHtml, formatDate, formatStars, monthYear } from "../lib/format.js";
import { REFRESHED_CONTENT_PATHS, SITE_CHROME_ROOTS } from "../lib/build-artifacts.js";
import { prepareReadmeHtml, renderReadme } from "../lib/readme-html.js";
import { validateSkills, SKILLS_CATEGORY } from "./validate-skills-json.js";
import { validatePlugins } from "./validate-plugins-json.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITE_URL = "https://hermesatlas.com";

// ── Safe external link (http/https only; blocks javascript:, data:, etc.) ──
function safeExternalUrl(url) {
  if (!url || typeof url !== "string") return null;
  return /^https?:\/\//i.test(url.trim()) ? url.trim() : null;
}

// ── Emit JSON-LD with `<` escaped so a `</script>` inside any user-supplied
// string (repo description, summary) can't break out of the block. ──
function ldJson(node) {
  return `<script type="application/ld+json">\n${JSON.stringify(node, null, 2).replace(/</g, "\\u003c")}\n</script>`;
}

// Truncate at a word boundary + ellipsis so meta descriptions and feed blurbs
// don't cut off mid-word ("...these tools e"). Null-safe; returns unchanged if
// already within the limit.
function truncate(str, max) {
  const s = String(str || "");
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + "…";
}

// ── Change-aware page writer ──
// Skips the write when the generated content is byte-identical to what's on
// disk, and records every path that actually changed this build. The sitemap
// uses this set for honest <lastmod> values: changed-this-build pages get
// today, everything else keeps its last real change date from git history.
//
// A page whose only difference is the masthead repo count is left alone too:
// masthead-fetch.js fills in the live count, and rewriting ~400 pages for every
// added project would give each of them a new <lastmod>.
const changedPages = new Set();
const withoutRepoCount = (html) => html.replace(/(<span id="meta-count">)[^<]*/, "$1");
function writePage(absPath, content) {
  const rel = path.relative(ROOT, absPath).split(path.sep).join("/");
  if (fs.existsSync(absPath) && withoutRepoCount(fs.readFileSync(absPath, "utf-8")) === withoutRepoCount(content)) {
    return false;
  }
  fs.writeFileSync(absPath, content, "utf-8");
  changedPages.add(rel);
  return true;
}

// ── Last-commit date per file (one git-log pass, cached) ──
let gitLastmodCache = null;
function gitLastmod(relPath) {
  if (!gitLastmodCache) {
    gitLastmodCache = new Map();
    try {
      const out = execFileSync("git", ["log", "--format=%x01%cs", "--name-only"], {
        cwd: ROOT,
        encoding: "utf-8",
        maxBuffer: 128 * 1024 * 1024,
      });
      let date = null;
      for (const line of out.split("\n")) {
        if (line.charCodeAt(0) === 1) {
          date = line.slice(1).trim();
        } else {
          const f = line.trim();
          if (f && date && !gitLastmodCache.has(f)) gitLastmodCache.set(f, date);
        }
      }
    } catch (e) {
      console.warn("  gitLastmod: git log failed (non-fatal):", e.message);
    }
  }
  return gitLastmodCache.get(relPath) || null;
}

function lastmodFor(relPath) {
  const today = new Date().toISOString().slice(0, 10);
  if (changedPages.has(relPath)) return today;
  return gitLastmod(relPath) || today;
}

// ── Load data ──
function readData(file) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "data", file), "utf-8"));
}

const repos = readData("repos.json");
const lists = readData("lists.json");

// Use-case bundles + the demand-side story corpus they cite. Both are gated by
// scripts/validate-use-cases.js, so by the time the build reads them every
// stack repo exists in repos.json and every evidence id resolves below.
const useCases = readData("use-cases.json");
const userStories = readData("user-stories.json").stories;

// Newest first (ISO dates sort lexicographically).
const reports = readData("reports.json").sort((a, b) => b.date.localeCompare(a.date));

// Skills and Plugins Hub curation, validated at the start of main().
const skillsData = readData("skills.json");
const pluginsData = readData("plugins.json");

// Catalog category presentation (order, display titles, intro lines) for the
// generated /ecosystem/ page. Hand-curated; every category in repos.json must
// have an entry — enforced fail-loud in renderEcosystemPage.
const categories = readData("categories.json");

const latestRelease = readData("latest-release.json");
if (!latestRelease.version || !latestRelease.publishedAt) {
  throw new Error("data/latest-release.json needs a version and a publishedAt date");
}

// ── Build a /api/og image URL (HTML-escape the & separators via escapeHtml on use) ──
function ogImageUrl({ title, subtitle, kind }) {
  // api/og.js clips title and subtitle at the same lengths, mid-word.
  const u = new URLSearchParams({ title: truncate(title, 120), subtitle: truncate(subtitle, 180), kind });
  return `${SITE_URL}/api/og?${u.toString()}`;
}

// ── Map category to list slug ──
const categoryToListSlug = Object.fromEntries(lists.map((list) => [list.filter.category, list.slug]));

// ── Shared favicon (brutalist amber square + H) ──
// Full link block — Google SERP needs a real fetchable icon URL, not a data:URI.
const FAVICON = `<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;

// ── Shared masthead ──
function renderMasthead(activeNav) {
  // Keep this at 10 items. Home is the brand mark, and the newsletter signup
  // is linked from the homepage, so neither is listed here.
  const nav = [
    { href: "/ecosystem/", label: "ecosystem", id: "ecosystem" },
    { href: "/lists/", label: "lists", id: "lists" },
    { href: "/skills/", label: "skills", id: "skills" },
    { href: "/plugins/", label: "plugins", id: "plugins" },
    { href: "/use-cases/", label: "use cases", id: "use-cases" },
    { href: "/guide/", label: "handbook", id: "handbook" },
    { href: "/masterclass/", label: "masterclass", id: "masterclass" },
    { href: "/dev/", label: "dev", id: "dev" },
    { href: "/reports/", label: "reports", id: "reports" },
    { href: "https://github.com/ksimback/hermes-ecosystem", label: "source", id: "source" },
  ];
  const navHtml = nav
    .map(n => `<a href="${n.href}"${n.id === activeNav ? ' class="active"' : ""}>${n.label}</a>`)
    .join("\n    ");
  return `<header class="masthead">
  <a href="/" class="brand" aria-label="Hermes Atlas — home">hermes atlas</a>
  <div class="mast-meta" aria-label="Site metadata">
    <span id="meta-count">${repos.length}·repos</span>
    <span id="meta-version">hermes·${latestRelease.version}</span>
    <a class="mast-star" id="meta-atlas" href="https://github.com/ksimback/hermes-ecosystem" target="_blank" rel="noopener" aria-label="Star Hermes Atlas on GitHub">★ star this repo</a>
  </div>
  <nav class="mast-nav" aria-label="Primary">
    ${navHtml}
  </nav>
  <button id="theme-toggle" class="mast-toggle" aria-label="Toggle light/dark theme" title="Toggle theme">
    <span class="tt-icon tt-light" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2.25M12 19.75V22M4.93 4.93l1.59 1.59M17.48 17.48l1.59 1.59M2 12h2.25M19.75 12H22M4.93 19.07l1.59-1.59M17.48 6.52l1.59-1.59"/></svg>
    </span>
    <span class="tt-icon tt-dark" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false"><path d="M20.2 15.1A8.4 8.4 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"/></svg>
    </span>
  </button>
</header>`;
}

// ── Shared footer ──
// FOOTER_LINKS is also stamped onto hand-authored pages by refreshSiteChrome(),
// so "about" (what the site is, how to submit a project, how to get in touch)
// is a plain link on every page without growing the 10-item nav.
const FOOTER_LINKS = `<div class="fn-left">hermes atlas · curated by <a href="https://github.com/ksimback">ksimback</a> · <a href="/about">about</a> · <a href="https://github.com/ksimback/hermes-ecosystem/issues/new?template=suggest-repo.yml">suggest a repo</a> · <a href="/privacy">privacy</a></div>`;
const PAGE_FOOTER = `<footer class="page-footer">
  ${FOOTER_LINKS}
</footer>`;

// ── Shared page shell ──
// `crumbs` is the trail after "home" as [label, path] pairs; the last one, the
// page itself, has no path. It feeds both the visible trail and the JSON-LD.
function renderPage({ title, desc, url, ogTitle, ogType = "website", ogImage, nav, crumbs, ld, css = [], js = [], afterMain = "" }, main) {
  const trail = [["home", "/"], ...crumbs];
  const breadcrumbLD = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, href], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      ...(href ? { item: `${SITE_URL}${href}` } : {}),
    })),
  };
  const breadcrumb = trail
    .map(([name, href]) => (href ? `<a href="${href}">${escapeHtml(name)}</a>` : escapeHtml(name)))
    .join('<span class="sep">/</span>');
  const stylesheets = ["tokens", "base", "page", ...css]
    .map((name) => `<link rel="stylesheet" href="/assets/css/${name}.css">`)
    .join("\n");
  const scripts = ["theme-toggle", "masthead-fetch", ...js]
    .map((name) => `<script src="/assets/js/${name}.js" defer></script>`)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${escapeHtml(ogTitle)}">
<meta property="og:description" content="${escapeHtml(desc)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Hermes Atlas">
<meta property="og:image" content="${escapeHtml(ogImageUrl({ title: ogTitle, ...ogImage }))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${[breadcrumbLD, ...ld].map(ldJson).join("\n")}
<link rel="alternate" type="application/rss+xml" title="Hermes Atlas — new projects" href="/rss.xml">
${FAVICON}
<script src="/assets/js/theme-init.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap">
${stylesheets}
</head>
<body>

<a class="skip-link" href="#main">Skip to content</a>

${renderMasthead(nav)}

<div class="breadcrumb" aria-label="Breadcrumb">
  ${breadcrumb}
</div>

<main id="main">

${main}

</main>

${afterMain}${PAGE_FOOTER}

${scripts}
<!-- Cloudflare Web Analytics -->
<script defer src="https://static.cloudflareinsights.com/beacon.min.js"
        data-cf-beacon='{"token": "fe0d4d79280b4386b6b0cd99b2d94dbc"}'></script>
<!-- End Cloudflare Web Analytics -->
</body>
</html>`;
}

// Keep the hand-authored surfaces on the same static masthead as generated
// project/list pages. The site deploys plain HTML, so navigation must be in the
// document itself (not injected client-side) for keyboard users and crawlers.
function refreshSiteChrome() {
  const targets = ["index.html", "404.html"];

  const collect = (relDir) => {
    const absDir = path.join(ROOT, relDir);
    if (!fs.existsSync(absDir)) return;
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
      const rel = `${relDir}/${entry.name}`;
      if (entry.isDirectory()) collect(rel);
      else if (entry.name.endsWith(".html")) targets.push(rel);
    }
  };
  for (const relDir of SITE_CHROME_ROOTS) collect(relDir);

  const activeFor = (rel) => {
    if (rel.startsWith("guide/")) return "handbook";
    if (rel.startsWith("masterclass/")) return "masterclass";
    if (rel.startsWith("dev/")) return "dev";
    if (rel.startsWith("reports/")) return "reports";
    return null;
  };

  let refreshed = 0;
  for (const rel of [...new Set(targets)]) {
    const abs = path.join(ROOT, rel);
    const original = fs.readFileSync(abs, "utf-8");
    if (!/<header class="masthead">/.test(original)) continue;
    const next = original
      .replace(/<header class="masthead">[\s\S]*?<\/header>/, renderMasthead(activeFor(rel)))
      .replace(/<div class="fn-left">hermes atlas · curated by[\s\S]*?<\/div>/, FOOTER_LINKS);
    if (next !== original && writePage(abs, next)) refreshed++;
  }
  console.log(`  refreshed shared masthead + footer on ${refreshed} hand-authored page(s)`);
}

// ── GEO: category → schema.org applicationCategory ──
const CATEGORY_TO_SCHEMA_APP = {
  "Core & Official": "DeveloperApplication",
  "Workspaces & GUIs": "DesktopEnhancementApplication",
  "Memory & Context": "UtilitiesApplication",
  "Skills & Skill Registries": "DeveloperApplication",
  "Plugins & Extensions": "DeveloperApplication",
  "Integrations & Bridges": "CommunicationApplication",
  "Multi-Agent & Orchestration": "DeveloperApplication",
  "Developer Tools": "DeveloperApplication",
  "Deployment & Infra": "DeveloperApplication",
  "Domain Applications": "BusinessApplication",
  "Guides & Docs": "ReferenceApplication",
  "Forks & Derivatives": "DeveloperApplication",
};

// ── GEO: SoftwareApplication JSON-LD for a project page ──
function softwareApplicationLD(repo, meta, summary) {
  const canonicalUrl = `${SITE_URL}/projects/${repo.owner}/${repo.repo}`;
  const appCategory = CATEGORY_TO_SCHEMA_APP[repo.category] || "DeveloperApplication";
  const license = meta.license && meta.license !== "NOASSERTION" && /^[A-Za-z0-9][\w\-.+]*$/.test(meta.license)
    ? `https://spdx.org/licenses/${meta.license}.html`
    : null;

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": canonicalUrl + "#software",
    name: repo.name || repo.repo,
    description: truncate(summary?.summary || meta.description, 500),
    url: canonicalUrl,
    codeRepository: repo.url,
    applicationCategory: appCategory,
    ...(meta.language ? { programmingLanguage: meta.language } : {}),
    ...(license ? { license } : {}),
    author: { name: repo.owner, url: `https://github.com/${repo.owner}` },
    ...(meta.pushedAt ? { dateModified: new Date(meta.pushedAt).toISOString() } : {}),
    ...(repo.stars > 0 ? {
      interactionStatistic: {
        "@type": "InteractionCounter",
        interactionType: { "@type": "LikeAction" },
        userInteractionCount: repo.stars,
      },
    } : {}),
    isPartOf: { "@id": "https://hermesatlas.com/#website" },
  };
}

// ── GEO: CollectionPage + ItemList JSON-LD ──
function collectionPageLD({ url, name, description, items, ordered = false, dateModified }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": url,
    name,
    description,
    url,
    isPartOf: { "@id": "https://hermesatlas.com/#website" },
    ...(dateModified ? { dateModified } : {}),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      ...(ordered ? { itemListOrder: "https://schema.org/ItemListOrderDescending" } : {}),
      itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
    },
  };
}

function projectListItem(r) {
  return { url: `${SITE_URL}/projects/${r.owner}/${r.repo}`, name: `${r.owner}/${r.repo}` };
}

// ── GEO: FAQPage JSON-LD ──
function faqPageLD(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

// ── GEO: explicit multi-bot robots.txt with wildcard default closer ──
function buildRobotsTxt() {
  const aiBots = [
    "GPTBot", "ChatGPT-User", "OAI-SearchBot",
    "ClaudeBot", "anthropic-ai", "Claude-User", "Claude-SearchBot", "Claude-Web",
    "Google-Extended", "Googlebot", "Googlebot-News", "Googlebot-Image",
    "PerplexityBot", "Perplexity-User",
    "Applebot", "Applebot-Extended",
    "Bingbot",
    "Meta-ExternalAgent", "Meta-ExternalFetcher", "FacebookBot",
    "Amazonbot",
    "cohere-ai", "cohere-training-data-crawler",
    "MistralAI-User",
    "Bytespider",
    "DuckAssistBot", "DuckDuckBot",
    "YouBot",
  ];
  const stanzas = aiBots.map((bot) => `User-agent: ${bot}\nAllow: /`).join("\n\n");
  return `# Hermes Atlas — robots.txt
# Explicit welcome to AI crawlers and search-engine bots.
# The wildcard default below covers every other agent.

${stanzas}

User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

// ── GEO: strip HTML to readable plain-text for llms-full.txt ingestion ──
function stripHtmlToText(html) {
  return html
    .replace(/<head[\s\S]*?<\/head>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]+(?=\r?\n)/g, "")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim();
}

// ── GEO: derive addedAt (first-seen commit date) for each repo via git log ──
// Walks the full history of data/repos.json, records the earliest commit that
// contained each {owner, repo} pair. One `git cat-file --batch` process reads
// every version: there are over a thousand.
function computeAddedDates() {
  const dates = {};
  try {
    const git = (args, options) => execFileSync("git", args, { cwd: ROOT, maxBuffer: Infinity, ...options });
    const commits = git(["log", "--reverse", "--format=%H %cI", "--", "data/repos.json"], { encoding: "utf-8" })
      .trim().split("\n").filter(Boolean).map((line) => line.split(" "));
    const versions = git(["cat-file", "--batch"], {
      input: commits.map(([hash]) => `${hash}:data/repos.json\n`).join(""),
    });

    let offset = 0;
    for (const [, date] of commits) {
      // "<sha> blob <size>\n<content>\n", or "<name> missing\n" for a commit
      // that deleted the file.
      const headerEnd = versions.indexOf("\n", offset);
      const size = Number(versions.toString("utf-8", offset, headerEnd).split(" ")[2] || -1);
      const body = versions.toString("utf-8", headerEnd + 1, headerEnd + 1 + Math.max(size, 0));
      offset = headerEnd + size + 2;

      let snapshot;
      try {
        snapshot = JSON.parse(body);
      } catch {
        continue;
      }
      for (const r of snapshot) dates[`${r.owner}/${r.repo}`] ??= date;
    }
  } catch (e) {
    console.warn("  computeAddedDates failed (non-fatal):", e.message);
  }
  return dates;
}

// ── GEO: RSS 2.0 feed of the 30 most recently added repos ──
function generateRssFeed(repos, addedDates, summaries) {
  const now = new Date().toUTCString();
  const withDates = repos
    .map((r) => {
      const key = `${r.owner}/${r.repo}`;
      return {
        ...r,
        key,
        addedAt: addedDates[key] || null,
      };
    })
    .filter((r) => r.addedAt)
    .sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt))
    .slice(0, 30);

  const items = withDates
    .map((r) => {
      const summary = summaries[r.key]?.summary;
      const blurb = summary || r.description || "";
      const url = `${SITE_URL}/projects/${r.owner}/${r.repo}`;
      const pubDate = new Date(r.addedAt).toUTCString();
      return `    <item>
      <title>${escapeHtml(r.name || r.repo)} (${escapeHtml(r.category)})</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeHtml(r.category)}</category>
      <description>${escapeHtml(truncate(blurb, 500))}</description>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Hermes Atlas — new projects</title>
    <link>${SITE_URL}/</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Newly added community-built tools, skills, plugins, and integrations for Nous Research's Hermes Agent. Updated daily.</description>
    <language>en</language>
    <lastBuildDate>${now}</lastBuildDate>
    <generator>hermesatlas.com/scripts/build-pages.js</generator>
${items}
  </channel>
</rss>
`;
}

// Not `repo.official`: that is also set on Hindsight and Honcho, which other
// organisations maintain.
const isNousProject = (repo) => repo.owner === "NousResearch";

// ── GEO: write llms.txt (concise index) + llms-full.txt (full bundle) ──
function writeLlmsFiles(summaries) {
  const today = new Date().toISOString().slice(0, 10);
  const sorted = repos.slice().sort((a, b) => (b.stars || 0) - (a.stars || 0));
  const topProjects = sorted.slice(0, 15);
  const categoryCount = new Set(repos.map((r) => r.category)).size;

  // ── llms.txt ──
  const llmsTxt = `# Hermes Atlas

> The decision layer for Hermes Agent by Nous Research — install guidance, mode and skill picks, and a community-curated catalog of ${repos.length}+ tools, skills, plugins, and integrations with live GitHub data and AI-generated summaries. Updated daily. As of ${today}.

Hermes Atlas tracks every open-source project in the Hermes Agent ecosystem across ${categoryCount} categories. Each project has a dedicated page with a prose summary, live star count, README, and category metadata. The full catalog is also available as JSON at ${SITE_URL}/data/repos.json for programmatic access.

## About
- [About Hermes Atlas](${SITE_URL}/about): What the site is and who it's for, what gets listed (projects built for or integrated with Hermes Agent), how the data stays current, how to submit a project (free), and how to get in touch.

## Guide
- [Beginner's Guide to Hermes Agent](${SITE_URL}/guide/): Install, pick a model, ship your first workflow, with the best community tool for every step.
- [Install Hermes Agent](${SITE_URL}/guide/install/): Step-by-step install for every platform, with troubleshooting.
- [Install on Windows 10/11](${SITE_URL}/guide/install/windows/): Native PowerShell (Tier 1, no admin), the Desktop installer, or WSL2 — with the official guidance on which to pick.
- [Install on macOS](${SITE_URL}/guide/install/macos/): Desktop installer (Apple Silicon) or curl one-liner; Intel Macs use the curl installer, brew installs are unsupported.
- [Install on Linux](${SITE_URL}/guide/install/linux/): Ubuntu, Debian, Fedora, Arch — plus the headless server and systemd service-user recipe.
- [Install on a Raspberry Pi](${SITE_URL}/guide/install/raspberry-pi/): Pi 4/5 with a 64-bit OS — direct install or the official aarch64 Docker image.
- [Install on a VPS](${SITE_URL}/guide/install/vps/): The always-on server setup — sizing, Docker vs direct, and the mandatory-auth security guidance.
- [The Hermes Agent Memory Guidebook](${SITE_URL}/guide/memory/): Kevin Simback's guide to native memory, MemoryProviders, and community memory plug-ins.
- [How to Run Hermes Agent: Desktop vs CLI vs Docker/VPS vs Bot Gateway](${SITE_URL}/guide/modes/): Every way to run Hermes compared — front-ends share state; the real decision is where the agent lives.
- [Hermes Mobile: your agent, away from your desk](${SITE_URL}/guide/mobile/): Official beta access, Cloud and self-hosted backends, mobile features and safe workflows.
- [Hermes Desktop: The Complete Guide](${SITE_URL}/guide/desktop/): Install on macOS/Windows/Linux, desktop-only features, plugins, remote/VPS connections, and known rough edges.
- [Hermes Agent Plugins: What They Are, When You Need One, and Why Yours Won't Load](${SITE_URL}/guide/plugins/): Plugin vs skill vs MCP server, the official catalog and its tiers, install and enable, a won't-load checklist, and plugin safety.
- [Hermes Agent vs. Claude Code](${SITE_URL}/guide/vs-claude-code/): Feature-by-feature comparison for choosing between the two.

## Masterclass
- [Tonbi's Hermes Agent Masterclass](${SITE_URL}/masterclass/): Ten video modules covering setup, deployment, memory, skills, models, tools, automation, subagents, profiles, Kanban, and security, with transcript-derived field notes and timestamp links.

## Dev Tutorial
A hands-on developer tutorial for building on the Hermes Agent codebase, written for agentic developers (no CS degree assumed). Seven modules plus reference sheets.
- [Build on Hermes Agent (index)](${SITE_URL}/dev/): The tutorial hub — 7 modules from mental model to shipping your own extension.
- [What Hermes Agent actually is](${SITE_URL}/dev/what-is-hermes-agent): The mental model — an agent is a loop, not a chatbot.
- [The agent loop](${SITE_URL}/dev/agent-loop): Tracing one message through think → call tool → see result → repeat.
- [Tools & toolsets](${SITE_URL}/dev/tools-and-toolsets): What a tool is, the self-registering registry, and the approval safety model.
- [Skills — the self-improvement loop](${SITE_URL}/dev/skills): Author a Markdown skill by hand; how the agent improves its own.
- [Memory & cross-session recall](${SITE_URL}/dev/memory): MEMORY.md, the user profile, FTS5 session search, pluggable backends.
- [MCP, the gateway & cron](${SITE_URL}/dev/mcp-gateway-cron): More tools (MCP), more places (gateway), more time (cron).
- [Building on Hermes](${SITE_URL}/dev/building-on-hermes): The Footprint Ladder, embedding the agent as a Python library, subagents.
- [Glossary](${SITE_URL}/dev/glossary): Plain-English definitions of every Hermes term.
- [Codebase map & cheat sheet](${SITE_URL}/dev/codebase-map): Where to edit X — key files, the ~/.hermes data dir, and commands.
- [Skill authoring template](${SITE_URL}/dev/skill-template): A copy-paste SKILL.md with annotated frontmatter.

## Ecosystem Catalog
- [The full ecosystem catalog](${SITE_URL}/ecosystem/): All ${repos.length} tracked projects across ${categoryCount} categories on one page, with live GitHub data.

## Top Projects
${topProjects.map((r) => `- [${r.owner}/${r.repo}](${SITE_URL}/projects/${r.owner}/${r.repo}): ${r.description} (${(r.stars || 0).toLocaleString()} stars${r.official ? ", official" : ""})`).join("\n")}

## Curated Lists
${lists.map((l) => `- [${l.title}](${SITE_URL}/lists/${l.slug}): ${truncate(l.description, 180)}`).join("\n")}

## Skills
The decision layer over the ${SKILLS_CATEGORY} category: hand-picked groups, one top pick each, install command read from the project's own README, and a verdict per entry. ${skillsData.skills.length} curated entries across ${skillsData.useCases.length} use cases. Updated ${skillsData.updatedAt}, tested against Hermes ${skillsData.testedAgainst}.
- [Hermes Skills Hub](${SITE_URL}/skills/): Every curated pick, the top pick per use case, and the full ${repos.filter((r) => r.category === SKILLS_CATEGORY).length}-project skills catalog.
${skillsData.useCases.map((g) => `- [${g.title}](${SITE_URL}/skills/for-${g.slug}): ${g.intent}`).join("\n")}

## Plugins
A short list of official-catalog Hermes plugins worth running, grouped by job: catalog installs only (reviewed, pinned to a commit), tier shown as provenance, a verdict and caveats per pick. ${pluginsData.plugins.length} picks across ${pluginsData.useCases.length} use cases, from a catalog of ${pluginsData.catalogEntries} entries checked ${pluginsData.catalogCheckedAt}.${pluginsData.testedAgainst ? ` Tested against Hermes ${pluginsData.testedAgainst}.` : " Not install-tested by the Atlas."}
- [Hermes Plugins Hub](${SITE_URL}/plugins/): Every curated pick by use case, the top pick per group, and what we skip.

## Use Cases
Cross-category repo bundles for a specific buildable outcome ("I want to build X"), each with a rationale and links to real community posts that prove people ship it.
- [Use cases index](${SITE_URL}/use-cases/): All ${useCases.length} use-case bundles.
${useCases.map((uc) => `- [${uc.title}](${SITE_URL}/use-cases/${uc.slug}): ${uc.intent} — ${uc.stack.map((s) => `${s.owner}/${s.repo}`).join(", ")}`).join("\n")}

## Data
- [Full catalog JSON](${SITE_URL}/data/repos.json): Machine-readable catalog of every tracked project.
- [AI-generated summaries](${SITE_URL}/data/summaries.json): Prose summary + highlights for each project.
- [Per-list summaries](${SITE_URL}/data/list-summaries.json): Curated prose for each list-page project.
- [Use-case bundles JSON](${SITE_URL}/data/use-cases.json): Machine-readable "I want to build X" → repo stack mappings.
- [Community story corpus](${SITE_URL}/data/user-stories.json): Mirror of Nous Research's Hermes Agent user-stories corpus (MIT), cited as evidence on use-case pages.
- [Full context bundle](${SITE_URL}/llms-full.txt): Concatenated content of every guide, report, and summary for direct LLM ingestion.
- [Sitemap](${SITE_URL}/sitemap.xml): All URLs with last-modified dates.

## Reports
- [Reports index](${SITE_URL}/reports/): Quarterly community reports on the Hermes Agent ecosystem.
${reports.map((r) => `- [${r.title}](${SITE_URL}/reports/${r.slug}): ${r.summary}`).join("\n")}

## Optional
- [Privacy policy](${SITE_URL}/privacy): How the site handles visitor data.
- [GitHub source](https://github.com/ksimback/hermes-ecosystem): The repo backing this site.
`;

  fs.writeFileSync(path.join(ROOT, "llms.txt"), llmsTxt, "utf-8");
  console.log(`  llms.txt (${Buffer.byteLength(llmsTxt, "utf-8")} bytes)`);

  // ── llms-full.txt ──
  const sections = [];

  sections.push(`# Hermes Atlas — Full Context Bundle

> Complete content of hermesatlas.com as of ${today}. Concatenated from guide pages, ecosystem overview, the quarterly reports, and project summaries. Canonical URLs preserved throughout.

This file is the companion to ${SITE_URL}/llms.txt (the concise index).`);

  sections.push(`# ECOSYSTEM\n\n${fs.readFileSync(path.join(ROOT, "ECOSYSTEM.md"), "utf-8")}`);

  for (const [dir, file, title, urlPath] of [
    ["drafts", "handbook-hub.md", "The Hermes Handbook", "guide/"],
    ["drafts", "handbook-vs-claude-code.md", "Hermes vs Claude Code", "guide/vs-claude-code/"],
    ["guide/install", "index.html", "Install Hermes Agent", "guide/install/"],
    ["drafts", "guide-install-windows.md", "Install Hermes Agent on Windows 10/11", "guide/install/windows/"],
    ["drafts", "guide-install-macos.md", "Install Hermes Agent on macOS", "guide/install/macos/"],
    ["drafts", "guide-install-linux.md", "Install Hermes Agent on Linux", "guide/install/linux/"],
    ["drafts", "guide-install-raspberry-pi.md", "Install Hermes Agent on a Raspberry Pi", "guide/install/raspberry-pi/"],
    ["drafts", "guide-install-vps.md", "Install Hermes Agent on a VPS", "guide/install/vps/"],
    ["drafts", "guide-memory.md", "The Hermes Agent Memory Guidebook", "guide/memory/"],
    ["drafts", "guide-modes.md", "How to Run Hermes Agent", "guide/modes/"],
    ["drafts", "guide-mobile.md", "Hermes Mobile", "guide/mobile/"],
    ["drafts", "guide-desktop.md", "Hermes Desktop: The Complete Guide", "guide/desktop/"],
    ["drafts", "guide-plugins.md", "Hermes Agent Plugins", "guide/plugins/"],
    ["masterclass", "index.html", "Tonbi's Hermes Agent Masterclass", "masterclass/"],
  ]) {
    const source = fs.readFileSync(path.join(ROOT, dir, file), "utf-8");
    const text = file.endsWith(".html") ? stripHtmlToText(source) : source;
    sections.push(`# ${title} (/${urlPath})\n\nCanonical URL: ${SITE_URL}/${urlPath}\n\n${text}`);
  }

  for (const report of reports) {
    const html = fs.readFileSync(path.join(ROOT, "reports", `${report.slug}.html`), "utf-8");
    sections.push(`# ${report.title}\n\nCanonical URL: ${SITE_URL}/reports/${report.slug}\n\n${stripHtmlToText(html)}`);
  }

  const skillLines = skillsData.useCases.map((group) => {
    const members = skillsData.skills.filter((s) => s.useCases.includes(group.slug));
    const body = members
      .map((s) => [
        `- ${s.owner}/${s.repo} (${s.type})${s.topPick ? " — TOP PICK" : ""}: ${s.verdict}`,
        s.install ? `  Install: ${s.install}` : null,
        s.compatibility ? `  Compatibility: ${s.compatibility}` : null,
        `  URL: ${SITE_URL}/projects/${s.owner}/${s.repo}`,
      ].filter(Boolean).join("\n"))
      .join("\n");
    return `## ${group.title}\n\nCanonical URL: ${SITE_URL}/skills/for-${group.slug}\n\n${group.intent}\n\n${group.description}\n\n${body}`;
  });
  sections.push(
    `# Skills Hub (/skills/)\n\nCanonical URL: ${SITE_URL}/skills/\n\n` +
    `Hand-curated judgment layer over the ${SKILLS_CATEGORY} category. Updated ${skillsData.updatedAt}, tested against Hermes ${skillsData.testedAgainst}.\n\n` +
    skillLines.join("\n\n")
  );

  const pluginLines = pluginsData.useCases.map((group) => {
    const members = pluginsData.plugins.filter((p) => p.useCases.includes(group.slug));
    const body = members
      .map((p) => [
        `- ${p.title} (${p.name}; ${p.tier}, ${p.shelf})${p.topPick ? " — TOP PICK" : ""}: ${p.verdict}`,
        p.caveat ? `  Caveat: ${p.caveat}` : null,
        `  Install: ${p.install}`,
        p.requiresHermes ? `  Requires Hermes: ${p.requiresHermes}` : null,
        `  GitHub: https://github.com/${p.repo}`,
      ].filter(Boolean).join("\n"))
      .join("\n");
    return `## ${group.title}\n\n${group.intent}\n\n${group.description}\n\n${body}`;
  });
  const tested = pluginsData.testedAgainst
    ? `Tested against Hermes ${pluginsData.testedAgainst}.${pluginsData.testNote ? ` ${pluginsData.testNote}` : ""}`
    : "The Atlas has not install-tested these.";
  sections.push(
    `# Plugins Hub (/plugins/)\n\nCanonical URL: ${SITE_URL}/plugins/\n\n` +
    `Hand-curated short list of official-catalog Hermes plugins worth running, by job. The official catalog lists ${pluginsData.catalogEntries} plugins (checked ${pluginsData.catalogCheckedAt}). Only catalog entries are picked (reviewed, pinned to a commit); tier is provenance, not an audit. ${tested} Memory providers are deliberately excluded — see ${SITE_URL}/guide/memory/.\n\n` +
    pluginLines.join("\n\n") +
    `\n\n## What we skip\n\n${pluginsData.skipped.map((x) => `- ${x}`).join("\n")}`
  );

  sections.push(`# Project Catalog (${repos.length} projects)`);
  for (const repo of sorted) {
    const key = `${repo.owner}/${repo.repo}`;
    const sum = summaries[key];
    const body = [
      `URL: ${SITE_URL}/projects/${repo.owner}/${repo.repo}`,
      `GitHub: ${repo.url}`,
      `Category: ${repo.category}`,
      `Stars: ${(repo.stars || 0).toLocaleString()}`,
      isNousProject(repo) ? "Official: Yes (maintained by Nous Research)" : null,
      repo.description,
    ].filter(Boolean).join("\n");

    let summarySection = "";
    if (sum?.summary) {
      summarySection = `\n\n${sum.summary}`;
      if (sum.highlights?.length) {
        summarySection += `\n\nHighlights:\n${sum.highlights.map((h) => `- ${h}`).join("\n")}`;
      }
    }

    sections.push(`## ${key}\n\n${body}${summarySection}`);
  }

  const llmsFull = sections.join("\n\n---\n\n") + "\n";
  const fullBytes = Buffer.byteLength(llmsFull, "utf-8");

  if (fullBytes > 1_000_000) {
    throw new Error(`llms-full.txt exceeded 1 MB limit (${fullBytes} bytes). Prune content or raise the cap after auditing impact.`);
  }

  fs.writeFileSync(path.join(ROOT, "llms-full.txt"), llmsFull, "utf-8");
  console.log(`  llms-full.txt (${fullBytes} bytes)`);
}

// ── Project page template ──
function renderProjectPage(repo, meta, readmeHtml, relatedRepos, summary, handbookMention, skillEntry) {
  // Owner-qualified title: several catalog entries share a bare repo name
  // (hermes-desktop, hermes-webui, ...) — without the owner the pairs emit
  // byte-identical <title> tags on different URLs, a duplicate-content signal.
  const titleName = repo.name.includes("/") ? repo.name : `${repo.owner}/${repo.name}`;
  const canonicalUrl = `${SITE_URL}/projects/${repo.owner}/${repo.repo}`;
  const category = repo.category.toLowerCase();
  const listSlug = categoryToListSlug[repo.category];
  const categoryPath = listSlug ? `/lists/${listSlug}` : `/ecosystem/#${categoryAnchor(repo.category)}`;

  const relatedHtml = relatedRepos
    .map((r) => `<a class="related-row" href="/projects/${r.owner}/${r.repo}">
        <div class="stars">★ ${formatStars(r.stars)}</div>
        <div class="name"><span class="org">${escapeHtml(r.owner)} /</span> ${escapeHtml(r.repo)}</div>
      </a>`)
    .join("\n      ");

  return renderPage({
    title: `${titleName} — Hermes Agent ${repo.category} | Hermes Atlas`,
    // Prefer the AI summary for the meta description: it's always English prose
    // (GitHub descriptions can be non-English) and richer than one-line taglines.
    desc: truncate(summary?.summary || meta.description || repo.description, 160),
    url: canonicalUrl,
    ogTitle: `${titleName} — Hermes Atlas`,
    ogType: "article",
    ogImage: {
      title: repo.name,
      subtitle: meta.description || repo.description,
      kind: "project · " + category.split("&")[0].trim(),
    },
    nav: "ecosystem",
    crumbs: [[category, categoryPath], [repo.repo.toLowerCase()]],
    ld: [softwareApplicationLD(repo, meta, summary)],
  }, `<section class="project">
  <h1 class="project-name">
    <span class="org">${escapeHtml(repo.owner)}</span><span class="slash">/</span>${escapeHtml(repo.repo)}${repo.official ? ' <span class="repo-flag">official</span>' : ""}
  </h1>
  <p class="project-desc">${escapeHtml(meta.description || repo.description)}</p>

  <div class="meta-row">
    <span class="stars">★ ${formatStars(repo.stars)}</span>
    ${meta.language ? `<span><span class="meta-label">lang</span>${escapeHtml(meta.language)}</span>` : ""}
    ${meta.license && meta.license !== "NOASSERTION" ? `<span><span class="meta-label">license</span>${escapeHtml(meta.license)}</span>` : ""}
    ${isNousProject(repo) ? '<span><span class="meta-label">maintainer</span>Nous Research</span>' : ""}
    ${meta.pushedAt ? `<span><span class="meta-label">updated</span>${new Date(meta.pushedAt).toISOString().slice(0, 10)}</span>` : ""}
  </div>

  <div class="actions">
    <a href="${escapeHtml(safeExternalUrl(repo.url) || "#")}" target="_blank" rel="noopener" class="btn-primary">view on github →</a>
    ${safeExternalUrl(meta.homepage) ? `<a href="${escapeHtml(safeExternalUrl(meta.homepage))}" target="_blank" rel="noopener" class="btn-secondary">homepage</a>` : ""}
  </div>
</section>

${skillEntry ? `
<aside class="install-box" aria-label="How to install this skill">
  <div class="ib-label">install<span class="ib-type">${escapeHtml(skillEntry.type)}</span></div>
  ${skillEntry.install ? `<code class="ib-cmd">${escapeHtml(skillEntry.install)}</code>` : ""}
  ${skillEntry.compatibility ? `<p class="ib-compat">${escapeHtml(skillEntry.compatibility)}</p>` : ""}
  <p class="ib-verdict">${escapeHtml(skillEntry.verdict)}</p>
  <a class="ib-more" href="/skills/">more picks → the skills hub</a>
</aside>` : ""}

${handbookMention ? `
<aside class="handbook-mention" aria-label="Mentioned in the Hermes Handbook">
  <div class="hm-label">mentioned in</div>
  <a class="hm-link" href="/guide/${handbookMention.chapter || ""}"><strong>The Hermes Handbook</strong> — beginner's guide →</a>
  <p class="hm-context">${escapeHtml(handbookMention.context)}</p>
</aside>` : ""}

${summary ? `
<section class="project-summary">
  <div class="section-label">overview</div>
  <div>
    <p class="summary-text">${escapeHtml(summary.summary)}</p>
    <ul class="summary-highlights">
      ${summary.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join("\n      ")}
    </ul>
  </div>
</section>` : ""}



<details class="readme-details"${summary ? "" : " open"}>
  <summary class="readme-toggle">${summary ? "full readme from github" : "readme"}</summary>
  <section class="readme" data-nosnippet>
    ${readmeHtml || '<div class="no-readme">This project doesn\'t have a README yet. <a href="' + escapeHtml(repo.url) + '" target="_blank">Visit GitHub</a> for more details.</div>'}
  </section>
</details>

<aside class="related" aria-label="Related repos">
  <div>
    <div class="section-label">more in ${escapeHtml(category)}</div>
    <div class="section-sub">other repos in this category, ranked by stars.</div>
  </div>
  <div>
    <div class="related-list">
      ${relatedHtml}
    </div>
    ${listSlug ? `<p class="list-link"><a href="/lists/${listSlug}">see all ${escapeHtml(category)} →</a></p>` : ""}
  </div>
</aside>`);
}

// ── Ranked repo row, shared by the list pages and the skills hub catalog ──
function renderRankedRepoRow(r, i) {
  return `<a class="list-row" href="/projects/${r.owner}/${r.repo}">
    <div class="list-rank">${String(i + 1).padStart(2, "0")}</div>
    <div class="list-cell-body">
      <div class="list-cell-name"><span class="org">${escapeHtml(r.owner)} /</span> ${escapeHtml(r.repo)}${r.official ? ' <span class="repo-flag">official</span>' : ""}</div>
      <div class="list-cell-desc">${escapeHtml(truncate(r.meta?.description || r.description, 140))}</div>
    </div>
    <div class="list-cell-stars">★ ${formatStars(r.stars)}</div>
  </a>`;
}

function renderListPage(list, matchedRepos, listSummaryEntries) {
  const canonicalUrl = `${SITE_URL}/lists/${list.slug}`;

  const sorted = matchedRepos.slice().sort((a, b) => b.stars - a.stars);

  const repoRows = sorted.map(renderRankedRepoRow).join("\n  ");

  const hasListicle = listSummaryEntries && Object.keys(listSummaryEntries).length > 0;
  const listicleHtml = hasListicle ? `
<section class="listicle" aria-label="Per-project breakdown">
  <div class="section-label">breakdown</div>
  <div class="listicle-entries">
    ${sorted
      .map(r => {
        const key = `${r.owner}/${r.repo}`;
        const entry = listSummaryEntries[key];
        if (!entry) return "";
        return `<article class="listicle-entry">
      <h3><a href="/projects/${r.owner}/${r.repo}">${escapeHtml(r.owner)} / ${escapeHtml(r.repo)}</a></h3>
      <p>${escapeHtml(entry)}</p>
    </article>`;
      })
      .filter(Boolean)
      .join("\n    ")}
  </div>
</section>` : "";

  const collectionLD = collectionPageLD({
    url: canonicalUrl,
    name: list.title,
    description: list.description,
    ordered: true,
    items: sorted.map(projectListItem),
  });

  return renderPage({
    title: `${list.title} | Hermes Atlas`,
    desc: truncate(list.description, 160),
    url: canonicalUrl,
    ogTitle: list.title,
    ogImage: { subtitle: list.description, kind: "list" },
    nav: "lists",
    crumbs: [["lists", "/lists/"], [list.slug]],
    ld: [collectionLD],
  }, `<section class="list-page">
  <h1 class="list-title">${escapeHtml(list.title)}</h1>
  <p class="list-intro">${escapeHtml(list.description)}</p>
  ${list.slug === "best-memory-providers" ? '<p class="list-intro">For the architecture behind these tools, read <a href="/guide/memory/">The Hermes Agent Memory Guidebook</a>.</p>' : ""}
  ${list.slug === "top-skills" ? '<p class="list-intro">This page ranks the whole category by stars. For picks by what you\'re trying to do — with install commands, compatibility notes, and a verdict per skill — see the <a href="/skills/">Hermes Skills Hub</a>.</p>' : ""}
</section>

<div class="list-table" aria-label="Ranked list">
  <div class="list-table-head">
    <div>#</div>
    <div>project</div>
    <div class="text-right">stars</div>
  </div>
  ${repoRows}
</div>
${listicleHtml}

<div class="back-link"><a href="/">← back home</a></div>`);
}

// ── Lists index (/lists/) ──
// The hub for the directory-intent queries the list pages target.
function renderListsIndex(lists, repos) {
  const desc = "Curated lists of the best Hermes Agent skills, memory providers, workspaces & GUIs, deployment options, developer tools, and multi-agent frameworks.";
  const canonicalUrl = `${SITE_URL}/lists/`;

  const countFor = (list) =>
    repos.filter((r) => r.category === list.filter.category).length;

  const collectionLD = collectionPageLD({
    url: canonicalUrl,
    name: "Curated Lists — Hermes Agent tools by use case",
    description: desc,
    items: lists.map((l) => ({ url: `${SITE_URL}/lists/${l.slug}`, name: l.title })),
  });

  const listRows = lists.map((l, i) => {
    const rank = String(i + 1).padStart(2, "0");
    const count = countFor(l);
    return `<a class="list-row" href="/lists/${escapeHtml(l.slug)}">
    <div class="list-rank">${rank}</div>
    <div class="list-cell-body">
      <div class="list-cell-name">${escapeHtml(l.title)}</div>
      <div class="list-cell-desc">${escapeHtml(truncate(l.description, 140))}</div>
    </div>
    <div class="list-cell-stars">${count} projects</div>
  </a>`;
  }).join("\n  ");

  return renderPage({
    title: "Curated Lists — the best Hermes Agent tools by use case | Hermes Atlas",
    desc,
    url: canonicalUrl,
    ogTitle: "Curated Lists — Hermes Atlas",
    ogImage: { subtitle: "The best Hermes Agent tools by use case, ranked by GitHub stars.", kind: "lists" },
    nav: "lists",
    crumbs: [["lists"]],
    ld: [collectionLD],
  }, `<section class="list-page">
  <h1 class="list-title">Curated Lists</h1>
  <p class="list-intro">The best Hermes Agent tools by use case — skills, memory providers, workspaces &amp; GUIs, deployment options, developer tools, and multi-agent frameworks. Every list is ranked by GitHub stars and refreshed with live data.</p>
</section>

<div class="list-table" aria-label="Curated lists">
  <div class="list-table-head">
    <div>#</div>
    <div>list</div>
    <div class="text-right">size</div>
  </div>
  ${listRows}
</div>

<div class="back-link"><a href="/">← back home</a></div>`);
}

// ── Ecosystem catalog (/ecosystem/) ──
// The full 12-category repo catalog, fully generated from data/repos.json +
// data/categories.json (row blurbs come from the optional hand-curated
// `blurb` field).
const categoryAnchor = (category) => category.toLowerCase().replace(/[^a-z]+/g, "-");

function renderEcosystemPage(repos) {
  const roundedCount = Math.floor(repos.length / 10) * 10;
  const desc = `The complete Hermes Agent ecosystem catalog — ${roundedCount}+ open-source tools, skills, plugins, workspaces, and integrations across 12 categories, with live GitHub data. Quality-filtered and curated weekly.`;
  const canonicalUrl = `${SITE_URL}/ecosystem/`;

  // Fail loud if a catalog category has no presentation entry, or its section
  // would silently drop off the page.
  const metaByCategory = new Map(categories.map((c) => [c.category, c]));
  const missingMeta = [...new Set(repos.map((r) => r.category))].filter(
    (c) => !metaByCategory.has(c)
  );
  if (missingMeta.length > 0) {
    throw new Error(
      `data/categories.json is missing entries for: ${missingMeta.join(", ")}`
    );
  }

  const byCategory = new Map(categories.map((c) => [c.category, []]));
  for (const r of repos) byCategory.get(r.category).push(r);

  const sections = categories
    .map((c, i) => {
      const catRepos = (byCategory.get(c.category) || []).sort(
        (a, b) => (b.stars || 0) - (a.stars || 0)
      );
      const rows = catRepos.map(renderRepoRow).join("");
      return `<section class="cat" id="${categoryAnchor(c.category)}" data-category="${escapeHtml(c.category)}">
  <div class="cat-meta">
    <div class="cat-num">§${String(i + 1).padStart(2, "0")}</div>
    <h2 class="cat-title">${escapeHtml(c.title)}</h2>
    <p class="cat-desc">${escapeHtml(c.description)}</p>
    <div class="cat-count"><span class="cat-count-n">${catRepos.length}</span> repos</div>
  </div>
  <div class="cat-list">
${rows.trimEnd()}
  </div>
</section>`;
    })
    .join("\n\n");

  const collectionLD = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonicalUrl,
    name: "The Hermes Agent Ecosystem — full catalog",
    description: desc,
    url: canonicalUrl,
    isPartOf: { "@id": "https://hermesatlas.com/#website" },
    mainEntity: { "@id": "https://hermesatlas.com/#catalog" },
  };

  // The machine-readable catalog Dataset. Canonical home is this page.
  const datasetLD = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    "@id": "https://hermesatlas.com/#catalog",
    name: "Hermes Agent Ecosystem Catalog",
    description: `Machine-readable catalog of community-built tools, skills, plugins, workspaces, and integrations for Nous Research's Hermes Agent. ${roundedCount}+ projects across 12 categories with live GitHub metadata and AI-generated summaries.`,
    url: canonicalUrl,
    keywords:
      "Hermes Agent, Nous Research, AI agents, LLM tools, agent skills, MCP servers, agent plugins",
    license: "https://creativecommons.org/publicdomain/zero/1.0/",
    isAccessibleForFree: true,
    creator: { "@id": "https://hermesatlas.com/#organization" },
    publisher: { "@id": "https://hermesatlas.com/#organization" },
    distribution: [
      { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://hermesatlas.com/data/repos.json" },
      { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://hermesatlas.com/data/summaries.json" },
      { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://hermesatlas.com/data/list-summaries.json" },
      { "@type": "DataDownload", encodingFormat: "text/plain", contentUrl: "https://hermesatlas.com/llms-full.txt" },
      { "@type": "DataDownload", encodingFormat: "application/xml", contentUrl: "https://hermesatlas.com/sitemap.xml" },
    ],
  };

  return renderPage({
    title: `Hermes Agent Ecosystem — ${roundedCount}+ open-source tools, skills & integrations | Hermes Atlas`,
    desc,
    url: canonicalUrl,
    ogTitle: "The Hermes Agent Ecosystem",
    ogImage: {
      subtitle: `${roundedCount}+ open-source tools, skills, plugins & integrations — live GitHub data`,
      kind: "lists",
    },
    nav: "ecosystem",
    crumbs: [["ecosystem"]],
    ld: [collectionLD, datasetLD],
    css: ["ecosystem"],
    js: ["ecosystem"],
    afterMain: `<!-- Tooltip (single shared element, positioned via JS) -->
<div class="tooltip" id="tooltip" role="tooltip">
  <div class="tt-name" id="tt-name"></div>
  <div class="tt-desc" id="tt-desc"></div>
  <div class="tt-link">view project page →</div>
</div>

`,
  }, `<section class="list-page">
  <h1 class="list-title">The Hermes Agent ecosystem</h1>
  <p class="list-intro">Every open-source tool, skill, plugin, workspace, and integration built for or integrated with Hermes Agent — <strong>${repos.length} projects across 12 categories</strong>, quality-filtered, with live GitHub data (<a href="/about">what gets listed</a>). Know what you want to build? <a href="/use-cases/">Find repos by use case →</a> Looking for skills? <a href="/skills/">Best picks by use case →</a> Looking for plugins? <a href="/plugins/">Curated picks →</a></p>
</section>

<!-- Catalog search + sort. Progressive enhancement: hidden by default and
     revealed + wired by initCatalogControls(); with JS off, the full
     categorized list below stays fully browsable. -->
<div class="catalog-controls" id="catalog-controls" hidden>
  <input type="search" id="catalog-search" class="catalog-search" placeholder="filter projects by name or description…" aria-label="Filter projects">
  <label class="catalog-sort-wrap">
    <span class="catalog-sort-label">sort</span>
    <select id="catalog-sort" class="catalog-sort" aria-label="Sort projects">
      <option value="stars">most stars</option>
      <option value="name">name a–z</option>
      <option value="active">recently active</option>
    </select>
  </label>
  <span class="catalog-result-count" id="catalog-result-count" aria-live="polite"></span>
</div>

${sections}`);
}

// ── Skills Hub (/skills/) ──
// /lists/top-skills ranks the "Skills & Skill Registries" category by stars.
// This hub is the layer above it: hand-picked groups, one top pick each, the
// install command verified against the repo's README, and a verdict saying why
// you'd pick it. Nous Research's own Skills Hub is the registry; this is the
// judgment. Stars are always read live from the catalog (never from
// data/skills.json) so the curated file only ever claims what was re-verified
// by hand — see skillsFreshness().

// The topic a group is "for" — "Best Hermes Skills for Coding" → "Coding".
// Used in FAQ questions, which target the "best hermes skill for X" queries.
function skillsGroupTopic(group) {
  const m = group.title.match(/\bfor\s+(.+)$/i);
  return m ? m[1] : group.title;
}

// Lowercase for use mid-sentence, except the product name.
function skillsGroupTopicInline(group) {
  return skillsGroupTopic(group).toLowerCase().replace(/\bhermes\b/g, "Hermes");
}

// Honest freshness: {updatedAt, testedAgainst} come straight from the curated
// file and are only bumped by a real re-verification pass. When the catalog's
// latest Hermes release has moved past testedAgainst, say so rather than let
// the stamp imply the picks were checked against it.
function skillsFreshness(data) {
  const base = `Updated ${data.updatedAt} · tested against Hermes ${data.testedAgainst}`;
  const stale = data.testedAgainst !== latestRelease.version
    ? `Hermes ${latestRelease.version} is out — re-verification pending`
    : null;
  return {
    text: stale ? `${base} · ${stale}` : base,
    html: `<p class="sk-freshness">${escapeHtml(base)}${stale ? ` · <span class="sk-stale">${escapeHtml(stale)}</span>` : ""}</p>`,
  };
}

// Join the curated entries to the live catalog once; every skills surface
// renders off this model so stars, ordering, and group membership can't drift
// between the hub and the per-group pages.
function buildSkillsModel(data, allRepos) {
  const repoIndex = new Map(allRepos.map((r) => [`${r.owner}/${r.repo}`, r]));
  const entries = data.skills.map((skill) => {
    const key = `${skill.owner}/${skill.repo}`;
    return { ...skill, key, stars: repoIndex.get(key).stars };
  });

  const byStars = (a, b) =>
    Number(b.topPick === true) - Number(a.topPick === true) || b.stars - a.stars;

  const groups = data.useCases.map((group) => {
    const members = entries.filter((e) => e.useCases.includes(group.slug)).sort(byStars);
    return {
      ...group,
      entries: members,
      topPick: members.find((e) => e.topPick === true) || members[0] || null,
    };
  });

  const catalog = allRepos
    .filter((r) => r.category === SKILLS_CATEGORY)
    .sort((a, b) => b.stars - a.stars);

  return { entries, groups, catalog, byKey: new Map(entries.map((e) => [e.key, e])) };
}

function renderSkillInstallBlock(entry) {
  if (!entry.install) return "";
  return `<div class="sk-install-label">install</div>
      <code class="sk-install">${escapeHtml(entry.install)}</code>`;
}

function renderSkillRow(entry, i) {
  const rank = String(i + 1).padStart(2, "0");
  return `<a class="list-row" href="/projects/${entry.owner}/${entry.repo}">
    <div class="list-rank">${rank}</div>
    <div class="list-cell-body">
      <div class="list-cell-name"><span class="org">${escapeHtml(entry.owner)} /</span> ${escapeHtml(entry.repo)}<span class="sk-type">${escapeHtml(entry.type)}</span>${entry.topPick ? ' <span class="sk-pick-flag">top pick</span>' : ""}</div>
      <div class="list-cell-desc">${escapeHtml(truncate(entry.verdict, 180))}</div>
    </div>
    <div class="list-cell-stars">★ ${formatStars(entry.stars)}</div>
  </a>`;
}

function renderSkillsHub(data, model) {
  const desc =
    "The best Hermes Agent skills, picked by use case — coding, cybersecurity, writing, crypto, design, and skill management. Install command, compatibility, and a verdict for every pick.";
  const canonicalUrl = `${SITE_URL}/skills/`;
  const fresh = skillsFreshness(data);

  const topPickCards = model.groups
    .map(({ topPick: entry, ...group }) => `<article class="sk-card">
      <div class="sk-card-group">${escapeHtml(skillsGroupTopic(group))}</div>
      <div class="sk-card-head">
        <div class="sk-card-name"><span class="org">${escapeHtml(entry.owner)} /</span> ${escapeHtml(entry.repo)}</div>
        <div class="sk-card-stars">★ ${formatStars(entry.stars)}</div>
      </div>
      <p class="sk-verdict">${escapeHtml(entry.verdict)}</p>
      ${renderSkillInstallBlock(entry)}
      <a class="sk-card-link" href="/projects/${entry.owner}/${entry.repo}">${escapeHtml(entry.repo)} details →</a>
    </article>`)
    .join("\n    ");

  const groupSections = model.groups
    .map((group) => {
      const shown = group.entries.slice(0, 4);
      return `
<section class="uc-section" aria-label="${escapeHtml(group.title)}">
  <div class="section-label">${escapeHtml(group.title)}</div>
  <p class="uc-section-note">${escapeHtml(group.description)}</p>
  <div class="list-table">
    ${shown.map(renderSkillRow).join("\n    ")}
  </div>
  <p class="list-link"><a href="/skills/for-${escapeHtml(group.slug)}">see all ${group.entries.length} picks for ${escapeHtml(skillsGroupTopicInline(group))} →</a></p>
</section>`;
    })
    .join("");

  const registries = model.entries
    .filter((e) => e.type === "registry" || e.type === "collection")
    .sort((a, b) => b.stars - a.stars);

  const registriesHtml = registries.length
    ? `
<section class="uc-section" aria-label="Registries and collections">
  <div class="section-label">registries &amp; collections</div>
  <p class="uc-section-note">Nous Research's own Skills Hub is the registry — the place skills are published and installed from. Atlas is the judgment layer on top of it: which of them are worth installing, and why. These ${registries.length} entries are the other side of that split — search surfaces, taps, and bulk collections that hand you many skills at once rather than solving one problem well.</p>
  <div class="list-table">
    ${registries.map(renderSkillRow).join("\n    ")}
  </div>
</section>`
    : "";

  const catalogRows = model.catalog.map(renderRankedRepoRow).join("\n    ");

  const collectionLD = collectionPageLD({
    url: canonicalUrl,
    name: "Hermes Skills Hub — the best Hermes Agent skills by use case",
    description: desc,
    dateModified: data.updatedAt,
    items: model.groups.map(({ title, topPick }) => ({
      url: `${SITE_URL}/projects/${topPick.owner}/${topPick.repo}`,
      name: `${topPick.owner}/${topPick.repo}`,
      description: `Top pick — ${title}`,
    })),
  });

  return renderPage({
    title: "Best Hermes Agent Skills — the Skills Hub decision layer | Hermes Atlas",
    desc,
    url: canonicalUrl,
    ogTitle: "Hermes Skills Hub — Hermes Atlas",
    ogImage: {
      subtitle: "The best Hermes Agent skills by use case, with install commands and verdicts.",
      kind: "skills",
    },
    nav: "skills",
    crumbs: [["skills"]],
    ld: [collectionLD],
    css: ["use-cases", "skills"],
  }, `<section class="list-page">
  <h1 class="list-title">Hermes Agent skills</h1>
  <p class="list-intro">A registry tells you what exists. This is the decision layer: ${model.entries.length} hand-checked skills, plugins, registries, and collections across ${model.groups.length} use cases — each with the install command taken from its README, what it's compatible with, and a one-line verdict on why you'd pick it over the alternatives.</p>
  <p class="list-intro sk-lede">Want the whole category ranked by stars instead? That's <a href="/lists/top-skills">the ranked list — top Hermes skills</a>, all ${model.catalog.length} of them.</p>
  <p class="list-intro sk-lede">Looking for plugins instead? <a href="/plugins/">The Plugins Hub</a> picks the official-catalog plugins worth running, by job.</p>
  ${fresh.html}
</section>

<section class="uc-section" aria-label="Top picks">
  <div class="section-label">top picks — one per use case</div>
  <p class="uc-section-note">If you only install one thing per category, install these.</p>
  <div class="sk-card-grid">
    ${topPickCards}
  </div>
</section>
${groupSections}${registriesHtml}

<section class="uc-section" aria-label="Full skills catalog">
  <div class="section-label">the full catalog — ${model.catalog.length} projects</div>
  <p class="uc-section-note">Everything in the Atlas categorized as ${escapeHtml(SKILLS_CATEGORY)}, ranked by live GitHub stars. Entries without a verdict above haven't been through a curation pass yet.</p>
  <div class="list-table" aria-label="All skills repos">
    <div class="list-table-head">
      <div>#</div>
      <div>project</div>
      <div class="text-right">stars</div>
    </div>
    ${catalogRows}
  </div>
</section>

<div class="back-link"><a href="/lists/top-skills">← top skills, ranked by stars</a></div>`);
}

function renderSkillsUseCasePage(data, group, otherGroups) {
  const canonicalUrl = `${SITE_URL}/skills/for-${group.slug}`;
  const fresh = skillsFreshness(data);
  const topic = skillsGroupTopicInline(group);
  const pick = group.topPick;

  const entriesHtml = group.entries
    .map((entry) => `<article class="sk-entry">
      <div class="sk-entry-head">
        <h2 class="sk-entry-name"><a href="/projects/${entry.owner}/${entry.repo}"><span class="org">${escapeHtml(entry.owner)} /</span> ${escapeHtml(entry.repo)}</a><span class="sk-type">${escapeHtml(entry.type)}</span>${entry.topPick ? ' <span class="sk-pick-flag">top pick</span>' : ""}</h2>
        <div class="sk-card-stars">★ ${formatStars(entry.stars)}</div>
      </div>
      <div class="sk-entry-body">
        <p class="sk-verdict">${escapeHtml(entry.verdict)}</p>
        ${renderSkillInstallBlock(entry)}
        ${entry.compatibility ? `<p class="sk-compat"><span class="sk-compat-label">works with</span>${escapeHtml(entry.compatibility)}</p>` : ""}
      </div>
    </article>`)
    .join("\n    ");

  // Answers are plain text: they go into FAQPage JSON-LD verbatim and are
  // escaped once on the way into the visible markup.
  const faqs = [
    {
      q: `What is the best Hermes Agent skill for ${topic}?`,
      a: pick
        ? `${pick.owner}/${pick.repo}. ${pick.verdict}${pick.install ? ` Install it with: ${pick.install}` : ""}`
        : `Hermes Atlas tracks ${group.entries.length} options for ${topic}; see the ranked picks on this page.`,
    },
    {
      q: "How do I install Hermes skills?",
      a: "From the Hermes CLI. Running hermes skills install owner/repo/skills/name installs a single skill; hermes skills tap add owner/repo registers a whole repository as a tap, so every skill inside it becomes available. Plugins use hermes plugins install owner/repo --enable. Skills that follow the agentskills.io spec but aren't published to the Skills Hub can be added with npx skills add owner/repo, or cloned straight into your skills directory. Every entry on this page carries the exact command from its own README.",
    },
    {
      q: "How current are these picks?",
      a: `${fresh.text}. The picks are curated by hand — install commands are read out of each project's README rather than generated, and star counts are refreshed from the GitHub API on every build.`,
    },
  ];

  const faqHtml = faqs
    .map((f) => `<div class="sk-faq-item">
      <div class="sk-faq-q">${escapeHtml(f.q)}</div>
      <p class="sk-faq-a">${escapeHtml(f.a)}</p>
    </div>`)
    .join("\n    ");

  const collectionLD = collectionPageLD({
    url: canonicalUrl,
    name: group.title,
    description: group.description,
    ordered: true,
    dateModified: data.updatedAt,
    items: group.entries.map(projectListItem),
  });

  const relatedHtml = otherGroups.length
    ? `
<section class="uc-section" aria-label="Other skill use cases">
  <div class="section-label">other use cases</div>
  <div class="uc-related">
    ${otherGroups
      .map((g) => `<a class="uc-related-link" href="/skills/for-${escapeHtml(g.slug)}">${escapeHtml(g.title)}</a>`)
      .join("\n    ")}
  </div>
</section>`
    : "";

  return renderPage({
    title: `${group.title} | Hermes Atlas`,
    desc: truncate(group.description, 160),
    url: canonicalUrl,
    ogTitle: group.title,
    ogType: "article",
    ogImage: { subtitle: group.intent, kind: "skills" },
    nav: "skills",
    crumbs: [["skills", "/skills/"], [group.slug]],
    ld: [collectionLD, faqPageLD(faqs)],
    css: ["use-cases", "skills"],
  }, `<section class="list-page">
  <h1 class="list-title">${escapeHtml(group.title)}</h1>
  <p class="uc-intent">“${escapeHtml(group.intent)}”</p>
  <p class="list-intro sk-lede">${escapeHtml(group.description)}</p>
  ${fresh.html}
</section>

<section class="uc-section" aria-label="Ranked picks">
  <div class="section-label">the picks — ${group.entries.length}</div>
  <div class="sk-entries">
    ${entriesHtml}
  </div>
</section>

<section class="uc-section" aria-label="How we picked">
  <div class="section-label">how we picked</div>
  <p class="sk-method">These are curated by hand, not scraped or ranked by an algorithm. Every entry is a project already accepted into the Atlas catalog; the install command is copied out of that project's own README (not inferred), the compatibility line reflects what the README actually claims to support, and the verdict says what this pick does that its neighbours don't. Star counts come live from the GitHub API on each build. ${escapeHtml(fresh.text)}.</p>
</section>

<section class="uc-section" aria-label="Frequently asked questions">
  <div class="section-label">faq</div>
  <div class="sk-faq">
    ${faqHtml}
  </div>
</section>
${relatedHtml}

<div class="back-link"><a href="/skills/">← all skills</a></div>`);
}

// ── Plugins Hub (/plugins/) ──
// The official plugin catalog lists thousands of entries; this page is the
// short list worth running, grouped by job. Curation lives in
// data/plugins.json (gated by scripts/validate-plugins-json.js): catalog
// installs only, tier is provenance (not an audit), and testedAgainst stays
// null until the Atlas actually install-tests the picks — see
// pluginsFreshness(). Plugins don't have to be Atlas catalog repos; a card
// links an Atlas project page only when its repo is in data/repos.json.

const PLUGIN_TIER_LABELS = { official: "Official", verified: "Verified", community: "Community" };
const PLUGINS_CATALOG_URL = "https://hermes-agent.nousresearch.com/docs/plugins";
// Honest freshness, mirroring skillsFreshness(): the catalog check date comes
// from the curated file, and the install-tested claim is only made once
// testedAgainst is set — then it gets the same stale warning skills do.
function pluginsFreshness(data) {
  const checked = `Checked against the official catalog on ${data.catalogCheckedAt}.`;
  if (!data.testedAgainst) {
    const base = `${checked} Install commands use catalog names at their reviewed pins; the Atlas has not install-tested these.`;
    return `<p class="sk-freshness">${escapeHtml(base)}</p>`;
  }
  const base = `${checked} Picks install-tested against Hermes ${data.testedAgainst}.${data.testNote ? ` ${data.testNote}` : ""}`;
  // Patch releases (v0.23.1 -> v0.23.2) do not invalidate an install test;
  // a new minor release (v0.24) does, since catalog floors move by minor.
  const minor = (v) => String(v).replace(/^v/, "").split(".").slice(0, 2).join(".");
  const stale = minor(data.testedAgainst) !== minor(latestRelease.version)
    ? `Hermes ${latestRelease.version} is out — re-verification pending`
    : null;
  return `<p class="sk-freshness">${escapeHtml(base)}${stale ? ` <span class="sk-stale">${escapeHtml(stale)}</span>` : ""}</p>`;
}

// Join curated plugins to the Atlas catalog (case-insensitive, repos.json
// casing wins for the URL) and to their groups, once.
function buildPluginsModel(data, allRepos) {
  const repoIndex = new Map(allRepos.map((r) => [`${r.owner}/${r.repo}`.toLowerCase(), r]));
  const entries = data.plugins.map((p) => {
    const catalogRepo = repoIndex.get(p.repo.toLowerCase()) || null;
    return {
      ...p,
      atlasPath: catalogRepo ? `/projects/${catalogRepo.owner}/${catalogRepo.repo}` : null,
    };
  });
  const groups = data.useCases.map((group) => {
    const members = entries.filter((e) => e.useCases.includes(group.slug));
    const topPick = members.find((e) => e.topPick === true) || null;
    return { ...group, topPick, rest: members.filter((e) => e !== topPick), entries: members };
  });
  return { entries, groups };
}

function renderPluginCard(entry, { hero = false } = {}) {
  const tier = PLUGIN_TIER_LABELS[entry.tier] || entry.tier;
  const links = [
    `<a class="sk-card-link" href="https://github.com/${escapeHtml(entry.repo)}" rel="noopener">github: ${escapeHtml(entry.repo)} →</a>`,
    entry.atlasPath
      ? `<a class="sk-card-link" href="${escapeHtml(entry.atlasPath)}">atlas project page →</a>`
      : "",
  ].filter(Boolean).join("\n        ");
  return `<article class="sk-card pl-card${hero ? " pl-hero" : ""}" data-plugin="${escapeHtml(entry.name)}">
      ${hero ? '<div class="sk-card-group">top pick</div>\n      ' : ""}<div class="sk-card-head">
        <h3 class="sk-card-name">${escapeHtml(entry.title)}</h3>
      </div>
      <div class="pl-badges"><span class="pl-tier pl-tier-${escapeHtml(entry.tier)}">${escapeHtml(tier)}</span><span class="sk-type">${escapeHtml(entry.shelf === "desktop" ? "Desktop plugin" : entry.shelf)}</span></div>
      <p class="sk-verdict">${escapeHtml(entry.verdict)}</p>
      ${entry.caveat ? `<p class="pl-caveat"><span class="pl-caveat-label">caveat</span>${escapeHtml(entry.caveat)}</p>\n      ` : ""}<div class="sk-install-label">install</div>
      <code class="sk-install">${escapeHtml(entry.install)}</code>
      ${entry.requiresHermes ? `<p class="sk-compat">Requires Hermes ${escapeHtml(entry.requiresHermes)}</p>\n      ` : ""}<div class="pl-links">
        ${links}
      </div>
    </article>`;
}

function renderPluginsHub(data, model) {
  const when = monthYear(data.updatedAt);
  const desc = `The Hermes Agent plugins worth running, picked by job from the ${data.catalogEntries.toLocaleString("en-US")}-entry official catalog — tracing, sandboxing, web search, voice, messaging, Desktop add-ons and more. Install command, tier, verdict and caveats for every pick.`;
  const canonicalUrl = `${SITE_URL}/plugins/`;

  const groupSections = model.groups
    .map((group) => `
<section class="uc-section" id="${escapeHtml(group.slug)}" aria-label="${escapeHtml(group.title)}">
  <div class="section-label">${escapeHtml(group.title)}</div>
  <p class="pl-intent">${escapeHtml(group.intent)}</p>
  <p class="uc-section-note">${escapeHtml(group.description)}</p>
  ${group.topPick ? `${renderPluginCard(group.topPick, { hero: true })}\n  ` : ""}<div class="sk-card-grid">
    ${group.rest.map((e) => renderPluginCard(e)).join("\n    ")}
  </div>
</section>`)
    .join("");

  const jumpLinks = model.groups
    .map((g) => `<a class="uc-related-link" href="#${escapeHtml(g.slug)}">${escapeHtml(g.title)}</a>`)
    .join("\n    ");

  // Unique plugins in render order (hero first per group).
  const ordered = [];
  const seen = new Set();
  for (const g of model.groups) {
    for (const e of [g.topPick, ...g.rest].filter(Boolean)) {
      if (!seen.has(e.name)) { seen.add(e.name); ordered.push(e); }
    }
  }

  const collectionLD = collectionPageLD({
    url: canonicalUrl,
    name: "Hermes Plugins Hub — the best Hermes Agent plugins by use case",
    description: desc,
    dateModified: data.updatedAt,
    items: ordered.map((e) => ({
      url: e.atlasPath ? `${SITE_URL}${e.atlasPath}` : `https://github.com/${e.repo}`,
      name: e.title,
      description: e.verdict,
    })),
  });

  const skippedHtml = data.skipped.length
    ? `
<section class="uc-section" aria-label="What we skip">
  <div class="section-label">what we skip</div>
  <ul class="pl-skipped">
    ${data.skipped.map((s) => `<li>${escapeHtml(s)}</li>`).join("\n    ")}
  </ul>
</section>`
    : "";

  return renderPage({
    title: `Best Hermes Agent Plugins (${when}): Curated Picks by Use Case | Hermes Atlas`,
    desc,
    url: canonicalUrl,
    ogTitle: "Hermes Plugins Hub — Hermes Atlas",
    ogImage: {
      subtitle: "The Hermes Agent plugins worth running, by use case — catalog installs only.",
      kind: "plugins",
    },
    nav: "plugins",
    crumbs: [["plugins"]],
    ld: [collectionLD],
    css: ["use-cases", "skills", "plugins"],
  }, `<section class="list-page">
  <h1 class="list-title">Hermes Agent plugins</h1>
  <p class="list-intro">The official Hermes plugin catalog lists ${data.catalogEntries.toLocaleString("en-US")} plugins (as of ${escapeHtml(data.catalogCheckedAt)}). This page is the short list of the ones worth running, grouped by the job they do — ${model.entries.length} picks across ${model.groups.length} use cases, each with a verdict and the caveats worth knowing first.</p>
  <p class="list-intro sk-lede">We only pick catalog entries: each one has been reviewed and is pinned to a commit, so <code>hermes plugins install &lt;name&gt;</code> gets you what was reviewed rather than whatever is on a branch today. The tier badge (Official, Verified, Community) says who publishes a plugin — it is provenance, not a security audit.</p>
  <p class="list-intro sk-lede">New to plugins? <a href="/guide/plugins/">The plugins guide</a> covers what plugins are, why yours won't load, and how to stay safe. Looking for skills? <a href="/skills/">The Skills Hub →</a></p>
  ${pluginsFreshness(data)}
</section>

<section class="uc-section" aria-label="Jump to a use case">
  <div class="section-label">jump to a use case</div>
  <div class="uc-related">
    ${jumpLinks}
  </div>
</section>
${groupSections}

<section class="uc-section" aria-label="Memory providers">
  <div class="section-label">memory providers</div>
  <p class="pl-callout">Memory providers are deliberately not listed here: picking one is a bigger decision than adding a plugin, and it has its own guide. See <a href="/guide/memory/">the Hermes memory guide</a> and <a href="/lists/best-memory-providers">the best memory providers list</a>.</p>
</section>
${skippedHtml}

<section class="uc-section" aria-label="More">
  <div class="section-label">more</div>
  <p class="uc-section-note">Browse every entry in <a href="${PLUGINS_CATALOG_URL}" rel="noopener">the official plugin catalog</a>, or see <a href="/skills/">the Skills Hub</a> for skills picked the same way.</p>
</section>

<div class="back-link"><a href="/skills/">← looking for skills? the skills hub</a></div>`);
}

// ── Use-case bundles (/use-cases/) ──
// The catalog is organized supply-side (by category); /lists/ pages are a single
// category filter. These pages are the demand-side view: a buildable outcome, the
// cross-category stack it needs, and the real community stories that prove people
// build it. Evidence is resolved from data/user-stories.json by id at build time,
// never copied into data/use-cases.json — see scripts/validate-use-cases.js.

const STORY_SOURCE_LABELS = {
  x: "X",
  hn: "Hacker News",
  gist: "GitHub Gist",
  producthunt: "Product Hunt",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  github: "GitHub",
  discord: "Discord",
  reddit: "Reddit",
  podcast: "Podcast",
  blog: "Blog",
};

function renderEvidenceTiles(useCase, storyIndex) {
  return useCase.evidence
    .map((id) => storyIndex.get(id))
    .filter(Boolean)
    .map((story) => {
      const quote = story.quote || story.headline;
      return `<a class="uc-evidence" href="${escapeHtml(safeExternalUrl(story.url) || "#")}" target="_blank" rel="noopener nofollow"><div class="uc-evidence-headline">${escapeHtml(story.headline)}</div>
      <p class="uc-evidence-quote">${escapeHtml(truncate(quote, 260))}</p>
      <div class="uc-evidence-meta"><span class="uc-source-pill">${escapeHtml(STORY_SOURCE_LABELS[story.source] || story.source)}</span>${story.author ? `<span class="uc-evidence-author">${escapeHtml(story.author)}</span>` : ""}${story.date ? `<span class="uc-evidence-date">${escapeHtml(story.date)}</span>` : ""}</div></a>`;
    });
}

function renderUseCasePage(useCase, repoIndex, storyIndex, relatedUseCases) {
  const canonicalUrl = `${SITE_URL}/use-cases/${useCase.slug}`;

  const stackRows = useCase.stack
    .map((item, i) => {
      const repo = repoIndex.get(`${item.owner}/${item.repo}`);
      const stars = repo ? `★ ${formatStars(repo.stars || 0)}` : "";
      const rank = String(i + 1).padStart(2, "0");
      return `<a class="list-row uc-stack-row" href="/projects/${item.owner}/${item.repo}">
    <div class="list-rank">${rank}</div>
    <div class="list-cell-body">
      <div class="uc-stack-role">${escapeHtml(item.role)}</div>
      <div class="list-cell-name"><span class="org">${escapeHtml(item.owner)} /</span> ${escapeHtml(item.repo)}${repo?.official ? ' <span class="repo-flag">official</span>' : ""}</div>
      <div class="list-cell-desc">${escapeHtml(item.why)}</div>
      ${repo ? `<div class="uc-stack-cat">${escapeHtml(repo.category)}</div>` : ""}
    </div>
    <div class="list-cell-stars">${stars}</div>
  </a>`;
    })
    .join("\n  ");

  const evidenceTiles = renderEvidenceTiles(useCase, storyIndex);
  const evidenceHtml = evidenceTiles.length
    ? `
<section class="uc-section" aria-label="Evidence">
  <div class="section-label">proven by</div>
  <p class="uc-section-note">Real posts from the Hermes community, mirrored from Nous Research's <a href="https://hermes-agent.nousresearch.com/docs/user-stories" target="_blank" rel="noopener">user stories</a> corpus.</p>
  <div class="uc-evidence-grid">
    ${evidenceTiles.join("\n    ")}
  </div>
</section>`
    : "";

  const bulletSection = (label, items) =>
    Array.isArray(items) && items.length
      ? `
<section class="uc-section" aria-label="${escapeHtml(label)}">
  <div class="section-label">${escapeHtml(label)}</div>
  <ul class="uc-bullets">
    ${items.map((v) => `<li>${escapeHtml(v)}</li>`).join("\n    ")}
  </ul>
</section>`
      : "";

  const relatedHtml = relatedUseCases.length
    ? `
<section class="uc-section" aria-label="Related use cases">
  <div class="section-label">related</div>
  <div class="uc-related">
    ${relatedUseCases
      .map((r) => `<a class="uc-related-link" href="/use-cases/${escapeHtml(r.slug)}">${escapeHtml(r.title)}</a>`)
      .join("\n    ")}
  </div>
</section>`
    : "";

  const howToLD = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": canonicalUrl,
    name: useCase.title,
    description: useCase.intent,
    url: canonicalUrl,
    isPartOf: { "@id": "https://hermesatlas.com/#website" },
    step: useCase.stack.map((item, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: item.role,
      text: item.why,
      url: `${SITE_URL}/projects/${item.owner}/${item.repo}`,
    })),
  };

  return renderPage({
    title: `${useCase.title} — which Hermes repos you need | Hermes Atlas`,
    desc: truncate(useCase.intent, 160),
    url: canonicalUrl,
    ogTitle: useCase.title,
    ogType: "article",
    ogImage: { subtitle: useCase.intent, kind: "use case" },
    nav: "use-cases",
    crumbs: [["use cases", "/use-cases/"], [useCase.slug]],
    ld: [howToLD],
    css: ["use-cases"],
  }, `<section class="list-page">
  <h1 class="list-title">${escapeHtml(useCase.title)}</h1>
  <p class="uc-intent">“${escapeHtml(useCase.intent)}”</p>
</section>

<section class="uc-section" aria-label="The stack">
  <div class="section-label">the stack — ${useCase.stack.length} projects</div>
  <div class="list-table">
    ${stackRows}
  </div>
</section>

<section class="uc-section" aria-label="Why this stack">
  <div class="section-label">why this stack</div>
  <p class="uc-rationale">${escapeHtml(useCase.rationale)}</p>
</section>
${evidenceHtml}${bulletSection("caveats", useCase.caveats)}${bulletSection("gaps in the catalog", useCase.gaps)}${relatedHtml}

<div class="back-link"><a href="/use-cases/">← all use cases</a></div>`);
}

function renderUseCasesIndex(useCasesList, storyIndex) {
  const desc =
    "Tell us what you want to build and get the specific Hermes Agent repos you need — cross-category stacks with a rationale, drawn from what the community actually ships.";
  const canonicalUrl = `${SITE_URL}/use-cases/`;

  const evidenceCount = new Set(
    useCasesList.flatMap((uc) => uc.evidence).filter((id) => storyIndex.has(id))
  ).size;

  // data-match carries the searchable surface (title + intent + aliases) so the
  // matcher in /assets/js/use-cases.js stays a pure DOM filter — no second copy
  // of the catalog shipped to the client, and it degrades to a full list with
  // JavaScript disabled.
  const rows = useCasesList
    .map((uc, i) => {
      const rank = String(i + 1).padStart(2, "0");
      const haystack = [uc.title, uc.intent, ...(uc.aliases || [])].join(" ").toLowerCase();
      return `<a class="list-row uc-index-row" href="/use-cases/${escapeHtml(uc.slug)}" data-match="${escapeHtml(haystack)}">
    <div class="list-rank">${rank}</div>
    <div class="list-cell-body">
      <div class="list-cell-name">${escapeHtml(uc.title)}</div>
      <div class="list-cell-desc">${escapeHtml(truncate(uc.intent, 150))}</div>
    </div>
    <div class="list-cell-stars">${uc.stack.length} repos</div>
  </a>`;
    })
    .join("\n  ");

  const collectionLD = collectionPageLD({
    url: canonicalUrl,
    name: "Hermes Agent use cases — which repos you need to build X",
    description: desc,
    items: useCasesList.map((uc) => ({ url: `${SITE_URL}/use-cases/${uc.slug}`, name: uc.title })),
  });

  return renderPage({
    title: "Use Cases — I want to build X, which Hermes repos do I need? | Hermes Atlas",
    desc,
    url: canonicalUrl,
    ogTitle: "Use Cases — Hermes Atlas",
    ogImage: { subtitle: "“I want to build X” → the exact repos you need.", kind: "use cases" },
    nav: "use-cases",
    crumbs: [["use cases"]],
    ld: [collectionLD],
    css: ["use-cases"],
    js: ["use-cases"],
  }, `<section class="list-page">
  <h1 class="list-title">I want to build&hellip;</h1>
  <p class="list-intro">The catalog is organized by what a project <em>is</em>. This page is organized by what you're trying to <em>build</em>. Each use case is a cross-category stack — the specific repos you need, in the order the decisions matter — with the real community posts that prove people ship it. ${useCasesList.length} use cases, ${evidenceCount} cited stories.</p>
</section>

<div class="uc-search-wrap" id="uc-search-wrap" hidden>
  <label class="sr-only" for="uc-search">Describe what you want to build</label>
  <input type="search" id="uc-search" class="catalog-search" placeholder="describe what you want to build…" autocomplete="off">
  <p class="uc-search-empty" id="uc-search-empty" hidden>No use case matches that yet. Try fewer words, or <a href="/">ask the Atlas assistant</a> — it can search the whole catalog.</p>
</div>

<div class="list-table" id="uc-list" aria-label="Use cases">
  <div class="list-table-head">
    <div>#</div>
    <div>use case</div>
    <div class="text-right">stack</div>
  </div>
  ${rows}
</div>

<div class="back-link"><a href="/">← back home</a></div>`);
}

// ── Reports index (/reports/) ──
function renderReportsIndex(reports) {
  const desc = "Quarterly community reports on the Hermes Agent ecosystem — growth, releases, what's been built, and what to watch for next.";
  const canonicalUrl = `${SITE_URL}/reports/`;

  const collectionLD = collectionPageLD({
    url: canonicalUrl,
    name: "Hermes Atlas Reports",
    description: desc,
    ordered: true,
    items: reports.map((r) => ({ url: `${SITE_URL}/reports/${r.slug}`, name: r.title })),
  });

  const reportRows = reports.map((r, i) => {
    const rank = String(i + 1).padStart(2, "0");
    const dateStr = formatDate(r.date);
    const readTime = r.readTime ? ` · ${escapeHtml(r.readTime)} read` : "";
    const kicker = r.kicker ? `<div class="list-cell-kicker">${escapeHtml(r.kicker)}</div>` : "";
    return `<a class="list-row" href="/reports/${escapeHtml(r.slug)}">
    <div class="list-rank">${rank}</div>
    <div class="list-cell-body">
      ${kicker}
      <div class="list-cell-name">${escapeHtml(r.title)}</div>
      <div class="list-cell-desc">${escapeHtml(r.summary || "")}</div>
    </div>
    <div class="list-cell-stars">${dateStr}${readTime}</div>
  </a>`;
  }).join("\n  ");

  return renderPage({
    title: "Reports | Hermes Atlas",
    desc,
    url: canonicalUrl,
    ogTitle: "Reports — Hermes Atlas",
    ogImage: { subtitle: "Quarterly community reports on the Hermes Agent ecosystem.", kind: "reports" },
    nav: "reports",
    crumbs: [["reports"]],
    ld: [collectionLD],
  }, `<section class="list-page">
  <h1 class="list-title">Reports</h1>
  <p class="list-intro">Quarterly community reports on the Hermes Agent ecosystem — growth, releases, what's been built, and what to watch for next.</p>
</section>

<div class="list-table" aria-label="Report list">
  <div class="list-table-head">
    <div>#</div>
    <div>report</div>
    <div class="text-right">published</div>
  </div>
  ${reportRows}
</div>

<div class="back-link"><a href="/">← back home</a></div>`);
}

// ── Generate sitemap.xml ──
// Guide/dev entries are discovered from disk (a new page reaches the sitemap
// without touching this function), and <lastmod> is the file's real last
// change: today if this build rewrote it, otherwise its last git commit date.
// Stamping everything "today" trains crawlers to ignore the signal entirely.
function generateSitemap() {
  const entry = (urlPath, relFile, changefreq, priority) =>
    `  <url><loc>${SITE_URL}${urlPath}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority><lastmod>${lastmodFor(relFile)}</lastmod></url>\n`;

  let urls = entry("/", "index.html", "daily", "1.0");

  urls += entry("/guide/", "guide/index.html", "monthly", "0.9");
  const guideSlugs = [];
  const collectGuideSlugs = (relDir) => {
    for (const d of fs.readdirSync(path.join(ROOT, "guide", relDir), { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const slug = relDir ? `${relDir}/${d.name}` : d.name;
      if (fs.existsSync(path.join(ROOT, "guide", slug, "index.html"))) guideSlugs.push(slug);
      collectGuideSlugs(slug);
    }
  };
  collectGuideSlugs("");
  guideSlugs.sort();
  for (const slug of guideSlugs) {
    urls += entry(`/guide/${slug}/`, `guide/${slug}/index.html`, "monthly", "0.8");
  }

  urls += entry("/masterclass/", "masterclass/index.html", "monthly", "0.9");

  urls += entry("/dev/", "dev/index.html", "monthly", "0.9");
  const devSlugs = fs.readdirSync(path.join(ROOT, "dev"))
    .filter((f) => f.endsWith(".html") && f !== "index.html")
    .map((f) => f.replace(/\.html$/, ""))
    .sort();
  for (const slug of devSlugs) {
    urls += entry(`/dev/${slug}`, `dev/${slug}.html`, "monthly", "0.7");
  }

  urls += entry("/reports/", "reports/index.html", "monthly", "0.8");
  for (const r of reports) {
    urls += entry(`/reports/${r.slug}`, `reports/${r.slug}.html`, "monthly", "0.7");
  }
  urls += entry("/about", "about/index.html", "monthly", "0.5");
  urls += entry("/privacy", "privacy/index.html", "yearly", "0.3");

  for (const page of repos) {
    urls += entry(`/projects/${page.owner}/${page.repo}`, `projects/${page.owner}/${page.repo}.html`, "weekly", "0.8");
  }

  urls += entry("/ecosystem/", "ecosystem/index.html", "daily", "0.9");

  urls += entry("/lists/", "lists/index.html", "weekly", "0.7");
  for (const list of lists) {
    urls += entry(`/lists/${list.slug}`, `lists/${list.slug}.html`, "weekly", "0.6");
  }

  urls += entry("/use-cases/", "use-cases/index.html", "weekly", "0.8");
  for (const uc of useCases) {
    urls += entry(`/use-cases/${uc.slug}`, `use-cases/${uc.slug}.html`, "weekly", "0.7");
  }

  // The Skills Hub outranks every other section by search demand, hence 0.9.
  urls += entry("/skills/", "skills/index.html", "weekly", "0.9");
  for (const group of skillsData.useCases) {
    urls += entry(`/skills/for-${group.slug}`, `skills/for-${group.slug}.html`, "weekly", "0.8");
  }

  urls += entry("/plugins/", "plugins/index.html", "weekly", "0.9");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}</urlset>\n`;
}

// ── Render a single catalog repo-row block (used by /ecosystem/) ──
function renderRepoRow(r) {
  const stars = (r.stars || 0).toLocaleString("en-US");
  const flag = r.official ? ' <span class="repo-flag">official</span>' : "";
  // Hand-curated catalog blurb wins over the raw GitHub description.
  const desc = (r.blurb || r.description || "").trim();
  const descPunctuated = desc.endsWith(".") ? desc : desc + ".";
  return `    <a class="repo-row" href="/projects/${r.owner}/${r.repo}" data-github="https://github.com/${r.owner}/${r.repo}" data-desc="${escapeHtml(desc)}">
      <div class="repo-stars">★ ${stars}</div>
      <div class="repo-body">
        <div class="repo-name"><span class="org">${escapeHtml(r.owner)} /</span> ${escapeHtml(r.repo)}${flag}</div>
        <div class="repo-desc">${escapeHtml(descPunctuated)}</div>
      </div>
      <div class="repo-delta">— / wk</div>
    </a>
`;
}

// ── Bake live stats into the static homepage ──
//
// The homepage is a hand-authored decision router (the catalog moved to the
// generated /ecosystem/ page — see renderEcosystemPage). masthead-fetch.js /
// homepage.js live-update these spans in the browser, but non-JS crawlers
// (GPTBot, ClaudeBot, PerplexityBot) index the baked values, which otherwise
// sit frozen at whatever the page was hand-authored with.
function bakeHomepageStats() {
  console.log("\nBaking live stats into index.html...");
  const indexPath = path.join(ROOT, "index.html");
  const { version, tag, publishedAt } = latestRelease;
  const roundedCount = Math.floor(repos.length / 10) * 10;
  // The tag is usually the version itself; show the release date beside it
  // rather than repeating the same string twice.
  const versionSub = tag && tag !== version ? tag : publishedAt.slice(0, 10);
  const html = fs.readFileSync(indexPath, "utf-8")
    .replace(/(<span[^>]*id="hero-version">)[^<]*(<\/span>)/, `$1${version}$2`)
    .replace(/(<span[^>]*id="hero-version-tag">)[^<]*(<\/span>)/, `$1${versionSub}$2`)
    .replace(/(<span class="n" id="stat-total-repos">)[^<]*(<\/span>)/, `$1${repos.length}$2`)
    .replace(/(<span id="hero-sub-count">)[^<]*(<\/span>)/, `$1${roundedCount}$2`)
    .replace(/\b\d{2,3}\+ open-source tools/g, `${roundedCount}+ open-source tools`)
    .replace(/\(\d{2,3}\+ tools\)/g, `(${roundedCount}+ tools)`);

  if (writePage(indexPath, html)) {
    console.log("  ✓ Wrote index.html (stats baked)");
  }
}

// ── Freshness pass over hand-authored guide pages + their markdown drafts ──
//
// The guide pages are written by hand, so "current release is vX" / star-count
// facts baked into their titles, meta descriptions, JSON-LD, and body copy
// drift stale between manual rewrites (the flagship guide sat 3 months and 8
// minor versions behind — exactly the fields search snippets are built from).
// Every build, anchored patterns re-stamp those facts from the same data the
// generated pages use (data/latest-release.json, data/repos.json). Date-stamp
// fields (dateModified, "Updated ...") bump only when a fact actually changed,
// so untouched builds don't fake freshness.
function refreshHandAuthoredPages() {
  const today = new Date().toISOString().slice(0, 10);
  const monthLong = monthYear(today);
  const monthShort = `${monthLong.slice(0, 3)} ${monthLong.slice(-4)}`;
  const { version } = latestRelease;
  const releaseDate = latestRelease.publishedAt.slice(0, 10);
  const flagship = repos.find((r) => r.owner === "NousResearch" && r.repo === "hermes-agent");
  const stars = flagship && typeof flagship.stars === "number"
    ? flagship.stars.toLocaleString("en-US")
    : null;

  const factRules = [
    [/Hermes Agent v[\d.]+: The Complete Beginner's Guide \([A-Za-z]{3,9} \d{4}\)/g,
      `Hermes Agent ${version}: The Complete Beginner's Guide (${monthShort})`],
    [/Hermes Agent: The Complete Beginner's Guide \([A-Za-z]{3,9} \d{4}\)/g,
      `Hermes Agent: The Complete Beginner's Guide (${monthShort})`],
    [/Hermes Agent v[\d.]+ \(latest release, [A-Za-z]+ \d{4}\)/g,
      `Hermes Agent ${version} (latest release, ${monthYear(releaseDate)})`],
    [/Hermes Agent v[\d.]+ \(latest release\)/g, `Hermes Agent ${version} (latest release)`],
    [/Current release is v[\d.]+ \(as of \d{4}-\d{2}-\d{2}\)/g,
      `Current release is ${version} (as of ${releaseDate})`],
    [/self-improving AI agent, v[\d.]+\)/g, `self-improving AI agent, ${version})`],
    [/Install Hermes Agent v[\d.]+ /g, `Install Hermes Agent ${version} `],
    [/This guide covers Hermes Agent <strong>v[\d.]+<\/strong>/g,
      `This guide covers Hermes Agent <strong>${version}</strong>`],
    [/This guide covers Hermes Agent \*\*v[\d.]+\*\*/g, `This guide covers Hermes Agent **${version}**`],
    [/prints v[\d.]+ \(or newer\)/g, `prints ${version} (or newer)`],
    [/Supported OSes<\/strong> \(as of v[\d.]+\)/g, `Supported OSes</strong> (as of ${version})`],
    [/\d+\+ projects in the Hermes Atlas \(as of \d{4}-\d{2}-\d{2}\)/g,
      `${repos.length}+ projects in the Hermes Atlas (as of ${today})`],
    [/Updated [A-Za-z]+ \d{4}\./g, `Updated ${monthLong}.`],
    [/As of [A-Za-z]+ \d{4}\. Based on/g, `As of ${monthLong}. Based on`],
    [/all \d+\+ projects in the Atlas/g, `all ${repos.length}+ projects in the Atlas`],
    [/Browse all \d+\+ projects/g, `Browse all ${repos.length}+ projects`],
    [/current release<\/a> as of [A-Za-z]+ \d{4};/g, `current release</a> as of ${monthLong};`],
    [/current release\]\(([^)]+)\) as of [A-Za-z]+ \d{4};/g, `current release]($1) as of ${monthLong};`],
    [/Hermes Agent v[\d.]+ — <a href="https:\/\/github\.com\/NousResearch\/hermes-agent\/releases"/g,
      `Hermes Agent ${version} — <a href="https://github.com/NousResearch/hermes-agent/releases"`],
  ];
  if (stars) {
    factRules.push(
      [/[\d,]+ GitHub stars \(as of \d{4}-\d{2}-\d{2}\)/g, `${stars} GitHub stars (as of ${today})`],
      [/[\d,]+ GitHub stars as of \d{4}-\d{2}-\d{2}/g, `${stars} GitHub stars as of ${today}`],
      [/[\d,]+ stars \(as of \d{4}-\d{2}-\d{2}\)/g, `${stars} stars (as of ${today})`],
      [/[\d,]+ stars as of \d{4}-\d{2}-\d{2}/g, `${stars} stars as of ${today}`],
      [/As of \d{4}-\d{2}-\d{2}, yes, with caveats\. [\d,]+ GitHub stars/g,
        `As of ${today}, yes, with caveats. ${stars} GitHub stars`]
    );
  }

  const dateRules = [
    [/"dateModified": "\d{4}-\d{2}-\d{2}T[0-9:]+Z"/g, `"dateModified": "${today}T00:00:00Z"`],
    [/(property="article:modified_time" content=")\d{4}-\d{2}-\d{2}T[0-9:]+Z(")/g, `$1${today}T00:00:00Z$2`],
    [/Updated \d{4}-\d{2}-\d{2} ·/g, `Updated ${today} ·`],
    [/Last updated:<\/strong> \d{4}-\d{2}-\d{2}/g, `Last updated:</strong> ${today}`],
    [/\*\*Last updated:\*\* \d{4}-\d{2}-\d{2}/g, `**Last updated:** ${today}`],
  ];

  const undated = (text) => text.replace(/\d{4}-\d{2}-\d{2}|\b[A-Z][a-z]{2,8} \d{4}\b/g, "");

  console.log("\nRefreshing hand-authored guide pages...");
  for (const rel of REFRESHED_CONTENT_PATHS) {
    const abs = path.join(ROOT, rel);
    const original = fs.readFileSync(abs, "utf-8");
    let content = original;
    for (const [re, replacement] of factRules) {
      content = content.replace(re, replacement);
    }
    // The rules also stamp "as of" dates, which move every day on their own.
    if (undated(content) === undated(original)) continue;
    for (const [re, replacement] of dateRules) {
      content = content.replace(re, replacement);
    }
    writePage(abs, content);
    console.log(`  refreshed ${rel}`);
  }
}

// ── Orphan cleanup ──
// Deletes dir/*.html pages whose slug is no longer in the data: a dropped entry
// must not keep serving a page frozen at its last build.
function removeOrphanPages(dir, slugs) {
  const keep = new Set(["index", ...slugs].map((slug) => `${slug}.html`));
  for (const file of fs.readdirSync(path.join(ROOT, dir))) {
    if (!file.endsWith(".html") || keep.has(file)) continue;
    fs.unlinkSync(path.join(ROOT, dir, file));
    console.log(`  Removed orphan: ${dir}/${file}`);
  }
}

// ── Main ──
const MAX_README_FAILURES = 10;

// The README HTML already in the committed page, for offline builds and
// READMEs GitHub will not serve. HEAD comes first so an in-progress
// generated-page diff cannot become the next build's input; disk covers a
// brand-new, not-yet-committed page.
function committedReadmeHtml({ owner, repo }) {
  const rel = `projects/${owner}/${repo}.html`;
  let page;
  try {
    page = execFileSync("git", ["show", `HEAD:${rel}`], {
      cwd: ROOT,
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    if (!fs.existsSync(path.join(ROOT, rel))) return null;
    page = fs.readFileSync(path.join(ROOT, rel), "utf-8");
  }
  const match = page.match(/<section class="readme"[^>]*>([\s\S]*?)<\/section>/);
  if (!match || match[1].includes("no-readme")) return null;
  return prepareReadmeHtml(match[1].trim(), owner, repo);
}

async function main() {
  const githubToken = process.env.GITHUB_TOKEN;
  if (!githubToken) {
    console.warn("⚠ GITHUB_TOKEN not set — rendering pages from repos.json only (no README, no live metadata). CI will re-fetch.");
  }
  const headers = githubToken ? githubHeaders(githubToken) : null;

  console.log(`Building pages for ${repos.length} repos + ${lists.length} lists...\n`);

  // Fetch metadata in one batch (skipped if no GITHUB_TOKEN)
  let metadata = {};
  if (headers) {
    console.log("Fetching metadata via GraphQL...");
    metadata = await fetchAllMetadata(repos, headers);
    console.log(`  Got metadata for ${Object.keys(metadata).length} repos\n`);

    // Persist refreshed stars back into repos.json. Every page template and any
    // external consumer of /data/repos.json (e.g. the MCP server) reads
    // `r.stars`, so without this writeback the public dataset silently drifts.
    // Scope is stars-only; every other field on the repo entry is
    // curator-managed.
    let starsRefreshed = 0;
    for (const r of repos) {
      const liveStars = metadata[`${r.owner}/${r.repo}`]?.stars;
      if (typeof liveStars === "number" && liveStars !== r.stars) {
        r.stars = liveStars;
        starsRefreshed++;
      }
    }
    if (starsRefreshed > 0) {
      const reposPath = path.join(ROOT, "data", "repos.json");
      const existingReposText = fs.readFileSync(reposPath, "utf-8");
      const eol = existingReposText.includes("\r\n") ? "\r\n" : "\n";
      // Preserve the repo file's existing line endings + trailing newline so
      // star refreshes do not churn the entire generated-data diff.
      const body = JSON.stringify(repos, null, 2).replace(/\n/g, eol) + eol;
      fs.writeFileSync(reposPath, body);
      console.log(`  Refreshed stars on ${starsRefreshed} repos in data/repos.json\n`);
    }
  } else {
    console.log("Skipping GitHub metadata fetch (no token).\n");
  }

  const summaries = readData("summaries.json");
  const listSummaries = readData("list-summaries.json");

  // Which projects are cited in The Hermes Handbook
  const handbookMentions = Object.fromEntries(
    readData("handbook-mentions.json").mentions.map((entry) => [entry.slug, entry])
  );
  console.log(
    `  Loaded ${Object.keys(summaries).length} project summaries, ${Object.keys(listSummaries).length} list summaries, ` +
    `${Object.keys(handbookMentions).length} handbook mentions`
  );

  // Gate the hand-curated hub data here the same way the validators gate CI, so
  // a bad hand-edit fails the build instead of shipping silently broken.
  const curationErrors = [
    ...validateSkills(skillsData, repos, useCases).map((e) => `data/skills.json: ${e}`),
    ...validatePlugins(pluginsData).map((e) => `data/plugins.json: ${e}`),
  ];
  if (curationErrors.length > 0) {
    throw new Error(`Hub data validation failed:\n- ${curationErrors.join("\n- ")}`);
  }
  const skillsModel = buildSkillsModel(skillsData, repos);
  const pluginsModel = buildPluginsModel(pluginsData, repos);
  console.log(`  Loaded ${skillsData.skills.length} curated skills, ${pluginsData.plugins.length} curated plugins\n`);

  const projectsDir = path.join(ROOT, "projects");
  const listsDir = path.join(ROOT, "lists");
  fs.mkdirSync(projectsDir, { recursive: true });
  fs.mkdirSync(listsDir, { recursive: true });

  console.log("Generating project pages...");
  let generated = 0;
  let readmeFailures = 0;

  for (const repo of repos) {
    const key = `${repo.owner}/${repo.repo}`;
    const meta = metadata[key] || {};

    let readmeHtml = null;
    if (headers) {
      let readmeRaw;
      try {
        readmeRaw = await fetchReadme(repo.owner, repo.repo, headers);
      } catch (e) {
        // One unreachable README (a takedown, a blip) keeps its last version.
        // Many mean GitHub is down or the token is bad, so stop.
        if (++readmeFailures > MAX_README_FAILURES) throw e;
        console.warn(`  ${e.message}; keeping the committed README`);
        readmeHtml = committedReadmeHtml(repo);
      }
      if (readmeRaw) {
        try {
          readmeHtml = renderReadme(readmeRaw, repo.owner, repo.repo);
        } catch (e) {
          console.warn(`  Markdown parse error for ${key}: ${e.message}`);
        }
      }
    } else {
      readmeHtml = committedReadmeHtml(repo);
    }

    const relatedRepos = repos
      .filter((r) => r.category === repo.category && r !== repo)
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 8);

    const html = renderProjectPage(
      repo,
      { ...repo, ...meta },
      readmeHtml,
      relatedRepos,
      summaries[key] || null,
      handbookMentions[key] || null,
      skillsModel.byKey.get(key) || null
    );

    const ownerDir = path.join(projectsDir, repo.owner);
    fs.mkdirSync(ownerDir, { recursive: true });
    writePage(path.join(ownerDir, `${repo.repo}.html`), html);

    generated++;
    process.stdout.write(`  ${generated}/${repos.length} ${key}\r`);

    // Small delay to be polite to GitHub API (only if fetching)
    if (headers) await new Promise((r) => setTimeout(r, 100));
  }

  console.log(`\n  Generated ${generated} project pages\n`);

  // ── Orphan cleanup ──
  // Delete any project HTML whose owner/repo no longer appears in repos.json.
  // Without this, removing a repo (e.g. account deleted, project archived,
  // intentional curation drop) leaves a stale HTML on the live site rendering
  // pre-removal data — see PR #148 / Web3CZ/Web3Hermes incident.
  const canonical = new Set(repos.map((r) => `${r.owner}/${r.repo}.html`));
  let orphansRemoved = 0;
  const ownerDirents = fs.readdirSync(projectsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory());
  for (const od of ownerDirents) {
    const ownerPath = path.join(projectsDir, od.name);
    for (const file of fs.readdirSync(ownerPath)) {
      if (!file.endsWith(".html")) continue;
      const key = `${od.name}/${file}`;
      if (!canonical.has(key)) {
        fs.unlinkSync(path.join(ownerPath, file));
        orphansRemoved++;
        console.log(`  Removed orphan: projects/${key}`);
      }
    }
    if (fs.readdirSync(ownerPath).length === 0) {
      fs.rmdirSync(ownerPath);
      console.log(`  Removed empty owner dir: projects/${od.name}`);
    }
  }
  if (orphansRemoved > 0) {
    console.log(`  Cleaned up ${orphansRemoved} orphan project page(s)\n`);
  }

  bakeHomepageStats();

  // Re-stamp version/star/date facts in hand-authored guide pages + drafts.
  // Must run before writeLlmsFiles (which bundles the drafts and guide HTML)
  // and before generateSitemap (so refreshed pages get today's lastmod).
  refreshHandAuthoredPages();

  // Apply the canonical navigation + compact icon theme control to every
  // hand-authored surface after its content freshness pass.
  refreshSiteChrome();

  console.log("Generating list pages...");
  for (const list of lists) {
    const matchedRepos = repos
      .filter((r) => r.category === list.filter.category)
      .map((r) => ({
        ...r,
        meta: metadata[`${r.owner}/${r.repo}`],
      }));

    const html = renderListPage(list, matchedRepos, listSummaries[list.slug]?.entries || {});
    writePage(path.join(listsDir, `${list.slug}.html`), html);
    console.log(`  ${list.slug} (${matchedRepos.length} repos)`);
  }

  writePage(path.join(listsDir, "index.html"), renderListsIndex(lists, repos));
  removeOrphanPages("lists", lists.map((list) => list.slug));

  // Full catalog page (/ecosystem/) — generated from repos.json + categories.json
  console.log("\nGenerating /ecosystem/ catalog page...");
  const ecosystemDir = path.join(ROOT, "ecosystem");
  fs.mkdirSync(ecosystemDir, { recursive: true });
  writePage(path.join(ecosystemDir, "index.html"), renderEcosystemPage(repos));

  // Generate use-case pages (/use-cases/)
  console.log("\nGenerating use-case pages...");
  const useCasesDir = path.join(ROOT, "use-cases");
  fs.mkdirSync(useCasesDir, { recursive: true });

  const repoIndex = new Map(repos.map((r) => [`${r.owner}/${r.repo}`, r]));
  const storyIndex = new Map(userStories.map((s) => [s.id, s]));

  for (const useCase of useCases) {
    // Relate by shared story category first (same demand cluster), then fall
    // back to shared catalog categories so every page links onward.
    const ucCategories = new Set(
      useCase.stack
        .map((s) => repoIndex.get(`${s.owner}/${s.repo}`)?.category)
        .filter(Boolean)
    );
    const related = useCases
      .filter((other) => other.slug !== useCase.slug)
      .map((other) => {
        const sharedStory = (other.storyCategories || []).filter((c) =>
          (useCase.storyCategories || []).includes(c)
        ).length;
        const sharedCats = other.stack.filter((s) =>
          ucCategories.has(repoIndex.get(`${s.owner}/${s.repo}`)?.category)
        ).length;
        return { other, score: sharedStory * 10 + sharedCats };
      })
      .sort((a, b) => b.score - a.score || a.other.slug.localeCompare(b.other.slug))
      .slice(0, 3)
      .map((x) => x.other);

    const html = renderUseCasePage(useCase, repoIndex, storyIndex, related);
    writePage(path.join(useCasesDir, `${useCase.slug}.html`), html);
    const citedCount = useCase.evidence.filter((id) => storyIndex.has(id)).length;
    console.log(`  ${useCase.slug} (${useCase.stack.length} repos, ${citedCount} stories)`);
  }

  writePage(path.join(useCasesDir, "index.html"), renderUseCasesIndex(useCases, storyIndex));
  console.log(`  index (${useCases.length} use cases)`);

  removeOrphanPages("use-cases", useCases.map((uc) => uc.slug));

  // Generate the Skills Hub (/skills/ + /skills/for-*)
  console.log("\nGenerating skills hub...");
  const skillsDir = path.join(ROOT, "skills");
  fs.mkdirSync(skillsDir, { recursive: true });

  writePage(path.join(skillsDir, "index.html"), renderSkillsHub(skillsData, skillsModel));
  console.log(`  index (${skillsModel.entries.length} curated, ${skillsModel.catalog.length} in catalog)`);

  for (const group of skillsModel.groups) {
    const others = skillsModel.groups.filter((g) => g.slug !== group.slug);
    const html = renderSkillsUseCasePage(skillsData, group, others);
    writePage(path.join(skillsDir, `for-${group.slug}.html`), html);
    console.log(`  for-${group.slug} (${group.entries.length} picks)`);
  }

  removeOrphanPages("skills", skillsModel.groups.map((g) => `for-${g.slug}`));

  // Generate the Plugins Hub (/plugins/) — one page, no per-group subpages.
  console.log("\nGenerating plugins hub...");
  const pluginsDir = path.join(ROOT, "plugins");
  fs.mkdirSync(pluginsDir, { recursive: true });
  writePage(path.join(pluginsDir, "index.html"), renderPluginsHub(pluginsData, pluginsModel));
  console.log(`  index (${pluginsModel.entries.length} plugins, ${pluginsModel.groups.length} groups)`);

  console.log("\nGenerating reports index...");
  const reportsDir = path.join(ROOT, "reports");
  fs.mkdirSync(reportsDir, { recursive: true });
  writePage(path.join(reportsDir, "index.html"), renderReportsIndex(reports));
  console.log(`  reports/index.html (${reports.length} reports)`);

  console.log("\nGenerating sitemap.xml...");
  const sitemap = generateSitemap();
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap, "utf-8");
  console.log(`  ${(sitemap.match(/<url>/g) || []).length} URLs (${changedPages.size} pages changed this build)`);

  // Generate robots.txt (explicit multi-bot allowlist + wildcard default)
  fs.writeFileSync(path.join(ROOT, "robots.txt"), buildRobotsTxt(), "utf-8");

  // Generate llms.txt + llms-full.txt for LLM / agent ingestion (llmstxt.org)
  console.log("\nGenerating llms.txt + llms-full.txt...");
  writeLlmsFiles(summaries);

  // Generate rss.xml — last-30 new repo additions (addedAt derived from git log)
  console.log("\nGenerating rss.xml...");
  const addedDates = computeAddedDates();
  const rss = generateRssFeed(repos, addedDates, summaries);
  fs.writeFileSync(path.join(ROOT, "rss.xml"), rss, "utf-8");
  const rssItemCount = (rss.match(/<item>/g) || []).length;
  console.log(`  rss.xml (${rssItemCount} items, ${Buffer.byteLength(rss, "utf-8")} bytes)`);

  console.log("\nDone!");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
