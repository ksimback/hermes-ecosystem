# Hermes Agent v1.1.2 Release Notes

**Version:** v1.1.2
**Published:** 2026-12-28T02:40:07Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.1.2

# Hermes Agent v1.1.2

**Release Date:** December 27, 2026

> Patch release. This tag rolls up the 343 PRs merged since v1.1.1 into a stable release for every channel: the desktop apps (macOS .dmg/.zip, Windows installers, Linux AppImages), the Microsoft Store app, the CLI, Docker and Hermes Cloud. Full curated notes for this window ship with v1.2.0.

<!-- HERMES_BUILDS_TABLE -->

## Desktop downloads

| Platform | Installer |
|---|---|
| macOS · Apple Silicon | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.2/HermesBundled-1.1.2-mac-arm64.dmg) |
| Windows · Universal | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.2/HermesBundled-2026.8665.2170.0-win.msixbundle) |
| Windows · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.2/HermesBundled-1.1.2-win-x64.msixbundle) |
| Windows · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.2/HermesBundled-1.1.2-win-arm64.msixbundle) |
| Linux · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.2/HermesBundled-1.1.2-linux-x86_64.AppImage) |
| Linux · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.2/HermesBundled-1.1.2-linux-arm64.AppImage) |

<!-- /HERMES_BUILDS_TABLE -->

## New: an offer to repeat a finished task

After a task that makes sense to repeat, Hermes can show one card offering to run it on a schedule. Nothing is saved unless you allow it, a chat gets at most one offer, and typing your next message dismisses the card.

This is a trial. Only new installs that share usage metrics take part, and half of them see the offer. Existing installs and messaging apps do not. ([#176049](https://github.com/NousResearch/hermes-agent/pull/176049), [#176381](https://github.com/NousResearch/hermes-agent/pull/176381), [#176407](https://github.com/NousResearch/hermes-agent/pull/176407))

## About this release

Measured at commit `d8778557d325`, the window since v1.1.1 contains **1,128 non-merge commits** across **2,583 changed files** (+144,361 / −38,416), **343 merged PRs** and **169 closed issues**.

Also in the window: version history for files in Desktop with preview, compare and restore; Show in Explorer on files the agent displays; group chats across machines with no setup; saved SSH machines on Windows hosts; a review dialog for pending memory changes; the change drawn on approval cards for guarded file writes; wrapped long lines in text and Markdown previews; a finished badge that shows sooner for bots on other machines; an opt-in fallback when a Nous plan limit is hit; many speed improvements for long chats, chat switching and busy gateways; and a large batch of new plugin-catalog entries.

**Full curated release notes for this window ship with v1.2.0**, covering everything since v1.1.0, including highlights and contributor credits.

**Known issue:** in the browser version, a chat from another machine opened in its own window also connects back to the Hermes that served it. The chat works. Fixed for the next release. ([#177635](https://github.com/NousResearch/hermes-agent/pull/177635))

## Updating

- **CLI:** Run `hermes update` or re-run the installer.
- **Docker / Hermes Cloud:** Pull `nousresearch/hermes-agent:stable` (or `:latest`) and recreate the container.
- **Desktop:** Use the in-app updater or download a build above. Microsoft Store installs update through the Store.

**Full Changelog:** [v1.1.1...v1.1.2](https://github.com/NousResearch/hermes-agent/compare/v1.1.1...v1.1.2)

> [!NOTE]
> Published with auto-waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 9/10)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/52203520727); accepted at publish)
> Published with auto-waived test: `Full CI pipeline / OS-specific tests / Windows install + update E2E / Windows install.ps1 + hermes update E2E (test_upgrade_over_old_gateway.py 1/2 elevated)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/52203520727); accepted at publish)
> Published with auto-waived test: `Install and update E2E / windows: installer-script+desktop -> open-app-update (HEAD -> NEXT) / e2e` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/52203520727); accepted at publish)
