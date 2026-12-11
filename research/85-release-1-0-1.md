# Hermes Agent v1.0.1 Release Notes

**Version:** v1.0.1
**Published:** 2026-12-11T00:41:13Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.1

# Hermes Agent v1.0.1

**Release Date:** December 10, 2026

> Patch release. This tag rolls up the ~311 PRs merged since v1.0.0 into a stable release for the GitHub release (CLI and installers), the Microsoft Store app, Docker and Hermes Cloud. Full curated notes for this window ship with v1.1.0.

<!-- HERMES_BUILDS_TABLE -->

## About this release

Measured at commit `1432f26bd6`, the window since v1.0.0 contains **1,481 non-merge commits** across **3,044 changed files** (+143,078 / −41,776), **311 merged PRs** and **179 closed issues**.

Also in the window, undocumented here on purpose: plain MCP installs with unified status, disable and remove across Desktop, the TUI and the classic CLI; a Stable / Canary / Main update-channel picker for the Webapp and remote hosts; in-place migration of Desktop source installs to Stable bundles; capability consent review in the plugin installer; a unified Settings › Models page with an agent picker; ChatGPT on the Connections page; slim and rows looks for the redesigned chat sidebar plus a Sidebar view picker in Appearance; a truthful wait-status indicator in Desktop chats; claiming a pre-booted hosted instance without a restart; `gateway.api_port` to pin the private listener's port; faster session listing and resume reads in the TUI gateway; llama.cpp engines installed on demand instead of shipped in desktop bundles; a docs site rebuilt on Fumadocs and Next.js; and a dompurify security bump in the docs app (GHSA-hrxw-jjj6-2g2j).

**Full curated release notes for this window ship with v1.1.0**, which will document everything from v1.0.0 onward — highlights, feature areas, and complete contributor credits. Nothing in this window is skipped.

## Updating

- Microsoft Store app: updates through the Store.
- Desktop app installed from the installer (.exe / .dmg): no change in this release; it updates with the next bundled release.
- CLI: `hermes update`, or re-run the installer one-liner.
- Docker / Hermes Cloud: `nousresearch/hermes-agent:stable` (or `:latest`).

**Full Changelog**: [v1.0.0...v1.0.1](https://github.com/NousResearch/hermes-agent/compare/v1.0.0...v1.0.1)
