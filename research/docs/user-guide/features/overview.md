# Features OverviewCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/features/overview

Features

Hermes Agent includes a rich set of capabilities that extend far beyond basic chat. From persistent memory and file-aware context to browser automation and voice conversations, these features work together to make Hermes a powerful autonomous assistant.

Don't know where to start?

`hermes setup --portal` covers a model provider plus all four Tool Gateway tools (web search, image generation, TTS, browser) in one command. See [Nous Portal](/docs/integrations/nous-portal).

## [Core](#core)Copy Anchor Link

-   **[Tools & Toolsets](/docs/user-guide/features/tools)** — Tools are functions that extend the agent's capabilities. They're organized into logical toolsets that can be enabled or disabled per platform, covering web search, terminal execution, file editing, memory, delegation, and more.
-   **[Skills System](/docs/user-guide/features/skills)** — On-demand knowledge documents the agent can load when needed. Skills follow a progressive disclosure pattern to minimize token usage and are compatible with the [agentskills.io](https://agentskills.io/specification) open standard.
-   **[Persistent Memory](/docs/user-guide/features/memory)** — Bounded, curated memory that persists across sessions. Hermes remembers your preferences, projects, environment, and things it has learned via `MEMORY.md` and `USER.md`.
-   **[Context Files](/docs/user-guide/features/context-files)** — Hermes automatically discovers and loads project context files (`.hermes.md`, `AGENTS.md`, `CLAUDE.md`, `SOUL.md`, `.cursorrules`) that shape how it behaves in your project.
-   **[Context References](/docs/user-guide/features/context-references)** — Type `@` followed by a reference to inject files, folders, git diffs, and URLs directly into your messages. Hermes expands the reference inline and appends the content automatically.
-   **[Checkpoints](/docs/user-guide/checkpoints-and-rollback)** — Hermes automatically snapshots your working directory before making file changes, giving you a safety net to roll back with `/rollback` if something goes wrong.

## [Automation](#automation)Copy Anchor Link

-   **[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)** — Schedule tasks to run automatically with natural language or cron expressions. Jobs can attach skills, deliver results to any platform, and support pause/resume/edit operations.
-   **[Subagent Delegation](/docs/user-guide/features/delegation)** — The `delegate_task` tool spawns child agent instances with isolated context, restricted toolsets, and their own terminal sessions. Run up to 10 concurrent subagents by default (configurable) for parallel workstreams.
-   **[Code Execution](/docs/user-guide/features/code-execution)** — The `execute_code` tool lets the agent write Python scripts that call Hermes tools programmatically, collapsing multi-step workflows into a single LLM turn via sandboxed RPC execution.
-   **[Event Hooks](/docs/user-guide/features/hooks)** — Run custom code at key lifecycle points. Gateway hooks handle logging, alerts, and webhooks; plugin hooks handle tool interception, metrics, and guardrails.
-   **[Batch Processing](/docs/user-guide/features/batch-processing)** — Run the Hermes agent across hundreds or thousands of prompts in parallel, generating structured ShareGPT-format trajectory data for training data generation or evaluation.

## [Media & Web](#media--web)Copy Anchor Link

-   **[Voice Mode](/docs/user-guide/features/voice-mode)** — Full voice interaction across CLI and messaging platforms. Talk to the agent using your microphone, hear spoken replies, and have live voice conversations in Discord voice channels.
-   **[Wake Word](/docs/user-guide/features/wake-word)** — Hands-free "Hey Hermes" trigger for the CLI, TUI, and desktop app. An on-device hotword listener starts a voice session when you speak the wake phrase.
-   **[Browser Automation](/docs/user-guide/features/browser)** — Full browser automation with multiple backends: Browserbase cloud, Browser Use cloud, local Chrome/Brave/Chromium/Edge via CDP, or local Chromium. Navigate websites, fill forms, and extract information.
-   **[Vision & Image Paste](/docs/user-guide/features/vision)** — Multimodal vision support. Paste images from your clipboard into the CLI and ask the agent to analyze, describe, or work with them using any vision-capable model.
-   **[Image Generation](/docs/user-guide/features/image-generation)** — Generate images from text prompts using FAL.ai. Eleven models supported (FLUX 2 Klein/Pro, GPT-Image 1.5/2, Nano Banana Pro, Ideogram V3, Recraft V4 Pro, Qwen, Z-Image Turbo, Krea V2 Medium/Large); pick one via `hermes tools`.
-   **[Voice & TTS](/docs/user-guide/features/tts)** — Text-to-speech output and voice message transcription across all messaging platforms, with ten native provider options: Edge TTS (free), ElevenLabs, OpenAI TTS, MiniMax, Mistral Voxtral, Google Gemini, xAI, NeuTTS, KittenTTS, and Piper — plus custom command providers for any local TTS CLI.

## [Integrations](#integrations)Copy Anchor Link

-   **[MCP Integration](/docs/user-guide/features/mcp)** — Connect to any MCP server via stdio or HTTP transport. Access external tools from GitHub, databases, file systems, and internal APIs without writing native Hermes tools. Includes per-server tool filtering and sampling support.
-   **[Provider Routing](/docs/user-guide/features/provider-routing)** — Fine-grained control over which AI providers handle your requests. Optimize for cost, speed, or quality with sorting, whitelists, blacklists, and priority ordering.
-   **[Fallback Providers](/docs/user-guide/features/fallback-providers)** — Automatic failover to backup LLM providers when your primary model encounters errors, including independent fallback for auxiliary tasks like vision and compression.
-   **[Credential Pools](/docs/user-guide/features/credential-pools)** — Distribute API calls across multiple keys for the same provider. Automatic rotation on rate limits or failures.
-   **[Prompt caching](/docs/user-guide/configuration#prompt-caching)** — Built-in cross-session 1-hour prefix cache for Claude on native Anthropic, OpenRouter, and Nous Portal. Always-on; no configuration required.
-   **[Memory Providers](/docs/user-guide/features/memory-providers)** — Plug in external memory backends (Honcho, Hindsight, Supermemory, Mem0, OpenViking, Holographic and the Hermes Labs ByteRover and RetainDB plugins from the plugin catalog) for cross-session user modeling and personalization beyond the built-in memory system.
-   **[API Server](/docs/user-guide/features/api-server)** — Expose Hermes as an OpenAI-compatible HTTP endpoint. Connect any frontend that speaks the OpenAI format — Open WebUI, LobeChat, LibreChat, and more.
-   **[IDE Integration (ACP)](/docs/user-guide/features/acp)** — Use Hermes inside ACP-compatible editors such as VS Code, Zed, and JetBrains. Chat, tool activity, file diffs, and terminal commands render inside your editor.
-   **[Batch Processing](/docs/user-guide/features/batch-processing)** — Run the agent over many prompts or tasks in parallel from the CLI, with structured outputs and trajectory capture suitable for evals or downstream training pipelines.

## [Customization](#customization)Copy Anchor Link

-   **[Personality & SOUL.md](/docs/user-guide/features/personality)** — Fully customizable agent personality. `SOUL.md` is the primary identity file — the first thing in the system prompt — and you can swap in built-in or custom `/personality` presets per session.
-   **[Skins & Themes](/docs/user-guide/features/skins)** — Customize the CLI's visual presentation: banner colors, spinner faces and verbs, response-box labels, branding text, and the tool activity prefix.
-   **[Plugins](/docs/user-guide/features/plugins)** — Add custom tools, hooks, and integrations without modifying core code. Three plugin types: general plugins (tools/hooks), memory providers (cross-session knowledge), and context engines (alternative context management). Managed via the unified `hermes plugins` interactive UI.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/features/overview.md)

[

Checkpoints & Rollback

Previous Page

](/docs/user-guide/checkpoints-and-rollback)[

Tool Gateway

Next Page

](/docs/user-guide/features/tool-gateway)
