# ArchitectureCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/architecture

Copy MarkdownOpen in AI

This page is the top-level map of Hermes Agent internals. Use it to orient yourself in the codebase, then dive into subsystem-specific docs for implementation details.

## [System Overview](#system-overview)Copy Anchor Link

Copy Text

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Entry Points                                  │
│                                                                      │
│  CLI (cli.py)    Gateway (gateway/run.py)    ACP (acp_adapter/)     │
│  Batch Runner    API Server                  Python Library          │
└──────────┬──────────────┬───────────────────────┬───────────────────┘
           │              │                       │
           ▼              ▼                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     AIAgent (run_agent.py)                          │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │ Prompt       │  │ Provider     │  │ Tool         │               │
│  │ Builder      │  │ Resolution   │  │ Dispatch     │               │
│  │ (prompt_     │  │ (runtime_    │  │ (model_      │               │
│  │  builder.py) │  │  provider.py)│  │  tools.py)   │               │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘               │
│         │                 │                 │                       │
│  ┌──────┴───────┐  ┌──────┴───────┐  ┌──────┴───────┐               │
│  │ Compression  │  │ 3 API Modes  │  │ Tool Registry│               │
│  │ & Caching    │  │ chat_compl.  │  │ (registry.py)│               │
│  │              │  │ codex_resp.  │  │ 70+ tools    │               │
│  │              │  │ anthropic    │  │ 28 toolsets  │               │
│  └──────────────┘  └──────────────┘  └──────────────┘               │
└─────────┴─────────────────┴─────────────────┴───────────────────────┘
           │                                    │
           ▼                                    ▼
┌───────────────────┐              ┌──────────────────────┐
│ Session Storage   │              │ Tool Backends         │
│ (SQLite + FTS5)   │              │ Terminal (7 backends) │
│ persistence/      │              │ Browser (5 backends)  │
│ gateway/session.py│              │ Web (4 backends)      │
└───────────────────┘              │ MCP (dynamic)         │
                                   │ File, Vision, etc.    │
                                   └──────────────────────┘
```

## [Directory Structure](#directory-structure)Copy Anchor Link

Copy Text

```
hermes-agent/
├── run_agent.py              # AIAgent facade — loop lives in agent/conversation_loop.py + agent/turn_*.py
├── cli.py                    # HermesCLI facade — mixins in hermes_cli/cli_*_mixin.py
├── persistence/              # Storage contracts; persistence/sqlite/ is the SQLite session/state backend
├── persistence_assembly.py   # open_persistence(): the one entry point to a profile's store
├── hermes_constants.py       # HERMES_HOME, profile-aware paths
├── batch_runner.py           # Batch trajectory generation
│
├── agent/                    # Agent internals
│   ├── prompt_builder.py     # System prompt assembly
│   ├── context_engine.py     # ContextEngine ABC (pluggable)
│   ├── context_compressor.py # Default engine — lossy summarization
│   ├── prompt_caching.py     # Anthropic prompt caching
│   ├── auxiliary_client.py   # Auxiliary LLM for side tasks (vision, summarization)
│   ├── model_metadata.py     # Model context lengths, token estimation
│   ├── models_dev.py         # models.dev registry integration
│   ├── anthropic_adapter.py  # Anthropic Messages API format conversion
│   ├── display.py            # KawaiiSpinner, tool preview formatting
│   ├── skill_commands.py     # Skill slash commands
│   ├── memory_manager.py    # Memory manager orchestration
│   ├── memory_provider.py   # Memory provider ABC
│   └── trajectory.py         # Trajectory saving helpers
│
├── hermes_cli/               # CLI subcommands and setup
│   ├── main.py               # Entry point — `hermes` subcommands (parsers in subcommands/, main_*.py)
│   ├── config.py             # DEFAULT_CONFIG, OPTIONAL_ENV_VARS, migration
│   ├── commands.py           # COMMAND_REGISTRY — central slash command definitions
│   ├── auth.py               # PROVIDER_REGISTRY, credential resolution (+ auth_*.py siblings)
│   ├── runtime_provider.py   # Provider → api_mode + credentials
│   ├── models.py             # Model catalog, provider model lists
│   ├── model_switch.py       # /model command logic (CLI + gateway shared)
│   ├── setup.py              # Interactive setup wizard (+ setup_*.py siblings)
│   ├── skin_engine.py        # CLI theming engine
│   ├── skills_config.py      # hermes skills — enable/disable per platform
│   ├── skills_hub.py         # /skills slash command
│   ├── tools_config.py       # hermes tools — enable/disable per platform
│   ├── plugins.py            # PluginManager — discovery, loading, hooks
│   ├── callbacks.py          # Terminal callbacks (clarify, sudo, approval)
│   └── gateway.py            # hermes gateway start/stop
│
├── tools/                    # Tool implementations
│   ├── registry.py           # Central tool registry
│   ├── terminal_tool.py      # Terminal orchestration
│   ├── builtin/files/        # read_file, write_file, patch, search_files (tool.py + siblings)
│   ├── web_tools.py          # web_search, web_extract
│   ├── browser_use_cli.py    # browser_exec — Python over CDP (browser-harness)
│   ├── code_execution_tool.py # execute_code sandbox
│   ├── delegate_task_tool.py # The delegate_task tool (runtime: agent/subagents/)
│   └── mcp/                  # MCP client package (connection.py, manager.py,
│                             #   runtime.py, transport.py, handlers.py, ...)
│
├── approval/                 # Dangerous command detection and approval gate (gate.py)
│
├── terminal_backends/        # Terminal backends: local, docker, ssh, modal,
│                             #   managed_modal, daytona, vercel_sandbox; plus
│                             #   process_registry.py (background processes),
│                             #   credential_files.py, env_passthrough.py
│
├── browser/                  # Browser sessions, Chromium launch and the CDP supervisor
│   ├── session.py            # Per-task browser sessions (+ session_*.py siblings)
│   ├── launcher.py           # Local Chromium launch, reuse and orphan reaping
│   └── supervisor.py         # Persistent CDP supervisor (dialogs, frames)
│
├── gateway/                  # Messaging platform gateway
│   ├── run.py                # GatewayRunner facade — message dispatch (+ run_*.py siblings)
│   ├── session.py            # SessionStore — conversation persistence
│   ├── delivery.py           # Outbound message delivery
│   ├── pairing.py            # DM pairing authorization
│   ├── hooks.py              # Hook discovery and lifecycle events
│   ├── mirror.py             # Cross-session message mirroring
│   ├── status.py             # Token locks, profile-scoped process tracking
│   └── platforms/            # Core ingress adapters: api_server, webhook,
│                             #   msgraph_webhook
│
├── plugins/platforms/        # Bundled platform plugins: telegram, discord, slack,
│                             #   whatsapp, matrix, mattermost, email, sms,
│                             #   irc, line, teams, google_chat, a2a,
│                             #   buzz, ntfy, photon, raft, simplex, whatsapp_cloud,
│                             #   signal, bluebubbles
│                             #   (Catalog plugins, installed separately:
│                             #    official: feishu, weixin, homeassistant, and
│                             #    qqbot (installed by default);
│                             #    Hermes Labs: yuanbao, dingtalk, wecom)
│
├── acp_adapter/              # ACP server (VS Code / Zed / JetBrains)
├── cron/                     # Scheduler (jobs.py, scheduler.py)
├── plugins/memory/           # Memory provider discovery (providers such as
│                             #   honcho, mem0, openviking are catalog plugins)
├── plugins/context_engine/   # Context engine plugin discovery
├── skills/                   # Bundled skills (always available)
├── optional-skills/          # Official optional skills (install explicitly)
├── apps/docs/                # Fumadocs documentation app
└── tests/                    # Pytest suite (~70,000 tests across ~9,400 files)
```

## [Data Flow](#data-flow)Copy Anchor Link

### [CLI Session](#cli-session)Copy Anchor Link

Copy Text

```
User input → HermesCLI.chat()
  → AIAgent.run_conversation()
    → system_prompt.build_system_prompt()
    → runtime_provider.resolve_runtime_provider()
    → API call (chat_completions / codex_responses / anthropic_messages /
                bedrock_converse / codex_app_server)
    → tool_calls? → tools.calls.handle_function_call() → loop
    → final response → display → save to the session store
```

### [Gateway Message](#gateway-message)Copy Anchor Link

Copy Text

```
Platform event → adapter listener → MessageEvent → BasePlatformAdapter.handle_message()
  → GatewayRunner._handle_message()
    → authorize user
    → resolve session key
    → create AIAgent with session history
    → AIAgent.run_conversation()
    → deliver response back through adapter
```

### [Cron Job](#cron-job)Copy Anchor Link

Copy Text

```
Scheduler tick → load due jobs from jobs.json
  → create fresh AIAgent (no history)
  → inject attached skills as context
  → run job prompt
  → deliver response to target platform
  → update job state and next_run
```

## [Recommended Reading Order](#recommended-reading-order)Copy Anchor Link

If you are new to the codebase:

1.  **This page** — orient yourself
2.  **[Agent Loop Internals](/docs/developer-guide/agent-loop)** — how AIAgent works
3.  **[Prompt Assembly](/docs/developer-guide/prompt-assembly)** — system prompt construction
4.  **[Provider Runtime Resolution](/docs/developer-guide/provider-runtime)** — how providers are selected
5.  **[Adding Providers](/docs/developer-guide/adding-providers)** — practical guide to adding a new provider
6.  **[Tools Runtime](/docs/developer-guide/tools-runtime)** — tool registry, dispatch, environments
7.  **[Session Storage](/docs/developer-guide/session-storage)** — SQLite schema, FTS5, session lineage
8.  **[Gateway Internals](/docs/developer-guide/gateway-internals)** — messaging platform gateway
9.  **[Context Compression & Prompt Caching](/docs/developer-guide/context-compression-and-caching)** — compression and caching
10.  **[ACP Internals](/docs/developer-guide/acp-internals)** — IDE integration

## [Major Subsystems](#major-subsystems)Copy Anchor Link

### [Agent Loop](#agent-loop)Copy Anchor Link

The synchronous orchestration engine (`AIAgent`, exposed by the `run_agent.py` facade; the loop lives in `agent/conversation_loop.py` and `agent/turn_*.py`). Handles provider selection, prompt construction, tool execution, retries, fallback, callbacks, compression, and persistence. Supports five API modes for different provider backends.

→ [Agent Loop Internals](/docs/developer-guide/agent-loop)

### [Prompt System](#prompt-system)Copy Anchor Link

Prompt construction and maintenance across the conversation lifecycle:

-   **`system_prompt.py` + `prompt_builder.py`** — assembles the ordered system-prompt tiers (`stable` → `context` → `volatile`): identity/tool guidance/skills, context files, then memory/profile/timestamp blocks
-   **`prompt_caching.py`** — Applies Anthropic cache breakpoints for prefix caching
-   **`context_compressor.py`** — Summarizes middle conversation turns when context exceeds thresholds

→ [Prompt Assembly](/docs/developer-guide/prompt-assembly), [Context Compression & Prompt Caching](/docs/developer-guide/context-compression-and-caching)

### [Provider Resolution](#provider-resolution)Copy Anchor Link

A shared runtime resolver used by CLI, gateway, cron, ACP, and auxiliary calls. Maps `(provider, model)` tuples to `(api_mode, api_key, base_url)`. Handles 18+ providers, OAuth flows, credential pools, and alias resolution.

→ [Provider Runtime Resolution](/docs/developer-guide/provider-runtime)

### [Tool System](#tool-system)Copy Anchor Link

Central tool registry (`tools/registry.py`) with 70+ registered tools across ~28 toolsets. Each tool file self-registers at import time. The registry handles schema collection, dispatch, availability checking, and error wrapping. Terminal tools support 6 built-in backends (local, Docker, SSH, Daytona, Modal, Vercel Sandbox) plus plugin backends (e.g. Singularity).

→ [Tools Runtime](/docs/developer-guide/tools-runtime)

### [Session Persistence](#session-persistence)Copy Anchor Link

SQLite-based session storage with FTS5 full-text search. Sessions have lineage tracking (parent/child across compressions), per-platform isolation, and atomic writes with contention handling.

→ [Session Storage](/docs/developer-guide/session-storage)

### [Messaging Gateway](#messaging-gateway)Copy Anchor Link

Long-running process with 25+ platform adapters (built-in + bundled plugins), unified session routing, user authorization (allowlists + DM pairing), slash command dispatch, hook system, cron ticking, and background maintenance.

→ [Gateway Internals](/docs/developer-guide/gateway-internals)

### [Plugin System](#plugin-system)Copy Anchor Link

Three discovery sources: `~/.hermes/plugins/` (user), `.hermes/plugins/` (project), and pip entry points. Plugins register tools, hooks, and CLI commands through a context API. Two specialized plugin types exist: memory providers (`plugins/memory/`) and context engines (`plugins/context_engine/`). Both are single-select — only one of each can be active at a time, configured via `hermes plugins` or `config.yaml`.

→ [Plugin Guide](/docs/developer-guide/plugins), [Memory Provider Plugin](/docs/developer-guide/memory-provider-plugin)

### [Cron](#cron)Copy Anchor Link

First-class agent tasks (not shell tasks). Jobs store in JSON, support multiple schedule formats, can attach skills and scripts, and deliver to any platform.

→ [Cron Internals](/docs/developer-guide/cron-internals)

### [ACP Integration](#acp-integration)Copy Anchor Link

Exposes Hermes as an editor-native agent over stdio/JSON-RPC for VS Code, Zed, and JetBrains.

→ [ACP Internals](/docs/developer-guide/acp-internals)

### [Trajectories](#trajectories)Copy Anchor Link

Generates ShareGPT-format trajectories from agent sessions for training data generation.

→ [Trajectories & Training Format](/docs/developer-guide/trajectory-format)

## [Design Principles](#design-principles)Copy Anchor Link

Principle

What it means in practice

**Prompt stability**

System prompt doesn't change mid-conversation. No cache-breaking mutations except explicit user actions (`/model`).

**Observable execution**

Every tool call is visible to the user via callbacks. Progress updates in CLI (spinner) and gateway (chat messages).

**Interruptible**

API calls and tool execution can be cancelled mid-flight by user input or signals.

**Platform-agnostic core**

One AIAgent class serves CLI, gateway, ACP, batch, and API server. Platform differences live in the entry point, not the agent.

**Loose coupling**

Optional subsystems (MCP, plugins, memory providers, RL environments) use registry patterns and check\_fn gating, not hard dependencies.

**Agent isolation**

Each agent (`hermes -p <name>`) gets its own HERMES\_HOME, config, memory, sessions, and gateway PID. Multiple agents run concurrently.

## [File Dependency Chain](#file-dependency-chain)Copy Anchor Link

Copy Text

```
tools/registry.py  (no deps — imported by all tool files)
       ↑
tools/*.py  (each calls registry.register() at import time)
       ↑
tools/schemas.py  (imports tools/registry + triggers tool discovery)
       ↑
run_agent.py, cli.py, batch_runner.py
```

This chain means tool registration happens at import time, before any agent instance is created. `discover_builtin_tools()` imports the tool modules named in `_TOOL_MODULES` in `tools/registry.py`; `just check` fails when a file that registers a tool is missing from that list.

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/architecture.md)
