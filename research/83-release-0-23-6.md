# Hermes Agent v0.23.6 Release Notes

**Version:** v0.23.6
**Published:** 2026-12-02T05:35:59Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v0.23.6

# Hermes Agent v0.23.6

**Release Date:** December 1, 2026

> Patch release. This tag rolls up the ~586 PRs merged since v0.23.5 into a stable release for the GitHub release (CLI and installers), the Microsoft Store app, Docker and Hermes Cloud. Full curated notes for this window ship with v0.24.0.

<!-- HERMES_BUILDS_TABLE -->

**What this patch changes for some setups:**

- Feishu / Lark, QQ Bot, DingTalk and Weixin now run as plugins instead of in core. Existing homes that use them get the plugin installed automatically; Feishu is installed by default and stays idle until configured.
- The ByteRover and RetainDB memory providers are removed.

## About this release

Measured at commit `a6d60eda2aa6`, the window since v0.23.5 contains **2,533 non-merge commits** across **4,998 changed files** (+165,466 / −103,936), **586 merged PRs** and **974 closed issues**.

Also in the window, undocumented here on purpose: a cron Inbox for scheduled-job results in Desktop and Web that you can continue in place, `/loop --forever` and `--later`, `/mute` as a per-chat toggle, status bars and `/usage` showing whether the prompt cache is live or cold (with time left), home-channel warnings before a Nous Portal sign-in expires, opt-in Matrix catch-up of messages sent while the gateway was down, agent-CLI providers pooling several logins per profile, cost multipliers in window-plan model pickers, the WhatsApp Web build pinned in config.yaml, a slash-command consolidation (`/verbose` as the one detail command; several commands folded into their parents), an opt-in typed-graph mode for the llm-wiki skill, faster plugin and package-manager passes, and a large batch of new plugin-catalog entries.

**Full curated release notes for this window ship with v0.24.0**, which will document everything from v0.23.0 onward — highlights, feature areas, and complete contributor credits. Nothing in this window is skipped.

## Updating

- Microsoft Store app: updates through the Store.
- Desktop app installed from the installer (.exe / .dmg): no change in this release; it updates with the next bundled release.
- CLI: `hermes update`, or re-run the installer one-liner.
- Docker / Hermes Cloud: `nousresearch/hermes-agent:stable` (or `:latest`).

**Full Changelog**: [v0.23.5...v0.23.6](https://github.com/NousResearch/hermes-agent/compare/v0.23.5...v0.23.6)
