# Brag SlimCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/creative/creative-brag-slim

FeaturesSkillsOptionalcreative

Launch video from a project or URL, upstream-maintained.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/creative/brag-slim`

Path

`optional-skills/creative/brag-slim`

Version

`0.4.0`

Author

Shunit Haviv Hakimi (shunithaviv)

License

MIT

Platforms

linux, macos, windows

Tags

`video`, `launch-video`, `marketing`, `motion-graphics`, `share-copy`

Related skills

[`brag`](/docs/user-guide/skills/optional/creative/creative-brag), [`hyperframes`](/docs/user-guide/skills/optional/creative/creative-hyperframes)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [Brag Slim (upstream-maintained)](#brag-slim-upstream-maintained)Copy Anchor Link

> **Catalog stub.** This entry is maintained upstream at [latent-spaces/brag](https://github.com/latent-spaces/brag): the project ships `/brag-slim` as a single `SKILL.md` under `skills/brag-slim/`. `hermes skills install official/creative/brag-slim` pulls the current file live from that repo (quarantined and scanned like any hub install) — this directory holds only the catalog metadata, so the vendored copy can never go stale.

`/brag-slim` is the lean `/brag`, written for Claude Opus 5.5: no Hyperframes, no bundled assets. The model builds the whole launch video itself (story, visuals, music, sound effects, mix and render) with the tools already on the machine. It takes the current project directory or a website URL, reuses the source's real UI, fonts and assets instead of redrawing them, and writes `brag-output/` with the plan, the rendered video and share copy. Options: `--tone`, `--format landscape|vertical|square`, `--duration`.

`brag` adds the classic Hyperframes workflow, the bundled soundtrack and SFX, and `--voice` narration (see its prerequisites). It includes this skill and hands off to it on Opus 5.5.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   No fixed toolchain: the model builds with whatever is installed. In practice that means FFmpeg for the audio mix and encode, plus a headless browser (Node with Playwright or Puppeteer, or Chrome) to draw frames from HTML and to capture websites that render their page with JavaScript.

Full documentation: [https://github.com/latent-spaces/brag#readme](https://github.com/latent-spaces/brag#readme)

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/creative/creative-brag-slim.md)

[

Brag

Previous Page

](/docs/user-guide/skills/optional/creative/creative-brag)[

Comfyui

Next Page

](/docs/user-guide/skills/optional/creative/creative-comfyui)
