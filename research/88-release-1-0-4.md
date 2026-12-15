# Hermes Agent v1.0.4 Release Notes

**Version:** v1.0.4
**Published:** 2026-12-14T15:00:28Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.4

# Hermes Agent v1.0.4

**Release Date:** December 13, 2026

> Patch release. This tag rolls up the ~146 PRs merged since v1.0.3 into a stable release for every channel: the desktop apps (macOS .dmg/.zip, Windows installers, Linux AppImages), the Microsoft Store app, the CLI, Docker and Hermes Cloud. Full curated notes for this window ship with v1.1.0.

<!-- HERMES_BUILDS_TABLE -->

## About this release

Measured at commit `3158e0779add`, the window since v1.0.3 contains **480 non-merge commits** across **1,353 changed files** (+59,788 / −14,989), **146 merged PRs** and **49 closed issues**.

Also in the window, undocumented here on purpose: composer autocomplete from past prompts, like the CLI; model lists that refresh when opened instead of on a timer; live mic words and a waveform in voice calls, Voice Chat and dictation; Dictate as one on/off switch with live words; clearer copy on which voice call the call button starts; About & Updates listing every machine once with its own version and Update button; signing in to CLI-backed providers (and adding more accounts) from the desktop app; remote execution on this computer as a plain On/Off switch; plugin auto-update on by default, with a note on what it did; free-trial countdown and sign-in copy; Responses-API `compaction_trigger` for manual `/compress` on eligible routes; a cross-process lock and compare-and-set for config writes; `security.require_https_downloads` to opt out of the plain-http npm mirror; a one-click dismiss for goals that went stale; and less idle polling in the desktop app's subagent and worktree panels.

**Full curated release notes for this window ship with v1.1.0**, which will document everything from v1.0.0 onward — highlights, feature areas, and complete contributor credits. Nothing in this window is skipped.

## Updating

- Desktop app (.dmg / .exe / AppImage): updates itself, or download it from the table above.
- Microsoft Store app: updates through the Store.
- Windows desktop app on v1.0.3: after the in-app update finishes, open Hermes again from Start. v1.0.3's updater installs v1.0.4 but cannot reopen it; nothing is lost. From v1.0.4 on, the app reopens itself after updating.
- CLI: `hermes update`, or re-run the installer one-liner.
- Docker / Hermes Cloud: `nousresearch/hermes-agent:stable` (or `:latest`).

**Full Changelog**: [v1.0.3...v1.0.4](https://github.com/NousResearch/hermes-agent/compare/v1.0.3...v1.0.4)

> [!NOTE]
> Published with auto-waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 1/10)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/49287489874); accepted at publish)
> Published with auto-waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 9/10)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/49287489874); accepted at publish)
