# Hermes Agent v1.0.3 Release Notes

**Version:** v1.0.3
**Published:** 2026-12-12T20:35:40Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.3

# Hermes Agent v1.0.3

**Release Date:** December 12, 2026

> Patch release. This tag rolls up the ~372 PRs merged since v1.0.2 into a stable release for every channel: the desktop apps (macOS .dmg/.zip, Windows installers, Linux AppImages), the Microsoft Store app, the CLI, Docker and Hermes Cloud. Full curated notes for this window ship with v1.1.0.

<!-- HERMES_BUILDS_TABLE -->

## Windows app on v1.0.0–v1.0.2: updating to this release

> **Windows Store-style app (App Installer / Store) on v1.0.0–v1.0.2: updating to this release.** The in-app update fails while the background gateway is running (error 0x80073D02; #167580). To update: click **Update now**; when it fails, leave the **"Update Hermes Agent?"** window open, end the Hermes gateway (`python.exe`) in Task Manager, then click **Update**. From this release on, in-app updates drain the gateway themselves (#168133).

## About this release

Measured at commit `0d1146454c`, the window since v1.0.2 contains **1,660 non-merge commits** across **2,366 changed files** (+133,324 / −28,734), **372 merged PRs** and **145 closed issues**.

Also in the window, undocumented here on purpose: Gemini Transcribe 1 as a built-in speech-to-text provider, microphone and speaker selection for CLI/TUI voice, ElevenLabs Realtime and Grok as live voice engines, GPT-Live on a ChatGPT subscription sign-in, spoken progress lines and voice-answered approvals in Voice Chat, the next compaction summary prepared ahead of time by default and reused by `/compress`, goals that re-check their blocker and resume themselves, hot-reload of an updated plugin's platform adapter, a model search box in the Desktop model sheet, a faster code highlighter and many Desktop sidebar and composer speedups, and `openai/gpt-6.3-astra` in the OpenRouter and Nous Portal pickers.

**Full curated release notes for this window ship with v1.1.0**, which will document everything from v1.0.0 onward — highlights, feature areas, and complete contributor credits. Nothing in this window is skipped.

## Updating

- Desktop app (.dmg / .exe / AppImage): updates itself, or download it from the table above.
- Microsoft Store app: updates through the Store.
- CLI: `hermes update`, or re-run the installer one-liner.
- Docker / Hermes Cloud: `nousresearch/hermes-agent:stable` (or `:latest`).

**Full Changelog**: [v1.0.2...v1.0.3](https://github.com/NousResearch/hermes-agent/compare/v1.0.2...v1.0.3)

> [!NOTE]
> Published with auto-waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 9/10)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/49016509751); accepted at publish)
