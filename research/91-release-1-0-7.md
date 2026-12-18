# Hermes Agent v1.0.7 Release Notes

**Version:** v1.0.7
**Published:** 2026-12-18T07:05:25Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.7

# Hermes Agent v1.0.7

**Release Date:** December 17, 2026

> Patch release. This tag rolls up the 148 PRs merged since v1.0.6 into a stable release for every channel: the desktop apps (macOS .dmg/.zip, Windows installers, Linux AppImages), the Microsoft Store app, the CLI, Docker and Hermes Cloud. Full curated notes for this window ship with v1.1.0.

<!-- HERMES_BUILDS_TABLE -->

## Desktop downloads

| Platform | Installer |
|---|---|
| macOS · Apple Silicon | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.7/HermesBundled-1.0.7-mac-arm64.dmg) |
| Windows · Universal | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.7/HermesBundled-2026.8429.1051.0-win.msixbundle) |
| Windows · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.7/HermesBundled-1.0.7-win-x64.msixbundle) |
| Windows · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.7/HermesBundled-1.0.7-win-arm64.msixbundle) |
| Linux · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.7/HermesBundled-1.0.7-linux-x86_64.AppImage) |
| Linux · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.7/HermesBundled-1.0.7-linux-arm64.AppImage) |

<!-- /HERMES_BUILDS_TABLE -->

## About this release

Measured at commit `364f6582025d`, the window since v1.0.6 contains **398 non-merge commits** across **925 changed files** (+34,855 / −5,160), **148 merged PRs** and **32 closed issues**.

Also in the window, undocumented here on purpose: next-prompt suggestions shown as ghost text in the Desktop composer (with a setting to turn them off), faster chat opening and session switching in Desktop, Portal chat tabs led by a live status mark, Inkling 2 Mini as a local-runtime option for 16 GB GPUs and 32 GB RTX Sparks, plugins calling Nous Portal through a credentialed provider request, and client feeds read from hermes-assets first.

**Full curated release notes for this window ship with v1.1.0**, which will document everything from v1.0.0 onward: highlights, feature areas, and complete contributor credits. Nothing in this window is skipped.

## Updating

- **CLI:** Run `hermes update`, or re-run the installer one-liner.
- **Docker / Hermes Cloud:** Pull `nousresearch/hermes-agent:stable` (or `:latest`) and recreate the container.
- **Desktop:** Use the in-app updater or download a build above. Microsoft Store installs update through the Store.

**Full Changelog:** [v1.0.6...v1.0.7](https://github.com/NousResearch/hermes-agent/compare/v1.0.6...v1.0.7)
