# Antigravity CliCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/autonomous-ai-agents/autonomous-ai-agents-antigravity-cli

FeaturesSkillsOptionalautonomous-ai-agents

Operate the Antigravity CLI (agy): plugins, auth, sandbox.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/autonomous-ai-agents/antigravity-cli`

Path

`optional-skills/autonomous-ai-agents/antigravity-cli`

Version

`0.2.0`

Author

Tony Simons (asimons81), Hermes Agent

License

MIT

Platforms

linux, macos, windows

Tags

`Coding-Agent`, `Antigravity`, `CLI`, `Auth`, `Plugins`, `Sandbox`

Related skills

[`grok`](/docs/user-guide/skills/optional/autonomous-ai-agents/autonomous-ai-agents-grok), [`codex`](/docs/user-guide/skills/bundled/autonomous-ai-agents/autonomous-ai-agents-codex), [`claude-code`](/docs/user-guide/skills/bundled/autonomous-ai-agents/autonomous-ai-agents-claude-code), [`hermes-agent`](/docs/user-guide/skills/bundled/autonomous-ai-agents/autonomous-ai-agents-hermes-agent)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [Antigravity CLI (`agy`)](#antigravity-cli-agy)Copy Anchor Link

Operator guide for the Antigravity CLI, invoked as `agy`. Run all `agy` commands through the Hermes `terminal` tool; inspect its config and logs with `read_file`. This skill is reference + procedure — it does not wrap a network API, so there is nothing to authenticate from Hermes itself.

## [When to Use](#when-to-use)Copy Anchor Link

-   Installing, updating, or smoke-testing the `agy` binary
-   Driving non-interactive `agy --print` / `agy -p` one-shots
-   Debugging Antigravity auth, sandbox, permissions, or plugin state
-   Reading Antigravity settings, keybindings, conversations, or logs

## [Mental model](#mental-model)Copy Anchor Link

Antigravity has two layers — keep them distinct or the guidance will be wrong:

1.  **Shell wrapper commands** — `agy help`, `agy install`, `agy plugin`, `agy update`, `agy changelog`. Run these through the `terminal` tool.
2.  **Interactive in-session slash commands** — `/config`, `/permissions`, `/skills`, `/agents`, etc. These only exist inside a running `agy` TUI session, not on the shell wrapper.

`agy help` shows the shell wrapper surface, NOT the in-session slash commands.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   The `agy` binary on PATH. Verify through the `terminal` tool: `command -v agy && agy --version`.
-   No env vars or API keys required by this skill — Antigravity manages its own auth via the OS keyring / browser sign-in (see Authentication below).

## [How to Run](#how-to-run)Copy Anchor Link

Invoke every `agy` command through the `terminal` tool. Examples:

Copy Text

```
terminal(command="agy --version")
terminal(command="agy help")
terminal(command="agy plugin list")
terminal(command="agy --print 'Summarize the repo in 3 bullets'", workdir="/path/to/project")
```

For an interactive multi-turn TUI session, launch `agy` with `pty=true` (and tmux for capture/monitoring), the same pattern the `codex` / `claude-code` skills use. For one-shot smoke tests and scripted prompts, prefer `agy --print` (non-interactive).

To inspect Antigravity's own files, use `read_file` on the paths under Core paths below — do not `cat` them through the terminal.

## [Delegation patterns](#delegation-patterns)Copy Anchor Link

`agy` is a coding-agent backend in the same family as `codex` / `claude-code`, so the same delegation shapes apply. Use these when handing real work (features, fixes, reviews, second opinions) to Antigravity rather than just smoke-testing.

### [One-shot (preferred for scripted prompts and second opinions)](#one-shot-preferred-for-scripted-prompts-and-second-opinions)Copy Anchor Link

Copy Text

```
terminal(command="agy -p 'Review this diff for bugs and security issues' --model 'Gemini 3.1 Pro (High)'", workdir="/path/to/repo", timeout=300)
```

`-p` is non-interactive: it runs the prompt and exits. Pick the engine with `--model` (run `agy models` for the exact display strings, e.g. `'Gemini 3.1 Pro (High)'`, `'Claude Opus 4.6 (Thinking)'`). Add extra context roots with repeatable `--add-dir`.

### [Long / bounded runs (tests, builds, multi-file changes)](#long--bounded-runs-tests-builds-multi-file-changes)Copy Anchor Link

Background it and get notified on completion, the same as the `codex` skill:

Copy Text

```
terminal(command="agy -p 'Implement the change described in TASK.md and run the tests' --dangerously-skip-permissions", workdir="/path/to/repo", background=true, notify_on_complete=true)
# then: process(action="poll"/"log"/"wait", session_id=<id>)
```

### [Interactive multi-turn (PTY + tmux)](#interactive-multi-turn-pty--tmux)Copy Anchor Link

For a conversational session, launch `agy -i` (or bare `agy`) under `pty=true` with tmux for `capture-pane` / `send-keys`, exactly the pattern documented in the `codex` / `claude-code` skills. Resume later with `--continue` / `-c` or a specific `--conversation <id>`.

### [Parallel instances (batch sub-issue / worktree fan-out)](#parallel-instances-batch-sub-issue--worktree-fan-out)Copy Anchor Link

Create one git worktree per task and launch an independent `agy -p` in each (background), then collect results — same worktree fan-out the `codex` skill uses for batch issue fixing. Bound concurrency to what the machine and your review capacity can absorb.

### [Output + bounding caveat (differs from Claude Code)](#output--bounding-caveat-differs-from-claude-code)Copy Anchor Link

-   `agy -p` returns **plain text** — there is **no `--output-format json`** and no result envelope with `session_id` / cost / turn count. Parse stdout directly; don't expect a JSON object.
-   There is **no `--max-turns`**. A print run is bounded by **`--print-timeout`** (default `5m`). Raise it for long tasks: `--print-timeout 20m`. Pair with the `terminal` `timeout=` so the outer call doesn't cut the run short.

### [Orchestration boundary](#orchestration-boundary)Copy Anchor Link

Antigravity is a **worker execution backend or third-opinion reviewer** — an execution detail owned by the agent/profile running a task, NOT a first-class orchestration primitive. Do not put `agy` on a kanban board as its own card or treat it as a coordination layer; route work through the normal task graph and let the assigned worker choose `agy` (vs. codex/claude-code/direct tools) as its method. Reach for it explicitly only when the user asks, when a worker is configured to wrap it, or when you want a Gemini-family cross-check against another agent's plan or diff.

## [Core paths](#core-paths)Copy Anchor Link

-   Binary / entrypoint: `agy`
-   App data dir: `~/.gemini/antigravity-cli/`
-   Settings file: `~/.gemini/antigravity-cli/settings.json`
-   Keybindings file: `~/.gemini/antigravity-cli/keybindings.json`
-   Logs: `~/.gemini/antigravity-cli/log/cli-*.log`
-   Conversations: `~/.gemini/antigravity-cli/conversations/`
-   Brain artifacts: `~/.gemini/antigravity-cli/brain/`
-   History: `~/.gemini/antigravity-cli/history.jsonl`
-   Plugin staging: `~/.gemini/antigravity-cli/plugins/<plugin_name>/`

## [Quick Reference](#quick-reference)Copy Anchor Link

### [Wrapper commands](#wrapper-commands)Copy Anchor Link

-   `agy changelog`
-   `agy help`
-   `agy install`
-   `agy plugin` / `agy plugins`
-   `agy update`

### [Useful flags](#useful-flags)Copy Anchor Link

-   `--add-dir`
-   `--continue` / `-c`
-   `--conversation`
-   `--dangerously-skip-permissions`
-   `--print` / `-p`
-   `--print-timeout`
-   `--prompt`
-   `--prompt-interactive` / `-i`
-   `--sandbox`
-   `--log-file`
-   `--version`

### [Plugin subcommands (`agy plugin --help`)](#plugin-subcommands-agy-plugin---help)Copy Anchor Link

-   `list`, `import [source]`, `install <target>`, `uninstall <name>`, `enable <name>`, `disable <name>`, `validate [path]`, `link <mp> <target>`, `help`

### [Install flags (`agy install --help`)](#install-flags-agy-install---help)Copy Anchor Link

-   `--dir`, `--skip-aliases`, `--skip-path`

### [In-session slash commands](#in-session-slash-commands)Copy Anchor Link

-   **Conversation control:** `/resume` (`/switch`), `/rewind` (`/undo`), `/rename <name>`, `/clear`, `/fork`, `/reset`, `/new`
-   **Settings & tools:** `/config`, `/settings`, `/permissions`, `/model`, `/keybindings`, `/statusline`, `/tasks`, `/skills`, `/mcp`, `/open <path>`, `/usage`, `/logout`, `/agents`
-   **Prompt helpers:** `@` path autocomplete, `esc esc` clears the prompt (when not streaming), `!` runs a terminal command directly, `?` opens help

## [Settings and permissions](#settings-and-permissions)Copy Anchor Link

### [Common settings keys (`settings.json`)](#common-settings-keys-settingsjson)Copy Anchor Link

-   `allowNonWorkspaceAccess`
-   `colorScheme`
-   `permissions.allow`
-   `trustedWorkspaces`

### [Permission modes](#permission-modes)Copy Anchor Link

`request-review`, `always-proceed`, `strict`, `proceed-in-sandbox`.

### [Sandbox behavior](#sandbox-behavior)Copy Anchor Link

-   `enableTerminalSandbox` is a boolean in `settings.json`; default `false`.
-   Launch-time overrides (`--sandbox`, `--dangerously-skip-permissions`) can supersede persistent settings for the current session.

## [Authentication behavior](#authentication-behavior)Copy Anchor Link

-   The CLI tries the OS secure keyring first.
-   With no saved session, it falls back to browser-based Google sign-in.
-   Locally it opens the default browser; over SSH it prints an authorization URL and expects the auth code pasted back.
-   `/logout` removes saved credentials.

## [Plugins](#plugins)Copy Anchor Link

-   Plugins stage under `~/.gemini/antigravity-cli/plugins/<plugin_name>/`.
-   They can bundle skills, agents, rules, MCP servers, and hooks.
-   `agy plugin list` returning no imported plugins is a valid empty state.

## [Pitfalls](#pitfalls)Copy Anchor Link

-   `agy help` shows wrapper commands, not interactive slash commands.
-   `agy --version` is the safe non-interactive version check; `agy version` is interactive and can fail without a real TTY.
-   First place to look for failures: `~/.gemini/antigravity-cli/log/cli-*.log` (read with `read_file`).
-   Don't confuse persistent JSON settings with launch-time overrides.
-   `~/.gemini/antigravity-cli/bin/agentapi` is a thin wrapper to `agy agentapi`.
-   On WSL, token storage is file-based, so auth issues are usually local-file / session-state problems, not browser-only problems.
-   Workspace identity can depend on launch directory and the `.antigravitycli` project marker.
-   `agy -p` prints plain text only — no `--output-format json`, no result envelope. Don't try to parse a JSON object out of it (unlike `claude-code`).
-   Bound print runs with `--print-timeout` (default `5m`), not `--max-turns` (which does not exist on `agy`).

## [Verification](#verification)Copy Anchor Link

Confirm the install is real and usable, all through the `terminal` tool (read files with `read_file`):

1.  `terminal(command="command -v agy")`
2.  `terminal(command="agy --version")`
3.  `terminal(command="agy help")`
4.  `terminal(command="agy plugin list")`
5.  `read_file` on `~/.gemini/antigravity-cli/settings.json`
6.  `read_file` on the latest `~/.gemini/antigravity-cli/log/cli-*.log`
7.  If needed, `read_file` on `~/.gemini/antigravity-cli/keybindings.json`

## [Support files](#support-files)Copy Anchor Link

-   `references/cli-docs.md` — condensed notes from the getting-started, usage, and features docs.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/autonomous-ai-agents/autonomous-ai-agents-antigravity-cli.md)

[

Agent Merge Conflict Arbiter

Previous Page

](/docs/user-guide/skills/optional/autonomous-ai-agents/autonomous-ai-agents-agent-merge-conflict-arbiter)[

Blackbox

Next Page

](/docs/user-guide/skills/optional/autonomous-ai-agents/autonomous-ai-agents-blackbox)
