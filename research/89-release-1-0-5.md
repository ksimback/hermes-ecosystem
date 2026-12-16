# Hermes Agent v1.0.5 Release Notes

**Version:** v1.0.5
**Published:** 2026-12-16T13:28:21Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.5

# Hermes Agent v1.0.5

**Release Date:** December 16, 2026

> This patch rolls up 358 PRs merged since v1.0.4 for the CLI, desktop apps, Microsoft Store, Docker and Hermes Cloud. Full curated notes follow in v1.1.0.

<!-- HERMES_BUILDS_TABLE -->

## Desktop downloads

| Platform | Installer |
|---|---|
| macOS · Apple Silicon | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.5/HermesBundled-1.0.5-mac-arm64.dmg) |
| Windows · Universal | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.5/HermesBundled-2026.8388.516.0-win.msixbundle) |
| Windows · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.5/HermesBundled-1.0.5-win-x64.msixbundle) |
| Windows · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.5/HermesBundled-1.0.5-win-arm64.msixbundle) |
| Linux · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.5/HermesBundled-1.0.5-linux-x86_64.AppImage) |
| Linux · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.5/HermesBundled-1.0.5-linux-arm64.AppImage) |


## About this release

Measured at commit `e84079c39520`, the window since v1.0.4 contains **1,413 non-merge commits** across **1,694 changed files** (+67,467 / −12,060), **358 merged PRs** and **44 closed issues**.

Desktop now keeps the latest reply in view when a long chat resizes. Scrolling up still lets you hold your place.

Plugins can now keep skill edits out of automatic background reviews.

This patch includes named SSH machines as agent devices, the `hermes machines` command, Cloud machine labels on hover, adjustable completion sound volume, an option to disable sidebar reveal on hover, Codex quota reset times, Kling 4.5 Preview, HappyWan reference audio, video end frames, camera controls and new plugin catalog entries.

**The v1.1.0 release notes will cover every patch since v1.0.0**, with highlights and full contributor credits.

## Updating

- Desktop (macOS, Windows and Linux): use the built-in updater or download a build from the table above.
- Microsoft Store: update through the Store.
- CLI: run `hermes update` or rerun the installer.
- Docker / Hermes Cloud: use `nousresearch/hermes-agent:stable` or `:latest`.

**Full Changelog**: [v1.0.4...v1.0.5](https://github.com/NousResearch/hermes-agent/compare/v1.0.4...v1.0.5)
