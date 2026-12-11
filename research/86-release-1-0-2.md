# Hermes Agent v1.0.2 Release Notes

**Version:** v1.0.2
**Published:** 2026-12-11T08:05:57Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.2

# Hermes Agent v1.0.2

**Release Date:** December 10, 2026

> Patch release. v1.0.2 ships the desktop builds v1.0.1 left out: the macOS app (.dmg / .zip), the Windows installers (x64, arm64 and the universal bundle), the Linux AppImages (x64 and arm64), plus the Microsoft Store app, Docker and the CLI. It carries everything in v1.0.1 and the fixes merged since. Full curated notes for this window ship with v1.1.0.

<!-- HERMES_BUILDS_TABLE -->

## What's new since v1.0.1

- **Desktop builds for every platform.** The macOS, Windows standalone and Linux desktop apps now ship at the same version as the CLI, Store and Docker. Desktop apps installed from the .dmg or .exe update themselves to v1.0.2.
- **Desktop:** switching chats no longer flickers, unmounts the composer or jumps the scroll ([#166336](https://github.com/NousResearch/hermes-agent/pull/166336)); live dictation shows its transcript above the waveform ([#166355](https://github.com/NousResearch/hermes-agent/pull/166355)); the Portal Simple controls are reachable again ([#165125](https://github.com/NousResearch/hermes-agent/pull/165125)); a signed-out Webapp tab no longer shows the message box under its sign-in screen ([#167826](https://github.com/NousResearch/hermes-agent/pull/167826)).
- **Backup and import:** `hermes import` restores files a memory provider keeps outside the profile only under the paths that provider declares, says when and why an import must run twice, and keeps an exact undo point for every file `--keep-host` replaces ([#167678](https://github.com/NousResearch/hermes-agent/pull/167678)).
- **Nix:** the NixOS module routes the home through a root-owned copy of the container-mode file, so a launch's `HERMES_HOME` is judged as launched ([#167480](https://github.com/NousResearch/hermes-agent/pull/167480)).

## Updating

- Desktop app (.dmg / .exe / AppImage): updates itself, or download it from the table above.
- Microsoft Store app: updates through the Store.
- CLI: `hermes update`, or re-run the installer one-liner.
- Docker / Hermes Cloud: `nousresearch/hermes-agent:stable` (or `:latest`).

**Full Changelog**: [v1.0.1...v1.0.2](https://github.com/NousResearch/hermes-agent/compare/v1.0.1...v1.0.2)

> [!NOTE]
> Published with waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 4/6)` (expected tonight: the Webapp paging test fails on CI timing (fix merged for the next patch); the installed v1.0.0 Windows app never shows Update now to the acceptance harness (under investigation); macOS install legs timed out on slow runner network; one Windows HEAD->NEXT update leg failed once after passing 3 of 3 times on this commit, waived by @teknium1)
> Published with waived test: `Install and update E2E / windows: installer-script+desktop -> hermes-desktop-app-update (HEAD -> NEXT) / e2e` (expected tonight: the Webapp paging test fails on CI timing (fix merged for the next patch); the installed v1.0.0 Windows app never shows Update now to the acceptance harness (under investigation); macOS install legs timed out on slow runner network; one Windows HEAD->NEXT update leg failed once after passing 3 of 3 times on this commit, waived by @teknium1)
> Published with waived test: `macOS arm64 signed-package acceptance (arm64, https://hermes-assets.nousresearch.com/releases/tag... / macOS packaged bundle (open-app-update)` (the published-v1.0.0 to new-build update tests click the wrong buttons in v1.0.0's screens (test bug, v1.0.0's updater works; driver fix in #167971), waived by @teknium1)
> Published with waived test: `Windows signed-package acceptance (x64, https://hermes-assets.nousresearch.com/releases/tag/rc.3-... / Windows packaged bundle (open-app-update)` (the published-v1.0.0 to new-build update tests click the wrong buttons in v1.0.0's screens (test bug, v1.0.0's updater works; driver fix in #167971), waived by @teknium1)
> Published with waived test: `Windows signed-package acceptance (arm64, https://hermes-assets.nousresearch.com/releases/tag/rc.... / Windows packaged bundle (open-app-update)` (the published-v1.0.0 to new-build update tests click the wrong buttons in v1.0.0's screens (test bug, v1.0.0's updater works; driver fix in #167971), waived by @teknium1)
