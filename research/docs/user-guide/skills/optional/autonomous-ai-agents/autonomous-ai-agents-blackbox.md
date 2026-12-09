# BlackboxCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/autonomous-ai-agents/autonomous-ai-agents-blackbox

FeaturesSkillsOptionalautonomous-ai-agents

Delegate coding tasks to the Blackbox AI multi-model CLI.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/autonomous-ai-agents/blackbox`

Path

`optional-skills/autonomous-ai-agents/blackbox`

Version

`1.0.1`

Author

Hermes Agent (Nous Research)

License

MIT

Platforms

linux, macos, windows

Tags

`Coding-Agent`, `Blackbox`, `Multi-Agent`, `Judge`, `Multi-Model`

Related skills

[`claude-code`](/docs/user-guide/skills/bundled/autonomous-ai-agents/autonomous-ai-agents-claude-code), [`codex`](/docs/user-guide/skills/bundled/autonomous-ai-agents/autonomous-ai-agents-codex), [`hermes-agent`](/docs/user-guide/skills/bundled/autonomous-ai-agents/autonomous-ai-agents-hermes-agent)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [Blackbox CLI](#blackbox-cli)Copy Anchor Link

Delegate coding tasks to [Blackbox AI](https://www.blackbox.ai/) via the Hermes terminal. Blackbox is a multi-model coding agent CLI that dispatches tasks to multiple LLMs (Claude, Codex, Gemini, Blackbox Pro) and uses a judge to select the best implementation.

The CLI (npm `@blackbox_ai/blackbox-cli`, binary `blackbox`) is a TypeScript coding agent (forked from Gemini CLI) and supports interactive sessions, non-interactive one-shots, checkpointing, MCP, and vision model switching.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   Node.js 20+ installed
-   Blackbox CLI installed: `npm install -g @blackbox_ai/blackbox-cli` (binary: `blackbox`)
-   API key from [app.blackbox.ai/dashboard](https://app.blackbox.ai/dashboard)
-   Configured: run `blackbox configure` and enter your API key
-   Use `pty=true` in terminal calls — Blackbox CLI is an interactive terminal app

## [One-Shot Tasks](#one-shot-tasks)Copy Anchor Link

Copy Text

```
terminal(command="blackbox --prompt 'Add JWT authentication with refresh tokens to the Express API'", workdir="/path/to/project", pty=true)
```

For quick scratch work:

Copy Text

```
terminal(command="cd $(mktemp -d) && git init && blackbox --prompt 'Build a REST API for todos with SQLite'", pty=true)
```

## [Background Mode (Long Tasks)](#background-mode-long-tasks)Copy Anchor Link

For tasks that take minutes, use background mode so you can monitor progress:

Copy Text

```
# Start in background with PTY
terminal(command="blackbox --prompt 'Refactor the auth module to use OAuth 2.0'", workdir="~/project", background=true, pty=true)
# Returns session_id

# Monitor progress
process(action="poll", session_id="<id>")
process(action="log", session_id="<id>")

# Send input if Blackbox asks a question
process(action="submit", session_id="<id>", data="yes")

# Kill if needed
process(action="kill", session_id="<id>")
```

## [Checkpoints & Resume](#checkpoints--resume)Copy Anchor Link

Blackbox CLI has built-in checkpoint support for pausing and resuming tasks:

Copy Text

```
# After a task completes, Blackbox shows a checkpoint tag
# Resume with a follow-up task:
terminal(command="blackbox --resume-checkpoint 'task-abc123-2026-03-06' --prompt 'Now add rate limiting to the endpoints'", workdir="~/project", pty=true)
```

## [Session Commands](#session-commands)Copy Anchor Link

During an interactive session, use these commands:

Command

Effect

`/compress`

Shrink conversation history to save tokens

`/clear`

Wipe history and start fresh

`/stats`

View current token usage

`Ctrl+C`

Cancel current operation

## [PR Reviews](#pr-reviews)Copy Anchor Link

Clone to a temp directory to avoid modifying the working tree:

Copy Text

```
terminal(command="REVIEW=$(mktemp -d) && git clone https://github.com/user/repo.git $REVIEW && cd $REVIEW && gh pr checkout 42 && blackbox --prompt 'Review this PR against main. Check for bugs, security issues, and code quality.'", pty=true)
```

## [Parallel Work](#parallel-work)Copy Anchor Link

Spawn multiple Blackbox instances for independent tasks:

Copy Text

```
terminal(command="blackbox --prompt 'Fix the login bug'", workdir="~/.hermes/cache/scratch/issue-1", background=true, pty=true)
terminal(command="blackbox --prompt 'Add unit tests for auth'", workdir="~/.hermes/cache/scratch/issue-2", background=true, pty=true)

# Monitor all
process(action="list")
```

## [Multi-Model Mode](#multi-model-mode)Copy Anchor Link

Blackbox's unique feature is running the same task through multiple models and judging the results. Configure which models to use via `blackbox configure` — select multiple providers to enable the Chairman/judge workflow where the CLI evaluates outputs from different models and picks the best one.

## [Key Flags](#key-flags)Copy Anchor Link

Flag

Effect

`--prompt "task"` (`-p`)

Non-interactive one-shot execution

`--resume-checkpoint "tag"`

Resume from a saved checkpoint

`--yolo` (`-y`)

Auto-approve all actions and model switches

`--vlm-switch-mode <mode>`

Image-handling: `once`, `session`, or `persist`

`-c, --checkpointing`

Enable checkpointing of file edits

`blackbox configure`

Change settings, providers, models

`blackbox update`

Update the CLI to the latest version

`blackbox mcp`

Manage MCP servers

`blackbox extensions`

Manage CLI extensions

`blackbox voice <action>` / `blackbox shortcut`

Configure voice input / the `b` shortcut

## [Vision Support](#vision-support)Copy Anchor Link

Blackbox automatically detects images in input and can switch to multimodal analysis. VLM modes:

-   `"once"` — Switch model for current query only
-   `"session"` — Switch for entire session
-   `"persist"` — Stay on current model (no switch)

## [Token Limits](#token-limits)Copy Anchor Link

Control token usage via `.blackboxcli/settings.json`:

Copy Text

```
{
  "sessionTokenLimit": 32000
}
```

## [Rules](#rules)Copy Anchor Link

1.  **Always use `pty=true`** — Blackbox CLI is an interactive terminal app and will hang without a PTY
2.  **Use `workdir`** — keep the agent focused on the right directory
3.  **Background for long tasks** — use `background=true` and monitor with `process` tool
4.  **Don't interfere** — monitor with `poll`/`log`, don't kill sessions because they're slow
5.  **Report results** — after completion, check what changed and summarize for the user
6.  **Credits cost money** — Blackbox uses a credit-based system; multi-model mode consumes credits faster
7.  **Check prerequisites** — verify `blackbox` CLI is installed before attempting delegation

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/autonomous-ai-agents/autonomous-ai-agents-blackbox.md)

[

Antigravity Cli

Previous Page

](/docs/user-guide/skills/optional/autonomous-ai-agents/autonomous-ai-agents-antigravity-cli)[

Dynamic Workflow

Next Page

](/docs/user-guide/skills/optional/autonomous-ai-agents/autonomous-ai-agents-dynamic-workflow)
