# Hermes Agent v1.0.0 Release Notes

**Version:** v1.0.0
**Published:** 2026-12-08T12:23:18Z
**Source:** https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.0

> [!NOTE]
> Published with waived test: `Full CI pipeline / Python tests / e2e` (test-harness reds, product path verified: core Gemini e2e expected the provider that moved to the google plugin (removed in #166103); one-off meta-ai catalog-refresh egress flake (#166114); Windows x64 in-app update succeeded and relaunched, harness then read an empty old install folder (#166115; arm64 leg passed), waived by @teknium1)
> Published with waived test: `Windows signed-package acceptance (x64, https://hermes-assets.nousresearch.com/releases/tag/rc.3-... / packaged bundle (open-app-update)` (test-harness reds, product path verified: core Gemini e2e expected the provider that moved to the google plugin (removed in #166103); one-off meta-ai catalog-refresh egress flake (#166114); Windows x64 in-app update succeeded and relaunched, harness then read an empty old install folder (#166115; arm64 leg passed), waived by @teknium1)

# Hermes Agent v1.0.0 — The Olympus Release

**Release Date:** December 8, 2026
**Since v0.23.0:** ~22,110 commits · ~5,345 merged PRs (about half of them plugin-catalog entries) · ~18,380 files changed · ~1,562,000 insertions · ~442,000 deletions · **~3,340 issues closed** · ~2,300 contributors

> **The Olympus Release.** v0.22.0 got you through the door and v0.23.0 built the hearth everyone gathers around. 1.0 is the climb's summit: Hermes takes its seat as an agent you can leave running. The headline is a fully redesigned Desktop and Webapp, on by default, with your Hermes Cloud machines appearing on their own once you sign in. Under it, Hermes now behaves like something that lives on your machine for good: it starts at login, adds a messaging channel without a restart, waits for your work before it restarts, picks subagents back up after a crash, and keeps its prompt cache warm only while that saves you money. MCP gets one screen to steer every server, group chats span computers and can be reshaped mid-conversation, setup is one question with a free start, and the plugin catalog nearly tripled to over 2,900 entries. This release rolls up and fully documents the v0.23.1–v0.23.6 patch tags.

<!-- HERMES_BUILDS_TABLE -->

---

## ✨ Highlights

- **Let a remote or Cloud agent work on your own computer, only when you allow it** — When your agent runs somewhere else (a Hermes Cloud machine, an SSH box, a remote URL), it can now run terminal commands, read and edit files, and drive the screen on the computer where the Desktop app is open. It knows what that computer is, so "check my Downloads folder" or "run this on my laptop" just works. Off by default: turn it on under Settings → Machines → Your computer, and pick Ask every time (an Allow once / Allow for this chat / Deny card in the chat) or Always allow. Dangerous-command approvals still apply, and API keys are stripped from what it runs. ([#165743](https://github.com/NousResearch/hermes-agent/pull/165743))

- **A redesigned Hermes Desktop and Webapp** — The workspace has a new layout: one navigation rail (Chats, Agents, Connections, Capabilities, Library, Routines, Settings), a sidebar grouped by machine, agent and project, an overview page for each agent, and split views on any page. It is the default in the Desktop app and in the Webapp; the classic layout is one switch away under Settings → Appearance, with your chats and settings unchanged either way. ([#152168](https://github.com/NousResearch/hermes-agent/pull/152168), [#162983](https://github.com/NousResearch/hermes-agent/pull/162983), [#163252](https://github.com/NousResearch/hermes-agent/pull/163252), [#163048](https://github.com/NousResearch/hermes-agent/pull/163048) — @ghgoodreau)

- **Your Hermes Cloud machines show up by themselves** — Sign in to Nous and every Hermes Cloud machine on your account appears on the Machines page in Desktop and the Webapp, ready to use, with no URLs or tokens to paste. Sleeping machines stay asleep until you open one. Settings → Backup & Transfer can also save your whole agent to one file, or move it onto a cloud agent in two clicks, with Undo; on a server with no screen, `hermes cloud transfer` does the same over SSH. ([#164777](https://github.com/NousResearch/hermes-agent/pull/164777), [#165278](https://github.com/NousResearch/hermes-agent/pull/165278), [#165385](https://github.com/NousResearch/hermes-agent/pull/165385), [#165346](https://github.com/NousResearch/hermes-agent/pull/165346), [#156330](https://github.com/NousResearch/hermes-agent/pull/156330), [#165902](https://github.com/NousResearch/hermes-agent/pull/165902) — @benbarclay, @BearHuddleston)

- **Hermes stays on: starts at login, adds channels live, restarts politely** — New installs run Hermes in the background at login, so your messaging bots, routines and phone connection keep working after a reboot (opt out in setup or Settings → System → Startup). Add a bot token or turn on a channel while Hermes runs and that channel connects within seconds, with no restart. When an update does need a restart, Hermes keeps answering and restarts once your work is done, instead of cutting turns off on a timer; `hermes update --force` stops everything at once if you want that. ([#165216](https://github.com/NousResearch/hermes-agent/pull/165216), [#160180](https://github.com/NousResearch/hermes-agent/pull/160180), [#165535](https://github.com/NousResearch/hermes-agent/pull/165535), [#164282](https://github.com/NousResearch/hermes-agent/pull/164282), [#155532](https://github.com/NousResearch/hermes-agent/pull/155532), [#155524](https://github.com/NousResearch/hermes-agent/pull/155524) — @unsupportedpastels, @Glucksberg, @WenhuaXia)

- **A prompt cache that manages itself** — Model providers charge far less for the part of a conversation they have cached, but that cache expires. Hermes now keeps a chat's cache warm only while that is cheaper than re-sending, compacts an idle chat before its cache runs out, and shows a live countdown in the status bar and `/usage` so you know when stepping away costs more. On by default (`prompt_caching.cache_ttl: auto`). ([#156101](https://github.com/NousResearch/hermes-agent/pull/156101), [#156455](https://github.com/NousResearch/hermes-agent/pull/156455), [#160592](https://github.com/NousResearch/hermes-agent/pull/160592), [#164246](https://github.com/NousResearch/hermes-agent/pull/164246), [#161103](https://github.com/NousResearch/hermes-agent/pull/161103), [#161454](https://github.com/NousResearch/hermes-agent/pull/161454))

- **Subagents that survive a crash** — A background helper agent stopped by a restart, a crash or a usage limit can be continued in its own conversation and folder instead of starting over; set `delegation.auto_resume: true` to have that happen automatically. Subagents no longer stop at a fixed step count, and a chat running many helpers in separate git worktrees shows an "N branches" list with who owns each branch and its PR state. ([#154163](https://github.com/NousResearch/hermes-agent/pull/154163), [#154353](https://github.com/NousResearch/hermes-agent/pull/154353), [#164764](https://github.com/NousResearch/hermes-agent/pull/164764), [#164737](https://github.com/NousResearch/hermes-agent/pull/164737) — @100yenadmin)

- **MCP from one screen, and connections that heal themselves** — Type `/mcp` (or `hermes mcp`) to see every MCP server, turn individual tools on and off live, reconnect, sign in or out, or switch a server off, including servers that come bundled inside plugins; Desktop's Connections page does the same. Restarted servers reconnect on their own, broken ones back off instead of respawning forever, and sign-in now works with Google, Microsoft Entra and monday.com servers. ([#163891](https://github.com/NousResearch/hermes-agent/pull/163891), [#163815](https://github.com/NousResearch/hermes-agent/pull/163815), [#157815](https://github.com/NousResearch/hermes-agent/pull/157815), [#162320](https://github.com/NousResearch/hermes-agent/pull/162320), [#162898](https://github.com/NousResearch/hermes-agent/pull/162898) — @alt-glitch, @anarch666, @prineycom)

- **Group chats that span computers, and an Inbox for your routines** — Every group chat now runs on a gateway, so it keeps going without Desktop open and can seat bots from other machines. Add or remove bots in a running group chat without losing its history, see which tools each bot used for its reply, and watch a "Waiting on teammates" card while they work. Results of jobs you schedule from Desktop or the Webapp land in a new Inbox, with unread badges, where you can reply to keep the conversation going. ([#150656](https://github.com/NousResearch/hermes-agent/pull/150656), [#149655](https://github.com/NousResearch/hermes-agent/pull/149655), [#144792](https://github.com/NousResearch/hermes-agent/pull/144792), [#164800](https://github.com/NousResearch/hermes-agent/pull/164800), [#164314](https://github.com/NousResearch/hermes-agent/pull/164314), [#165329](https://github.com/NousResearch/hermes-agent/pull/165329), [#158555](https://github.com/NousResearch/hermes-agent/pull/158555) — @dokterdok, @unsupportedpastels, @ghgoodreau, @nitinkhannaio)

- **One question to get started, free** — `hermes setup` used to walk you through five screens. Now it asks one: how do you want to power Hermes? Pick the free model and you are chatting with no account and no API key, and setup never installs a background service you did not ask for. ([#157746](https://github.com/NousResearch/hermes-agent/pull/157746), [#157689](https://github.com/NousResearch/hermes-agent/pull/157689))

- **Rewind your chat with Esc Esc, and a terminal that knows what Hermes is doing** — Press Esc twice to browse your conversation in place, use ←/→ to hop between your earlier prompts, and press Enter to edit one and send it again, in both the classic CLI and the TUI. Terminals that track agents can now show whether Hermes is working, waiting on your approval or done, and reopen it on the same session after a restart. ([#149665](https://github.com/NousResearch/hermes-agent/pull/149665), [#140837](https://github.com/NousResearch/hermes-agent/pull/140837), [#160797](https://github.com/NousResearch/hermes-agent/pull/160797) — @KoNit-K, @ajensenwaud, @freqyfreqy, @kshitijk4poor)

- **Agents nobody is watching cannot ship code** — A turn Hermes starts on its own (a routine, a wake-up, a background job) now refuses merges, releases and pushes to `main` however the command is spelled. Only an admin can turn on `/yolo`, and only in a private chat. On by default. ([#163453](https://github.com/NousResearch/hermes-agent/pull/163453), [#163433](https://github.com/NousResearch/hermes-agent/pull/163433) — @huklaa)

- **The in-app browser signs in for you** — Fill saved logins from the Hermes vault, Bitwarden or 1Password right from the address bar, and optionally bring your real browser's sign-ins along. When a site texts a one-time code mid-task on Slack or Discord, you type it into a private form only you can open; the model never sees it. ([#150283](https://github.com/NousResearch/hermes-agent/pull/150283), [#155584](https://github.com/NousResearch/hermes-agent/pull/155584) — @JamRov, @Chukwuebuka-2003, @kira-ariaki)

- **New frontier models** — Gemini 4 Neon, Hydrogen and Carbon; GPT-6.2 Astra and Sol (plus Pro), with a 900K-context choice on a Codex subscription; and Claude Mythos 5.2 with `/fast` mode and 1M context. All listed in the model pickers by default. ([#159341](https://github.com/NousResearch/hermes-agent/pull/159341), [#154632](https://github.com/NousResearch/hermes-agent/pull/154632), [#157769](https://github.com/NousResearch/hermes-agent/pull/157769), [#164371](https://github.com/NousResearch/hermes-agent/pull/164371), [#152393](https://github.com/NousResearch/hermes-agent/pull/152393) — @unsupportedpastels, @jquesnelle)

- **A plugin ecosystem nearly three times the size** — The plugin catalog grew from 1,051 to 2,918 entries, many from the Plugin Hackathon, and the Verified tier for vendor-built plugins grew from 9 to 20 (Adaption, Tripo3D, Fish Audio, Apify, Together, Obsidian, NVIDIA and more). Plugin authors get a published list of supported imports, their own RPC methods, cards posted into chats, new session hooks, and a CI warning on our side when a core change would break their plugin. The official Hermes Mobile connector now installs on every profile and stays idle until you pair a phone. ([#150166](https://github.com/NousResearch/hermes-agent/pull/150166), [#154207](https://github.com/NousResearch/hermes-agent/pull/154207), [#160665](https://github.com/NousResearch/hermes-agent/pull/160665), [#148773](https://github.com/NousResearch/hermes-agent/pull/148773), [#142005](https://github.com/NousResearch/hermes-agent/pull/142005), [#157177](https://github.com/NousResearch/hermes-agent/pull/157177), [#151120](https://github.com/NousResearch/hermes-agent/pull/151120), [#157986](https://github.com/NousResearch/hermes-agent/pull/157986), [#165323](https://github.com/NousResearch/hermes-agent/pull/165323) — @unsupportedpastels, @alt-glitch, @victor-kyriazakos)

- **Leaner and lighter** — Every request sends about 2,600 fewer prompt tokens (three tool-schema trims), code edits are type-checked in about 20 ms, a mistyped tool name is refused instead of run as a different tool, and terminal commands run about twice as fast without writing secrets to disk. Desktop downloads are about 200 MiB smaller (Chromium arrives the first time you use the browser), and six messaging platforms moved out of core into plugins that install themselves for anyone who used them. ([#152464](https://github.com/NousResearch/hermes-agent/pull/152464), [#153254](https://github.com/NousResearch/hermes-agent/pull/153254), [#152474](https://github.com/NousResearch/hermes-agent/pull/152474), [#162852](https://github.com/NousResearch/hermes-agent/pull/162852), [#161315](https://github.com/NousResearch/hermes-agent/pull/161315), [#157669](https://github.com/NousResearch/hermes-agent/pull/157669), [#164163](https://github.com/NousResearch/hermes-agent/pull/164163), [#150210](https://github.com/NousResearch/hermes-agent/pull/150210), [#159649](https://github.com/NousResearch/hermes-agent/pull/159649), [#159641](https://github.com/NousResearch/hermes-agent/pull/159641), [#159639](https://github.com/NousResearch/hermes-agent/pull/159639))

---

## ⚠️ Upgrade notes

- **Webhook signatures:** the old body-only `X-Webhook-Signature` header is now rejected with a 401, even from loopback. Generic webhook senders must switch to `X-Webhook-Signature-V2` plus `X-Webhook-Timestamp`; GitHub and Linear signature headers keep working. ([#154153](https://github.com/NousResearch/hermes-agent/pull/154153), [#155374](https://github.com/NousResearch/hermes-agent/pull/155374) — @c2h5oh)
- **Messaging platforms that left core:** Feishu/Lark, Weixin, QQ Bot, DingTalk, WeCom and Yuanbao are now plugins, and homes that used them get the plugin installed automatically with the same settings. DingTalk, WeCom and Yuanbao are unsupported Hermes Labs plugins: a home that only set them up in `.env` gets a one-line notice and runs `hermes plugins install dingtalk` (or `wecom`). New users install Feishu with `hermes plugins install feishu`. ([#150210](https://github.com/NousResearch/hermes-agent/pull/150210), [#159649](https://github.com/NousResearch/hermes-agent/pull/159649), [#159641](https://github.com/NousResearch/hermes-agent/pull/159641), [#159639](https://github.com/NousResearch/hermes-agent/pull/159639))
- **ByteRover and RetainDB memory** moved to Hermes Labs plugins; existing users are switched over with a one-time notice, new users run `hermes plugins install byterover` (or `retaindb`). ([#159622](https://github.com/NousResearch/hermes-agent/pull/159622))
- **Slash commands consolidated:** `/reload-mcp` and `/reload-skills` are now `/reload mcp` and `/reload skills`; `/verbose` is the one detail command, `/resume` is the one way back to an old chat, and `/loop` absorbs `/heartbeat`. Retired names reply with the new spelling. ([#161323](https://github.com/NousResearch/hermes-agent/pull/161323), [#161327](https://github.com/NousResearch/hermes-agent/pull/161327), [#161402](https://github.com/NousResearch/hermes-agent/pull/161402), [#161331](https://github.com/NousResearch/hermes-agent/pull/161331), [#161293](https://github.com/NousResearch/hermes-agent/pull/161293))
- **Subagents have no step cap by default.** Set `delegation.max_iterations` to bring one back. ([#164764](https://github.com/NousResearch/hermes-agent/pull/164764))
- **Dashboard and `hermes serve` chats now run in the profile's gateway** when `dashboard.sessions` is unset; set `dashboard.sessions: legacy` to keep the old behaviour. Both commands print a deprecation notice. ([#163897](https://github.com/NousResearch/hermes-agent/pull/163897))
- **New installs start Hermes at login.** Opt out in setup or Settings → System → Startup; CI, Docker, Nix and non-interactive installs are unchanged. ([#165216](https://github.com/NousResearch/hermes-agent/pull/165216))
- **Chromium is no longer bundled with Desktop.** The first browser task downloads it (about 200 MB). ([#164163](https://github.com/NousResearch/hermes-agent/pull/164163))
- **Scheduled jobs created from a Desktop or Web chat** deliver to the new Inbox instead of posting a note into that chat. ([#158555](https://github.com/NousResearch/hermes-agent/pull/158555))
- **Plugin authors:** `SessionDB` and the `hermes_state` modules are gone; a stand-in warns once and is removed in v0.27.0. ([#151855](https://github.com/NousResearch/hermes-agent/pull/151855) — @yoniebans)

---

## 🏗️ Core Agent, Providers & Tools

### Prompt caching and compaction
- **One prompt-cache lifecycle per chat** — A single clock now records what each request asked a provider to cache and what it actually kept. `/context` shows how long the cache is guaranteed warm, and `prompt_caching.cache_ttl` defaults to `auto` (1 hour for chats a person types into, 5 minutes for subagents, cron and one-shot runs). Hermes keeps the cache warm with cheap keep-alives while that costs less than re-sending the prompt, including while a long reply is still generating. When keep-alives stop paying, the idle chat is compacted before the cache runs out,. Nous Portal gets the full 1-hour lifecycle. ([#156101](https://github.com/NousResearch/hermes-agent/pull/156101), [#156455](https://github.com/NousResearch/hermes-agent/pull/156455), [#160592](https://github.com/NousResearch/hermes-agent/pull/160592), [#160651](https://github.com/NousResearch/hermes-agent/pull/160651), [#164246](https://github.com/NousResearch/hermes-agent/pull/164246), [#159768](https://github.com/NousResearch/hermes-agent/pull/159768) — @rogtrik)
- **Sibling subagents share a cache** — Subagents of one parent now read each other's cached prompt on OpenAI models, where they shared nothing before. Claude subagents now share almost their whole prompt instead of about half. ([#153385](https://github.com/NousResearch/hermes-agent/pull/153385))
- **Old tool output is archived, not lost** — On the local terminal backend, the old tool results that compaction drops are saved to disk byte for byte, with a pointer the agent can page back through `read_file`. The note left behind keeps the details that matter, such as a failed command's exit code. Once the cache has already expired, this prune runs by default. ([#156455](https://github.com/NousResearch/hermes-agent/pull/156455), [#157395](https://github.com/NousResearch/hermes-agent/pull/157395) — @100yenadmin)
- **Compaction got much more reliable** — Messages you send survive compaction exactly once. Summaries now reach Claude, Bedrock and Codex requests and stay in your language. Hidden reasoning on Codex, xAI and Claude is counted, so heavy chats really do compact, and a stale second compaction can no longer overwrite a fresh summary. ([#161809](https://github.com/NousResearch/hermes-agent/pull/161809), [#161816](https://github.com/NousResearch/hermes-agent/pull/161816), [#152422](https://github.com/NousResearch/hermes-agent/pull/152422), [#162201](https://github.com/NousResearch/hermes-agent/pull/162201), [#133276](https://github.com/NousResearch/hermes-agent/pull/133276) — @seongj-un, @Sahilvishnaliya, @DresvyanskiyDenis, @Talcum3155, @kshitijk4poor)

### Subagents
- **Subagents survive restarts and crashes** — A background subagent stopped by a gateway restart, a crash or a usage limit can now be continued on its own conversation and in its own worktree with `delegate_task(action="continue")`. With opt-in `delegation.auto_resume`, the gateway resumes it on its own and the parent hears nothing until there is a real answer. ([#154163](https://github.com/NousResearch/hermes-agent/pull/154163), [#154353](https://github.com/NousResearch/hermes-agent/pull/154353), [#164016](https://github.com/NousResearch/hermes-agent/pull/164016) — @100yenadmin)
- **No step cap for subagents** — Subagents no longer stop at 250 steps. Like the main agent, they have no step limit unless you set `delegation.max_iterations`. Agents also state whether parallel results come back together or one by one. ([#164764](https://github.com/NousResearch/hermes-agent/pull/164764), [#152461](https://github.com/NousResearch/hermes-agent/pull/152461))

### Models and providers
- **New models** — Gemini 4 Neon, Hydrogen and Carbon on Nous Portal, OpenRouter and Vertex. GPT-6.2 Astra and Sol (+ Pro) on OpenAI, Codex, OpenRouter and Nous Portal, with a working `-900k` large-context choice on a Codex subscription. Also Claude Fable 5.2, Claude Mythos 5.2 with `/fast` and a 1M context, MiniMax-M4 and M3.1-Flash, Amazon Ergo 1.0, and Qwen4 35B-A3B in the local catalog. Pickers drop delisted ids. ([#159341](https://github.com/NousResearch/hermes-agent/pull/159341), [#155103](https://github.com/NousResearch/hermes-agent/pull/155103), [#157141](https://github.com/NousResearch/hermes-agent/pull/157141), [#157769](https://github.com/NousResearch/hermes-agent/pull/157769), [#164371](https://github.com/NousResearch/hermes-agent/pull/164371), [#152220](https://github.com/NousResearch/hermes-agent/pull/152220), [#152393](https://github.com/NousResearch/hermes-agent/pull/152393), [#163489](https://github.com/NousResearch/hermes-agent/pull/163489), [#162774](https://github.com/NousResearch/hermes-agent/pull/162774), [#164475](https://github.com/NousResearch/hermes-agent/pull/164475), [#163343](https://github.com/NousResearch/hermes-agent/pull/163343) — @unsupportedpastels, @opti-josh-holt, @vortexopenclaw, @kshitijk4poor, @jquesnelle, @SaladDay)
- **Solstice and Nous vision** — Solstice now uses the stateless Interactions API, so thinking streams into the chat. Nous models that accept images now get them directly instead of through a separate describer model. ([#159701](https://github.com/NousResearch/hermes-agent/pull/159701), [#158499](https://github.com/NousResearch/hermes-agent/pull/158499) — @unsupportedpastels, @helix4u)
- **Fallback and credential pools got much more reliable** — A fallback is announced the moment it happens, with the provider's error. A dead primary hands over at once. A short throttle benches a key for 30 seconds instead of an hour, and one rate limit no longer hides a logged-in provider for days. Codex and Anthropic logins rotate to a healthy sibling. ([#156848](https://github.com/NousResearch/hermes-agent/pull/156848), [#165136](https://github.com/NousResearch/hermes-agent/pull/165136), [#163439](https://github.com/NousResearch/hermes-agent/pull/163439), [#162892](https://github.com/NousResearch/hermes-agent/pull/162892), [#162393](https://github.com/NousResearch/hermes-agent/pull/162393), [#161724](https://github.com/NousResearch/hermes-agent/pull/161724) — @kokhlo, @JiaDe-Wu, @probepark)

### Tools
- **Leaner tool list** — Text-to-speech and `manage_connections` now load on demand through Tool Search, and six core tool schemas were tightened. That saves about 2,600 tokens per request with the same task success. ([#152464](https://github.com/NousResearch/hermes-agent/pull/152464), [#153254](https://github.com/NousResearch/hermes-agent/pull/153254), [#152474](https://github.com/NousResearch/hermes-agent/pull/152474))
- **File tools cover shell jobs** — `read_file` can tail logs and list folders, and `search_files` says when a search found everything. `execute_code` cells get ready-to-use results and can import deferred tools. ([#157545](https://github.com/NousResearch/hermes-agent/pull/157545), [#162353](https://github.com/NousResearch/hermes-agent/pull/162353))
- **Faster type checks on edits** — Python edits are now checked by ty and TypeScript edits by tsrs, which answer a warm edit in about 20 ms., with pyright/tsserver as fallback. ([#162852](https://github.com/NousResearch/hermes-agent/pull/162852))
- **Safer tool calls** — A call missing a required argument is refused with the field named. A mistyped tool name is no longer run as a different tool. A repeated identical call is told to change course instead of ending the turn. ([#153189](https://github.com/NousResearch/hermes-agent/pull/153189), [#161315](https://github.com/NousResearch/hermes-agent/pull/161315), [#162547](https://github.com/NousResearch/hermes-agent/pull/162547), [#161844](https://github.com/NousResearch/hermes-agent/pull/161844) — @j-nolan, @H2KFORGIVEN, @rotty3000, @liuhao1024)

### Approvals and security
- **Unattended turns cannot ship code** — A turn Hermes starts by itself (Kanban wake, cron, webhook) now refuses merges, releases, GitHub API writes and pushes to `main`/`master`, whatever way the command is spelled. Only an admin can turn on `/yolo`, and only in their own chat. ([#163453](https://github.com/NousResearch/hermes-agent/pull/163453), [#163681](https://github.com/NousResearch/hermes-agent/pull/163681), [#163680](https://github.com/NousResearch/hermes-agent/pull/163680), [#163433](https://github.com/NousResearch/hermes-agent/pull/163433) — @huklaa)
- **Approval gate and secret masking hardened** — More wrapped, quoted and encoded dangerous commands now get the approval prompt or the hardline block. Secrets are masked in more places (reasoning fields, exports, spills, logs) and with fewer false positives. ([#162901](https://github.com/NousResearch/hermes-agent/pull/162901), [#162172](https://github.com/NousResearch/hermes-agent/pull/162172), [#155258](https://github.com/NousResearch/hermes-agent/pull/155258), [#155288](https://github.com/NousResearch/hermes-agent/pull/155288) — @c2h5oh)

### Sessions, storage and memory
- **Storage behind one interface** — Hermes now talks to its conversation store through a storage interface that every backend must pass, with SQLite as the shipped backend. Chats refused as `storage_unavailable` open again. ([#149565](https://github.com/NousResearch/hermes-agent/pull/149565), [#149567](https://github.com/NousResearch/hermes-agent/pull/149567), [#151825](https://github.com/NousResearch/hermes-agent/pull/151825), [#157325](https://github.com/NousResearch/hermes-agent/pull/157325) — @yoniebans)
- **Memory providers** — ByteRover and RetainDB moved out of core to Hermes Labs plugins. Existing users are switched over automatically with a one-time notice. Providers now get the model, the previous message and whether a session was resumed. ([#159622](https://github.com/NousResearch/hermes-agent/pull/159622), [#150257](https://github.com/NousResearch/hermes-agent/pull/150257), [#150569](https://github.com/NousResearch/hermes-agent/pull/150569) — @kshitijk4poor, @diskerror, @eisene)

---

## 📱 Messaging Platforms (Gateway)

### Messaging gateway
- **Turn a channel on without restarting the gateway** — Adding a bot token, saving a channel in Desktop or the dashboard, or installing a platform plugin now starts just that channel within seconds. Changing its settings restarts only that adapter, and disabling it lets the current turn finish first. ([#160180](https://github.com/NousResearch/hermes-agent/pull/160180), [#165535](https://github.com/NousResearch/hermes-agent/pull/165535), [#164282](https://github.com/NousResearch/hermes-agent/pull/164282) — @unsupportedpastels)
- **Restarts and updates no longer kill live work** — A restart request used to refuse new messages for up to 30 minutes and then kill whatever was still running. Now the gateway keeps serving and restarts once it is idle. The new `hermes update --force` stops everything right away when you want that. ([#155532](https://github.com/NousResearch/hermes-agent/pull/155532), [#155524](https://github.com/NousResearch/hermes-agent/pull/155524), [#155475](https://github.com/NousResearch/hermes-agent/pull/155475) — @Glucksberg, @WenhuaXia)
- **`/mute` silences one chat** — Hermes ignores messages in that chat (no reply, no model call) until you send `/mute` again or a timed mute runs out. Slash commands keep working, and the mute survives restarts. ([#93415](https://github.com/NousResearch/hermes-agent/pull/93415))
- **Stopped subagents can be continued** — A background subagent cut off by a gateway restart, a crash or a provider failure can be continued in its own conversation and worktree, and the restart notice names the ones you can continue. ([#154163](https://github.com/NousResearch/hermes-agent/pull/154163), [#154638](https://github.com/NousResearch/hermes-agent/pull/154638), [#154131](https://github.com/NousResearch/hermes-agent/pull/154131) — @100yenadmin)
- **Long replies arrive whole** — On Telegram and Discord, a reply longer than 8 messages now arrives as one `.md` file, so nothing is cut off. Split replies keep their links, tables and styling. ([#153476](https://github.com/NousResearch/hermes-agent/pull/153476), [#144245](https://github.com/NousResearch/hermes-agent/pull/144245), [#153072](https://github.com/NousResearch/hermes-agent/pull/153072) — @junjuny0227, @liuhao1024, @GravityMsc)
- **Sign-in codes on Slack and Discord** — When a site texts or emails a login code mid-task, Hermes posts an "Enter code" button that opens a private form only for you. The model never sees the code, and it is not posted or logged. ([#155584](https://github.com/NousResearch/hermes-agent/pull/155584) — @Chukwuebuka-2003, @kira-ariaki)
- **Telegram got a large reliability sweep** — Albums and the photo or file sent right after a question now arrive as one turn. Fixed: forum topics, DM-topic reuse, flood-ban handling, polling recovery, media upload retries, rich formatting, and messages sent while the gateway was off. Reasoning now appears above the answer in one message. New opt-ins: `dm_threads: shared` (one session per DM) and `anchor_multipart_replies`. ([#151712](https://github.com/NousResearch/hermes-agent/pull/151712), [#150978](https://github.com/NousResearch/hermes-agent/pull/150978), [#150983](https://github.com/NousResearch/hermes-agent/pull/150983), [#152117](https://github.com/NousResearch/hermes-agent/pull/152117), [#156625](https://github.com/NousResearch/hermes-agent/pull/156625), [#155680](https://github.com/NousResearch/hermes-agent/pull/155680), [#155627](https://github.com/NousResearch/hermes-agent/pull/155627), [#163116](https://github.com/NousResearch/hermes-agent/pull/163116) — @edgecatlab)
- **Other platforms** — Discord voice replies now play in the call, and slash commands no longer fail with "Unknown Integration". Slack forwards and pasted message links reach the agent. Generated videos are attached like images. Matrix can opt in to answering messages sent during an outage (`catch_up_window_seconds`), and WhatsApp pairing supports passkeys. ([#165001](https://github.com/NousResearch/hermes-agent/pull/165001), [#157564](https://github.com/NousResearch/hermes-agent/pull/157564), [#150477](https://github.com/NousResearch/hermes-agent/pull/150477), [#161827](https://github.com/NousResearch/hermes-agent/pull/161827), [#133299](https://github.com/NousResearch/hermes-agent/pull/133299), [#150938](https://github.com/NousResearch/hermes-agent/pull/150938) — @xxxigm, @jarvis-marcadaxstudios, @kshitijk4poor, @victor-kyriazakos, @srojk34, @100yenadmin, @helix4u)
- **Feishu / Lark, Weixin, QQ Bot and DingTalk moved to plugins** — Existing users are migrated automatically on `hermes update` or the next start, with the same settings. Google Meet and the Teams meeting pipeline moved to opt-in official plugins. ([#159651](https://github.com/NousResearch/hermes-agent/pull/159651), [#159644](https://github.com/NousResearch/hermes-agent/pull/159644), [#159638](https://github.com/NousResearch/hermes-agent/pull/159638), [#159653](https://github.com/NousResearch/hermes-agent/pull/159653), [#160177](https://github.com/NousResearch/hermes-agent/pull/160177))
- **Gateway housekeeping** — With `compression.idle_compact_after_seconds` set, idle chats are now compacted in the background. Headless gateways warn their home channel before a Nous Portal sign-in expires. Scratch folders are pruned hourly for every profile, and Linux foreground commands run in their own systemd scope, so a memory-heavy build cannot take the gateway down. ([#160641](https://github.com/NousResearch/hermes-agent/pull/160641), [#162323](https://github.com/NousResearch/hermes-agent/pull/162323), [#164386](https://github.com/NousResearch/hermes-agent/pull/164386), [#132247](https://github.com/NousResearch/hermes-agent/pull/132247) — @Abelion512, @Liudon, @MohamadKanso, @cmyyy, @oppih, @kshitijk4poor)
- **Clients and plugins** — `hermes gateway attach --json` and `hermes gateway tickets` let your own apps and SSH-tunnel clients connect. `hermes profile create` now goes through the running gateway. Plugins can now see pending prompts and which client sent each turn. ([#142166](https://github.com/NousResearch/hermes-agent/pull/142166), [#155321](https://github.com/NousResearch/hermes-agent/pull/155321), [#152607](https://github.com/NousResearch/hermes-agent/pull/152607), [#153223](https://github.com/NousResearch/hermes-agent/pull/153223), [#158407](https://github.com/NousResearch/hermes-agent/pull/158407) — @alt-glitch, @unsupportedpastels, @kshitijk4poor)

### Cron and Kanban
- **Cron delivery is more precise** — Jobs can post to a named Telegram DM topic, and jobs created in a topic report back there. New opt-ins: a fresh thread for every run (`cron_fresh_thread_per_run`) and dropping the response wrapper for a single job (`--no-wrap-response`). ([#151111](https://github.com/NousResearch/hermes-agent/pull/151111), [#153534](https://github.com/NousResearch/hermes-agent/pull/153534), [#155662](https://github.com/NousResearch/hermes-agent/pull/155662), [#155631](https://github.com/NousResearch/hermes-agent/pull/155631) — @Sahil-SS9, @iamfoz)
- **Cron and Kanban runs survive trouble** — A run that spans a gateway restart now delivers once, and briefly locked ledgers no longer skip or fail jobs. Broken `[SILENT]` markers stay out of chat. Kanban workers survive gateway stalls, and cap edits apply without a restart. ([#161780](https://github.com/NousResearch/hermes-agent/pull/161780), [#162116](https://github.com/NousResearch/hermes-agent/pull/162116), [#158541](https://github.com/NousResearch/hermes-agent/pull/158541), [#161716](https://github.com/NousResearch/hermes-agent/pull/161716), [#162108](https://github.com/NousResearch/hermes-agent/pull/162108) — @eduvm)

---

## 🖥️ Desktop App & Webapp

### A redesigned workspace
- **Desktop and the Webapp open in a new interface by default** — One left navigation rail (Chats, Agents, Connections, Capabilities, Library, Routines, Settings), a sidebar grouped by machine, agent and project, a hub per agent (Overview, History, Settings), right-click "Open in split", and a Simple or Engineer layout. Classic stays one switch away in Settings → Appearance. ([#152168](https://github.com/NousResearch/hermes-agent/pull/152168), [#162983](https://github.com/NousResearch/hermes-agent/pull/162983), [#163252](https://github.com/NousResearch/hermes-agent/pull/163252) — @ghgoodreau)
- **Agents get faces, and the sidebar does more** — 256 agent orbs synced across Desktop, Bot Mode and the gateway; session filter and sort, drag-to-reorder projects, and live running and waiting-on-subagents indicators. ([#162994](https://github.com/NousResearch/hermes-agent/pull/162994), [#163015](https://github.com/NousResearch/hermes-agent/pull/163015), [#163031](https://github.com/NousResearch/hermes-agent/pull/163031), [#163272](https://github.com/NousResearch/hermes-agent/pull/163272) — @ghgoodreau, @BearHuddleston)

### Chats, Inbox and the in-app browser
- **An Inbox for scheduled-job results** — Jobs created from a Desktop or Web chat now file each run into a sidebar Inbox with an unread badge and a notification. Reply to a finished run and it becomes a normal chat with the full Desktop toolset. Routine results also reach the notification tray. ([#158555](https://github.com/NousResearch/hermes-agent/pull/158555), [#163181](https://github.com/NousResearch/hermes-agent/pull/163181) — @ghgoodreau)
- **Back up your agent, or move it to Hermes Cloud** — Settings → Backup & Transfer saves every profile, memory, skill, schedule and chat to one file, or replaces a chosen Hermes Cloud agent with this one. Undo is offered after the transfer. ([#156330](https://github.com/NousResearch/hermes-agent/pull/156330))
- **Sign in to sites in the in-app browser** — A key button fills a saved login from the Hermes vault, Bitwarden or 1Password (it never submits the form), and "Use My Real Browser Profile" now signs the in-app browser in with your real browser's cookies. ([#150283](https://github.com/NousResearch/hermes-agent/pull/150283) — @JamRov)
- **Pages the agent builds open in the preview pane** beside the chat. Small charts and widgets still render inline. ([#163413](https://github.com/NousResearch/hermes-agent/pull/163413))
- **The prompt cache is visible** — The status bar shows "Cache live · 4m" counting down, including on a reopened chat before you send. ([#161103](https://github.com/NousResearch/hermes-agent/pull/161103), [#161454](https://github.com/NousResearch/hermes-agent/pull/161454))
- **MCP servers can ask you to fill in a form** — The answers you type are checked against the server's schema, then sent back. ([#144809](https://github.com/NousResearch/hermes-agent/pull/144809) — @coldcrippy)
- **Also new:** Free-plan limit cards offer View plans or "Send when it resets" in the same chat; a `hermes` terminal shows turns Desktop sends into the same session; `hermes://launch` just opens the app; plugins can use browser PKCE sign-in with a paste fallback for remote sessions. ([#162581](https://github.com/NousResearch/hermes-agent/pull/162581), [#162554](https://github.com/NousResearch/hermes-agent/pull/162554), [#158326](https://github.com/NousResearch/hermes-agent/pull/158326), [#162561](https://github.com/NousResearch/hermes-agent/pull/162561) — @ghgoodreau, @unsupportedpastels)

### Bot Mode & Group Chats
- **Every group chat runs on a gateway, across computers** — New group chats keep running with Desktop closed. They can seat bots, named profiles included, from other computers' gateways. If a machine isn't ready, the dialog says what to change and offers Retry. ([#150656](https://github.com/NousResearch/hermes-agent/pull/150656), [#149655](https://github.com/NousResearch/hermes-agent/pull/149655) — @dokterdok)
- **"Waiting on teammates"** — A Bot Chat lists each unsettled message to another bot (queued, working, waiting on you, failed), with Open to jump to the teammate's chat. ([#144792](https://github.com/NousResearch/hermes-agent/pull/144792))
- **Group chats got much more reliable** — No more dropped messages while a turn settles, stuck bots behind an abandoned turn, or lost room records. ([#150240](https://github.com/NousResearch/hermes-agent/pull/150240), [#150485](https://github.com/NousResearch/hermes-agent/pull/150485), [#158809](https://github.com/NousResearch/hermes-agent/pull/158809), [#160154](https://github.com/NousResearch/hermes-agent/pull/160154) — @kshitijk4poor)

### Webapp, dashboard & gateways
- **One saved-gateways list for Desktop and the Webapp** — The Webapp gets the full Saved connections page and reaches every saved gateway through the machine serving it, including over SSH. ([#147291](https://github.com/NousResearch/hermes-agent/pull/147291), [#150904](https://github.com/NousResearch/hermes-agent/pull/150904) — @BearHuddleston)
- **Move an old dashboard backend onto the gateway** — `hermes gateway migrate --backends` reports old `hermes dashboard`/`serve` services, and the dashboard's System page Move button does the move (Restore rolls it back). `webapp.host` can be one LAN or Tailscale IP, and `hermes dashboard password` sets the sign-in without a prompt. ([#152245](https://github.com/NousResearch/hermes-agent/pull/152245), [#157376](https://github.com/NousResearch/hermes-agent/pull/157376), [#157393](https://github.com/NousResearch/hermes-agent/pull/157393), [#157484](https://github.com/NousResearch/hermes-agent/pull/157484), [#159302](https://github.com/NousResearch/hermes-agent/pull/159302) — @unsupportedpastels)
- **Plugins can run a profile's backend in a sandbox** — A desktop plugin can run a profile's backend on this computer, after a native consent dialog. Folder and site requests from that sandbox get Allow / Always / Deny cards. ([#156727](https://github.com/NousResearch/hermes-agent/pull/156727), [#156726](https://github.com/NousResearch/hermes-agent/pull/156726) — @jquesnelle)
- **Also new:** Desktop reports when you're at the keyboard, so phone-notification plugins can stay quiet. Messaging setup lists official and verified catalog platforms and installs them on pick. Peers reach a hosted agent through `/api/peer` with a short-lived pass. Sign-in warns when it can let in more than one person. ([#158424](https://github.com/NousResearch/hermes-agent/pull/158424), [#160183](https://github.com/NousResearch/hermes-agent/pull/160183), [#152395](https://github.com/NousResearch/hermes-agent/pull/152395), [#163441](https://github.com/NousResearch/hermes-agent/pull/163441) — @unsupportedpastels, @calvinnwq)
- **Dashboard and Desktop security hardening** — The Files API and file previews refuse credential stores and SSH keys. Logout ends basic-auth sessions, and link prefetch refuses private addresses. ([#153682](https://github.com/NousResearch/hermes-agent/pull/153682), [#155433](https://github.com/NousResearch/hermes-agent/pull/155433), [#153855](https://github.com/NousResearch/hermes-agent/pull/153855), [#154481](https://github.com/NousResearch/hermes-agent/pull/154481) — @c2h5oh)

### Updates & packaging
- **Updates download in the background** — Linux AppImages now update in-app with delta downloads. Windows MSIX updates stage while Hermes runs, so downtime drops to about 20 seconds. Every packaged build pre-stages, so "Restart to update" is quick (you can turn this off). ([#154578](https://github.com/NousResearch/hermes-agent/pull/154578), [#162731](https://github.com/NousResearch/hermes-agent/pull/162731), [#163206](https://github.com/NousResearch/hermes-agent/pull/163206) — @BearHuddleston)

### Hermes Cloud, machines and the Webapp
- **Your Hermes Cloud machines appear on their own** — Signed in to Nous, every Cloud machine on the account is listed on the Machines page with its status and saved as a connection, in both Desktop and the Webapp. Sleeping machines are never woken by background polls, a refused Nous login shows one Sign in again prompt, and one machine can be disconnected without signing out. ([#164777](https://github.com/NousResearch/hermes-agent/pull/164777), [#165278](https://github.com/NousResearch/hermes-agent/pull/165278), [#165385](https://github.com/NousResearch/hermes-agent/pull/165385), [#165346](https://github.com/NousResearch/hermes-agent/pull/165346), [#165630](https://github.com/NousResearch/hermes-agent/pull/165630) — @benbarclay, @BearHuddleston, @unsupportedpastels)
- **Hermes keeps running after a reboot** — Installers and first-run Desktop setup now turn on "Run Hermes in the background at login" by default, so bots, routines and mobile connections survive a restart. Existing installs are unchanged; toggle it under Settings → System → Startup or `hermes gateway install`. ([#165216](https://github.com/NousResearch/hermes-agent/pull/165216) — @unsupportedpastels)
- **SSH machines share the host's gateway** — Desktop now attaches an SSH connection to the gateway already running on that host instead of starting its own (opt out with `--no-ssh-gateway-attach`), and attach failures say why. ([#164240](https://github.com/NousResearch/hermes-agent/pull/164240) — @unsupportedpastels)
- **The Webapp does more in a browser** — Saved SSH machines are reachable from the browser machine list, chats on relayed machines pop out into their own tabs, file previews refresh when the file changes, File Browser can rename, server-scanned Git repos show up in Projects, and full profile archives download as a stream. Phone notifications now go through a service worker. ([#165016](https://github.com/NousResearch/hermes-agent/pull/165016), [#164858](https://github.com/NousResearch/hermes-agent/pull/164858), [#164835](https://github.com/NousResearch/hermes-agent/pull/164835), [#164857](https://github.com/NousResearch/hermes-agent/pull/164857), [#165028](https://github.com/NousResearch/hermes-agent/pull/165028), [#164832](https://github.com/NousResearch/hermes-agent/pull/164832), [#165015](https://github.com/NousResearch/hermes-agent/pull/165015) — @BearHuddleston)
- **`hermes webapp` opens on the first try** — It turns on `webapp.enabled`, restarts a gateway that predates the change, and accepts `--host`/`--port`. ([#165115](https://github.com/NousResearch/hermes-agent/pull/165115) — @unsupportedpastels)
- **Dashboard and `hermes serve` chats run in the gateway** — `dashboard.sessions` now defaults to `gateway` (`legacy` restores the old in-process mode); an on-demand gateway started for the dashboard connects no messaging bots and runs no scheduled jobs. Both commands print a deprecation notice pointing at the Webapp and Desktop. ([#164247](https://github.com/NousResearch/hermes-agent/pull/164247), [#165117](https://github.com/NousResearch/hermes-agent/pull/165117), [#163897](https://github.com/NousResearch/hermes-agent/pull/163897) — @unsupportedpastels)

### Bot Mode and Group Chats
- **Group chats you can change after creating them** — Add or remove Bots in an existing group chat and keep its history. The room has a one-row header and an Overview pane, and each bot's reply now records which tools it ran, whether they worked and how long they took. ([#164800](https://github.com/NousResearch/hermes-agent/pull/164800), [#165329](https://github.com/NousResearch/hermes-agent/pull/165329), [#164314](https://github.com/NousResearch/hermes-agent/pull/164314) — @nitinkhannaio, @ghgoodreau, @unsupportedpastels)
- **Bot screens and folders in the redesign** — An agent's Overview shows its computer screen (live, or the last frame), opens it in the side panel and offers + New routine. Bot folders show on the Agents page and in the sidebar. ([#163412](https://github.com/NousResearch/hermes-agent/pull/163412), [#164805](https://github.com/NousResearch/hermes-agent/pull/164805), [#164326](https://github.com/NousResearch/hermes-agent/pull/164326) — @ghgoodreau, @unsupportedpastels)

### Chats and composer
- **Links that show their state** — GitHub PR and Linear issue links in replies shorten to `PR #N` / `TEAM-N` with a live status icon and a hover card, using your own GitHub or Linear access. ([#165012](https://github.com/NousResearch/hermes-agent/pull/165012), [#165290](https://github.com/NousResearch/hermes-agent/pull/165290) — @unsupportedpastels)
- **See every branch a chat is working on** — When subagents work in their own worktrees, the composer shows an "N branches" list with each branch, its owner and PR state. Forked chats nest under their parent. ([#164737](https://github.com/NousResearch/hermes-agent/pull/164737), [#165317](https://github.com/NousResearch/hermes-agent/pull/165317), [#165369](https://github.com/NousResearch/hermes-agent/pull/165369) — @ghgoodreau)
- **A simpler composer** — One row that grows as you type, one-click dictation, a Talk strip, a model picker with Favorites, sorting and "Best for" filters, and status bar chips you can reorder by drag or keyboard. `/queue` now takes a screenshot, and `/new <name>` titles the chat. ([#164234](https://github.com/NousResearch/hermes-agent/pull/164234), [#165145](https://github.com/NousResearch/hermes-agent/pull/165145), [#165593](https://github.com/NousResearch/hermes-agent/pull/165593), [#164255](https://github.com/NousResearch/hermes-agent/pull/164255), [#165451](https://github.com/NousResearch/hermes-agent/pull/165451) — @ghgoodreau, @unsupportedpastels)
- **Stop does one thing** — Stop ends the reply and leaves background processes, helpers and queued messages alone; if it fails the chat says so and offers Retry. ([#164809](https://github.com/NousResearch/hermes-agent/pull/164809))
- **Updates wait for your work** — Desktop and the Webapp list the chats an update is waiting on, let you jump to them, continue in the background or cancel. ([#164792](https://github.com/NousResearch/hermes-agent/pull/164792) — @BearHuddleston)

### Settings, agents and Hermes Market
- **Configure without editing files** — Create, edit and delete custom personalities, add your own `.env` keys per profile in Tools & Keys, and edit saved vault credentials. Settings is a full page with search. ([#164796](https://github.com/NousResearch/hermes-agent/pull/164796), [#164560](https://github.com/NousResearch/hermes-agent/pull/164560), [#165601](https://github.com/NousResearch/hermes-agent/pull/165601), [#164762](https://github.com/NousResearch/hermes-agent/pull/164762), [#163787](https://github.com/NousResearch/hermes-agent/pull/163787) — @DavidMetcalfe, @unsupportedpastels, @ghgoodreau)
- **Hermes Market** — The Plugins & skills catalog is now Hermes Market. Installs can run in the background, plugin updates show with an Update button, and an agent's settings page can update or uninstall its plugins. ([#163797](https://github.com/NousResearch/hermes-agent/pull/163797), [#164258](https://github.com/NousResearch/hermes-agent/pull/164258), [#165573](https://github.com/NousResearch/hermes-agent/pull/165573), [#165489](https://github.com/NousResearch/hermes-agent/pull/165489) — @ghgoodreau)
- **Problems in config.yaml show at launch** — A toast names each issue and how to fix it, instead of a warning only in the gateway log. ([#163859](https://github.com/NousResearch/hermes-agent/pull/163859))
- **Custom models declare their reasoning levels** — `reasoning_efforts` on a model limits the Desktop menu and `/reasoning` to levels its template accepts. ([#164699](https://github.com/NousResearch/hermes-agent/pull/164699) — @webtecnica)

---

## 🖥️ CLI, TUI & Install

### CLI and TUI
- **Esc Esc now browses the transcript inline** — The v0.23.0 rewind list picker is replaced: the first Esc shows "esc again to edit previous message", the second lights up your latest prompt in the transcript, ←/→ jump between your prompts, and Enter puts the chosen one back in the box to edit and resend. Nothing is deleted until you send, and `f` still forks from that point. Classic CLI and TUI. ([#149665](https://github.com/NousResearch/hermes-agent/pull/149665))
- **Terminals can show what Hermes is doing and reopen it** — The CLI and TUI report idle, working, blocked (approval, question, sign-in) and done or error states over OSC 7501, so terminals that track agents can badge the tab. Terminals that support OSC 7577 can relaunch Hermes in a pane with the session it was showing. Both are on by default; turn them off with `display.program_status: false` / `display.program_resume: false`. ([#140837](https://github.com/NousResearch/hermes-agent/pull/140837), [#160797](https://github.com/NousResearch/hermes-agent/pull/160797) — @KoNit-K, @ajensenwaud, @freqyfreqy, @kshitijk4poor)
- **New terminal commands** — `hermes fallback check [--live] [--json]` checks each fallback provider without starting a chat. `hermes clipboard image --json` gives other apps a supported way to paste images. `hermes doctor` and `hermes status` now show which process owns your chat sessions when an old standalone serve or dashboard is still running. ([#152477](https://github.com/NousResearch/hermes-agent/pull/152477), [#150285](https://github.com/NousResearch/hermes-agent/pull/150285), [#165116](https://github.com/NousResearch/hermes-agent/pull/165116) — @kshitijk4poor, @webtecnica, @unsupportedpastels)
- **The CLI stays in step with long chats** — Background processes stay in the dock and status bar after compression, the chat's name stays on the status bar, and a message you type while a long summary runs stops the old turn and gets answered instead of dropped. ([#162085](https://github.com/NousResearch/hermes-agent/pull/162085), [#156662](https://github.com/NousResearch/hermes-agent/pull/156662), [#161835](https://github.com/NousResearch/hermes-agent/pull/161835) — @theluckystrike)

### Plugins from the terminal
- **Edit plugin settings without leaving the terminal** — New `hermes plugins config <name>` lists every setting a plugin declares with its current value and edits it with pickers, type checks and masked key prompts. `hermes plugins install` now ends by offering to edit those settings. ([#158114](https://github.com/NousResearch/hermes-agent/pull/158114), [#158152](https://github.com/NousResearch/hermes-agent/pull/158152))
- **Default plugins arrive on their own** — Catalog plugins that Nous marks as default are installed and enabled on install, on `hermes update` and when a profile is created. A plugin you remove stays removed. A pass over 80 profiles dropped from 11.6 to 3.6 minutes. ([#154858](https://github.com/NousResearch/hermes-agent/pull/154858), [#161310](https://github.com/NousResearch/hermes-agent/pull/161310))
- **Several logins per agent-CLI provider** — One profile can now hold several logins for a provider that runs an agent CLI (such as the Claude subscription plugin). A login that hits its usage limit is benched until it resets, and the next request uses the next one. ([#161419](https://github.com/NousResearch/hermes-agent/pull/161419))

### Terminal and sandboxes
- **Long commands run to their own timeout** — Foreground `terminal` commands and process waits were cut at 420 s with no output. They now run to the timeout they ask for. ([#137243](https://github.com/NousResearch/hermes-agent/pull/137243) — @huanshan5195)
- **Terminal secrets stay off disk, and commands run about twice as fast** — Secret values carry between commands in memory instead of in the on-disk shell snapshot. A trivial command on the local backend went from about 30 ms to about 15 ms. ([#157669](https://github.com/NousResearch/hermes-agent/pull/157669))
- **sudo passwords go only to sudo** — The password is handed to each `sudo` through an askpass helper, so the rest of the command never reads it from its input. This now covers local, SDK and remote backends. ([#154649](https://github.com/NousResearch/hermes-agent/pull/154649), [#155056](https://github.com/NousResearch/hermes-agent/pull/155056), [#155036](https://github.com/NousResearch/hermes-agent/pull/155036) — @unsupportedpastels)
- **Sandboxes recover instead of wedging** — If the working folder is deleted, the next command runs in the nearest folder that still exists, on local, Docker, SSH and cloud backends. An SSH host that goes silent is dropped in about a minute instead of hanging every command, and removed Docker sandboxes no longer leave orphaned volumes behind. ([#138827](https://github.com/NousResearch/hermes-agent/pull/138827), [#156250](https://github.com/NousResearch/hermes-agent/pull/156250), [#165191](https://github.com/NousResearch/hermes-agent/pull/165191), [#164382](https://github.com/NousResearch/hermes-agent/pull/164382) — @suhas-svg)
- **The approval floor catches more** — It now blocks Windows disk wipes, drive-root deletes and shutdowns even with approvals off, sees commands that follow a heredoc, and flags fetch-then-run and pipe-to-interpreter patterns. ([#155280](https://github.com/NousResearch/hermes-agent/pull/155280), [#155467](https://github.com/NousResearch/hermes-agent/pull/155467), [#155408](https://github.com/NousResearch/hermes-agent/pull/155408) — @c2h5oh, @pierrenode, @KoNit-K)

### Install, update and packaging
- **Updates finish or roll back cleanly** — A failed `hermes update` now ends fully applied or fully rolled back, and tells you the real reason and a next step that works. The post-update guard never overwrites a readable `state.db`. ([#162750](https://github.com/NousResearch/hermes-agent/pull/162750), [#161813](https://github.com/NousResearch/hermes-agent/pull/161813), [#158110](https://github.com/NousResearch/hermes-agent/pull/158110) — @xxxigm, @kvnloo, @arcabotai)
- **Smaller desktop downloads** — Desktop bundles no longer ship Chromium. The browser tool installs it on first use instead, which saves about 200 MiB per platform download. Signed per-architecture Windows `.msixbundle` downloads cut a remote install or upgrade from over an hour to about 5 minutes. ([#155097](https://github.com/NousResearch/hermes-agent/pull/155097), [#164163](https://github.com/NousResearch/hermes-agent/pull/164163), [#161709](https://github.com/NousResearch/hermes-agent/pull/161709) — @BearHuddleston)
- **Docker, Nix and Termux fixes** — Docker containers no longer fill their volume after an image upgrade, get stuck in a restart loop after a root-run command, or rescan the whole data volume on each `PUID` restart. On Nix, plugin and extras changes now work. On Termux, messages stop failing. ([#148532](https://github.com/NousResearch/hermes-agent/pull/148532), [#161733](https://github.com/NousResearch/hermes-agent/pull/161733), [#165405](https://github.com/NousResearch/hermes-agent/pull/165405), [#161754](https://github.com/NousResearch/hermes-agent/pull/161754), [#158670](https://github.com/NousResearch/hermes-agent/pull/158670) — @IAvecilla, @trippyogi)

---

## 🔧 Plugins, Skills & MCP

### Plugins, Skills & MCP

#### MCP
- **New `/mcp` picker, and plugin MCP servers you can switch off** — `/mcp` (CLI) and a bare `hermes mcp` open a three-screen picker: pick a server, then view and toggle its tools, reconnect, enable or disable it, or sign in or out. Servers that come from plugins can now be enabled and disabled from the CLI (`hermes mcp enable|disable`), `hermes tools`, the REST API and Desktop Connections, and tool toggles apply live without a reconnect. ([#163891](https://github.com/NousResearch/hermes-agent/pull/163891) — @alt-glitch)
- **One `/reload` command** — `/reload mcp` and `/reload skills` replace `/reload-mcp` and `/reload-skills` on every surface. The old names now reply with the new spelling. ([#161323](https://github.com/NousResearch/hermes-agent/pull/161323))
- **Sign-in works on more hosted servers** — Logins now complete for Google's Gmail and Calendar servers (which list tools without a login), Microsoft Entra multi-tenant, monday.com and authorize URLs that already have a query string, and a configured `oauth.scope` is what the consent screen asks for. A 401 on a tool call tells the agent to ask you to run `hermes mcp login`, and an unreadable token file no longer signs you out. ([#162898](https://github.com/NousResearch/hermes-agent/pull/162898), [#114591](https://github.com/NousResearch/hermes-agent/pull/114591), [#164296](https://github.com/NousResearch/hermes-agent/pull/164296), [#135627](https://github.com/NousResearch/hermes-agent/pull/135627) — @sertugkaya)
- **Connections heal themselves and stop hammering broken servers** — A restarted server reconnects instead of failing every call with "No valid session ID", and calls made during a reconnect wait for the new connection. A server that can never start backs off from 5 minutes up to hourly instead of respawning 4 times every 5 minutes forever. A server that rejects its configured token stops retrying until the token changes. Replies that fail their own output schema still reach the agent. ([#163815](https://github.com/NousResearch/hermes-agent/pull/163815), [#163801](https://github.com/NousResearch/hermes-agent/pull/163801), [#157815](https://github.com/NousResearch/hermes-agent/pull/157815), [#162320](https://github.com/NousResearch/hermes-agent/pull/162320), [#163899](https://github.com/NousResearch/hermes-agent/pull/163899), [#164775](https://github.com/NousResearch/hermes-agent/pull/164775) — @anarch666, @prineycom, @BearHuddleston)
- **Safer tool calls** — MCP and plugin tools whose schema allows only the listed arguments now refuse a misspelled or wrapped argument and name the valid ones. Every piece of tool text the model sees is now stripped of invisible Unicode. Servers marked `trust: untrusted` need approval even when a tool claims to be read-only. ([#115682](https://github.com/NousResearch/hermes-agent/pull/115682), [#151112](https://github.com/NousResearch/hermes-agent/pull/151112), [#163496](https://github.com/NousResearch/hermes-agent/pull/163496), [#155565](https://github.com/NousResearch/hermes-agent/pull/155565) — @beardthelion, @Sahil-SS9, @alt-glitch, @c2h5oh)
- **Opt-in parallel calls and mTLS** — Streamable HTTP servers set to `supports_parallel_tool_calls: true` (with sampling and elicitation off) now run calls side by side. Servers with both a custom CA and a client certificate now connect. ([#158056](https://github.com/NousResearch/hermes-agent/pull/158056), [#164059](https://github.com/NousResearch/hermes-agent/pull/164059) — @victor-kyriaza, @alt-glitch)

#### Plugin platform and API
- **A published plugin API** — The list of Hermes modules plugins may import now lives in one file. `hermes plugins validate` reads it, and a docs page is generated from it. Public replacements cover what notification, device, password-manager and browser plugins used to import privately, including `ctx.redact_text()`, root-home config reads and the turn's origin. ([#148773](https://github.com/NousResearch/hermes-agent/pull/148773), [#159657](https://github.com/NousResearch/hermes-agent/pull/159657), [#152104](https://github.com/NousResearch/hermes-agent/pull/152104), [#160132](https://github.com/NousResearch/hermes-agent/pull/160132), [#154915](https://github.com/NousResearch/hermes-agent/pull/154915), [#162370](https://github.com/NousResearch/hermes-agent/pull/162370) — @unsupportedpastels)
- **New plugin building blocks** — A plugin's own frontend can call its Python half over JSON-RPC (`ctx.register_rpc`) and receive per-session events. `ctx.post_card` puts a lasting card in a chat with no model turn. `ctx.register_session_env` gives each session's commands their own environment values. New hooks are `on_session_open` and `post_curator_run`. Slash commands can fork the live session, so side-thread tools can ship as plugins. `oauth:` entries can pin the redirect port, so Linear and QuickBooks sign-ins complete. ([#142005](https://github.com/NousResearch/hermes-agent/pull/142005), [#157177](https://github.com/NousResearch/hermes-agent/pull/157177), [#142008](https://github.com/NousResearch/hermes-agent/pull/142008), [#142007](https://github.com/NousResearch/hermes-agent/pull/142007), [#151120](https://github.com/NousResearch/hermes-agent/pull/151120), [#151095](https://github.com/NousResearch/hermes-agent/pull/151095), [#161398](https://github.com/NousResearch/hermes-agent/pull/161398), [#158418](https://github.com/NousResearch/hermes-agent/pull/158418), [#152666](https://github.com/NousResearch/hermes-agent/pull/152666) — @alt-glitch, @victor-kyriaza, @Sahil-SS9)
- **Plugins can run a profile somewhere else** — A plugin can run a profile's whole backend in a sandbox, and the host then stops running that profile's cron, platforms and agents itself. ([#156725](https://github.com/NousResearch/hermes-agent/pull/156725), [#159450](https://github.com/NousResearch/hermes-agent/pull/159450) — @jquesnelle, @BearHuddleston)
- **Clearer plugin failures** — If a plugin is off because its Python dependencies are missing, the first chat now tells you which plugin and which packages, and to run `hermes pm repair`. ([#162349](https://github.com/NousResearch/hermes-agent/pull/162349))

#### Skills and curator
- **Configurable skill descriptions** — `skills.index_desc_limit` (60 to 1024, default 60) sets how much of each skill's description the model sees, so skills whose trigger words come late still get picked. Subagents now read the skills index from the prompt cache. ([#158291](https://github.com/NousResearch/hermes-agent/pull/158291), [#153275](https://github.com/NousResearch/hermes-agent/pull/153275) — @GauravPatil2515)
- **Skill installs say where the code comes from** — Optional skills fetched live from a third-party repo now name that repo, and the skills guard closes several decoding bypasses. ([#155827](https://github.com/NousResearch/hermes-agent/pull/155827), [#153846](https://github.com/NousResearch/hermes-agent/pull/153846) — @unsupportedpastels, @c2h5oh)

#### Plugin catalog
- **Six messaging platforms leave core** — Weixin, QQ Bot and Feishu are now official plugins, and DingTalk, WeCom and Yuanbao are Hermes Labs plugins (built by Nous, unsupported). Profiles that used them get the plugin installed automatically, with the same settings. ([#150210](https://github.com/NousResearch/hermes-agent/pull/150210), [#159649](https://github.com/NousResearch/hermes-agent/pull/159649), [#159641](https://github.com/NousResearch/hermes-agent/pull/159641), [#159639](https://github.com/NousResearch/hermes-agent/pull/159639), [#161335](https://github.com/NousResearch/hermes-agent/pull/161335))
- **Hermes Mobile installs by default** — The official Hermes Mobile connector (push notifications, plus calendar, reminders, health and location tools for a paired phone) installs once per profile on Hermes 0.23.6 and later. It stays quiet until you pair a phone. ([#165323](https://github.com/NousResearch/hermes-agent/pull/165323) — @unsupportedpastels)
- **More Verified vendors** — The Verified tier grew from 9 to 20 entries, among them Adaption, Tripo3D and Fish Audio. ([#150166](https://github.com/NousResearch/hermes-agent/pull/150166), [#154207](https://github.com/NousResearch/hermes-agent/pull/154207), [#160665](https://github.com/NousResearch/hermes-agent/pull/160665))
- **A cleaner catalog** — A weekly job removes entries whose repository is gone. New admission rules turn away plugins built for pirated content or for promoting a coin. Core changes that break a pinned catalog plugin now get a CI warning, and the old docs-site Skills and Plugins Hubs now point to the Marketplace. ([#154347](https://github.com/NousResearch/hermes-agent/pull/154347), [#154204](https://github.com/NousResearch/hermes-agent/pull/154204), [#155170](https://github.com/NousResearch/hermes-agent/pull/155170), [#157986](https://github.com/NousResearch/hermes-agent/pull/157986), [#148271](https://github.com/NousResearch/hermes-agent/pull/148271) — @austinpickett)

---

## 🧩 Plugin Catalog

- **The catalog nearly tripled** — 2,918 entries on main, up from 1,051 at v0.23.0, across about 2,650 catalog PRs: new community plugins, version bumps and the Plugin Hackathon entries. Every entry still goes through the catalog's install scan and review rules before it lists.
- **Verified grew from 9 to 20** — newly verified vendor-built plugins include Adaption, Apify, Fish Audio, NVIDIA Compass, NVIDIA NVFLARE, NVIDIA Switchyard, Obsidian, OpenShell, Stream, Together and Tripo3D. ([#150166](https://github.com/NousResearch/hermes-agent/pull/150166), [#154207](https://github.com/NousResearch/hermes-agent/pull/154207), [#160665](https://github.com/NousResearch/hermes-agent/pull/160665))
- **Defaults that respect your choice** — catalog defaults can start at a given Hermes version, so platforms that left core install for the releases that need them, and anyone who disables or removes a default plugin keeps that choice across updates. ([#161335](https://github.com/NousResearch/hermes-agent/pull/161335), [#165323](https://github.com/NousResearch/hermes-agent/pull/165323))

---

## 🐛 Notable Bug Fixes

- Chats locked by an old safety refusal answer again after updating ([#149982](https://github.com/NousResearch/hermes-agent/pull/149982)).
- A closed persistence handle no longer breaks every new turn until restart ([#163677](https://github.com/NousResearch/hermes-agent/pull/163677)).
- Claude subscription users on Opus 5.5 / Fable 5.x are no longer refused for an old Claude Code version ([#106414](https://github.com/NousResearch/hermes-agent/pull/106414)).
- A Hermes token refresh no longer signs Claude Code out or drops its plan ([#162895](https://github.com/NousResearch/hermes-agent/pull/162895)).
- Multi-profile gateways no longer stall into watchdog restarts ([#162761](https://github.com/NousResearch/hermes-agent/pull/162761), [#161749](https://github.com/NousResearch/hermes-agent/pull/161749), [#162669](https://github.com/NousResearch/hermes-agent/pull/162669), [#162177](https://github.com/NousResearch/hermes-agent/pull/162177))
- A message you type while a clarify question is pending now runs right away (cloud relay too); clarify waits 90s, not 1h ([#150916](https://github.com/NousResearch/hermes-agent/pull/150916))
- `hermes update` no longer restarts a system gateway into the old runtime and reports success ([#161752](https://github.com/NousResearch/hermes-agent/pull/161752))
- Windows: the gateway starts at sign-in on MSIX installs, runs without a console window and takes its child processes down when killed ([#163913](https://github.com/NousResearch/hermes-agent/pull/163913), [#161802](https://github.com/NousResearch/hermes-agent/pull/161802), [#162564](https://github.com/NousResearch/hermes-agent/pull/162564) — @unsupportedpastels)
- A slow or briefly frozen machine no longer offers to reinstall over a working Hermes. ([#161865](https://github.com/NousResearch/hermes-agent/pull/161865) — @bitcoiners, @hernanda-git)
- A missed SSH probe no longer kills the running turn, and each profile on one SSH connection keeps its own backend. ([#161867](https://github.com/NousResearch/hermes-agent/pull/161867), [#162375](https://github.com/NousResearch/hermes-agent/pull/162375))
- Requests to This device recover after a gateway restart instead of failing until relaunch. ([#162276](https://github.com/NousResearch/hermes-agent/pull/162276) — @ahmadgamal15-art)
- New chats launch on the picked model, and reopened chats keep it after a fallback answered. ([#154263](https://github.com/NousResearch/hermes-agent/pull/154263), [#156827](https://github.com/NousResearch/hermes-agent/pull/156827) — @unsupportedpastels, @calvinnwq)
- History Clean up and Delete empty no longer delete pinned chats ([#165421](https://github.com/NousResearch/hermes-agent/pull/165421))
- A chat link to a program, installer or script reveals it in its folder instead of running it ([#163733](https://github.com/NousResearch/hermes-agent/pull/163733))
- Long pastes, `/btw`, `/bg` and preview restart no longer fail with permission_denied ([#163190](https://github.com/NousResearch/hermes-agent/pull/163190) — @sakhinov)
- macOS file watching no longer stalls the main thread ([#164237](https://github.com/NousResearch/hermes-agent/pull/164237) — @yoniebans)
- `hermes uninstall` no longer deletes your home folder or any folder it can't prove is a Hermes home, and it keeps named profiles unless you say yes. ([#144912](https://github.com/NousResearch/hermes-agent/pull/144912))
- `hermes --version` answers in under a second instead of about 40 s on blobless installs with older git, so Desktop no longer shows first-run setup on a healthy install. ([#161829](https://github.com/NousResearch/hermes-agent/pull/161829))
- Two Hermes installs on one machine no longer break each other's tools. ([#154832](https://github.com/NousResearch/hermes-agent/pull/154832) — @kvnloo)
- Windows: install works with a non-ASCII user name, tools installed from an admin window still work without admin rights, and terminals no longer open with their output cut off. ([#161849](https://github.com/NousResearch/hermes-agent/pull/161849), [#161858](https://github.com/NousResearch/hermes-agent/pull/161858), [#161439](https://github.com/NousResearch/hermes-agent/pull/161439))
- Memory plugins that import moved modules (OpenViking, Honcho, Holographic) load again instead of quietly falling back to built-in memory ([#157478](https://github.com/NousResearch/hermes-agent/pull/157478), [#157837](https://github.com/NousResearch/hermes-agent/pull/157837))
- Provider plugins no longer vanish with "Unknown provider" when several chats open at once ([#157087](https://github.com/NousResearch/hermes-agent/pull/157087) — @MakerFounder)
- Remote MCP servers and messaging adapters work behind a proxy written without `http://` ([#165188](https://github.com/NousResearch/hermes-agent/pull/165188))
- Stdio MCP servers no longer get Hermes credentials via secret-source values ([#153845](https://github.com/NousResearch/hermes-agent/pull/153845) — @c2h5oh)

---

## ↩️ Reverted in this window (not shipping)

- Docking an agent's Screen into the redesigned Desktop's tool panel, with a tile on the tool rail: merged with the redesign, then reverted; the Screen opens as before.
- `schema` and `redact` parameters for the plugin `llm.oneshot` helper ([#142006](https://github.com/NousResearch/hermes-agent/pull/142006)), reverted by [#150152](https://github.com/NousResearch/hermes-agent/pull/150152) before any release.

---

## 👥 Contributors

### Core Team (Nous Research)

@teknium1, @unsupportedpastels, @c2h5oh, @BearHuddleston, @alt-glitch, @kshitijk4poor, @ghgoodreau, @jquesnelle, @yoniebans, @victor-kyriazakos, @austinpickett, @helix4u, @benbarclay, @IAvecilla, @ethernet8023, @OutThisLife — the redesigned Desktop and Webapp, Hermes Cloud machines, the MCP rewrite and `/mcp` picker, the storage interface, the gateway's live channels and polite restarts, models and providers, bundles and updates, security hardening, and the release pipeline.

### Top Community Contributors

- **@100yenadmin** — the original work behind durable subagents and archived compaction output, the plugin-catalog size fix, and the window's most catalog updates (hermes-teammates, boardstate, hermes-cloud-file-manager, heartbeat2).
- **@calvinnwq** — gateway stop/suspend reporting, reply attachments that survive a reconnect, and dashboard peer passes.
- **@salch-cred** — signed A2A agent cards, independent Matrix approvers, and agent and TUI gateway fixes.
- **@suhas-svg** — Windows protected-path spellings, the Bot Desktop sandbox on arm64, and Webapp fixes.
- **@Adolanium** — Google Chat `/setup-files` limited to allowed senders.
- **@TakeshiTGAL**, **@jacobhausler**, **@percyhendrux123-prog**, **@itpartypattaya**, **@TarasShyn**, **@dyiapanis**, **@AbigailDavised**, **@quotumorg**, **@madsb**, **@anpicasso**, **@mojomast**, **@Sahil-SS9** — the most active plugin-catalog authors of the window.
- **@dokterdok**, **@huklaa**, **@JamRov**, **@Glucksberg**, **@WenhuaXia**, **@KoNit-K**, **@anarch666**, **@prineycom**, **@nitinkhannaio** — originals behind this release's headline features (cross-machine group chats, unattended-turn guards, browser sign-in, idle restarts, terminal status, MCP recovery, editable group chats).

### All Contributors

@0-CYBERDYNE-SYSTEMS-0 @00cyre @0sahil @0x7s0lt1 @0xble @0xbyt4 @0xCheetah1 @0xDevNinja @0xdippo @0xdopewilly
@0xGingi @0xharryriddle @0xkinno @0xNexuz @0xnirlin @0xNomind @0xNoramiya @0xRabbithole @0xsaltylollipop
@0xWhiteMage @100yenadmin @104550064 @12burb @19Ash82 @1anter @1lpredest1nato @1momoh @1nc0gn30
@2.60801222e+08+wadezigh96 @2.72275736e+08+Ratz00007 @221h0lmes @24skpz @2vic1 @33hodl @36North @3L0935 @3rm-z
@404BugX @4109729 @4n0nn43x @5dive-bot @666-999b @686f6c61 @7supersayin @8JBern @a7madgamal @aaddrick
@aadilghani1 @aantix @aarav1656 @aaupadhy @AbdullahBalfaqih @Abelion512 @abhigyan-chatterjee @AbigailDavised
@abualnassr @abundantbeing @abuz8studios-ship-it @acadine-core @accountingkit-dev @acedatacloud-dev @acekedem
@AceVikings @actimatehq @adam4788 @adamvandenbos @adarshdigievo @Adebisi1111 @AdeJol @adenijiridwan43
@adibhanna @adindamochamad @adip1303 @aditkole @Adolanium @adrianlaborda @adrianma00 @AdrianTanz @adriens
@adsorgcn @afourniernv @afzalbuilds @Agantila @agent-local @agenticatech @agenticgameshq @AgentMadeThis
@agentworker33-droid @Agenziamaia @AgileIndustrialComplex @agnostic4321-ops @Agozie180 @agungvg @ahisblessed
@ahmad @ahmadgamal15-art @ahmardchain @ahmedwab @Ahmett101 @aholten @ahujat @aimanmalib @ainsleys @AirKyzzZ
@airmang @aisenseapi @aistudio12 @aither-wzns @aitrainingdatabroker @AIvashov @AIverflow @aizaloapp
@ajensenwaud @ajspig @aka-lacie @Akanimoh12 @akhilraija @akileshprabhu05 @akinduroifedayo @akinfold @aks-cmyk
@Akshay-Scalelabs @Akshxdev @aktogde1 @AlaisterLeung @alamonato @albertocvrrbs @albertodvp @aldante1
@aldemaroc @aldot311 @alertxsto @alessandromoretti90 @AlexanderLiteplo @alexeyeryshev @AlexFucuson9 @AlexGogin
@AlexNakamoto118 @alext8900 @AlexxRussell @alfredbirkelund @ali-binici @alichherawalla @aligundogar
@aliHafizji @Aling33 @alinsavix @AllenReder @AlleyBo55 @aloki-alok @alphajew420 @AlphaPerseii3000 @alpinsh
@alrcatraz @alt-glitch @altertima @AlucarDWeb @alva-asimov @Alvinagustus @alxspiker @alygg77 @am423
@amanning3390 @ambujone @amitamit10 @ANAMASGARD @anarch666 @andausman @AndreaB321 @andreacfbloom @AndreasBBS
@andrewhinh @andrewjsoukup @AndrewMason7 @andrexibiza @andreygaag @andyst-dev+150129844 @andyylin @angelcom11
@angelraph @Angerosteles @angusvka-spec @aniketmohite @aniruddhaadak80 @annipu @anonrouterai @AnonUseless
@anpicasso @Antigravity @antoinersx @Anunnaki-Astronaut @anuptalwalkar @aoricloud @aoyamari @aphasingnirvana
@Apihpih96 @Apinex-AI @apoapostolov @AQEELERRHH @Aravinth-Earth @ARAYN7011 @arberx @arcabotai @Archangel20
@arcticloud @ardey26 @ardianreffa @argorant @arjunbagga-xyz @ark-qhantom @ArkReal1590 @ArmagedonFlamer
@armanmamyan @armyv7v @arnavprabhu @aron-intframe @aron98 @ArronPK @arspesk @asdlem @asdugit @AshThunder
@askclaw-vesper @askmorse @Asoria-ai @astraltrekkin @asyntai @atakanelik34 @atakann @atikur @AtlasOmnia
@atostivint @aunysillyme @AureliusClaw @austinpickett @Automationbot24x7 @autorunbiz-plt @AverageWyzer
@avifenesh @avinxshKD @aviv27-dev @axAilotl @axiom-agent-ai @AxtonJi @AyhamJo7 @ayinmodeolarewaju-bot
@aykaruna @aysunali @azeemkafridi @Azhar457 @azoth-gridflowtech @b0gdaniy @bablobanov @badiyee85
@BadTechBandit @banozz0 @BAODAU @baolingao @Baophan00 @BarendPotijk @Bartok9 @baseddesigner @BatataBF @batmnnn
@Battlelamb @BBaFSE @bbbbbb-hum @BDYCTRL @beardthelion @BearHuddleston @BeckleyTenriajeng @behalnihal
@benbarclay @BenCoy09 @benfirad @benhens @Benito3262 @bennybuoy @benohanlon @benoit-dev @benperry6 @bensynapse
@bernardo9999 @berthelius @bertheto @berttggg @betashop @BETEP-ok @bettersandeep @bgrablin @bhaskarduvvuri
@bhoot1234567890 @bibbycodes @BigBossRabbit @bigbruceAi @bigmantech001 @BigWave45 @Bihruze @Bilalsnz
@binaricat @bingochen87 @binhnt92 @biondogs @birdcoin0 @bitcoiners @biwhite @Biznomad @bjornkock @BlackHelio
@BlackishGreen33 @Blackleets @blackopsrepl @blacksmithFF @blavenie @blazephoenixxyz-crypto @blok-hamster
@blucca @bluefateludi @bmanturner @bmtrnavsky @BonesGit @bonesnasty @BoosterCore @borealBytes @BoredSexyJordan
@BorjaIP @bpawnzZ @br-raia @brajendrak00068 @BrandonDucar @brayedan @brefledev @briancaffey @briandevans
@Brianmacu-BMS @BrokeSkill @BruceBest @brucexu-eth @brukchip @Bruno-coder21 @brunomalveira @bscharenberg
@bsdnn @Bto-03 @bufirstrepo @buildngrowsv @BuildsbyMatt @bwentzel @bwoliveira @BZK-kais @c-pompa @c2h5oh
@c410979729-bit @cacx097 @cadetlok @cadjelmedal-blip @CahidArda @cainzjuss-cmd @calvinnwq @Cam-AcitveIce
@camerondwills @camescasse @camjofficial @capthvnsen @cardleforall @CarmaOS-Dev @CarmenDou @casualsav
@catalystberry842-alt @cayden970207 @ccromp @cdempsey1221 @cdnsteve @celador @cf3901646 @cgray2222 @chaos-xxl
@charan-rathore @charly-jingan @ChasClogston @cheedli @chefboyrdave21 @chelsealong @chenfeijiang95-ui
@chengqiZ @chengzeyi @chenhuihui8429 @chepavel @chevlume @ChienNguyen23 @Chinteyley @chloecaffeinexo
@choaticpixels @Chosen9115 @chouteau @ChrisAaronNewton @chrisbaumannai-stack @chrisjleal @chrispaterson
@christancho @christianmat @christofilojohn @Christopher-Schulze @Chrisyk @Chukwuebuka-2003 @cineglobe
@cipoklean @clance1 @clatsonhacks @claudieclaw @clawpawtech @clawpotato1-svg @clawsyndicate @clientamp
@clins1994 @CloudDown @cloudn8ive @cms-be @cmyyy @cnkang @codebuff-team @CodedAccorn @codepilots @codesmith-
bot @CodeWever @codeybot-labs @cododel @cody @coe0718 @cogitor @Cogkreates @coldcrippy @colingreig @ComunionIO
@consilom @constantinginga @COOTERSAURUS @cortexuvula @COSMICnoob80 @Cosmonautic1 @counterposition @coygeek
@craczkow @cradrrat @craigmbrown @crazyief @cresslank @cristian6513 @CrowBe @CrowdWisdomTradingx402 @cruzlxyz
@cryptobandit-builds @cryptobredda @cryptoyasenka @Crystal32378 @csabatatrai-ulx @cshape @cstljuan @ctmakc
@Cura-inthelab @Cyb3rb1ade @cyberNoman @cyberpz @cygnostik @cYoren @Cyrene963 @CyStrat-Services-GmbH @d0txyz
@D0xedDevi0 @d8joseph @dacheah @dadhalfdev @dadofsambonzuki @daidai8910g @Daisuke134 @daji-dev @dalroot
@danbiocchi @DanceNitra @dandacompany @danfye @dangreb @danielbilsborough @danieljwonder @danielpopamd
@dannyshmueli @danoszz @dansolutions1-build @Danzilla0 @dappermint @daragao3 @Darengb @DarkeTech @darshak26
@DataRebelHQ @Datwebguy @daveey @DaveTech2 @davewilliamson @DavidDiazMerino @DavidMetcalfe @davidmosiah
@davidpgil @davidtsaidavid @Davincc77 @dawidope @dayzell @dbitzas @dbottrader @dc-tech42 @ddaikodaiko
@decentralpapi @DECRUX9812 @deepmroot @deeworksonline-debug @defisensei-maxxing @defuzzr @degin @deivithi
@dellanio @demegire @demianad @demir-sama @demos-ra @demzzydev @denis-skripnik @dennis-noah @derekchen-nvidia
@desaianm @DeseretSaint @desheikh @deshmukh-viraj @destination @dev-willbird1936 @DevArtech @developh-co
@devorun @devpras22 @devSebb @DevTarlow @DevvGwardo @Dgardenhire @Dieguezar @digitalmanager-commits @digyear
@dimavedenyapin @disco32r @discodirector @diskerror @DistroBrad @divyasshree-BQ @Dixon-O @DjabBkk @djagya
@dkalbach @dlukt @dmitryUoN @dmkjr @dmrn210 @dmustapha @dmytrodanilenkov @Dofeyna @dokterdok @dolepee @doluz
@dominator509 @domsilvestre @dongju-sonjari @donlucasx @dor-sr @dora-dotcom @dotmantissa @dotroza @dotv-7
@Doueen @Dr-Enuf @dragon888code @dragonhuntr @DrAhmed7887 @DresvyanskiyDenis @drfinlaymccall @DrFreeman001
@driptothebone @drowzeys @drvt69talati @dskwe @dtdannen @duclucky @dudicslevente @Duffey234 @dukemawex
@dulrajnr @duu261 @duxingx1a @DygaJ @dyiapanis @Dyslexia-Steps @E-R-Butch @e-shizz @earnfidotfun
@ebohdarlington123-cmyk @echoes666 @EconLearn @EdderTalmor @eddwithers @edgecatlab @EduardoVasconceloss @eduvm
@efesn @Efesop @Efistoffeles @efoltyn @egilewski @ehz0ah @eightyFJ @eiritsu @eisene @ej-sanmartin @eldanielo
@Elekim-74 @elianjuan-g @elight @elijahboston @elimadent @elisam0 @elkimek @ella0333 @elomkdn @Elon-Jiang
@EloquentBrush0x @elozadaf @ElSerda @Elshayib @elvispaul7 @elyga408-oss @elyssiaamani @embwl0x @emi-ran
@emilianbold @EminBudak @emirkaan5 @emiwltz @emmaGH1 @EmotionalThrifty @emozilla @enckequity @Enough1122
@entersidbellad @ep150de @Epistetechnician @equipdash @er-s-an @ergocogn @eric-epsilla @EricBlack @EricBlack47
@ericcaiwx-star @erosika @ErtzFiend @erywim @Essemito2 @etcherfx @EternalNooblet @EternalShade3D
@ethanjones1132-lab @EthanThatOneKid @ethanwiegert @ether-btc @ethernet8023 @eurilerarka @evgeniy-phase-ai
@evgolsh @Ex8-ca @excelformulabot @exdsgift @explorelifehus-eng @f @f3rs3n @fabiantax @Fadhil-Sabar @faizann24
@familiarcow @FamousAmos-ChillZone @fangliquanflq @farhan-helmy @fastfinge @faze39 @fede-kamel @fedebyes
@felipemarts @Femtech-web @fengyufuyao @ferzerz5-lab @fgvilches @Ficeto @Fiction000 @FiendSaws @fightme-cmd
@finaltv971 @Finn763 @firetussin @FirstClassTree @fitzss @five0nit @fj11 @flabanabba8 @flamiinngo @florrdv
@fmercurio @folarihn @foma-agent @forefy @forgoneops @forrestzhang107 @fortograph @fozagtx @fquresh @francis-
codex @franco314 @francoleff @frankiethull @Frazzlesprite @fredcamaral @FrederickSonsAI @freeformz @Freeman-
Consulting @freemanconsulting @frendo22 @freqyfreqy @fresfrida @friendly-neighborhood-coding-man @frizikk
@Froraut @frxldi-xyz @Fuma2514 @futuredescriber @gabbyong @gabogabucho @gabonaut @Gaijin-01 @gambrelcolby63
@gatoarmen @gaupe75 @GauravPatil2515 @gcp @Gdetrane @GeneralBerrys @GenesisEngine-Triolith @gentslava
@GeoffP17 @georgeatparallel @georgeonweb3 @georgxzh @gerdosi @gergeisabo @gersham @GGBossman @ghgoodreau
@GillesGaelBERNARD @gitsacha @GiulioDER @gklei @Glucksberg @gnanam1990 @godaliens @GodlyDeveloper1 @godlylocks
@GodsBoy @godzillacode0000 @Goitonthefloor @GoldenLoaf24h @Goodrich347 @GottZ @goums @gptnius @GptsApp
@gradia64 @GravityMsc @gregoire-costory @gregoryhorn @greqone @greythx @Griffden @grimmjoww578 @grinco
@Grizaceo @Gromykoss @gtmcknight @Guerilla-ops @gueysito @guglielmo-io @Guinevere1991 @guju9898 @Gurud25
@guvengursel @guy0x @gv1983us-commits @gwelby @gzaentz @H2KFORGIVEN @hadialjurdi7-dot @HaisamAbbas
@hajimemanila @hamidzr @hanii090 @haosenwang1018 @harishkotra @haroon0x @Harry-2546 @harrylabsj
@harshaygadekar @HashimSyedUBC @hassanabidpk @HateYouLittle @HATWHY4041 @haykguy @Hazem-Samak @hboon
@hbtjm9000 @hdiggity @hehuang139 @heirakug @hejijunhao @helenn-szn @helix4u @helpad @helve-dev-mcp @hemin-i
@hendkai @hendoriku @hendryk-opa @hendrykcosta75 @hernanda-git @het0814 @hey-dan123 @hey-yx
@Heybinshao @heyitstony97-max @heyseere @heyytars @hi4c0ck @HillaryIkhais @Hilo-Hilo @hlplanet @hnasheralneam
@hns-bio @hollisorg @holny @HomunculusLabs @HootRock @hoysama @hr1juldey @Hsiaopan @hsyvy @huanshan5195
@HUAyanYE @hudsonwa @Hugo6991 @hugoaimlapi @Huiyuen07 @huklaa @humedini @HungryHippo14 @hunterbohm @huntermonk
@huseyinevecen @huss-wrld @huwhitememes @huy-sec @hxy91819 @Hyacehila @hyeonsang010716 @Hypgnosis @hzhaoy
@Hzkun001 @i-Hun @iainlane @iam1maker @iamdflame @iamfoz @iamlukethedev @iap @IAvecilla @Icarus-B4
@icebearresearch @icporcincula @ieatcode4breakfast @igor-litvinovich @IgorGanapolsky @iHeavyShoes @ikashana
@iket72183-collab @iknowterry @iKnz990 @IkwhanChang @ilanoh @Ilham-Musyafa @illusivejosiah @ilPez00 @ilpr
@IlyasKhallouki @Ilyassbm @Im5tu @imabhays @imkieransmith @imperator-clawdius @imprint-hash @imranye
@indigokarasu @indranilbanerjee @infosave2007 @inhabitants @inkandwire @InovArcAi @Intenzi @Investorquab
@invisiblemonsters @IpastorSan @irsan-dimyati @isaacgounton @ishaan-deeprelay @isidororeyes @isthatananya
@itnkr @itpartypattaya @itsflownium @itsLittleOdd @Itsmetibo @itsolaph @itzebe @ivanarifin @IvanJS17 @ivanku
@IvanovPetrE @ivanvanes18 @IvanWeissVanDerPol @ivcained @IVRZ-da @iyoda @izumi0uu @Izzy-Gottz @IzzyWizzy666
@j-nolan @J182Razor @jacebenson @jackulau @jackwallner @jacobhausler @jaculop @jade-interfaze @jaedmunt @jai-
srinivas @jaino-song @jakeefr @jakemarsh @james47kjv @jamesEmerson112 @jamesparser @JamRov @jandrocm
@jangomango76 @JanHranicky @JankJammer @janviernine @jarrett-del @jarvis-marcadaxstudios @jasm001 @jasonnvidia
@JasonOA888 @jasonstockman @JasonSwindle @jaxsonsprinkles @jbobbink @jbradf0rd @JCJinvesting @jcolano
@jcrabapple @jeanbaptistepriez @jeanspector @jedbrnth-eng @jeevships @jeff-defuser @Jeff-Kazzee @jeff-mettel
@jeleel-muibi @Jemadiar1 @jeremiebergel @jerrod-storm @jerrygooch @JerryLiu369 @jersilb @Jessy-Boo @jghaygood
@JiaDe-Wu @JiaY-77 @JimJafar @jimmy77733 @jimmyplup @jinsu133 @jinxi97 @jiyuu-jin @jjdmev2 @jkjkjkxie
@jleechan2015 @jlucwright @jmikeyey @jnorthrup @JoaoMarcos44 @joaquinbyagentx @Joclto @Joe-Kneeland @joe102084
@JoeisEvil @joelbrilliant @JoeProAI @joescars @johaankjis @Johnlocke0347 @johnnyminer @Joko-F @jollyroger1480
@jonathan-kellerai @jonpol01 @jonradoff @JonthanaHanh @joowon-jang @JordanBourgault @josefacero @josejim
@josh-andrews-dev @joshua-mo-143 @josselinlbe @jovijovi @joyhsia @Joystonm @Jpalmer95 @JPeetz @jperla
@jrcruciani @jrezmo @jtstothard @juanitourquiza @julia1988 @julian-saint-work @julianbeggs @julianromli
@Julientalbot @juliiocontreras @junbo-hh @junjuny0227 @Junkz3 @jupist @Jusst @jusst01 @justin06lee
@JustinPerea @Justnevo @justrunme @JustSteez @juvenile454 @jwatson1283 @JZarkcn @k-reeeee @k1ng0mar
@k58v2hbzkk-del @KaanDRoid @Kabankok @KadenDevAi @KagurazakaNyaa @kahnanX @kaigregliu @kailashrajh
@Kailigithub @kaizen-builds @kalice-vi @kamalbuilds @Kame696 @kaneliu120 @kangmochi @Karasumikura @karmsheel
@kasper-keunen @kastormdz @Kattegat-crew @kaverimeshram @kawsthingz @kbtbc @kdcyberdude @kdegeek @keeper0301
@keepmd-medical @kellycryptos @kenhendricks00 @kenny08gt @kenpritchard @kepano @keppy @Kesuek @Ketan-Kapse
@KevinM0001 @KeyArgo @khaeransori @khmuhtadin @kinnuworks @kira-ariaki @kirak-elide @kkkzbh @KLari1994
@klautimus @klokie @KMX415 @kneblewskitomasz-sys @knownquantity @koala73 @koaque @kohoj @kokhlo @KOnaitis
@KoNit-K @koppkvn @kOs-tile @koshikraj @KosmGit @kosmo888 @kostyk348 @kouyichi @krantikaridev @KrasimirKralev
@kris-holy @Krrishkumar125 @krumjahn @kruschdev @krushna-sahu1 @kruxarth @kshitijk4poor @kshmir @kstam-agent
@kuboprotocol @kuehnberger @kuipou @kumpayinteractive-sudo @kurenn @KuRue @kuwosaad @kvnloo @kwchia @kwpings
@KyaniteLabs @kyle-bartlett @kylebach @kyledeal1 @Kyzcreig @labudis @labyrinth-analytics @lad75020
@ladyFaye1998 @LaithAskar @lance0 @lancelets @lancelotsh51sh @lanchuske @landenjackson @LangerSword @laoli-no1
@laotoutou @LaRoyBot @LastNever @latentJake @latentoperator @LavyaTandel @lawmight @lazyants @Lazzdaycod
@learn2000 @lease-logic @Leegenux @LeftHandedTacos @leihongeng @leo-notte @LeonardIrimia @LeonSGP43
@leoresendedop-sys @lester076 @LetItRock @levi-lvjp @levinkin @lEWFkRAD @LexDaemon @lexerio-seth @lexipej
@LFGWin @liamsmith86 @LIEGU0317 @lifetoldme @Light5566 @ligorx @LikemDzokoto @Likivik @Lil-Clanky
@lilyshen0722 @limian22 @linfeng961 @linfordWu @linxichen @linye157 @Liudon @liuhao1024 @Liuzikaii @Liz-Lian
@locker95 @loheander @loka0001 @Lokee86 @lolchocotaco @lomliev @Loo1015 @loop2zero @LoopGlitch26 @lordteez
@Lotus015 @LovePlayCode @lpsmurf @lsshawn @LSUDOKO @lucasfdale @LucianaiB2004 @Luecria @Lugier
@LuisMunozVillarreal @luispoveda93 @LukeJJones @lumizone @lumoauth-team @Luna161 @lunalunaa @LuuMoss
@luxatolls @lwi00 @Lyfae @lzg1995-hue @m1n1m0th @MaanavD @macd2 @mackydubzz @Mad-Max8063 @MadanChaollaPark
@MadBonzz @MadeByBrain @madebylegion @madsb @maeinomatic @magnusahmad @MahdiBaghbani @Majber @makernice
@makreft @maksymhs @Mandark-droid @manelsen @mantasreklamuoja @manvendersingh21 @MarcelKaeding
@marcodallagatta @marcoderossi90 @marcofailli @margulans @mariadb-MikeZinner @mario841859784
@marlonferreira1800-hue @martyllmaccs-hash @masha256 @mason @matebenyovszky @mateu @matrixneoaiagent
@Mattbusel @matteopietra @mattezell @Matthew-Selvam @matthewdonsemail-lab @matthewrball @mauricemohr88-debug
@MaverickKB @Max35j @maxcurrent420 @Maxedwolf @MaxFreedomPollard @Maxymusss @Maytrella007 @mbgulden @mcheng916
@mchevatheachiever @mciocchi @MCPVOT @mddragon18 @mechkw @Med34000 @medomohamed22 @meelis545 @meeting-ai
@megandmartin @megumii @Megumiiiiii @mehdishahdoost @MelMayssonOwen @melon-xf @memeshee @memosr @memtomem
@mene-crab @mengnan-zhang @merdoks @mertkayacs @metamindedu @mevarx @MFaiqKhan @mfurkanakinci @Mhiah @Miawd3
@michaelversluis @micheljunio @midnightbobarun @midovislam @miffyblueboo @miguelangeloazevedo @miguels8
@MikaaZz @MikeGibbsOnyx @mikelovatt @mindsocket @MindSproutStudios @Minh42 @minhng92 @minutechreview
@miracle352 @miraklodowska @MirakoolDev @misakamikotoghr-5205 @mister-ideas @mjneuroart @MKempler @mkoeds-spec
@mkrou @mlahatte @Mlohamed @mnshah @mo-tech55 @mohamad-shafeez @MohamadKanso @MohamedElsiddig @Mohamedhazeem
@mohan-metricdust @mojomast @MokiMeow @moneya @monyinet @Moodtuner997 @moonlight-lupin @morajabi @morkalg
@mornslight @mortang2410 @mosesman831 @mosmn @mothieras @MOTHR @Mounir-charef @moussetea315 @mr-jude-justin
@mr-pewpy @mrcoxis-2002 @MrCrin @mrdavey @mrfentmen @MrHydeDev @mrnetwork0001 @MrRosc @MrSakal @mrv777
@MSAbhishek22 @mszenfeld @mu1ze @Mugunth007 @muhadilaga @muhammadaus @MuhammadMurtuzaHussain @muhammadsalihu
@Murali-lns @museyib99 @mutonby @mvpavito-boop @mwdearing @Mxhi-04 @mybchen @myEasy42 @mykeura @mynamezxc
@mystiquemide @N-45div @n0ctx @N0tS0Lucky @nachopenclaw-svg @naffis @Nagisa-3000 @namangoyal3 @namanomar
@nanami7777777 @Naroh091 @naterchrdsn @nathancrum @NathanOyewole @natlift @naufalmaulana0577-ui @Naverene
@Nawf23 @nbandan @Ne0teric @NealZhouPanda @nebneo @nebout2011-debug @Neboy72 @necoweb3 @neekimyong @NeelM0906
@negocki @NehuenD @nekwo @neoromantic @nerdcakes @neta-gym @NeumannTechTips @nevpit @nevs55 @New1Direction
@neweraXX @newjordan @nflorez94 @nftpoetrist @nicaftx @NiceStackApple @nicha16 @nicholaslaldigital
@nicoarias81 @NicoGrajales @nicolasbuelvas @nicolasdmolina @nicoloboschi @NicWeinbrecht @NifasathA @Nifemi0
@nihilus @nikitparakh @niklasbartsch @nikolai-vysotskyi @NikolaosArgy @NikolaRHristov @ningfangbin @Ninso112
@nitinkhannaio @niukanen1 @niyonx @Nj07r @NMTZ-z @Nnadijoshuac @noblebrown-69 @nodje1z @noegng @NoJster
@nolanchic @Nolikzero @NomieC @noprijbi99-dotcom @noreply @Noshkoto @nosliwhtes @NotGovernor @nothingnix
@notwitcheer @notyourtechguru @Novada-proxy @noviceadam666 @npetroff24 @nrmjeremy @NSEVEjk0 @nsolland @Ntizar
@ntsd @nujovich @Null007Void @nuonrg @Nutlope @Nutshell2000 @nuttykenzo @NyllRE @nyrthoughts @nyyhao
@nzdsf2-gif @obkaro @oblivisheee @oblomovunleashed @ochikov @ockentap @odtboun @ohjay-official @Oko300
@oliver-mee @Olostep-devs @Oluseyix @OlyaTi @oma035 @omercelik @OMOX563 @omxhub @onchaindc @onkanat
@onyebuchidaniel60 @ooiuuii @opeblow @openviking-superagent @OpeyemiMoses @Opgeek-1 @oppai @oppih @opti-josh-
holt @optiq-bot @orif1n @orjinameh @ormeilu @osamakaram @oscarcpozas @Osiyomeoh @oslatt @oslook @OsmanSujoy
@ostravajih @otsoa-dubief @ouroboros-agent @ousiaresearch @outpoints @OutstandingVick @OutThisLife
@Owaid0723666 @oways @oxngon @oxy-giedrius @P0GL0L @PabloTheThinker @PangPang83 @paoloantinori @papa @PapaSoma
@parasyte-x @ParichayMago @Parker-Fawcett @Parmasanandgarlic @patrickpassosb @PauloPhagula-bot @paulyang-fm
@Pavilion-devs @pawelsu8 @Paxy @pbennett @pchason @pCwOrM @Pedrinho2018 @pedroberaldo87 @PedValme @Peetbog69
@pengyuyanITYU @pepmach @percyhendrux123-prog @perfect7613 @perqin @PeterChang02 @peterchangeme @petertaras
@pgreyy @phant0mbot @phdigital01 @PhiBao @PhoeniXAbhisheK @phon-t @PhucNguyen-Dev @phucnht @PicchiKevin
@Pierrem57 @pierrenode @piers-fawkes @PietrangeloManco @PINKIIILQWQ @PinnacleCryptNG @piotr-iohk @piyushbodaa
@pjt222 @PKSaaS @pkyanam @Pluviobyte @poijygfdyy @polnikale @ponzgpt @poptins @porenes @PotatoWareGit
@PovedaAqui @Prabhusekaran @prakhar-raj-031104 @PranayHaldiya @Prasad-PingFederate @prashant182 @PRATHAMESH75
@Pratiikpy @pratikpoddar @predictionmarketspicks @preferly-ai @PRELVAS94 @pridiuksson @prineycom @Printaga
@priyankarpal @probepark @professorpalmer @promptli-dev @PrzemyslawKepka @pseudo-usama @pswong661-eng
@ptaranat @publora-team @pugarte7 @Pukujan @PurpleBooth @pushkarsingh32 @PXMichael @pxpy @qawine @qinlu000
@quangphucqp @quantset @quotumorg @Qwinty @qzyu999 @r266-tech @r3adaszer0 @radres @rafaelmoreiraai @raffieeey
@raffr85 @rahlquist @RahmanShukri @RahmelJackson @RahulGoyalCo @rahulj-123 @raidwaleed @Rainyy99 @raitoxlol
@RajaRenga @rakshith48 @raldblox @ramakrishnanhulk20 @RamsisDev @Randool @ranggaoscar @rapha18th @rarf
@rasrobo @Ratz00007 @raullenchai @RaviTharuma @rayjun @RaYYeR220 @rayyichen310 @rbatista191 @rbur0425 @rchcorp
@rcmiller01 @realartsbro @recued @RegeneratusLabs @Relogys @renatosneves @rentheai @reverb256 @rewanthtammana
@rewbs @RezaHarirchian @rhgo1749 @RiahStudio @riandradiva18 @ricardo588 @ricardosalta @Riccardo-Vecchi
@riceharvest @RichardChua1234 @RichardHojunJang @rickysinghmba @Riley-Coyote @rille111 @Rinta13795 @rishabhng
@Rishbah-76 @rishiruben @Risingtell @riverosmejia @rkfshakti @rndaom @rob-maron @robberdom @robbiemu
@robbyczgw-cla @RobertBarnettProjects @robertdevore @rocosen @rodricksz4h5 @rogerlan @rogtrik @RohanGlitched
@RohanRJ389 @RohiRIK @rohitdanda @rohitg00 @rohitxsh @romanbesedinskiy-jpg @rominiekcallsolution @ronigrv
@Ronitron007 @RonnyTome @roosiq @rotty3000 @RousselPaul @royju @rrglab @rroverin @rtmandreyev @RuAPI-ai
@Rubenkivilang @rudidev08 @RudiFreeman @RussGuo @Rustaman1280 @rusty4444 @RVP97 @rxdha1 @ryang3d @ryanomara
@ryanteoyx @saasagelabs @saatvik333 @sachinkrgarg @Saderius @sagarmainkar @Saged679 @Sahil-SS9
@Sahilvishnaliya @sahindemirbas @sakhinov @SaladDay @salch-cred @salismt @SaltProphet @SaM-0777
@samanth1111-1111 @SAMBAS123 @samieshmil-blip @samirsawarkar @sammy-XXIV @samrusani @samshapley
@samuel-1-avson @samuelchenardlovesboards @samundra0 @sanarena @sanchitmonga22 @sanctrl @Sandeep85Das
@sandeepc25 @sandman-sh @sanpeita @santhiaroo @santigamo @Santrionlinecom @satiricalguru @satvik8954
@sauerdaniel @Savage27z @sawi57003-ops @SBMatthew @Scary2oc @Schultzenator @scottleimroth @ScriptByFei
@scross01 @sd2389 @sdalonzo @sdyckjq-lab @seanflynnfilm @season179 @SebaWag @Senci @seongj-un @serenity-X
@sergejs @sergio-dev1-py @sergo565456 @serhiileniv @sertugkaya @sesantanajr @sforceai @sg-shag @shakeyourbunny
@ShalyX @Shanmukh-l33t @shaunporwal @shawchanshek @ShawnCRMer @shengqiqwq-spec @ShepardYannis @ShepShepDev
@Shikhyy @shimpeiws @Shinjuku-StAItion @shipstatic-com @Shizoqua @SHL0MS @shoaibyazdani @shoumikgoswami
@Shoutoutdigitalau @shoyann @shreyasudupi @shrinedogg @shroomgaze @shsunmoonlee @shuruheel @siavashmirtaheri
@sicruse @sicutdeusvult @sidekickjanet @SidelightAi @sidh-g @signalband @SihyeonJeon @Siioh @SilentHacks
@SilentKnight87 @silverwaterplatypus @simin-yuan @simongonzalezdc @simonvanlaak @skeptical-agency
@skeptrunedev @skihyeon @skyeyesec333 @skygunner @skyzer @slucifersz @smalever @smallmj @SmelterLabs @smhc
@smkrv @snakeyear @Snedz @Snehal707 @sniperchief @SnoobieJunes @snuff12 @socraticblock @SoftDevEng @sohhamm
@sohomsahaun @soilgrowerx @soldgraph @soli0x @solmonger @solocreativeone @SomeoneElseSt @son-of-anton-ai
@sopskistar @Sora-bluesky @soumikmahato @Sovereignplus @soyelmismo @soyluisarca @soymarketing @specstream
@speteai @spfcraze @spiceoogway @spideysri2802 @spranab @sr33j @SRai22 @srojk34 @sryimnoob123 @ssjjul3
@StanLukuvka @Staphylococcus @StarAtNyte @stefanofa @stepanov1975 @stoicborg @StonedModder @Stormxftw @strzhao
@Stubsx @StudioCodeAI @studioluftbruecke @stupidburgers @Subramanyarao11 @subsy @suhas-svg @sullyo @summero
@Summertimechi @sunfishposting @sunshakestrong @superskie @supertj @Surajkumar5050 @SuryaXyz-art
@sushantkumar23 @swannysec @swjtuhuangjunfu @Synento @synthentica @SyrupLabsAI @sys-dev-git @szzhoujiarui
@t4lus-sec @TacoTakumi @tahayusufkomur @taherchhabra @takaolovely @TakeshiTGAL @Takumixbt @Talcum3155
@tamamo510 @TANGBUDU @tannerchung @tapresle @TarasShyn @tarastech-friday @Tarekkharsa @tarkilhk @tarun-khatri
@tarunspandit @tawroot @taylorwtf @tdotlab @teakesdev @tebayoso @tech4242 @Techdox @TechFlipsi @Techkeyy
@teckedd-code2save @tedcarnahan @tedlefter @telnetaisha @TelosPlatforms @Teo @tera-sarah @TerexitariusStomp
@tesla963 @Thaeland @Thamirawaran @thanhduy1706 @The-Face-Analysis @the3asic @TheAngryPit @thebangarang
@TheBlueHouse75 @thedavidmurray @thehangingforest @thejesh23 @thelonewander3r @theluckystrike @themahis
@TheMattBerman @TheMethodicalJosh @TheoMcCabe @TheSmokeDev @TheStreamCode @TheVilfer @thewaifuai @thileman
@Thisisily @Thorballer @tianyu-liu @Timidan @Timioni001 @tiptophelmet @tmaarcxs @tmdry4530 @tnalbant @tnvolman
@tobadaniel @TobiasDraven @Tokagehausu @tomcharlesosman @tomekdot @tomkubik @tomm2001 @tommyjtl @tomwattsca
@tonbistudio @tone-leh @ToniAdreal @tonightsthenight @tony-simons-aiowa @Tormen28 @tozes @tradersurfer
@Tranquil-Flow @trappka @trenthalden @trevorjwright @TrevorLoucks @trevornk @trillionverselabs-boop @trilu
@trippyogi @Trisert @trookish @troybrandonc-bit @Truthgeng @Tsurgcom @Tsury @tuancookiez-hub @tuanpv47
@TurgutKural @TwoRobotsinaTrenchcoat @twzrd-sol @tydavid5 @tydynrain369 @tyleramberry @tylerjharden @tysjiang
@udirobert @UEddy @Ufonik88 @ugglr @unifyWeb3 @unsupportedpastels @uriva @usegreymatter @user1303836 @ut0s
@uzay-eth @V1rgul @valenciayuna @vansh-attention @vcastellm @vcruz305 @vdimarco @vedranius @vellxw @Venkat-RJ
@verycuriousdev @Vesna-9 @vgenev @VGFreakXBL @victor-kyriazakos @Vidhivk99 @vigohan95 @vijaygopalbalasa
@viluca94 @vincentdevs @VincentPorquet777 @vinikjkkj @violetSoftware @Vishnu-Aithal @vitaliy-blprnt
@vittoriocompagno @vkehfdl1 @vkrmch @vladyslavpatrick @vladzablotski-adaption @vn-envy @vominh1919
@vortexopenclaw @vrindachaa @Vsemagush @vshulcz @w-Teilchen @W4-NERF @wackyju2-beep @wadewegner @wadezigh96
@walkley @Warp1nx @wasneak @wassermanproductions @wassim @watchfor-io @waynehamadi @WaziXuan @Web3B-eth
@web3blind @webbigdata-jp @WebisityStudio @webtecnica @welliv @wen0531 @wenbinf @Wenfengcheng @WenhuaXia
@wesleymatosdev @WestWaters @wevial @whateverneveranywhere @while-sh @whiskybeer @whiteworthy @Whydiriki700
@whyyagswhy @Wijt @Will @willbohn @William123666 @winchxyz @winsznx @wiredchaos @wjgoarxiv @wk942111 @wms2537
@wolfhound1995 @wonjangcloud9 @workpodsai-agents @worlldz @wronglebowsk @wsbatlp @wth-amna @wujitsana @wuli666
@wusanjay @wuweiweiwu @WV629 @WYSTAF @X0EF @xBuildy @xBuildyTeam @xenxenxen00 @xiaok @xiaoyaner0201 @Xipong
@xjubiliance @xMannixx @xpk84 @xraysight @Xuefeng-Zhu @xuhuawork @xxxigm @yablokolabs @Yadayada9999 @YAN-XBT
@yashiels @yavarb @Yazeed-A-H @ychampion @ygd58 @Yicheng-Mark @yinkev @ykoh42 @YLChen-007 @yogeshchoudhary555
@yogev-nimble @Yonathan-T @yoniebans @Yonkoo11 @yossufyahya2000 @yotam-dial @younesjallouli @youssbim @yu-
xin-c @yuanshen101 @yubingz @yunganas @yungchentang @yusuf-madkour @yusupsupriyadi @yuzilongleif-collab
@yuzuru99 @yuzushi-dev @ywt-helloworld @yxssxn @yzy806806 @z99wE @zabrodsk @zachariahismyname @Zahed316
@zahmed333 @ZaidNAlAsali @zambodotdev @zapabob @zashraf1337 @zaxcoraider @Zaygalx @zblauser @zchking
@zColdWater @zealous1 @ZedingZhang @Zek-Takai @zemhoutepro-beep @zengzheqing @zentixua @zer0person @zeta92
@zfoong @zhaidarbek @Zhao-X-Jian @ZhenningLang @zhenwei5 @ZHJay @ziadelboshy @ZINKUNO @ZK-Snarky @zkasuran
@zolvaagent @zombopanda @zorroukk @zsicheng0214 @zvporter-ops @zwmaupin @zzzubair @星海昔涟
@akbarkanso @AkshayAgrawal1997 @antoinedc @atomicsapien @AyishikD @bit-RGB @buzzword-bombini @cgallic @Chang-Hai
@Cocoandjay-em @codechr1s @Codehagen @cyfyifanchen @diko0071 @dylanduyvu @Efendiminati @frankchen-sketch
@GoBeromsu @Iamlel @iris-sfg @isboyjc @ishank26 @jarviscsa @jcperdomoybarra @jeremy-pixelated @jianweidai
@jomakori @Josephbadigar @kzmttkc @MigueMercedes @milkatlas @mmalmi @muhammadalsharafi @nicolailuther @NK2-arch
@nnazinwaogu @nosoradev @pinnfeed @piskooooo @priors-agents @qwen4-max-preview @rainman74 @ramonpaolo @Sahil
@spaghetticodez @teknium1 @Thomas-Koselak @TomBarta @udsy19 @vaibhav375 @Wade @walkoverweb @Weave @westvegh
@xianglinkong @xiaohei-info @zaibpreneur


Also: Adrian Martén, Alexander Shiryaev, Ambuj Agrawal, Bakti Aditya, Bunny Fu, Cheng Achi, Darafei Praliaskouski, David Lepaux, Eng. Mahmoud Bek ElNemer, José Moura, Mushan Yang, Nehorai Hadad, Oscar Sanchez, Paul Hill, Ramit Mitra, Reginald Jeeves.

---

**Full Changelog**: [v0.23.0...v1.0.0](https://github.com/NousResearch/hermes-agent/compare/v0.23.0...v1.0.0)
