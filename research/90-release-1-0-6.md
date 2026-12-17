# Hermes Agent v1.0.6 Release Notes

**Version:** v1.0.6
**Published:** 2026-12-16T23:03:13Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.6

# Hermes Agent v1.0.6

## Mobile push notifications on Hermes Cloud

Pairing could succeed while Team Gateway left push notifications disconnected. Restarting the gateway didn’t help. Hermes now keeps outgoing push notifications available in relay mode and remembers the result of a restart even when a new gateway process takes over.

**If mobile setup stopped partway through, retry setup after your gateway updates.**

Thanks to @unsupportedpastels for [the fix](https://github.com/NousResearch/hermes-agent/pull/171223) and to Nacho for tracing the problem after pairing.

<!-- HERMES_BUILDS_TABLE -->

## Desktop downloads

| Platform | Installer |
|---|---|
| macOS · Apple Silicon | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.6/HermesBundled-1.0.6-mac-arm64.dmg) |
| Windows · Universal | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.6/HermesBundled-2026.8397.2045.0-win.msixbundle) |
| Windows · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.6/HermesBundled-1.0.6-win-x64.msixbundle) |
| Windows · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.6/HermesBundled-1.0.6-win-arm64.msixbundle) |
| Linux · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.6/HermesBundled-1.0.6-linux-x86_64.AppImage) |
| Linux · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.6/HermesBundled-1.0.6-linux-arm64.AppImage) |

<!-- /HERMES_BUILDS_TABLE -->

## Also in this patch

- **Desktop:** Hermes tells you when it has recovered from a crash.
- **Chat:** Hermes shrinks inline images and guards against resetting the session when a provider rejects an oversized request ([#167519](https://github.com/NousResearch/hermes-agent/pull/167519)).
- **Terminal:** Gateway timeout messages explain what didn’t answer instead of showing an internal method name.

Measured at commit `bfc3c81caa28`, this patch includes 246 non-merge commits across 511 files since v1.0.5. The full v1.1.0 notes will cover the changes since v1.0.0, including this patch.

## Updating

- **Hermes Cloud:** Retry mobile setup once your cloud gateway is on v1.0.6.
- **CLI:** Run `hermes update`.
- **Docker:** Pull `nousresearch/hermes-agent:stable` and recreate the container.
- **Desktop:** Use the in-app updater or download a build above. Microsoft Store installs update through the Store.

**Full Changelog:** [v1.0.5...v1.0.6](https://github.com/NousResearch/hermes-agent/compare/v1.0.5...v1.0.6)

> [!NOTE]
> Published with auto-waived test: `Full CI pipeline / OS-specific tests / Windows install + update E2E / Windows install.ps1 + hermes update E2E (test_crash_cells.py 1/3 git_hold_kills)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/49910796165); accepted at publish)
