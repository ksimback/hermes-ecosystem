# Hermes Agent v1.1.1 Release Notes

**Version:** v1.1.1
**Published:** 2026-12-24T20:49:16Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.1.1

# Hermes Agent v1.1.1

**Release Date:** December 24, 2026

> Patch release. It fixes sign-in for the Hermes Mobile apps against a v1.1.0 gateway, and rolls up the 45 PRs merged since v1.1.0 for every channel: the desktop apps (macOS .dmg/.zip, Windows installers, Linux AppImages), the Microsoft Store app, the CLI, Docker and Hermes Cloud. Full curated notes for this window ship with v1.2.0.

<!-- HERMES_BUILDS_TABLE -->

## Desktop downloads

| Platform | Installer |
|---|---|
| macOS · Apple Silicon | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.1/HermesBundled-1.1.1-mac-arm64.dmg) |
| Windows · Universal | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.1/HermesBundled-2026.8587.2368.0-win.msixbundle) |
| Windows · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.1/HermesBundled-1.1.1-win-x64.msixbundle) |
| Windows · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.1/HermesBundled-1.1.1-win-arm64.msixbundle) |
| Linux · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.1/HermesBundled-1.1.1-linux-x86_64.AppImage) |
| Linux · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.1.1/HermesBundled-1.1.1-linux-arm64.AppImage) |

<!-- /HERMES_BUILDS_TABLE -->

## Mobile sign-in fix

**Who was affected:** anyone using the released Hermes Mobile apps with a gateway on v1.1.0. Android failed at sign-in, and iOS got stuck once its first access token expired.

**What to do:** update the gateway to v1.1.1. Installed mobile apps then work again without an app update.

v1.1.0 added a login id to the sign-in and refresh responses that released mobile apps could not read. The id now comes back in a response header instead. Desktop v1.1.0 still gets the copy it expects, so it stays signed in when the gateway is updated. ([#175946](https://github.com/NousResearch/hermes-agent/pull/175946))

**Known edge case:** a gateway-to-gateway connection that signed in before this update, through a proxy that replaces its User-Agent, can lose its stored login id at the next refresh. Its own access keeps working. If Desktop then asks you to sign in again, or a sign-out does not reach the remote gateway, sign that connection in again.

Thanks to @Felskiiz, who wrote the first fix and confirmed it on an iPhone, and to @mjharavind, @Bounty13, @Oxyaxion and @whyyagswhy for reporting, tracing and reviewing it.

## About this release

Measured at commit `4f19896848cf`, the window since v1.1.0 contains **275 non-merge commits** across **604 changed files** (+46,447 / −4,354), **45 merged PRs** and **30 closed issues**.

Also in the window: large subagent fan-outs that queue in a rolling window with a spend ceiling, a choice of browser and profile for real-profile browsing, video and audio files that stay available on later turns, a Desktop view that explains prompt-cache misses, filtering group chat agents by machine, find and select-all inside Desktop file previews, and rollback protection for Linux AppImage updates.

**Full curated release notes for this window ship with v1.2.0**, covering everything since v1.1.0, including highlights and contributor credits.

## Updating

- **CLI:** Run `hermes update` or re-run the installer.
- **Docker / Hermes Cloud:** Pull `nousresearch/hermes-agent:stable` (or `:latest`) and recreate the container.
- **Desktop:** Use the in-app updater or download a build above. Microsoft Store installs update through the Store.

**Full Changelog:** [v1.1.0...v1.1.1](https://github.com/NousResearch/hermes-agent/compare/v1.1.0...v1.1.1)
