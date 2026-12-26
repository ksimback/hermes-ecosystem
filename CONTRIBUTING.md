# Contributing to Hermes Atlas

Hermes Atlas is a community-curated map of the Hermes Agent ecosystem. We rely on the community to help keep it current and comprehensive. Here's how you can help.

## Suggest a Repo

Found a Hermes Agent project that should be on the map?

1. Go to [Issues > New Issue > Suggest a Repo](https://github.com/ksimback/hermes-ecosystem/issues/new?template=suggest-repo.yml)
2. Paste the GitHub URL
3. Pick a category
4. Submit

That's it. Automation fetches the repo's metadata, comments a report on your issue, and then does one of these things:

- **No warnings:** the repo is published automatically. No maintainer looks at it first.
- **Warnings:** a draft PR is opened and waits for a maintainer. You get a warning if the repo is a fork, has 0 stars, was created before July 22, 2025, or does not mention "hermes" or "nous" in its description, topics, or README.
- **Already listed:** the issue is closed.
- **No description on GitHub:** nothing is published, because the catalog shows that description. Add one and edit the issue to check it again.

These checks read metadata and the README only. Nobody audits the code, and a listing is not a security endorsement. The criteria below still apply after publication: we remove entries that don't meet them.

### What gets included

- Must be specifically built for or integrated with Hermes Agent
- Created after July 22, 2025 (Hermes Agent repo creation date)
- Not a personal pet project or homework assignment
- Shows genuine effort and adds value to the ecosystem
- Has at least 1 GitHub star (exceptions for official/notable projects)
- No sign of malicious behavior (obfuscated code, credential harvesting, etc.)

### What gets excluded

- Direct forks of hermes-agent without meaningful changes
- Repos that happen to use the word "hermes" but are unrelated to Nous Research
- Abandoned projects (no commits in 3+ months, broken README)
- Repos found to be malicious or unsafe to run

A security concern decides whether a project is listed; it is not public profile copy. Keep curator review notes and reproduction details in private review records, never in `data/repos.json`, project pages, featured blurbs, or generated public context. Publish a project only when its risk is acceptable; withhold or remove it when concerns are serious enough to block inclusion. Do not use a public warning as a substitute for that decision.

## Submit Documentation

Help keep the knowledge base current so the chatbot gives better answers.

1. Go to [Issues > New Issue > Submit Documentation](https://github.com/ksimback/hermes-ecosystem/issues/new?template=suggest-documentation.yml)
2. Paste the URL (blog post, tutorial, video, docs page)
3. Add a brief summary
4. Submit

We'll review the content and add it to the `research/` folder, which powers the "Ask the Atlas" chatbot.

### What makes good documentation

- Official Hermes Agent release notes and changelogs
- Setup guides and tutorials (especially for specific platforms/providers)
- Technical deep dives on Hermes architecture or features
- Comparison articles (Hermes vs OpenClaw, etc.)
- Community experience reports and best practices

### What we don't include

- Marketing fluff without technical substance
- Content that's primarily about a different product and only mentions Hermes in passing
- Paywalled content that most users can't access
- Content with factual errors about Hermes Agent

## Contribute Code

### Adding a repo directly (for maintainers)

If you'd rather open a PR instead of an issue:

1. Add the repo to `data/repos.json` following the existing format:
```json
{
  "owner": "owner-name",
  "repo": "repo-name",
  "name": "display-name",
  "description": "One-line description",
  "stars": 123,
  "url": "https://github.com/owner-name/repo-name",
  "official": false,
  "category": "Skills & Skill Registries"
}
```
2. Run `node scripts/validate-repos-json.js`
3. Open a PR. No HTML edits are needed: the `/ecosystem/` and project pages are regenerated after merge

### Adding documentation directly

1. Create a markdown file in `research/` with a descriptive filename (e.g., `28-voice-mode-deep-dive.md`)
2. Include the source URL at the top of the file
3. Open a PR
4. The chunks rebuild runs automatically after merge

### Categories

| Category | What goes here |
|----------|---------------|
| Core & Official | NousResearch repos only |
| Skills & Skill Registries | Skill libraries, skill stores, agentskills.io implementations |
| Memory & Context | Memory providers, context engines, recall systems |
| Plugins & Extensions | Hermes plugins that add tools or capabilities |
| Multi-Agent & Orchestration | Multi-agent frameworks, fleet management, delegation |
| Workspaces & GUIs | Web UIs, desktop apps, dashboards for Hermes |
| Deployment & Infra | Docker images, Nix packages, deployment templates |
| Integrations & Bridges | Connectors to external platforms/services |
| Developer Tools | CLI tools, linters, migration helpers, dev utilities |
| Domain Applications | Purpose-built agents for specific use cases |
| Guides & Docs | Curated lists, tutorials, optimization guides |
| Forks & Derivatives | Meaningful forks with added functionality |

### Adding a use case

`/use-cases/` pages are curated bundles: a buildable outcome, the cross-category
stack it needs, and the real community stories that prove people actually build it.
They live in [`data/use-cases.json`](./data/use-cases.json) and are gated by
`node scripts/validate-use-cases.js`.

How the existing set was derived, and how to derive a new one:

1. **Start from demand, not from the catalog.** `data/user-stories.json` mirrors
   Nous's community story corpus (MIT — refresh it with
   `node scripts/sync-user-stories.js`). Group the headlines by category and look
   for an outcome that recurs across several independent stories. If you can only
   find one story, it isn't a use case yet.
2. **Write the intent in the user's words** — "I want Hermes running 24/7 handling
   my inbox", not "Personal Assistant". The `aliases` array is what the on-page
   free-text matcher searches, so put the phrasings people actually type there.
   Aliases must be unique across all use cases, or the matcher is ambiguous.
3. **Assemble a stack that spans at least three catalog categories.** This is
   enforced. A single-category bundle is a `/lists/` page, and we already have those.
   Every repo must already exist in `data/repos.json` — the recommender never
   reaches outside the catalog.
4. **Order the stack by decision weight**, not by star count. The `rationale`
   should explain why *this* combination and *this* order; if it reads like it
   could describe any five repos, it isn't earned yet.
5. **Cite at least three stories by `id`.** Never paste a quote into
   `use-cases.json` — quotes are resolved from the corpus at build time, so an
   upstream removal fails the validator instead of leaving a stale quotation.
6. **Use `gaps` honestly.** "Nothing strong in the catalog yet for X" is useful
   signal and is preferred over padding a stack with a weak pick.

## Testing

We run a production smoke test after every deploy. See [`TESTING.md`](./TESTING.md)
for what gets checked, how to run it locally against a Vercel preview, and how
to acknowledge known-broken-but-deferred issues without blocking CI.

If you're adding a new build step, data file, or page layout, consider whether
it warrants a new smoke check — `TESTING.md` walks through the pattern.

## Questions?

- Try the [Ask the Atlas](https://hermesatlas.com) chatbot
- Open a [bug report](https://github.com/ksimback/hermes-ecosystem/issues/new?template=report-bug.yml)
- For Hermes Agent itself (not this site), go to [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent/issues)
