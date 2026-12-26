# Testing & Production Health Checks

This doc covers how we verify the Atlas site stays healthy as it grows. There
are two layers: **pre-merge gates** (catch bugs before they reach `main`) and
**post-deploy smoke tests** (verify production is actually healthy after each
deploy).

## TL;DR

| When | What runs | What it catches |
|---|---|---|
| Pre-merge | `test.yml`, `smoke-test-pr.yml`, `validate-repo-suggestion.yml`, Vercel preview build | Invalid data files, build failures, broken previews, bad submissions |
| Post-deploy | `post-deploy-smoke.yml` | Stale release data, unhealthy chat/stars/OG contracts, drift between `data/repos.json` and rendered HTML, missing project pages, broken sitemap/RSS, 404s, and broken internal links |

The post-deploy smoke test runs automatically on every push to `main` that
touches site-affecting files. Results show up as a commit status next to
the Vercel deploy. Failures open (or update) an issue titled "Smoke test
failure on production", labeled `workflow-issue`, so nothing rots silently in
the Actions tab.

## Running the smoke test locally

```bash
# Against production (default)
node scripts/smoke-test-prod.js

# Against a Vercel preview URL
node scripts/smoke-test-prod.js --base https://hermes-ecosystem-git-mybranch-kevins-projects.vercel.app

# Test more project pages, keep going past failures
node scripts/smoke-test-prod.js --sample 50 --continue --verbose

# Acknowledge known-broken checks (becomes WARN, exit stays 0)
node scripts/smoke-test-prod.js --allow '/lists/,Core & Official count'
# or
SMOKE_ALLOW_FAILURES='/lists/,Core & Official count' node scripts/smoke-test-prod.js
```

**Windows / Git Bash note:** MSYS path conversion will mangle tokens that
start with a slash (e.g. `/lists/` becomes `C:/Program Files/Git/lists/`).
Prefix the invocation with `MSYS_NO_PATHCONV=1` or run from `cmd.exe` /
PowerShell. The Linux runner used by GitHub Actions isn't affected.

## What the smoke test checks

Each check below corresponds to a real failure mode the site has hit or could
plausibly hit. Add new checks here when we discover a new failure pattern that
the existing ones don't catch.

### 1. Critical pages return 2xx

Hits `/`, `/ecosystem/`, `/guide/`, `/lists/`, `/skills/`, `/plugins/`,
`/use-cases/`, `/reports/`, `/privacy/`, `/sitemap.xml`, `/rss.xml`,
`/robots.txt`. Catches:

- A redirect chain breaking
- A build skipping a top-level page
- Vercel routing config (`vercel.json`) regressing
- A page rename that wasn't propagated to the menu

### 2. Public API and release contracts are semantically healthy

Checks Ask the Atlas, stars, star history, and OG image responses rather than
accepting HTTP 200 alone. The chat check passes only when the response names
the model that answered, because `/api/chat` also returns 200 when every model
is down. On production it also compares `/data/latest-release.json` with the
latest stable release of `NousResearch/hermes-agent`; preview runs compare the
deployed artifact with the PR checkout. This catches a release that reached
`research/` but never reached the RAG artifact or generated site.

### 3. Generated discovery artifacts are current

Asserts that `/sitemap.xml` has a `lastmod` within the last 30 days and that
`/llms.txt` states this checkout's catalog size. Catches a build that stopped
running.

### 4. `/ecosystem/` category counts match `data/repos.json`

For each `<section class="cat" data-category="...">` on `/ecosystem/`, asserts
the count in `<span class="cat-count-n">N</span>` equals the number of repos
in `data/repos.json` with that category. The page is generated, so the fix for
a mismatch is to rerun `build-pages.yml`. Catches:

- A catalog change whose page rebuild failed or never ran
- A category in JSON with no section on the page

### 5. Project pages return 2xx (newest + random)

Hits `/projects/<owner>/<repo>` for the 25 newest entries (the end of
`data/repos.json`) plus 25 random others; `--sample` changes both numbers.
Catches:

- `build-pages.js` skipped a repo
- A renamed `owner` or `repo` field left a stale page reference
- Vercel cache serving a stale 404 for a new project

### 6. Sitemap covers every project URL in `data/repos.json`

Parses `/sitemap.xml`, extracts every `<loc>` starting with `/projects/`,
asserts every repo in `data/repos.json` has a corresponding entry.
Catches sitemap generation drift.

### 7. RSS feed is well-formed

Quick XML well-formedness check on `/rss.xml`. Catches broken templating in
the RSS generator without needing a full XML schema validator.

### 8. Sample of internal links resolve

Pulls every `<a href="/...">` on the homepage and `/ecosystem/`, samples 25,
asserts each resolves. Catches stale internal anchor refs (e.g. a list URL pointing at a
slug we renamed).

## Adding a check

Open `scripts/smoke-test-prod.js`. Each check is a `section("label", async () => { ... })`
block. Add a new one following the pattern:

```js
await section("9. My new check description", async () => {
  // ...do the check...
  if (somethingIsBroken) {
    fail("specific check id", "what went wrong", "extra detail for triage");
  } else {
    pass("specific check id", "what passed and how much");
  }
});
```

Use unique strings for the check ID - the allow-list mechanism uses substring
match on it. A request that throws fails its section and the remaining checks
in that section are skipped; wrap independent checks in `attempt("check id", fn)`
to keep them apart.

## Acknowledged failures

When the smoke test flags something that's a known issue we're not yet ready
to fix, we acknowledge it via the `SMOKE_ALLOW_FAILURES` env var in the
workflow. Acknowledgements convert FAIL → WARN (still reported, doesn't
block CI).

## Pre-merge gates that already exist

These run on PRs and pushes:

| Workflow | What it does |
|---|---|
| `test.yml` | Rebuilds the pages from the PR's own data, then lints and runs the full unit suite |
| `smoke-test-pr.yml` | Runs the production smoke test against the PR's Vercel preview |
| `validate-repo-suggestion.yml` | Validates incoming repo-suggestion issues; publishes a repo that raises no warnings, opens a draft PR for a maintainer otherwise |
| `audit-summaries.yml` | Weekly LLM audit of generated summaries against current READMEs |
| `build-pages.yml` | Rebuilds project pages on push to `main` |
| `rebuild-chunks.yml` | Rebuilds the RAG chunks corpus on source changes/dispatch and reconciles daily at 06:20 UTC |
| Vercel preview build | Catches build/deploy failures on PRs before merge |

## Recommended next-step hardening

In priority order, these are worth adding when the site complexity warrants:

### Medium value, medium cost

1. **HTML lint** on PRs. Use `html-validate` or similar to catch broken
   markup, unclosed tags, missing alt text, etc. The site is hand-edited
   HTML; this is a real failure mode.

2. **Lighthouse CI** as a PR comment. Track Core Web Vitals trends so we
   notice when something regresses page load or accessibility.

3. **Visual regression test** on the homepage and a sample of project pages
   (Playwright + Percy or Argos). Worth it if you start doing meaningful
   CSS/layout work; overkill until then.

### Lower priority / situational

4. **External-link audit** (separate workflow, daily). Walk `data/repos.json`
   URLs and a sample of citation links in `research/` markdown. Distinct
   from `check-dead-repos.js` (which only checks the repo entries
   themselves); this would cover documentation rot.

5. **Status page** at `/status` (or a separate domain) that shows the last
   smoke run, last `build-pages` run, and any open `workflow-issue`
   issues. Useful once we get other people contributing.

## When the smoke test fails

1. Open the failing GitHub Action run from the commit status check
2. Look at the **Failures** section at the bottom of the smoke job log
3. If it's a real regression: revert the offending commit or push a fix
4. If it's a flake (network blip): rerun the workflow
5. If it's a known-issue we're deferring: add it to `SMOKE_ALLOW_FAILURES`
   in `.github/workflows/post-deploy-smoke.yml` with a comment
   explaining why and what would resolve it

The tracking issue gets a new comment per failed run, so check the timestamp
before assuming it's the most recent.
