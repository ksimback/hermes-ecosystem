# All Settings

**Source:** https://hermes-agent.nousresearch.com/docs/reference/settings

Every setting below already has a default, so you never need to set any of them. To change one, use whichever of these suits you:

```
# 1. One command. It writes ~/.hermes/config.yaml for you.
hermes config set checkpoints.enabled true
```

```
# 2. The same setting, written by hand in ~/.hermes/config.yaml.
checkpoints:
  enabled: true
```

```
# 3. A value from the environment or ~/.hermes/.env. It takes the setting's own type.
checkpoints:
  enabled: ${MY_CHECKPOINTS}
```

-   **See the value in use:** `hermes config get checkpoints.enabled`
-   **Go back to the default:** `hermes config unset checkpoints.enabled`

**Which one wins:** a flag on the command you launch, then a value [managed by your administrator](/docs/user-guide/managed-scope), then `config.yaml`, then the default. A variable in the Environment column fills in when `config.yaml` does not have the setting; one marked **(wins)** beats `config.yaml`, so remove the variable before you change the setting here. Other marks say what the variable does.

A flag lasts for one launch. API keys and other secrets are variables, not settings: see [Environment Variables](/docs/reference/environment-variables).

## Sections

[Settings without a default](#settings-without-a-default) are listed last.

[agent](#agent) · [approvals](#approvals) · [attachments](#attachments) · [auth](#auth) · [auxiliary](#auxiliary) · [bedrock](#bedrock) · [bot\_desktop](#bot_desktop) · [bot\_mode](#bot_mode) · [browser](#browser) · [checkpoints](#checkpoints) · [code\_execution](#code_execution) · [command\_allowlist](#command_allowlist) · [compression](#compression) · [computer\_use](#computer_use) · [context](#context) · [context\_file\_max\_chars](#context_file_max_chars) · [context\_file\_read\_timeout](#context_file_read_timeout) · [credential\_pool\_strategies](#credential_pool_strategies) · [cron](#cron) · [curator](#curator) · [dashboard](#dashboard) · [database](#database) · [delegation](#delegation) · [desktop](#desktop) · [discord](#discord) · [display](#display) · [doctor](#doctor) · [fallback](#fallback) · [fallback\_providers](#fallback_providers) · [file\_read\_max\_chars](#file_read_max_chars) · [gateway](#gateway) · [goals](#goals) · [hooks](#hooks) · [hooks\_auto\_accept](#hooks_auto_accept) · [hosted\_rooms](#hosted_rooms) · [human\_delay](#human_delay) · [kanban](#kanban) · [local\_runtime](#local_runtime) · [logging](#logging) · [loops](#loops) · [lsp](#lsp) · [matrix](#matrix) · [mattermost](#mattermost) · [max\_concurrent\_sessions](#max_concurrent_sessions) · [max\_live\_sessions](#max_live_sessions) · [mcp](#mcp) · [mcp\_discovery\_timeout](#mcp_discovery_timeout) · [mcp\_single\_query\_discovery\_timeout](#mcp_single_query_discovery_timeout) · [memory](#memory) · [moa](#moa) · [model](#model) · [model\_catalog](#model_catalog) · [model\_overrides](#model_overrides) · [models\_dev](#models_dev) · [monitoring](#monitoring) · [network](#network) · [nous](#nous) · [onboarding](#onboarding) · [openrouter](#openrouter) · [paste\_collapse\_char\_threshold](#paste_collapse_char_threshold) · [paste\_collapse\_threshold](#paste_collapse_threshold) · [paste\_collapse\_threshold\_fallback](#paste_collapse_threshold_fallback) · [personalities](#personalities) · [platform\_hints](#platform_hints) · [plugins](#plugins) · [prefill\_messages\_file](#prefill_messages_file) · [privacy](#privacy) · [prompt\_caching](#prompt_caching) · [providers](#providers) · [proxy](#proxy) · [quick\_commands](#quick_commands) · [runtime](#runtime) · [secrets](#secrets) · [security](#security) · [session](#session) · [session\_search](#session_search) · [sessions](#sessions) · [skills](#skills) · [slack](#slack) · [streaming](#streaming) · [stt](#stt) · [telegram](#telegram) · [telemetry](#telemetry) · [terminal](#terminal) · [timezone](#timezone) · [tool\_loop\_guardrails](#tool_loop_guardrails) · [tool\_output](#tool_output) · [tools](#tools) · [toolsets](#toolsets) · [tts](#tts) · [updates](#updates) · [vault](#vault) · [vertex](#vertex) · [vision](#vision) · [voice](#voice) · [wake\_word](#wake_word) · [web](#web) · [webapp](#webapp) · [whatsapp](#whatsapp) · [worktree\_min\_free\_gb](#worktree_min_free_gb) · [worktrees](#worktrees) · [x\_search](#x_search)

## agent

Setting

Default

Environment

Flag

Explained in

`agent.agent_cache.idle_ttl_secs`

`3600`

[API Server](/docs/user-guide/features/api-server)

`agent.agent_cache.max_evictions_per_pass`

`16`

[Gateway Session Lifecycle](/docs/developer-guide/gateway-session-lifecycle)

`agent.agent_cache.max_size`

`128`

[Gateway Session Lifecycle](/docs/developer-guide/gateway-session-lifecycle)

`agent.agent_cache.memory_high_mb`

`"auto"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.agent_cache.protect_recent`

`8`

[Gateway Session Lifecycle](/docs/developer-guide/gateway-session-lifecycle)

`agent.api_max_retries`

`3`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.audio_input_mode`

`"auto"`

[Vision & Image Paste](/docs/user-guide/features/vision)

`agent.auto_recovery_cycles`

`5`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.bot_mode_protocol`

`true`

[Agents](/docs/user-guide/bot-mode)

`agent.budget_warning_ratio`

unset

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.build_wait_timeout`

`600`

[Advanced settings](/docs/reference/advanced-settings)

`agent.clarify_timeout`

`90`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.codex_request_compression`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.codex_websocket`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.coding_context`

`"auto"`

[Gateway local sessions](/docs/developer-guide/gateway-local-sessions)

`agent.coding_instructions`

empty

[Event Hooks](/docs/user-guide/features/hooks)

`agent.cron_drain_timeout`

`30`

`HERMES_CRON_DRAIN_TIMEOUT` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Messaging Gateway](/docs/user-guide/messaging)

`agent.daybreak`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.disabled_toolsets`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.empty_response_guard.enabled`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`agent.environment_hint`

empty

[Advanced settings](/docs/reference/advanced-settings)

`agent.environment_probe`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`agent.execution_guidance`

`"auto"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.fast_auto_seconds`

`60`

[Configuring Models](/docs/user-guide/configuring-models)

`agent.gateway_auto_continue_freshness`

`3600`

`HERMES_AUTO_CONTINUE_FRESHNESS` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Gateway Session Lifecycle](/docs/developer-guide/gateway-session-lifecycle)

`agent.gateway_notify_interval`

`180`

`HERMES_AGENT_NOTIFY_INTERVAL` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Subagent Delegation](/docs/user-guide/features/delegation)

`agent.gateway_startup_restore_drain_timeout`

`30`

`HERMES_STARTUP_RESTORE_DRAIN_TIMEOUT` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Advanced settings](/docs/reference/advanced-settings)

`agent.gateway_startup_warmup_timeout`

`20`

`HERMES_STARTUP_WARMUP_TIMEOUT` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Advanced settings](/docs/reference/advanced-settings)

`agent.gateway_timeout`

`1800`

`HERMES_AGENT_TIMEOUT` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.gateway_timeout_warning`

`900`

`HERMES_AGENT_TIMEOUT_WARNING` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Advanced settings](/docs/reference/advanced-settings)

`agent.gateway_turn_lease_timeout`

`5`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.image_input_mode`

`"auto"`

[Subagent Delegation](/docs/user-guide/features/delegation)

`agent.intent_ack_continuation`

`"auto"`

[Advanced settings](/docs/reference/advanced-settings)

`agent.local_stream_stale_timeout`

`900`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.max_turns`

unset

`HERMES_MAX_ITERATIONS`

`--max-turns`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.max_verify_nudges`

`3`

[Event Hooks](/docs/user-guide/features/hooks)

`agent.offline_wait_minutes`

`360`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.parallel_tool_call_guidance`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`agent.reasoning_echo`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`agent.reasoning_overrides`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.reconnect_attention_after`

`7200`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.restart_after_turn_timeout`

`1800`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.restart_drain_timeout`

`0`

`HERMES_RESTART_DRAIN_TIMEOUT` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.run_budget_seconds`

unset

`--run-budget`

[Classic gateway client](/docs/developer-guide/gateway-classic-cli)

`agent.sanitizer_heal_escalation_threshold`

`3`

[Advanced settings](/docs/reference/advanced-settings)

`agent.service_tier`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.session_stall_timeout`

`300`

`HERMES_SESSION_STALL_TIMEOUT` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.stall_guards`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.stream_drain_timeout`

`2.0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.stream_max_lifetime`

`0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.task_completion_guidance`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`agent.text_verbosity`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.tool_use_enforcement`

`"auto"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.turn_liveness.poll_s`

`15.0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.turn_liveness.timeout_s`

`600.0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.verify_guidance`

`true`

[Event Hooks](/docs/user-guide/features/hooks)

`agent.verify_on_stop`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`agent.video_input_mode`

`"auto"`

[Vision & Image Paste](/docs/user-guide/features/vision)

## approvals

Setting

Default

Environment

Flag

Explained in

`approvals.approvers`

`["*"]`

[Messaging Gateway](/docs/user-guide/messaging)

`approvals.approvers_only`

`false`

[Security](/docs/user-guide/security)

`approvals.ask_in_local_turns.browser_exec`

`false`

[Security](/docs/user-guide/security)

`approvals.ask_in_local_turns.execute_code`

`false`

[Code Execution](/docs/user-guide/features/code-execution)

`approvals.cron_mode`

`"deny"`

[Computer Use](/docs/user-guide/features/computer-use)

`approvals.denial_breaker_threshold`

`3`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`approvals.deny`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`approvals.destructive_slash_confirm`

`true`

[Slash Commands Reference](/docs/reference/slash-commands)

`approvals.discord_prompt_timeout`

`300`

[Discord](/docs/user-guide/messaging/discord)

`approvals.mcp_reload_confirm`

`true`

[MCP (Model Context Protocol)](/docs/user-guide/features/mcp)

`approvals.mode`

`"smart"`

`--yolo`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`approvals.shared_chat_always`

`true`

[Security](/docs/user-guide/security)

`approvals.single_query_mode`

`"deny"`

[Agents](/docs/user-guide/bot-mode)

`approvals.smart_policy`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`approvals.timeout`

`300`

[ACP Host Integration](/docs/user-guide/features/acp)

`approvals.tools`

empty

[Hermes Desktop](/docs/user-guide/desktop)

`approvals.unattended_mode`

`"deny"`

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

## attachments

Setting

Default

Environment

Flag

Explained in

`attachments.storage`

`"hermes-home"`

[Advanced settings](/docs/reference/advanced-settings)

## auth

Setting

Default

Environment

Flag

Explained in

`auth.adopt_external_logins`

`true`

[Credential Pools](/docs/user-guide/features/credential-pools)

`auth.codex_login_flow`

`"device_code"`

[Credential Pools](/docs/user-guide/features/credential-pools)

`auth.inherit_default_logins`

`true`

[Agents: Running Multiple Agents (#profiles-running-multiple-agents)](/docs/user-guide/profiles)

## auxiliary

Setting

Default

Environment

Flag

Explained in

`auxiliary.approval.api_key`

empty

`auxiliary.approval.base_url`

empty

`auxiliary.approval.extra_body`

empty

`auxiliary.approval.model`

empty

`auxiliary.approval.provider`

`"auto"`

`auxiliary.approval.reasoning_effort`

empty

`auxiliary.approval.timeout`

`30`

`auxiliary.background_review.api_key`

empty

`auxiliary.background_review.base_url`

empty

`auxiliary.background_review.enabled`

`true`

[Event Hooks](/docs/user-guide/features/hooks)

`auxiliary.background_review.extra_body`

empty

`auxiliary.background_review.model`

empty

[Persistent Memory](/docs/user-guide/features/memory)

`auxiliary.background_review.provider`

`"auto"`

[Persistent Memory](/docs/user-guide/features/memory)

`auxiliary.background_review.reasoning_effort`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.background_review.timeout`

`120`

`auxiliary.compression.api_key`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.compression.base_url`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.compression.extra_body`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.compression.model`

empty

[Nix & NixOS Setup](/docs/getting-started/nix-setup)

`auxiliary.compression.no_progress_timeout`

unset

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.compression.provider`

`"auto"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.compression.reasoning_effort`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.compression.timeout`

`120`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.curator.api_key`

empty

`auxiliary.curator.base_url`

empty

`auxiliary.curator.extra_body`

empty

`auxiliary.curator.model`

empty

[Curator](/docs/user-guide/features/curator)

`auxiliary.curator.provider`

`"auto"`

[Curator](/docs/user-guide/features/curator)

`auxiliary.curator.reasoning_effort`

empty

`auxiliary.curator.timeout`

`600`

[Curator](/docs/user-guide/features/curator)

`auxiliary.free_only`

`false`

`auxiliary.goal_judge.api_key`

empty

`auxiliary.goal_judge.base_url`

empty

`auxiliary.goal_judge.extra_body`

empty

`auxiliary.goal_judge.model`

empty

[Codex App-Server Runtime (optional)](/docs/user-guide/features/codex-app-server-runtime)

`auxiliary.goal_judge.provider`

`"auto"`

[Codex App-Server Runtime (optional)](/docs/user-guide/features/codex-app-server-runtime)

`auxiliary.goal_judge.reasoning_effort`

empty

`auxiliary.goal_judge.timeout`

`60`

`auxiliary.group_router.api_key`

empty

`auxiliary.group_router.base_url`

empty

`auxiliary.group_router.extra_body`

empty

`auxiliary.group_router.model`

empty

`auxiliary.group_router.provider`

`"auto"`

`auxiliary.group_router.reasoning_effort`

empty

`auxiliary.group_router.timeout`

`20`

`auxiliary.kanban_decomposer.api_key`

empty

`auxiliary.kanban_decomposer.base_url`

empty

`auxiliary.kanban_decomposer.extra_body`

empty

`auxiliary.kanban_decomposer.model`

empty

`auxiliary.kanban_decomposer.provider`

`"auto"`

`auxiliary.kanban_decomposer.reasoning_effort`

empty

`auxiliary.kanban_decomposer.timeout`

`180`

`auxiliary.mcp.api_key`

empty

`auxiliary.mcp.base_url`

empty

`auxiliary.mcp.extra_body`

empty

`auxiliary.mcp.model`

empty

[Fallback Providers](/docs/user-guide/features/fallback-providers)

`auxiliary.mcp.provider`

`"auto"`

[Fallback Providers](/docs/user-guide/features/fallback-providers)

`auxiliary.mcp.reasoning_effort`

empty

`auxiliary.mcp.timeout`

`30`

`auxiliary.memory_query_rewrite.api_key`

empty

`auxiliary.memory_query_rewrite.base_url`

empty

`auxiliary.memory_query_rewrite.extra_body`

empty

`auxiliary.memory_query_rewrite.model`

empty

`auxiliary.memory_query_rewrite.provider`

`"auto"`

`auxiliary.memory_query_rewrite.timeout`

`8`

`auxiliary.moa_aggregator.api_key`

empty

`auxiliary.moa_aggregator.base_url`

empty

`auxiliary.moa_aggregator.extra_body`

empty

`auxiliary.moa_aggregator.model`

empty

`auxiliary.moa_aggregator.provider`

`"auto"`

`auxiliary.moa_aggregator.timeout`

`900`

`auxiliary.moa_reference.api_key`

empty

`auxiliary.moa_reference.base_url`

empty

`auxiliary.moa_reference.extra_body`

empty

`auxiliary.moa_reference.model`

empty

`auxiliary.moa_reference.provider`

`"auto"`

`auxiliary.moa_reference.timeout`

`900`

`auxiliary.monitor.api_key`

empty

`auxiliary.monitor.base_url`

empty

`auxiliary.monitor.extra_body`

empty

`auxiliary.monitor.model`

empty

`auxiliary.monitor.provider`

`"auto"`

`auxiliary.monitor.reasoning_effort`

empty

`auxiliary.monitor.timeout`

`60`

`auxiliary.openrouter_model`

empty

`auxiliary.profile_describer.api_key`

empty

`auxiliary.profile_describer.base_url`

empty

`auxiliary.profile_describer.extra_body`

empty

`auxiliary.profile_describer.model`

empty

`auxiliary.profile_describer.provider`

`"auto"`

`auxiliary.profile_describer.reasoning_effort`

empty

`auxiliary.profile_describer.timeout`

`60`

`auxiliary.review.api_key`

empty

`auxiliary.review.api_mode`

empty

`auxiliary.review.base_url`

empty

`auxiliary.review.model`

empty

[Subagent Delegation](/docs/user-guide/features/delegation)

`auxiliary.review.provider`

`"auto"`

[Subagent Delegation](/docs/user-guide/features/delegation)

`auxiliary.stream_only_base_urls`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.title_generation.api_key`

empty

`auxiliary.title_generation.base_url`

empty

`auxiliary.title_generation.enabled`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.title_generation.extra_body`

empty

`auxiliary.title_generation.language`

empty

`auxiliary.title_generation.model`

empty

[Configuring Models](/docs/user-guide/configuring-models)

`auxiliary.title_generation.model_upgrade_enabled`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.title_generation.prefer_fast_model`

`false`

[Configuring Models](/docs/user-guide/configuring-models)

`auxiliary.title_generation.provider`

`"auto"`

[Configuring Models](/docs/user-guide/configuring-models)

`auxiliary.title_generation.reasoning_effort`

empty

`auxiliary.title_generation.timeout`

`30`

`auxiliary.transient_retries`

`2`

`auxiliary.triage_specifier.api_key`

empty

`auxiliary.triage_specifier.base_url`

empty

`auxiliary.triage_specifier.extra_body`

empty

`auxiliary.triage_specifier.model`

empty

`auxiliary.triage_specifier.provider`

`"auto"`

`auxiliary.triage_specifier.reasoning_effort`

empty

`auxiliary.triage_specifier.timeout`

`120`

`auxiliary.tts_audio_tags.api_key`

empty

`auxiliary.tts_audio_tags.base_url`

empty

`auxiliary.tts_audio_tags.extra_body`

empty

`auxiliary.tts_audio_tags.model`

empty

`auxiliary.tts_audio_tags.provider`

`"auto"`

`auxiliary.tts_audio_tags.reasoning_effort`

empty

`auxiliary.tts_audio_tags.timeout`

`30`

`auxiliary.vision.api_key`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.vision.base_url`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.vision.download_timeout`

`30`

[Configuring Models](/docs/user-guide/configuring-models)

`auxiliary.vision.extra_body`

empty

[Configuring Models](/docs/user-guide/configuring-models)

`auxiliary.vision.model`

empty

`AUXILIARY_VISION_MODEL`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.vision.provider`

`"auto"`

[Fallback Providers](/docs/user-guide/features/fallback-providers)

`auxiliary.vision.reasoning_effort`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.vision.timeout`

`120`

[Configuring Models](/docs/user-guide/configuring-models)

`auxiliary.voice_chat.api_key`

empty

`auxiliary.voice_chat.base_url`

empty

`auxiliary.voice_chat.extra_body`

empty

`auxiliary.voice_chat.model`

empty

[Voice Mode](/docs/user-guide/features/voice-mode)

`auxiliary.voice_chat.provider`

`"auto"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`auxiliary.voice_chat.reasoning_effort`

`"none"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`auxiliary.voice_chat.timeout`

`120`

## bedrock

Setting

Default

Environment

Flag

Explained in

`bedrock.discovery.enabled`

`true`

[AWS Bedrock](/docs/guides/aws-bedrock)

`bedrock.discovery.provider_filter`

empty

[AWS Bedrock](/docs/guides/aws-bedrock)

`bedrock.discovery.refresh_interval`

`3600`

[AWS Bedrock](/docs/guides/aws-bedrock)

`bedrock.guardrail.guardrail_identifier`

empty

[AWS Bedrock](/docs/guides/aws-bedrock)

`bedrock.guardrail.guardrail_version`

empty

[AWS Bedrock](/docs/guides/aws-bedrock)

`bedrock.guardrail.stream_processing_mode`

`"async"`

[AWS Bedrock](/docs/guides/aws-bedrock)

`bedrock.guardrail.trace`

`"disabled"`

[AWS Bedrock](/docs/guides/aws-bedrock)

`bedrock.region`

empty

[AWS Bedrock](/docs/guides/aws-bedrock)

## bot\_desktop

Setting

Default

Environment

Flag

Explained in

`bot_desktop.auto_start`

`false`

[Agent Screen](/docs/user-guide/features/bot-screen)

`bot_desktop.geometry`

`"1440x900"`

[Agent Screen](/docs/user-guide/features/bot-screen)

`bot_desktop.idle_stop_minutes`

`30`

[Agent Screen](/docs/user-guide/features/bot-screen)

`bot_desktop.min_free_memory_mb`

`1536`

[Agent Screen](/docs/user-guide/features/bot-screen)

`bot_desktop.placement`

`"auto"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## bot\_mode

Setting

Default

Environment

Flag

Explained in

`bot_mode.envelope_ttl_seconds`

`900`

[Agents](/docs/user-guide/bot-mode)

`bot_mode.turn_wait_seconds`

`120`

[Advanced settings](/docs/reference/advanced-settings)

## browser

Setting

Default

Environment

Flag

Explained in

`browser.allow_private_urls`

`false`

[Browser Automation](/docs/user-guide/features/browser)

`browser.auto_local_for_private_urls`

`true`

[Security](/docs/user-guide/security)

`browser.camofox`

empty

[Browser Automation](/docs/user-guide/features/browser)

`browser.cdp_url`

empty

[API Server](/docs/user-guide/features/api-server)

`browser.chromium_args`

empty

[Browser Automation](/docs/user-guide/features/browser)

`browser.chromium_sandbox`

`"auto"`

[Browser Automation](/docs/user-guide/features/browser)

`browser.command_timeout`

`30`

[Windows (Native) Guide](/docs/user-guide/windows-native)

`browser.dialog_policy`

`"must_respond"`

[Browser Automation](/docs/user-guide/features/browser)

`browser.dialog_timeout_s`

`300`

[Browser Automation](/docs/user-guide/features/browser)

`browser.engine`

`"auto"`

[Browser Automation](/docs/user-guide/features/browser)

`browser.executable_path`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`browser.headed`

`false`

[Agent Screen](/docs/user-guide/features/bot-screen)

`browser.inactivity_timeout`

`120`

[Browser Automation](/docs/user-guide/features/browser)

`browser.real_profile_autoclose`

`false`

[Browser Automation](/docs/user-guide/features/browser)

`browser.real_profile_browser`

empty

[Browser Automation](/docs/user-guide/features/browser)

`browser.real_profile_pin`

empty

[Browser Automation](/docs/user-guide/features/browser)

`browser.use_real_profile`

`false`

[Browser Automation](/docs/user-guide/features/browser)

`browser.user_data_dir`

empty

[Agent Screen](/docs/user-guide/features/bot-screen)

## checkpoints

Setting

Default

Environment

Flag

Explained in

`checkpoints.auto_prune`

`true`

[Checkpoints and /rollback](/docs/user-guide/checkpoints-and-rollback)

`checkpoints.enabled`

`false`

`--checkpoints`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`checkpoints.max_file_size_mb`

`10`

[Checkpoints and /rollback](/docs/user-guide/checkpoints-and-rollback)

`checkpoints.max_snapshots`

`20`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`checkpoints.max_total_size_mb`

`500`

[Checkpoints and /rollback](/docs/user-guide/checkpoints-and-rollback)

`checkpoints.min_interval_hours`

`24`

[Checkpoints and /rollback](/docs/user-guide/checkpoints-and-rollback)

`checkpoints.retention_days`

`7`

[Checkpoints and /rollback](/docs/user-guide/checkpoints-and-rollback)

## code\_execution

Setting

Default

Environment

Flag

Explained in

`code_execution.kernel_idle_timeout`

`1800`

[Code Execution](/docs/user-guide/features/code-execution)

`code_execution.max_session_kernels`

`4`

[Code Execution](/docs/user-guide/features/code-execution)

`code_execution.mode`

`"project"`

[Code Execution](/docs/user-guide/features/code-execution)

## command\_allowlist

Setting

Default

Environment

Flag

Explained in

`command_allowlist`

empty

[Computer Use](/docs/user-guide/features/computer-use)

## compression

Setting

Default

Environment

Flag

Explained in

`compression.abort_on_summary_failure`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`compression.checkpoint_required`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.codex_app_server_auto`

`"native"`

[Context Compression and Caching](/docs/developer-guide/context-compression-and-caching)

`compression.codex_gpt55_autoraise`

`true`

[Context Compression and Caching](/docs/developer-guide/context-compression-and-caching)

`compression.codex_gpt55_autoraise_notice`

`true`

[Context Compression and Caching](/docs/developer-guide/context-compression-and-caching)

`compression.codex_responses_compact_threshold`

unset

[Context Compression and Caching](/docs/developer-guide/context-compression-and-caching)

`compression.codex_responses_native`

`"auto"`

[Context Compression and Caching](/docs/developer-guide/context-compression-and-caching)

`compression.context_hard_ceiling_seconds`

`0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.context_timeout_seconds`

`120`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.context_total_ceiling_seconds`

`600`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.enabled`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.hygiene_failure_cooldown_seconds`

`300`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.hygiene_hard_message_limit`

`5000`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.hygiene_max_turn_hold_seconds`

`10`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.hygiene_timeout_seconds`

`30`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.hygiene_total_ceiling_seconds`

`600`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.idle_compact_after_seconds`

`0`

[Messaging Gateway](/docs/user-guide/messaging)

`compression.max_attempts`

`3`

[Advanced settings](/docs/reference/advanced-settings)

`compression.min_tail_user_messages`

`1`

[Context Compression and Caching](/docs/developer-guide/context-compression-and-caching)

`compression.model_thresholds`

empty

[Context Compression and Caching](/docs/developer-guide/context-compression-and-caching)

`compression.prepare_ahead`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.proactive_prune_min_reclaim_tokens`

`4096`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.proactive_prune_min_result_chars`

`8000`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.proactive_prune_tokens`

`0`

[Memory Provider Plugins](/docs/developer-guide/memory-provider-plugin)

`compression.progress_notices`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.protect_first_n`

`3`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.protect_last_n`

`20`

[Agent Loop Internals](/docs/developer-guide/agent-loop)

`compression.tail_mode`

`"lean"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.target_ratio`

`0.2`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`compression.threshold`

`0.5`

[Subagent Delegation](/docs/user-guide/features/delegation)

`compression.threshold_tokens`

unset

[Subagent Delegation](/docs/user-guide/features/delegation)

## computer\_use

Setting

Default

Environment

Flag

Explained in

`computer_use.allow_unsigned_driver`

`false`

[Computer Use](/docs/user-guide/features/computer-use)

`computer_use.autostart`

`false`

[Computer Use](/docs/user-guide/features/computer-use)

`computer_use.ax_max_elements`

`200`

[Advanced settings](/docs/reference/advanced-settings)

`computer_use.capability_manifest`

empty

[Computer Use](/docs/user-guide/features/computer-use)

`computer_use.capture_after_mode`

`"som"`

[Advanced settings](/docs/reference/advanced-settings)

`computer_use.cua_telemetry`

`false`

[Computer Use](/docs/user-guide/features/computer-use)

`computer_use.max_image_dimension`

`1456`

[Advanced settings](/docs/reference/advanced-settings)

`computer_use.native_wayland`

`false`

[Computer Use](/docs/user-guide/features/computer-use)

`computer_use.no_overlay`

unset

[Computer Use](/docs/user-guide/features/computer-use)

`computer_use.permission_mode`

`"standard"`

[Computer Use](/docs/user-guide/features/computer-use)

## context

Setting

Default

Environment

Flag

Explained in

`context.engine`

`"compressor"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`context.memory_trim.cooldown_seconds`

`60.0`

[Advanced settings](/docs/reference/advanced-settings)

`context.memory_trim.enabled`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`context.memory_trim.info_log_min_delta_mb`

`0.0`

[Advanced settings](/docs/reference/advanced-settings)

`context.memory_trim.log_every_n`

`1`

[Advanced settings](/docs/reference/advanced-settings)

## context\_file\_max\_chars

Setting

Default

Environment

Flag

Explained in

`context_file_max_chars`

unset

[Hermes Agent Configuration](/docs/user-guide/configuration)

## context\_file\_read\_timeout

Setting

Default

Environment

Flag

Explained in

`context_file_read_timeout`

`5.0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## credential\_pool\_strategies

Setting

Default

Environment

Flag

Explained in

`credential_pool_strategies`

empty

[Credential Pools](/docs/user-guide/features/credential-pools)

## cron

Setting

Default

Environment

Flag

Explained in

`cron.allow_agent_scheduling`

`false`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.catch_up_missed`

`true`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.chronos.callback_url`

empty

[Chronos Managed-Cron Contract](/docs/developer-guide/chronos-managed-cron-contract)

`cron.chronos.expected_audience`

empty

[Chronos Managed-Cron Contract](/docs/developer-guide/chronos-managed-cron-contract)

`cron.chronos.nas_jwks_url`

empty

[Chronos Managed-Cron Contract](/docs/developer-guide/chronos-managed-cron-contract)

`cron.chronos.portal_url`

`"https://portal.nousresearch.com"`

[Chronos Managed-Cron Contract](/docs/developer-guide/chronos-managed-cron-contract)

`cron.delivery.notify`

`true`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.failure_repeat_alert_hours`

`6`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.max_parallel_jobs`

unset

`HERMES_CRON_MAX_PARALLEL` **(wins)**

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.media_send_timeout_seconds`

`300`

`HERMES_CRON_MEDIA_SEND_TIMEOUT` **(wins)**

[Telegram](/docs/user-guide/messaging/telegram)

`cron.mirror_delivery`

`false`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.model`

empty

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.model_provider`

empty

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.output_retention`

`50`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.preflight`

`true`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.proactive`

`true`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`cron.provider`

empty

[CLI Commands Reference](/docs/reference/cli-commands)

`cron.require_restart_safe_scope`

`false`

[Nix & NixOS Setup](/docs/getting-started/nix-setup)

`cron.script_timeout_seconds`

`3600`

`HERMES_CRON_SCRIPT_TIMEOUT` **(wins)**

[Environment Variables](/docs/reference/environment-variables)

`cron.session_db_timeout_seconds`

`10`

`HERMES_CRON_SESSION_DB_TIMEOUT` **(wins)**

[Advanced settings](/docs/reference/advanced-settings)

`cron.wrap_response`

`true`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

## curator

Setting

Default

Environment

Flag

Explained in

`curator.archive_after_days`

`30`

[Curator](/docs/user-guide/features/curator)

`curator.archive_ttl_days`

`0`

[CLI Commands Reference](/docs/reference/cli-commands)

`curator.backup.enabled`

`true`

[Curator](/docs/user-guide/features/curator)

`curator.backup.keep`

`2`

[Curator](/docs/user-guide/features/curator)

`curator.consolidate`

`false`

[Curator](/docs/user-guide/features/curator)

`curator.enabled`

`true`

[Curator](/docs/user-guide/features/curator)

`curator.interval_hours`

`168`

[Curator](/docs/user-guide/features/curator)

`curator.min_idle_hours`

`2`

[Curator](/docs/user-guide/features/curator)

`curator.prune_builtins`

`false`

[Curator](/docs/user-guide/features/curator)

`curator.stale_after_days`

`14`

[Curator](/docs/user-guide/features/curator)

## dashboard

Setting

Default

Environment

Flag

Explained in

`dashboard.basic_auth.password`

empty

[Webapp Authentication](/docs/user-guide/features/webapp-auth)

`dashboard.basic_auth.password_hash`

empty

[Webapp Authentication](/docs/user-guide/features/webapp-auth)

`dashboard.basic_auth.secret`

empty

[Webapp Authentication](/docs/user-guide/features/webapp-auth)

`dashboard.basic_auth.session_ttl_seconds`

`0`

[Webapp Authentication](/docs/user-guide/features/webapp-auth)

`dashboard.basic_auth.username`

empty

[Webapp Authentication](/docs/user-guide/features/webapp-auth)

`dashboard.compute_host_heartbeat_secs`

`15`

[Advanced settings](/docs/reference/advanced-settings)

`dashboard.compute_host_respawn_max`

`3`

[Advanced settings](/docs/reference/advanced-settings)

`dashboard.drain_auth.min_secret_chars`

`43`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`dashboard.drain_auth.scope`

`"drain"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`dashboard.hsts`

`false`

[Webapp Authentication](/docs/user-guide/features/webapp-auth)

`dashboard.oauth.client_id`

empty

[Webapp Authentication](/docs/user-guide/features/webapp-auth)

`dashboard.oauth.portal_url`

empty

[Webapp Authentication](/docs/user-guide/features/webapp-auth)

`dashboard.public_url`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`dashboard.replay_coalesce_deltas`

`true`

[Programmatic Integration](/docs/developer-guide/programmatic-integration)

`dashboard.session_token_auth.enabled`

`true`

[Webapp Authentication](/docs/user-guide/features/webapp-auth)

`dashboard.show_token_analytics`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`dashboard.startup_orphan_sweep`

`true`

[Sessions](/docs/user-guide/sessions)

`dashboard.theme`

`"default"`

[Extending the Dashboard](/docs/user-guide/features/extending-the-dashboard)

`dashboard.trusted_proxies`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`dashboard.turn_isolation`

`false`

[Desktop Plugin SDK (@hermes/plugin-sdk)](/docs/developer-guide/desktop-plugin-sdk)

`dashboard.ws_orphan_activity_stale_s`

`600.0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`dashboard.ws_orphan_reap_grace_s`

`20.0`

[Sessions](/docs/user-guide/sessions)

`dashboard.ws_ping_interval`

`20.0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`dashboard.ws_ping_timeout`

`20.0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## database

Setting

Default

Environment

Flag

Explained in

`database.journal_mode`

`"wal"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`database.journal_size_limit`

unset

[Advanced settings](/docs/reference/advanced-settings)

`database.wal_autocheckpoint`

unset

[Advanced settings](/docs/reference/advanced-settings)

## delegation

Setting

Default

Environment

Flag

Explained in

`delegation.api_key`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.api_mode`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.auto_resume`

`false`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.auto_resume_deadline_minutes`

`360`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.backend`

`"default"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.backends`

empty

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.base_url`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.child_timeout_seconds`

`0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.compression_threshold_tokens`

`0`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.fallback_providers`

unset

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.gateway_mode`

`"auto"`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.independent_completions`

`false`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.inherit_mcp_toolsets`

`true`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.max_concurrent_children`

`10`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.max_iterations`

unset

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.max_resumable`

`32`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.max_spawn_depth`

`1`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.max_summary_chars`

`24000`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.model`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.oneshot_max_children`

`2`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.orchestrator_enabled`

`true`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.prefix_stagger_seconds`

`0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.provider`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.reasoning_effort`

empty

[Configuring Models](/docs/user-guide/configuring-models)

`delegation.request_overrides`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`delegation.resumable_ttl_hours`

`48`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.subagent_auto_approve`

`false`

[Subagent Delegation](/docs/user-guide/features/delegation)

`delegation.surface_child_process_notifications`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## desktop

Setting

Default

Environment

Flag

Explained in

`desktop.auto_continue.enabled`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`desktop.auto_continue.freshness_minutes`

`15`

[Advanced settings](/docs/reference/advanced-settings)

`desktop.auto_continue.max_attempts`

`2`

[Advanced settings](/docs/reference/advanced-settings)

`desktop.disable_gpu`

`"auto"`

[Advanced settings](/docs/reference/advanced-settings)

`desktop.electron_flags`

empty

[Hermes Desktop](/docs/user-guide/desktop)

`desktop.font_family`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`desktop.macos_signing_identity`

empty

[Hermes Desktop](/docs/user-guide/desktop)

`desktop.manage_launcher_entry`

`true`

[Hermes Desktop](/docs/user-guide/desktop)

`desktop.ozone_platform_hint`

`"auto"`

[Hermes Desktop](/docs/user-guide/desktop)

`desktop.password_store`

`"auto"`

[Advanced settings](/docs/reference/advanced-settings)

`desktop.renderer_accessibility`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`desktop.renderer_max_old_space_mb`

`0`

[Hermes Desktop](/docs/user-guide/desktop)

`desktop.repo_scan_enabled`

`true`

[Hermes Desktop](/docs/user-guide/desktop)

`desktop.repo_scan_exclude_paths`

empty

[Hermes Desktop](/docs/user-guide/desktop)

`desktop.repo_scan_roots`

empty

[Hermes Web Dashboard](/docs/user-guide/features/web-dashboard)

`desktop.ssh_path`

empty

[Hermes Desktop](/docs/user-guide/desktop)

## discord

Setting

Default

Environment

Flag

Explained in

`discord.allow_all_mentions_in_direct_sends`

`false`

[Discord](/docs/user-guide/messaging/discord)

`discord.allow_any_attachment`

`false`

[Discord](/docs/user-guide/messaging/discord)

`discord.allowed_channels`

empty

[Discord](/docs/user-guide/messaging/discord)

`discord.approval_mentions`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`discord.auto_thread`

`true`

[Discord](/docs/user-guide/messaging/discord)

`discord.bots_require_inline_mention`

`true`

[Discord](/docs/user-guide/messaging/discord)

`discord.channel_prompts`

empty

[Discord](/docs/user-guide/messaging/discord)

`discord.dm_role_auth_guild`

empty

[Discord](/docs/user-guide/messaging/discord)

`discord.free_response_auto_thread`

`false`

[Discord](/docs/user-guide/messaging/discord)

`discord.free_response_channels`

empty

[Discord](/docs/user-guide/messaging/discord)

`discord.history_backfill`

`true`

[Discord](/docs/user-guide/messaging/discord)

`discord.history_backfill_limit`

`50`

[Discord](/docs/user-guide/messaging/discord)

`discord.max_attachment_bytes`

`33554432`

[Discord](/docs/user-guide/messaging/discord)

`discord.missed_message_backfill.channels`

empty

[Environment Variables](/docs/reference/environment-variables)

`discord.missed_message_backfill.enabled`

`false`

[Environment Variables](/docs/reference/environment-variables)

`discord.missed_message_backfill.limit`

`100`

[Discord](/docs/user-guide/messaging/discord)

`discord.missed_message_backfill.max_attempts`

`3`

[Discord](/docs/user-guide/messaging/discord)

`discord.missed_message_backfill.max_dispatches`

`10`

[Discord](/docs/user-guide/messaging/discord)

`discord.missed_message_backfill.window_seconds`

`21600`

[Discord](/docs/user-guide/messaging/discord)

`discord.reactions`

`true`

[Discord](/docs/user-guide/messaging/discord)

`discord.require_mention`

`true`

[Discord](/docs/user-guide/messaging/discord)

`discord.server_actions`

empty

[Advanced settings](/docs/reference/advanced-settings)

`discord.thread_require_mention`

`false`

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_channel_inactivity_timeout_seconds`

`300`

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_fx.ack_enabled`

`true`

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_fx.ack_phrases`

`["Let me look into that.", "One moment.", "Checking on that now.", "Give me a sec.", "On it."]`

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_fx.ambient_enabled`

`true`

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_fx.ambient_gain`

`0.18`

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_fx.ambient_path`

empty

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_fx.duck_gain`

`0.06`

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_fx.enabled`

`false`

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_fx.speech_gain`

`1.0`

[Discord](/docs/user-guide/messaging/discord)

`discord.voice_playback_timeout_seconds`

`120`

[Discord](/docs/user-guide/messaging/discord)

`discord.websocket_event_max_silence_seconds`

`14400`

[Discord](/docs/user-guide/messaging/discord)

`discord.websocket_heartbeat_ack_max_age_seconds`

`60`

[Discord](/docs/user-guide/messaging/discord)

`discord.websocket_liveness_failure_threshold`

`2`

[Environment Variables](/docs/reference/environment-variables)

`discord.websocket_liveness_interval_seconds`

`15`

[Environment Variables](/docs/reference/environment-variables)

`discord.websocket_max_latency_seconds`

`30`

[Discord](/docs/user-guide/messaging/discord)

## display

Setting

Default

Environment

Flag

Explained in

`display.answer_wrap`

`"word"`

[CLI Interface](/docs/user-guide/cli)

`display.background_process_notifications`

`"concise"`

[Event Hooks](/docs/user-guide/features/hooks)

`display.battery`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`display.bell_on_complete`

`false`

[CLI Interface](/docs/user-guide/cli)

`display.bell_on_prompt`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.busy_input_mode`

`"interrupt"`

`HERMES_GATEWAY_BUSY_INPUT_MODE` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[CLI Interface](/docs/user-guide/cli)

`display.busy_steer_ack_enabled`

`true`

`HERMES_GATEWAY_BUSY_STEER_ACK_ENABLED` **(wins)**

[Advanced settings](/docs/reference/advanced-settings)

`display.cli_layout`

`"modern"`

[CLI Interface](/docs/user-guide/cli)

`display.cli_multiline_shortcuts`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.cli_rebuild_scrollback_on_redraw`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.cli_refresh_interval`

`1.0`

[Advanced settings](/docs/reference/advanced-settings)

`display.compact`

`false`

[Classic gateway client](/docs/developer-guide/gateway-classic-cli)

`display.credits_notices`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.ephemeral_system_ttl`

`0`

[Advanced settings](/docs/reference/advanced-settings)

`display.final_response_markdown`

`"strip"`

[CLI Interface](/docs/user-guide/cli)

`display.focus_saved_tool_progress`

`"all"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.focus_view`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.friendly_tool_labels`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`display.inline_diffs`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`display.inline_images`

`"auto"`

[CLI Interface](/docs/user-guide/cli)

`display.interface`

`"cli"`

`--tui`, `--cli`

[CLI Interface](/docs/user-guide/cli)

`display.interim_assistant_messages`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.language`

`"en"`

`HERMES_LANGUAGE` **(wins)**

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.memory_notifications`

`"on"`

[Persistent Memory](/docs/user-guide/features/memory)

`display.persist_prompts`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`display.persistent_output`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`display.persistent_output_max_lines`

`200`

[Advanced settings](/docs/reference/advanced-settings)

`display.personality`

empty

[Personality & SOUL.md](/docs/user-guide/features/personality)

`display.pet.enabled`

`false`

[Pets (Petdex Mascots)](/docs/user-guide/features/pets)

`display.pet.render_mode`

`"auto"`

[Pets (Petdex Mascots)](/docs/user-guide/features/pets)

`display.pet.scale`

`0.33`

[CLI Commands Reference](/docs/reference/cli-commands)

`display.pet.slug`

empty

[Pets (Petdex Mascots)](/docs/user-guide/features/pets)

`display.pet.unicode_cols`

`0`

[Pets (Petdex Mascots)](/docs/user-guide/features/pets)

`display.platforms.discord.streaming`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.platforms.slack.streaming`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`display.platforms.telegram.streaming`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.program_resume`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.program_status`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.prompt_suggestions`

`true`

[CLI Interface](/docs/user-guide/cli)

`display.reasoning_full`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`display.reasoning_style`

`"code"`

[Discord](/docs/user-guide/messaging/discord)

`display.resume_display`

`"full"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.resume_exchanges`

`10`

[Advanced settings](/docs/reference/advanced-settings)

`display.resume_last_session`

`true`

[Hermes Desktop](/docs/user-guide/desktop)

`display.resume_max_assistant_chars`

`200`

[Advanced settings](/docs/reference/advanced-settings)

`display.resume_max_assistant_lines`

`3`

[Advanced settings](/docs/reference/advanced-settings)

`display.resume_max_user_chars`

`300`

[Advanced settings](/docs/reference/advanced-settings)

`display.resume_skip_tool_only`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`display.runtime_footer.enabled`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.runtime_footer.fields`

`["model", "context_pct", "cwd"]`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.show_commentary`

`true`

[Codex App-Server Runtime (optional)](/docs/user-guide/features/codex-app-server-runtime)

`display.show_reasoning`

`true`

[Hermes Desktop](/docs/user-guide/desktop)

`display.skin`

`"default"`

[Personality & SOUL.md](/docs/user-guide/features/personality)

`display.spinner_token_flow`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.status_bar.fields`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.status_phrases`

empty

[Messaging Gateway](/docs/user-guide/messaging)

`display.streaming`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.suppress_warning_notifications`

`false`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`display.timestamp_format`

`"%H:%M"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.timestamps`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.tool_preview_length`

`0`

[CLI Interface](/docs/user-guide/cli)

`display.tool_progress_command`

`false`

[Discord](/docs/user-guide/messaging/discord)

`display.tool_progress_grouping`

`"accumulate"`

[Messaging Gateway](/docs/user-guide/messaging)

`display.tui_agents_nudge`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`display.tui_auto_resume_recent`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`display.tui_native`

`false`

`--native`

[TUI](/docs/user-guide/tui)

`display.tui_status_indicator`

`"kaomoji"`

[TUI](/docs/user-guide/tui)

`display.turn_completion_explainer`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`display.turn_summary`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`display.user_message_preview.first_lines`

`2`

[Advanced settings](/docs/reference/advanced-settings)

`display.user_message_preview.last_lines`

`2`

[Advanced settings](/docs/reference/advanced-settings)

`display.vim_mode`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## doctor

Setting

Default

Environment

Flag

Explained in

`doctor.live_probe_timeout`

`10`

[Advanced settings](/docs/reference/advanced-settings)

## fallback

Setting

Default

Environment

Flag

Explained in

`fallback.min_switch_reset_seconds`

`0`

[Fallback Providers](/docs/user-guide/features/fallback-providers)

`fallback.on_usage_window`

`false`

[Fallback Providers](/docs/user-guide/features/fallback-providers)

## fallback\_providers

Setting

Default

Environment

Flag

Explained in

`fallback_providers`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

## file\_read\_max\_chars

Setting

Default

Environment

Flag

Explained in

`file_read_max_chars`

`100000`

[Running Many Gateways at Once](/docs/user-guide/multi-profile-gateways)

## gateway

Setting

Default

Environment

Flag

Explained in

`gateway.allow_all_users`

`false`

[Security](/docs/user-guide/security)

`gateway.api_port`

`0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`gateway.api_server.history_tool_output_max_chars`

`0`

[API Server](/docs/user-guide/features/api-server)

`gateway.api_server.max_concurrent_runs`

`10`

[API Server](/docs/user-guide/features/api-server)

`gateway.auto_multiplex_migration`

`true`

[Running Many Gateways at Once](/docs/user-guide/multi-profile-gateways)

`gateway.bot_loop_guard.bot_replies_expect_reply`

`false`

[Matrix](/docs/user-guide/messaging/matrix)

`gateway.bot_loop_guard.cooldown_seconds`

`600`

[Telegram](/docs/user-guide/messaging/telegram)

`gateway.bot_loop_guard.enabled`

`true`

[Telegram](/docs/user-guide/messaging/telegram)

`gateway.bot_loop_guard.max_events`

`20`

[Telegram](/docs/user-guide/messaging/telegram)

`gateway.bot_loop_guard.max_hops`

`4`

[Agents](/docs/user-guide/bot-mode)

`gateway.bot_loop_guard.window_seconds`

`300`

[Telegram](/docs/user-guide/messaging/telegram)

`gateway.delivery_ledger`

`true`

[Messaging Gateway](/docs/user-guide/messaging)

`gateway.loop_watchdog`

`true`

[Messaging Gateway](/docs/user-guide/messaging)

`gateway.loop_watchdog_max_strikes`

`3`

[Messaging Gateway](/docs/user-guide/messaging)

`gateway.loop_watchdog_probe_interval_s`

`30.0`

[Messaging Gateway](/docs/user-guide/messaging)

`gateway.loop_watchdog_probe_timeout_s`

`10.0`

`gateway.max_inbound_media_bytes`

`134217728`

[Mattermost](/docs/user-guide/messaging/mattermost)

`gateway.media_delivery_allow_dirs`

empty

`HERMES_MEDIA_ALLOW_DIRS` **(wins, except in a profile the gateway also serves)**

`gateway.message_timestamps.enabled`

`false`

[Messaging Gateway](/docs/user-guide/messaging)

`gateway.multiplex_profiles`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`gateway.platform_connect_timeout`

`30`

`HERMES_GATEWAY_PLATFORM_CONNECT_TIMEOUT` **(wins)**

[Environment Variables](/docs/reference/environment-variables)

`gateway.profile_routes`

empty

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`gateway.respawn_storm.max_starts`

`5`

`HERMES_GATEWAY_MAX_STARTS` **(wins)**

[Environment Variables](/docs/reference/environment-variables)

`gateway.respawn_storm.window_seconds`

`120`

`HERMES_GATEWAY_START_WINDOW_S` **(wins)**

[Environment Variables](/docs/reference/environment-variables)

`gateway.restart_loop_guard.max_gap_seconds`

`300`

[Advanced settings](/docs/reference/advanced-settings)

`gateway.restart_loop_guard.max_restarts`

`3`

[Messaging Gateway](/docs/user-guide/messaging)

`gateway.restart_loop_guard.window_seconds`

`60`

[Advanced settings](/docs/reference/advanced-settings)

`gateway.scale_to_zero.idle_timeout_minutes`

`2`

[Advanced settings](/docs/reference/advanced-settings)

`gateway.service_install_choice`

unset

[Messaging Gateway](/docs/user-guide/messaging)

`gateway.sessiondb_loop_guard`

`"off"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`gateway.signal_interrupt_grace_timeout`

`1`

`gateway.startup_watchdog`

`true`

`HERMES_STARTUP_WATCHDOG` **(wins)**

[Environment Variables](/docs/reference/environment-variables)

`gateway.startup_watchdog_timeout_seconds`

`300`

`HERMES_STARTUP_WATCHDOG_TIMEOUT_S` **(wins)**

[Environment Variables](/docs/reference/environment-variables)

`gateway.strict`

`false`

`HERMES_MEDIA_DELIVERY_STRICT` **(wins, except in a profile the gateway also serves)**

[Running Many Gateways at Once](/docs/user-guide/multi-profile-gateways)

`gateway.trust_env`

`true`

[Messaging Gateway](/docs/user-guide/messaging)

`gateway.trust_recent_files`

`true`

`HERMES_MEDIA_TRUST_RECENT_FILES` **(wins, except in a profile the gateway also serves)**

`gateway.trust_recent_files_seconds`

`600`

`HERMES_MEDIA_TRUST_RECENT_SECONDS` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

`gateway.unmanaged_idle_exit_seconds`

`600`

`gateway.write_sessions_json`

`true`

[Sessions](/docs/user-guide/sessions)

## goals

Setting

Default

Environment

Flag

Explained in

`goals.max_turns`

`250`

[Persistent Goals](/docs/user-guide/features/goals)

## hooks

Setting

Default

Environment

Flag

Explained in

`hooks`

empty

[Event Hooks](/docs/user-guide/features/hooks)

## hooks\_auto\_accept

Setting

Default

Environment

Flag

Explained in

`hooks_auto_accept`

`false`

`HERMES_ACCEPT_HOOKS` **(can only turn it on)**

`--accept-hooks`

[Event Hooks](/docs/user-guide/features/hooks)

## hosted\_rooms

Setting

Default

Environment

Flag

Explained in

`hosted_rooms.discussion.max_messages`

`10`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`hosted_rooms.discussion.max_rounds`

`3`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## human\_delay

Setting

Default

Environment

Flag

Explained in

`human_delay.max_ms`

`2500`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`human_delay.min_ms`

`800`

[Migrate from OpenClaw](/docs/guides/migrate-from-openclaw)

`human_delay.mode`

`"off"`

[Migrate from OpenClaw](/docs/guides/migrate-from-openclaw)

## kanban

Setting

Default

Environment

Flag

Explained in

`kanban.auto_decompose`

`true`

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.auto_decompose_per_tick`

`3`

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.auto_subscribe_on_create`

`true`

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.default_assignee`

empty

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.dispatch_in_gateway`

`true`

[Kanban Multi-Gateway Deployment](/docs/user-guide/features/kanban-multi-gateway)

`kanban.dispatch_interval_seconds`

`60`

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.dispatch_profiles`

unset

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.dispatch_stale_timeout_seconds`

`14400`

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.done_sub_retention_days`

`30`

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.failure_limit`

`2`

[Kanban tutorial](/docs/user-guide/features/kanban-tutorial)

`kanban.max_in_progress`

unset

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.max_in_progress_per_profile`

unset

[Kanban worker lanes](/docs/user-guide/features/kanban-worker-lanes)

`kanban.notify_in_gateway`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`kanban.orchestrator_profile`

empty

[Kanban tutorial](/docs/user-guide/features/kanban-tutorial)

`kanban.reconcile_orphans`

`true`

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`kanban.review_dispatch`

`true`

[Kanban worker lanes](/docs/user-guide/features/kanban-worker-lanes)

`kanban.worker_log_backup_count`

`1`

[Advanced settings](/docs/reference/advanced-settings)

`kanban.worker_log_rotate_bytes`

`2097152`

[Advanced settings](/docs/reference/advanced-settings)

## local\_runtime

Setting

Default

Environment

Flag

Explained in

`local_runtime.backend`

`"auto"`

[Local Models](/docs/user-guide/local-models)

`local_runtime.detect_ports`

empty

[Local Models](/docs/user-guide/local-models)

`local_runtime.enabled`

`false`

[Hermes Web Dashboard](/docs/user-guide/features/web-dashboard)

`local_runtime.models_max`

`4`

[Advanced settings](/docs/reference/advanced-settings)

`local_runtime.port`

`0`

[Advanced settings](/docs/reference/advanced-settings)

## logging

Setting

Default

Environment

Flag

Explained in

`logging.backup_count`

`3`

[Advanced settings](/docs/reference/advanced-settings)

`logging.level`

`"INFO"`

[Advanced settings](/docs/reference/advanced-settings)

`logging.max_size_mb`

`5`

[Advanced settings](/docs/reference/advanced-settings)

## loops

Setting

Default

Environment

Flag

Explained in

`loops.max_ticks`

`100`

[Recurring Loops](/docs/user-guide/features/loops)

`loops.min_interval_seconds`

`30`

[Recurring Loops](/docs/user-guide/features/loops)

`loops.self_paced_ceiling_seconds`

`900`

[Recurring Loops](/docs/user-guide/features/loops)

`loops.self_paced_floor_seconds`

`60`

[Recurring Loops](/docs/user-guide/features/loops)

## lsp

Setting

Default

Environment

Flag

Explained in

`lsp.broken_retry_seconds`

`0.0`

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.enabled`

`false`

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.exclude_roots`

empty

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.idle_timeout`

`600.0`

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.install_strategy`

`"manual"`

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.package_manager`

`"npm"`

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.servers`

empty

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.trusted_workspaces`

empty

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.wait_mode`

`"document"`

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.wait_timeout`

`5.0`

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

`lsp.warmup_timeout`

`0.0`

[LSP — Semantic Diagnostics](/docs/user-guide/features/lsp)

## matrix

Setting

Default

Environment

Flag

Explained in

`matrix.allowed_rooms`

empty

[Matrix](/docs/user-guide/messaging/matrix)

`matrix.free_response_rooms`

empty

[Matrix](/docs/user-guide/messaging/matrix)

`matrix.require_mention`

`true`

[Matrix](/docs/user-guide/messaging/matrix)

## mattermost

Setting

Default

Environment

Flag

Explained in

`mattermost.allowed_channels`

empty

[Mattermost](/docs/user-guide/messaging/mattermost)

`mattermost.channel_prompts`

empty

[Mattermost](/docs/user-guide/messaging/mattermost)

`mattermost.free_response_channels`

empty

[Advanced settings](/docs/reference/advanced-settings)

`mattermost.require_mention`

`true`

[Advanced settings](/docs/reference/advanced-settings)

## max\_concurrent\_sessions

Setting

Default

Environment

Flag

Explained in

`max_concurrent_sessions`

unset

[Hermes Agent Configuration](/docs/user-guide/configuration)

## max\_live\_sessions

Setting

Default

Environment

Flag

Explained in

`max_live_sessions`

`16`

[CLI Commands Reference](/docs/reference/cli-commands)

## mcp

Setting

Default

Environment

Flag

Explained in

`mcp.auto_reload_on_config_change`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`mcp.discovery_concurrency`

`4`

[Running Many Gateways at Once](/docs/user-guide/multi-profile-gateways)

## mcp\_discovery\_timeout

Setting

Default

Environment

Flag

Explained in

`mcp_discovery_timeout`

`1.5`

[Advanced settings](/docs/reference/advanced-settings)

## mcp\_single\_query\_discovery\_timeout

Setting

Default

Environment

Flag

Explained in

`mcp_single_query_discovery_timeout`

`15.0`

[Advanced settings](/docs/reference/advanced-settings)

## memory

Setting

Default

Environment

Flag

Explained in

`memory.memory_char_limit`

`2200`

[Memory in Plain English](/docs/getting-started/memory-explained)

`memory.memory_enabled`

`true`

[Persistent Memory](/docs/user-guide/features/memory)

`memory.nudge_interval`

`10`

[Event Hooks](/docs/user-guide/features/hooks)

`memory.prefetch_spill_enabled`

`false`

[Persistent Memory](/docs/user-guide/features/memory)

`memory.provider`

empty

[Honcho Memory](/docs/user-guide/features/honcho)

`memory.user_char_limit`

`1375`

[Memory in Plain English](/docs/getting-started/memory-explained)

`memory.user_profile_enabled`

`true`

[Webhooks](/docs/user-guide/messaging/webhooks)

`memory.write_approval`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## moa

Setting

Default

Environment

Flag

Explained in

`moa.active_preset`

empty

[Advanced settings](/docs/reference/advanced-settings)

`moa.default_preset`

`"default"`

[Mixture of Agents](/docs/user-guide/features/mixture-of-agents)

`moa.presets.default.aggregator.model`

`"anthropic/claude-opus-4.8"`

[Mixture of Agents](/docs/user-guide/features/mixture-of-agents)

`moa.presets.default.aggregator.provider`

`"openrouter"`

[Mixture of Agents](/docs/user-guide/features/mixture-of-agents)

`moa.presets.default.enabled`

`true`

[Mixture of Agents](/docs/user-guide/features/mixture-of-agents)

`moa.presets.default.reference_models`

`[{"provider": "openai-codex", "model": "gpt-6.1-sol"}, {"provider": "openrouter", "model": "deepseek/deepseek-v4-pro"}]`

[Mixture of Agents](/docs/user-guide/features/mixture-of-agents)

`moa.privacy_filter`

empty

[Mixture of Agents](/docs/user-guide/features/mixture-of-agents)

`moa.save_traces`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`moa.trace_dir`

empty

[Advanced settings](/docs/reference/advanced-settings)

## model

Setting

Default

Environment

Flag

Explained in

`model`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

## model\_catalog

Setting

Default

Environment

Flag

Explained in

`model_catalog.enabled`

`true`

[Model Catalog](/docs/reference/model-catalog)

`model_catalog.providers`

empty

[Model Catalog](/docs/reference/model-catalog)

`model_catalog.ttl_minutes`

`20`

[Model Catalog](/docs/reference/model-catalog)

`model_catalog.url`

`"https://hermes-assets.nousresearch.com/api/model-catalog.json"`

[Model Catalog](/docs/reference/model-catalog)

## model\_overrides

Setting

Default

Environment

Flag

Explained in

`model_overrides`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

## models\_dev

Setting

Default

Environment

Flag

Explained in

`models_dev.url`

empty

[Advanced settings](/docs/reference/advanced-settings)

## monitoring

Setting

Default

Environment

Flag

Explained in

`monitoring.export.otlp.enabled`

`false`

[Gateway Monitoring](/docs/developer-guide/gateway-monitoring)

`monitoring.export.otlp.endpoint`

empty

[Gateway Monitoring](/docs/developer-guide/gateway-monitoring)

`monitoring.export.otlp.headers_env`

empty

[Gateway Monitoring](/docs/developer-guide/gateway-monitoring)

`monitoring.gateway_health_export.diagnostic_events_enabled`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`monitoring.gateway_health_export.enabled`

`false`

[Gateway Monitoring](/docs/developer-guide/gateway-monitoring)

`monitoring.gateway_health_export.export_interval_seconds`

`60`

[Advanced settings](/docs/reference/advanced-settings)

`monitoring.gateway_health_export.logs_export_interval_seconds`

`5`

[Advanced settings](/docs/reference/advanced-settings)

`monitoring.gateway_health_export.metrics_enabled`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`monitoring.gateway_health_export.resource_attributes.deployment\.environment\.name`

`"production"`

[Advanced settings](/docs/reference/advanced-settings)

`monitoring.gateway_health_export.resource_attributes.service\.name`

`"hermes-gateway"`

[Advanced settings](/docs/reference/advanced-settings)

`monitoring.gateway_health_export.warning_error_events_enabled`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`monitoring.install_id`

empty

[Relay Shared Metrics](/docs/developer-guide/relay-shared-metrics)

## network

Setting

Default

Environment

Flag

Explained in

`network.force_ipv4`

`false`

[Telegram](/docs/user-guide/messaging/telegram)

## nous

Setting

Default

Environment

Flag

Explained in

`nous.anthropic_wire`

`"chat"`

[Configuring Models](/docs/user-guide/configuring-models)

`nous.guest`

`true`

[Tool Search](/docs/user-guide/features/tool-search)

`nous.keepalive_interval_seconds`

`900`

[Nous Portal](/docs/integrations/nous-portal)

## onboarding

Setting

Default

Environment

Flag

Explained in

`onboarding.profile_build`

`"ask"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`onboarding.run`

unset

[Hermes Desktop](/docs/user-guide/desktop)

`onboarding.seen`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`onboarding.step`

unset

[Hermes Desktop](/docs/user-guide/desktop)

## openrouter

Setting

Default

Environment

Flag

Explained in

`openrouter.min_coding_score`

`0.65`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`openrouter.response_cache`

`true`

`HERMES_OPENROUTER_CACHE` **(wins)**

[Environment Variables](/docs/reference/environment-variables)

`openrouter.response_cache_ttl`

`300`

`HERMES_OPENROUTER_CACHE_TTL` **(wins)**

[Environment Variables](/docs/reference/environment-variables)

## paste\_collapse\_char\_threshold

Setting

Default

Environment

Flag

Explained in

`paste_collapse_char_threshold`

`10000`

[CLI Interface](/docs/user-guide/cli)

## paste\_collapse\_threshold

Setting

Default

Environment

Flag

Explained in

`paste_collapse_threshold`

`50`

[CLI Interface](/docs/user-guide/cli)

## paste\_collapse\_threshold\_fallback

Setting

Default

Environment

Flag

Explained in

`paste_collapse_threshold_fallback`

`50`

[Advanced settings](/docs/reference/advanced-settings)

## personalities

Setting

Default

Environment

Flag

Explained in

`personalities`

empty

[Personality & SOUL.md](/docs/user-guide/features/personality)

## platform\_hints

Setting

Default

Environment

Flag

Explained in

`platform_hints`

empty

[Prompt Assembly](/docs/developer-guide/prompt-assembly)

## plugins

Setting

Default

Environment

Flag

Explained in

`plugins.auto_apply`

`true`

[Plugins](/docs/user-guide/features/plugins)

`plugins.auto_update_check_hours`

`24`

[Plugins](/docs/user-guide/features/plugins)

`plugins.clone_timeout_seconds`

`300`

[Plugins](/docs/user-guide/features/plugins)

`plugins.hook_callback_timeout`

`30`

[Event Hooks](/docs/user-guide/features/hooks)

`plugins.host.launcher`

empty

[Passwords & Logins](/docs/user-guide/features/credential-vault)

`plugins.isolation`

`"in_process"`

[Passwords & Logins](/docs/user-guide/features/credential-vault)

`plugins.load_timeout_seconds`

`10`

[Plugins](/docs/user-guide/features/plugins)

`plugins.mcp_tools`

empty

[MCP (Model Context Protocol)](/docs/user-guide/features/mcp)

`plugins.system_prompt_sections_max_chars`

`0`

[Event Hooks](/docs/user-guide/features/hooks)

## prefill\_messages\_file

Setting

Default

Environment

Flag

Explained in

`prefill_messages_file`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

## privacy

Setting

Default

Environment

Flag

Explained in

`privacy.private_account_usage`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`privacy.redact_pii`

`false`

[Messaging Gateway](/docs/user-guide/messaging)

## prompt\_caching

Setting

Default

Environment

Flag

Explained in

`prompt_caching.cache_ttl`

`"auto"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`prompt_caching.route_ttl_ceilings`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

## providers

Setting

Default

Environment

Flag

Explained in

`providers`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

## proxy

Setting

Default

Environment

Flag

Explained in

`proxy.allow_env_fallback`

`false`

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

`proxy.auto_install`

`true`

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

`proxy.credential_source`

`"env"`

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

`proxy.enabled`

`false`

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

`proxy.enforce_on_docker`

`true`

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

`proxy.extra_allowed_hosts`

empty

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

`proxy.tunnel_port`

`9090`

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

`proxy.upstream_deny_cidrs`

unset

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

## quick\_commands

Setting

Default

Environment

Flag

Explained in

`quick_commands`

empty

[Build a Hermes Plugin](/docs/developer-guide/plugins)

## runtime

Setting

Default

Environment

Flag

Explained in

`runtime.disk_reserve_mb`

`16`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`runtime.malloc_arena_max`

`4`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`runtime.nofile_soft_limit`

`4096`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## secrets

Setting

Default

Environment

Flag

Explained in

`secrets.bitwarden.access_token_env`

`"BWS_ACCESS_TOKEN"`

[Bitwarden Secrets Manager](/docs/user-guide/secrets/bitwarden)

`secrets.bitwarden.auto_install`

`true`

[Bitwarden Secrets Manager](/docs/user-guide/secrets/bitwarden)

`secrets.bitwarden.cache_ttl_seconds`

`300`

[Bitwarden Secrets Manager](/docs/user-guide/secrets/bitwarden)

`secrets.bitwarden.enabled`

`false`

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

`secrets.bitwarden.encrypted_cache.enabled`

`false`

[Bitwarden Secrets Manager](/docs/user-guide/secrets/bitwarden)

`secrets.bitwarden.encrypted_cache.max_stale_seconds`

`0`

[Bitwarden Secrets Manager](/docs/user-guide/secrets/bitwarden)

`secrets.bitwarden.override_existing`

`true`

[Bitwarden Secrets Manager](/docs/user-guide/secrets/bitwarden)

`secrets.bitwarden.project_id`

empty

[Egress credential-injection proxy (iron-proxy)](/docs/user-guide/egress/iron-proxy)

`secrets.bitwarden.server_url`

empty

[Bitwarden Secrets Manager](/docs/user-guide/secrets/bitwarden)

`secrets.onepassword.account`

empty

[1Password](/docs/user-guide/secrets/onepassword)

`secrets.onepassword.binary_path`

empty

[1Password](/docs/user-guide/secrets/onepassword)

`secrets.onepassword.cache_ttl_seconds`

`300`

[1Password](/docs/user-guide/secrets/onepassword)

`secrets.onepassword.enabled`

`false`

[1Password](/docs/user-guide/secrets/onepassword)

`secrets.onepassword.env`

empty

[1Password](/docs/user-guide/secrets/onepassword)

`secrets.onepassword.override_existing`

`true`

[1Password](/docs/user-guide/secrets/onepassword)

`secrets.onepassword.service_account_token_env`

`"OP_SERVICE_ACCOUNT_TOKEN"`

[1Password](/docs/user-guide/secrets/onepassword)

## security

Setting

Default

Environment

Flag

Explained in

`security.acked_advisories`

empty

[Advanced settings](/docs/reference/advanced-settings)

`security.allow_data_training_tiers_noninteractive`

`false`

[Configuring Models](/docs/user-guide/configuring-models)

`security.allow_lazy_installs`

`true`

[Hermes Docker Setup](/docs/user-guide/docker)

`security.allow_private_urls`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`security.approval.transport`

`"builtin"`

[Plugins](/docs/user-guide/features/plugins)

`security.approval.transport_fallback`

`"deny"`

[Plugins](/docs/user-guide/features/plugins)

`security.fake_ip_ranges`

empty

[Security](/docs/user-guide/security)

`security.protected_instruction_extra_patterns`

empty

[Advanced settings](/docs/reference/advanced-settings)

`security.protected_instruction_files`

`true`

[Advanced settings](/docs/reference/advanced-settings)

`security.redact_phone_numbers`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`security.redact_secrets`

`true`

`HERMES_REDACT_SECRETS` **(wins in terminal commands)**

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`security.require_https_downloads`

`false`

[Package Management](/docs/reference/package-management)

`security.website_blocklist.domains`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`security.website_blocklist.enabled`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`security.website_blocklist.shared_files`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

## session

Setting

Default

Environment

Flag

Explained in

`session.terminal_continue`

`true`

[Sessions](/docs/user-guide/sessions)

## session\_search

Setting

Default

Environment

Flag

Explained in

`session_search.allow_cross_profile`

`true`

[Sessions](/docs/user-guide/sessions)

## sessions

Setting

Default

Environment

Flag

Explained in

`sessions.auto_archive`

`false`

[Agents](/docs/user-guide/bot-mode)

`sessions.auto_archive_days`

`3`

[Sessions](/docs/user-guide/sessions)

`sessions.auto_prune`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`sessions.fts_optimize_notice`

`"advise"`

[Advanced settings](/docs/reference/advanced-settings)

`sessions.max_export_messages`

`20000`

[Sessions](/docs/user-guide/sessions)

`sessions.max_resume_messages`

`20000`

[Gateway local sessions](/docs/developer-guide/gateway-local-sessions)

`sessions.min_interval_hours`

`24`

[Sessions](/docs/user-guide/sessions)

`sessions.min_vacuum_interval_days`

`30`

[Sessions](/docs/user-guide/sessions)

`sessions.orphan_end_grace_s`

`300.0`

[Sessions](/docs/user-guide/sessions)

`sessions.retention_days`

`90`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`sessions.search_slow_ms`

`1000`

`HERMES_SEARCH_SLOW_MS`

[Running Many Gateways at Once](/docs/user-guide/multi-profile-gateways)

`sessions.show_subagents`

`false`

[Sessions](/docs/user-guide/sessions)

`sessions.vacuum_after_prune`

`true`

[Sessions](/docs/user-guide/sessions)

## skills

Setting

Default

Environment

Flag

Explained in

`skills.auto_load`

empty

[CLI Interface](/docs/user-guide/cli)

`skills.create_dir`

empty

[Skills System](/docs/user-guide/features/skills)

`skills.external_dirs`

empty

[Creating Skills](/docs/developer-guide/creating-skills)

`skills.guard_agent_created`

`false`

[Skills System](/docs/user-guide/features/skills)

`skills.index_desc_limit`

`60`

[Skills System](/docs/user-guide/features/skills)

`skills.inline_shell`

`false`

[Creating Skills](/docs/developer-guide/creating-skills)

`skills.inline_shell_timeout`

`10`

[Creating Skills](/docs/developer-guide/creating-skills)

`skills.ledger`

`true`

[Curator](/docs/user-guide/features/curator)

`skills.ledger_max_bytes`

`5242880`

[Curator](/docs/user-guide/features/curator)

`skills.project_discovery`

`true`

[Skills System](/docs/user-guide/features/skills)

`skills.template_vars`

`true`

[Creating Skills](/docs/developer-guide/creating-skills)

`skills.tier1_advisory`

`true`

[Skills System](/docs/user-guide/features/skills)

`skills.trusted_project_dirs`

empty

[Skills System](/docs/user-guide/features/skills)

`skills.write_approval`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## slack

Setting

Default

Environment

Flag

Explained in

`slack.allowed_channels`

empty

[Slack](/docs/user-guide/messaging/slack)

`slack.channel_prompts`

empty

[Slack](/docs/user-guide/messaging/slack)

`slack.free_response_channels`

empty

[Slack](/docs/user-guide/messaging/slack)

`slack.ignore_other_user_mentions`

`false`

[Slack](/docs/user-guide/messaging/slack)

`slack.require_mention`

`true`

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

`slack.require_mention_channels`

empty

[Slack](/docs/user-guide/messaging/slack)

`slack.thread_require_mention`

`false`

[Slack](/docs/user-guide/messaging/slack)

## streaming

Setting

Default

Environment

Flag

Explained in

`streaming.buffer_threshold`

`24`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`streaming.cursor`

`" ▉"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`streaming.edit_interval`

`0.8`

[Telegram](/docs/user-guide/messaging/telegram)

`streaming.enabled`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`streaming.fresh_final_after_seconds`

`0.0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`streaming.transport`

`"auto"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## stt

Setting

Default

Environment

Flag

Explained in

`stt.cloud_trim_keep_ms`

`300`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.cloud_trim_silence`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.cloud_trim_threshold_db`

`-40`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.deepinfra.model`

empty

`stt.echo_transcripts`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.elevenlabs.diarize`

`false`

[Voice Mode](/docs/user-guide/features/voice-mode)

`stt.elevenlabs.language_code`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.elevenlabs.model_id`

`"scribe_v2"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`stt.elevenlabs.tag_audio_events`

`false`

[Voice Mode](/docs/user-guide/features/voice-mode)

`stt.enabled`

`true`

[Telegram](/docs/user-guide/messaging/telegram)

`stt.gemini.language`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.gemini.mode`

`"verbatim"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.gemini.model`

`"gemini-transcribe-1"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.groq.language`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.groq.model`

`"whisper-large-v3-turbo"`

`stt.language`

`"en"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.local.initial_prompt`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.local.language`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.local.logprob_threshold`

`-1.0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.local.model`

`"tinyasr"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.local.no_speech_prob_threshold`

`0.6`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.local.unload_after_idle_seconds`

`0`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.local.vad`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.local.vad_min_silence_ms`

`500`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.mistral.language`

empty

`stt.mistral.model`

`"voxtral-mini-latest"`

[Voice & TTS](/docs/user-guide/features/tts)

`stt.openai.language`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.openai.max_retries`

`1`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.openai.model`

`"whisper-1"`

[Voice & TTS](/docs/user-guide/features/tts)

`stt.openai.streaming_model`

`"gpt-live-transcribe"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`stt.openai.timeout`

`60`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.streaming`

`false`

[Voice Mode](/docs/user-guide/features/voice-mode)

`stt.xai.language`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.xai.model`

empty

[Voice & TTS](/docs/user-guide/features/tts)

## telegram

Setting

Default

Environment

Flag

Explained in

`telegram.allowed_chats`

empty

[Telegram](/docs/user-guide/messaging/telegram)

`telegram.channel_prompts`

empty

[Telegram](/docs/user-guide/messaging/telegram)

`telegram.extra.allow_cjk_rich_messages`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`telegram.extra.dm_topic_auto_transfer`

`false`

[Telegram](/docs/user-guide/messaging/telegram)

`telegram.extra.plain_drafts`

`false`

[Telegram](/docs/user-guide/messaging/telegram)

`telegram.extra.rich_drafts`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`telegram.extra.rich_messages`

`false`

[Advanced settings](/docs/reference/advanced-settings)

`telegram.reactions`

`false`

[Telegram](/docs/user-guide/messaging/telegram)

## telemetry

Setting

Default

Environment

Flag

Explained in

`telemetry.shared_metrics.enabled`

`false`

[Relay Shared Metrics](/docs/developer-guide/relay-shared-metrics)

`telemetry.shared_metrics.endpoint`

`"https://telemetry.nousresearch.com/v1/telemetry"`

[Advanced settings](/docs/reference/advanced-settings)

`telemetry.shared_metrics.send`

`false`

[Relay Shared Metrics](/docs/developer-guide/relay-shared-metrics)

## terminal

Setting

Default

Environment

Flag

Explained in

`terminal.auto_source_bashrc`

`true`

[FAQ & Troubleshooting](/docs/reference/faq)

`terminal.backend`

`"local"`

`TERMINAL_ENV`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.client_env_passthrough`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.container_cpu`

`1`

`TERMINAL_CONTAINER_CPU`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.container_disk`

`51200`

`TERMINAL_CONTAINER_DISK`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.container_memory`

`5120`

`TERMINAL_CONTAINER_MEMORY`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.container_persistent`

`true`

`TERMINAL_CONTAINER_PERSISTENT`

[Terminal Environment Provider Plugins](/docs/developer-guide/terminal-environment-plugin)

`terminal.cwd`

`"."`

`TERMINAL_CWD` **(used unless `config.yaml` names a real folder)**

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.daemon_term_grace_seconds`

`2.0`

`terminal.daytona_image`

`"nousresearch/hermes-sandbox:desktop"`

`TERMINAL_DAYTONA_IMAGE`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.degraded_mode`

`"warn"`

`TERMINAL_DEGRADED_MODE`

`terminal.docker_env`

empty

`TERMINAL_DOCKER_ENV`

[Hermes Docker Setup](/docs/user-guide/docker)

`terminal.docker_extra_args`

empty

`TERMINAL_DOCKER_EXTRA_ARGS`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.docker_forward_env`

empty

`TERMINAL_DOCKER_FORWARD_ENV`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.docker_image`

`"nousresearch/hermes-sandbox:desktop"`

`TERMINAL_DOCKER_IMAGE`

[Hermes Docker Setup](/docs/user-guide/docker)

`terminal.docker_mount_cwd_to_workspace`

`false`

`TERMINAL_DOCKER_MOUNT_CWD_TO_WORKSPACE`

[Checkpoints and /rollback](/docs/user-guide/checkpoints-and-rollback)

`terminal.docker_network`

`true`

`TERMINAL_DOCKER_NETWORK`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.docker_run_as_host_user`

`false`

`TERMINAL_DOCKER_RUN_AS_HOST_USER`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.docker_shared_container_key`

empty

`TERMINAL_DOCKER_SHARED_CONTAINER_KEY`

[Running Many Gateways at Once](/docs/user-guide/multi-profile-gateways)

`terminal.docker_shm_size`

`"1g"`

`TERMINAL_DOCKER_SHM_SIZE`

`terminal.docker_snap_compat`

`false`

`TERMINAL_DOCKER_SNAP_COMPAT`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.docker_volumes`

empty

`TERMINAL_DOCKER_VOLUMES`

[Hermes Docker Setup](/docs/user-guide/docker)

`terminal.env_passthrough`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.font_family`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.home_mode`

`"auto"`

`TERMINAL_HOME_MODE`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.modal_image`

`"nousresearch/hermes-sandbox:desktop"`

`TERMINAL_MODAL_IMAGE`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.modal_mode`

`"auto"`

`TERMINAL_MODAL_MODE`

`terminal.oneshot_completion_wait_seconds`

`600.0`

[Agents](/docs/user-guide/bot-mode)

`terminal.persistent_shell`

`true`

`TERMINAL_PERSISTENT_SHELL`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.process_wait_auto_notify`

`true`

[Tools & Toolsets](/docs/user-guide/features/tools)

`terminal.shell_init_files`

empty

[FAQ & Troubleshooting](/docs/reference/faq)

`terminal.ssh_passthrough_env`

`true`

`TERMINAL_SSH_PASSTHROUGH_ENV`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.ssh_sync_files`

`true`

`TERMINAL_SSH_SYNC_FILES`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.sync_back_max_bytes`

`2147483648`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.temp_dir`

empty

`TERMINAL_TEMP_DIR`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.timeout`

`180`

`TERMINAL_TIMEOUT`

[Sessions](/docs/user-guide/sessions)

`terminal.vercel_image`

`"vercel/sandbox/universal:latest"`

`TERMINAL_VERCEL_IMAGE`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.vercel_runtime`

empty

`TERMINAL_VERCEL_RUNTIME`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## timezone

Setting

Default

Environment

Flag

Explained in

`timezone`

empty

`HERMES_TIMEZONE` **(wins outside the gateway)**

[Scheduled Tasks (Cron)](/docs/user-guide/features/cron)

## tool\_loop\_guardrails

Setting

Default

Environment

Flag

Explained in

`tool_loop_guardrails.hard_stop_after.exact_failure`

`5`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.hard_stop_after.idempotent_no_progress`

`5`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.hard_stop_after.same_tool_failure`

`8`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.hard_stop_enabled`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.loop_caps.max_subagents`

`50`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.loop_caps.max_web_searches`

`50`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.non_interactive_hard_stop_enabled`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.warn_after.exact_failure`

`2`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.warn_after.idempotent_no_progress`

`2`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.warn_after.same_tool_failure`

`3`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_loop_guardrails.warnings_enabled`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## tool\_output

Setting

Default

Environment

Flag

Explained in

`tool_output.max_bytes`

`50000`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_output.max_line_length`

`2000`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tool_output.max_lines`

`2000`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## tools

Setting

Default

Environment

Flag

Explained in

`tools.connectors.enabled`

`true`

[Tool Search](/docs/user-guide/features/tool-search)

`tools.tool_search.defer`

`["computer_use", "session_search", "image_generate", "todo_list", "process_manage", "cronjob_manage", "browser_vault", "text_to_speech", "drive_preview", "gui_tour", "desktop_preview", "annotate_preview", "manage_catalog", "show_tip", "desktop_project", "close_terminal", "set_theme", "read_terminal", "read_window_below", "focus_pane"]`

[Subagent Delegation](/docs/user-guide/features/delegation)

`tools.tool_search.enabled`

`"auto"`

[Tool Search](/docs/user-guide/features/tool-search)

`tools.tool_search.listing`

`"auto"`

[Tool Search](/docs/user-guide/features/tool-search)

`tools.tool_search.listing_max_tokens`

`4000`

[Tool Search](/docs/user-guide/features/tool-search)

`tools.tool_search.max_search_limit`

`25`

[Tool Search](/docs/user-guide/features/tool-search)

`tools.tool_search.search_default_limit`

`5`

[Tool Search](/docs/user-guide/features/tool-search)

`tools.tool_search.threshold_pct`

`5`

[Tool Search](/docs/user-guide/features/tool-search)

## toolsets

Setting

Default

Environment

Flag

Explained in

`toolsets`

`["hermes-cli"]`

[Subagent Delegation](/docs/user-guide/features/delegation)

## tts

Setting

Default

Environment

Flag

Explained in

`tts.deepinfra.model`

empty

[Voice Mode](/docs/user-guide/features/voice-mode)

`tts.deepinfra.voice`

`"default"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`tts.edge.voice`

`"en-US-AriaNeural"`

[Migrate from OpenClaw](/docs/guides/migrate-from-openclaw)

`tts.elevenlabs.model_id`

`"eleven_multilingual_v2"`

[Migrate from OpenClaw](/docs/guides/migrate-from-openclaw)

`tts.elevenlabs.voice_id`

`"pNInz6obpgDQGcFmaJgB"`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.gemini.audio_tags`

`false`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.gemini.model`

`"gemini-3.8-flash-tts"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.gemini.persona_prompt_file`

empty

[Voice & TTS](/docs/user-guide/features/tts)

`tts.gemini.style`

empty

[Voice & TTS](/docs/user-guide/features/tts)

`tts.gemini.voice`

`"Kore"`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.keep_warm_seconds`

`60`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.kittentts.model`

`"KittenML/kitten-tts-nano-0.8-int8"`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.kittentts.voice`

`"Jasper"`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.minimax.model`

`"speech-02-hd"`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.minimax.voice_id`

`"English_expressive_narrator"`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.mistral.model`

`"voxtral-mini-tts-2603"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.mistral.voice_id`

`"c69964a6-ab8b-4f8a-9465-ec0925096ec8"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.neutts.device`

`"cpu"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.neutts.model`

`"neuphonic/neutts-air-q4-gguf"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.neutts.ref_audio`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.neutts.ref_text`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.openai.consent_attestation`

empty

[Voice & TTS](/docs/user-guide/features/tts)

`tts.openai.instructions`

`"Speak warmly and conversationally, at a natural, relaxed pace."`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.openai.model`

`"gpt-4o-mini-tts"`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.openai.pcm_sample_rate`

`24000`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.openai.voice`

empty

[Migrate from OpenClaw](/docs/guides/migrate-from-openclaw)

`tts.piper.voice`

`"en_US-lessac-medium"`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.provider`

`"edge"`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.streaming.min_len`

`20`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.xai.auto_speech_tags`

`false`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.xai.bit_rate`

`128000`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.xai.language`

`"en"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.xai.optimize_streaming_latency`

`0`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.xai.sample_rate`

`24000`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`tts.xai.speed`

`1.0`

[Voice & TTS](/docs/user-guide/features/tts)

`tts.xai.voice_id`

`"eve"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## updates

Setting

Default

Environment

Flag

Explained in

`updates.auto_switch_parked_branch`

`true`

[Updating & Uninstalling](/docs/getting-started/updating)

`updates.backup_keep`

`5`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`updates.check`

`true`

[Updating & Uninstalling](/docs/getting-started/updating)

`updates.non_interactive_local_changes`

`"stash"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`updates.parked_branch_strategy`

`"switch"`

[Updating & Uninstalling](/docs/getting-started/updating)

`updates.pre_update_backup`

`"quick"`

[CLI Commands Reference](/docs/reference/cli-commands)

`updates.refresh_cua_driver`

`true`

[Advanced settings](/docs/reference/advanced-settings)

## vault

Setting

Default

Environment

Flag

Explained in

`vault.bitwarden.binary_path`

empty

[Advanced settings](/docs/reference/advanced-settings)

`vault.bitwarden.enabled`

`true`

[Passwords & Logins](/docs/user-guide/features/credential-vault)

`vault.key_storage`

`"file"`

[Passwords & Logins](/docs/user-guide/features/credential-vault)

`vault.onepassword.account`

empty

[Passwords & Logins](/docs/user-guide/features/credential-vault)

`vault.onepassword.binary_path`

empty

[Advanced settings](/docs/reference/advanced-settings)

`vault.onepassword.enabled`

`true`

[Passwords & Logins](/docs/user-guide/features/credential-vault)

`vault.onepassword.service_account_token_env`

`"OP_SERVICE_ACCOUNT_TOKEN"`

[Passwords & Logins](/docs/user-guide/features/credential-vault)

## vertex

Setting

Default

Environment

Flag

Explained in

`vertex.project_id`

empty

`VERTEX_PROJECT_ID` **(wins)**

[Google Vertex AI](/docs/guides/google-vertex)

`vertex.region`

`"global"`

`VERTEX_REGION` **(wins)**

[Google Vertex AI](/docs/guides/google-vertex)

## vision

Setting

Default

Environment

Flag

Explained in

`vision.embed_target_bytes`

`262144`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`vision.max_calls_per_image`

unset

[Hermes Agent Configuration](/docs/user-guide/configuration)

`vision.replay_recent_images`

`3`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## voice

Setting

Default

Environment

Flag

Explained in

`voice.auto_tts`

`false`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`voice.auto_tts_mode`

`"all"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`voice.barge_in`

`true`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.barge_in_grace_seconds`

`0.5`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.barge_in_threshold_multiplier`

`3.0`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.beep_enabled`

`true`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.beep_volume`

`0.3`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`voice.client_direct`

`true`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.concise_responses`

`true`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`voice.elevenlabs_live.instructions`

empty

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.elevenlabs_live.model`

`"eleven_realtime_v1_mini"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.elevenlabs_live.voice`

`"brian"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.endpoint_max_ms`

`1400`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.endpoint_ms`

`600`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.gemini_live.google_search`

`false`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.gemini_live.instructions`

empty

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.gemini_live.model`

`"gemini-3.8-live"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.gemini_live.turn_detection`

`"balanced"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.gemini_live.voice`

`"Kore"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.gpt_live.auth`

`"auto"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.gpt_live.instructions`

empty

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.gpt_live.model`

empty

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.gpt_live.voice`

`"cedar"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.greeting`

`true`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.auth`

`"auto"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.discord`

`false`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.discord_text_mirror`

`false`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.full_duplex`

`false`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.idle_pause_seconds`

`120`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.instructions`

empty

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.model`

`"grok-voice-latest"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.require_wake_name`

`"auto"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.voice`

`"ara"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.grok_live.wake_names`

empty

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.input_device`

unset

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.instructions`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`voice.max_recording_seconds`

`120`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`voice.output_device`

unset

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.record_key`

`"ctrl+b"`

[CLI Interface](/docs/user-guide/cli)

`voice.silence_duration`

`3.0`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.silence_threshold`

`200`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`voice.stop_phrases`

`["stop"]`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.streaming_stt`

`"auto"`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.submit_mode`

`"direct"`

[Use Voice Mode with Hermes](/docs/guides/use-voice-mode-with-hermes)

`voice.thinking_sound`

`true`

[Voice Mode](/docs/user-guide/features/voice-mode)

`voice.voice_chat_mode`

`"auto"`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## wake\_word

Setting

Default

Environment

Flag

Explained in

`wake_word.capture`

`"auto"`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.confirmation_frames`

`3`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.enabled`

`false`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.input_device`

unset

[Voice Mode](/docs/user-guide/features/voice-mode)

`wake_word.openwakeword.model`

`"hey_hermes"`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.phrase`

`"hey hermes"`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.porcupine.keyword`

`"jarvis"`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.profile_routing`

`true`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.provider`

`"auto"`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.sensitivity`

`0.6`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.sherpa.model_dir`

empty

[Advanced settings](/docs/reference/advanced-settings)

`wake_word.start_new_session`

`true`

[Wake Word](/docs/user-guide/features/wake-word)

`wake_word.surface`

`"auto"`

[Wake Word](/docs/user-guide/features/wake-word)

## web

Setting

Default

Environment

Flag

Explained in

`web.backend`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`web.cache_enabled`

`true`

[Web Search & Extract](/docs/user-guide/features/web-search)

`web.cache_exempt_hosts`

empty

[Web Search & Extract](/docs/user-guide/features/web-search)

`web.cache_ttl_minutes`

`20`

[Web Search & Extract](/docs/user-guide/features/web-search)

`web.extract_backend`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`web.extract_char_limit`

`15000`

[Web Search & Extract](/docs/user-guide/features/web-search)

`web.keyless_fallback`

`true`

[Web Search & Extract](/docs/user-guide/features/web-search)

`web.keyless_rescue`

`true`

[Web Search & Extract](/docs/user-guide/features/web-search)

`web.provider_tier`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

`web.search_backend`

empty

[Web Search & Extract](/docs/user-guide/features/web-search)

## webapp

Setting

Default

Environment

Flag

Explained in

`webapp.enabled`

`false`

[Hermes Desktop](/docs/user-guide/desktop)

`webapp.host`

`"127.0.0.1"`

[Hermes Desktop](/docs/user-guide/desktop)

`webapp.isolate_listener`

`false`

[CLI Commands Reference](/docs/reference/cli-commands)

`webapp.port`

`9120`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`webapp.public_url`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

## whatsapp

Setting

Default

Environment

Flag

Explained in

`whatsapp`

empty

[Hermes Agent Configuration](/docs/user-guide/configuration)

## worktree\_min\_free\_gb

Setting

Default

Environment

Flag

Explained in

`worktree_min_free_gb`

`2`

[Hermes Agent Configuration](/docs/user-guide/configuration)

## worktrees

Setting

Default

Environment

Flag

Explained in

`worktrees.archive_dirty`

`true`

[CLI Interface](/docs/user-guide/cli)

`worktrees.archive_max_file_mb`

`50`

[Git Worktrees](/docs/user-guide/git-worktrees)

`worktrees.archive_retention_days`

`30`

[Git Worktrees](/docs/user-guide/git-worktrees)

`worktrees.install_state_retention_days`

`14`

[Package Management](/docs/reference/package-management)

`worktrees.max_total_gb`

`0`

[Git Worktrees](/docs/user-guide/git-worktrees)

## x\_search

Setting

Default

Environment

Flag

Explained in

`x_search.model`

`"grok-4.5"`

[X (Twitter) Search](/docs/user-guide/features/x-search)

`x_search.provider`

unset

[X (Twitter) Search](/docs/user-guide/features/x-search)

`x_search.reasoning_effort`

unset

[Advanced settings](/docs/reference/advanced-settings)

`x_search.retries`

`2`

[X (Twitter) Search](/docs/user-guide/features/x-search)

`x_search.timeout_seconds`

`180`

[X (Twitter) Search](/docs/user-guide/features/x-search)

## Settings without a default

Hermes also reads these. No value ships for them: each part of Hermes that uses one decides what unset means.

Setting

Default

Environment

Flag

Explained in

`agent.personalities`

no default

[Deliverable Mode (Artifacts in Chat)](/docs/user-guide/features/deliverable-mode)

`agent.reasoning_effort`

no default

`--reasoning`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`allow_all_users`

no default

[Buzz](/docs/user-guide/messaging/buzz)

`always_log_local`

no default

`browser.cloud_provider`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`browser.use_gateway`

no default

`computer_use.backend`

no default

[Computer Use](/docs/user-guide/features/computer-use)

`custom_providers`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`dashboard.kanban`

no default

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`dashboard.sessions`

no default

[Hermes Docker Setup](/docs/user-guide/docker)

`display.busy_ack_enabled`

no default

`HERMES_GATEWAY_BUSY_ACK_ENABLED` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

[Messaging Gateway](/docs/user-guide/messaging)

`display.busy_text_mode`

no default

`HERMES_GATEWAY_BUSY_TEXT_MODE` **(a value in `.env` wins again after the gateway's first message, unless it serves several profiles)**

`fallback_model`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`filter_silence_narration`

no default

`group_sessions`

no default

[Sessions](/docs/user-guide/sessions)

`group_sessions_per_user`

no default

[Kanban (Multi-Agent Board)](/docs/user-guide/features/kanban)

`image_gen`

no default

[Tools & Toolsets](/docs/user-guide/features/tools)

`image_gen.backend`

no default

`image_gen.cloud_provider`

no default

`image_gen.provider`

no default

[Image Generation](/docs/user-guide/features/image-generation)

`image_gen.use_gateway`

no default

`known_builtin_toolsets`

no default

`known_plugin_toolsets`

no default

`mcp_servers`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`model.aliases`

no default

[Configuring Models](/docs/user-guide/configuring-models)

`model.api_key`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`model.api_mode`

no default

[CLI Commands Reference](/docs/reference/cli-commands)

`model.auth_mode`

no default

[Environment Variables](/docs/reference/environment-variables)

`model.base_url`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`model.codex_bin`

no default

[Codex App-Server Runtime (optional)](/docs/user-guide/features/codex-app-server-runtime)

`model.context_length`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`model.default`

no default

`--model`

[Configuring Models](/docs/user-guide/configuring-models)

`model.default_headers`

no default

[Model provider profile](/docs/developer-guide/plugins/sdk/provider-profile)

`model.entra`

no default

[Microsoft Foundry](/docs/guides/azure-foundry)

`model.extra_headers`

no default

`model.key_env`

no default

[Microsoft Foundry](/docs/guides/azure-foundry)

`model.lmstudio_load_mode`

no default

[LLM and Model Providers](/docs/integrations/providers)

`model.ollama_num_ctx`

no default

[LLM and Model Providers](/docs/integrations/providers)

`model.openai_runtime`

no default

[Codex App-Server Runtime (optional)](/docs/user-guide/features/codex-app-server-runtime)

`model.persist_switch_by_default`

no default

[Hermes Desktop](/docs/user-guide/desktop)

`model.provider`

no default

`HERMES_INFERENCE_PROVIDER`

`--provider`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`model.reasoning_efforts`

no default

`model.streaming`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`model.supports_vision`

no default

[LLM and Model Providers](/docs/integrations/providers)

`model.switch_context_confirm_tokens`

no default

[Configuring Models](/docs/user-guide/configuring-models)

`multiplex_profiles`

no default

[Running Many Gateways at Once](/docs/user-guide/multi-profile-gateways)

`platform_toolsets`

no default

`--toolsets`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`platforms`

no default

[Event Hooks](/docs/user-guide/features/hooks)

`profile_routes`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`require_mention`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`reset_triggers`

no default

`signal`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.backend`

no default

`stt.cloud_provider`

no default

`stt.provider`

no default

[Hermes Agent Configuration](/docs/user-guide/configuration)

`stt.use_gateway`

no default

[WhatsApp Business (Cloud API)](/docs/user-guide/messaging/whatsapp-cloud)

`stt_echo_transcripts`

no default

`terminal.docker_orphan_reaper`

no default

`TERMINAL_DOCKER_ORPHAN_REAPER`

[Hermes Docker Setup](/docs/user-guide/docker)

`terminal.docker_persist_across_processes`

no default

`TERMINAL_DOCKER_PERSIST_ACROSS_PROCESSES`

[Hermes Docker Setup](/docs/user-guide/docker)

`terminal.lifetime_seconds`

no default

`TERMINAL_LIFETIME_SECONDS`

[Hermes Agent Configuration](/docs/user-guide/configuration)

`terminal.sandbox_dir`

no default

`TERMINAL_SANDBOX_DIR`

`terminal.ssh_host`

no default

`TERMINAL_SSH_HOST`

`terminal.ssh_key`

no default

`TERMINAL_SSH_KEY`

`terminal.ssh_port`

no default

`TERMINAL_SSH_PORT`

`terminal.ssh_user`

no default

`TERMINAL_SSH_USER`

`thread_sessions_per_user`

no default

[Sessions](/docs/user-guide/sessions)

`timeouts`

no default

`tool_gateway_declined_tools`

no default

[Nous Tool Gateway](/docs/user-guide/features/tool-gateway)

`tts.backend`

no default

`tts.cloud_provider`

no default

`tts.use_gateway`

no default

`unauthorized_dm_behavior`

no default

[WhatsApp](/docs/user-guide/messaging/whatsapp)

`video_gen`

no default

[CLI Commands Reference](/docs/reference/cli-commands)

`video_gen.backend`

no default

`video_gen.cloud_provider`

no default

`video_gen.provider`

no default

[Video Generation Provider Plugins](/docs/developer-guide/video-gen-provider-plugin)

`video_gen.use_gateway`

no default

`web.use_gateway`

no default
