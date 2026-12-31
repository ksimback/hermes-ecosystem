# Provider interfaces

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/providers

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

Use `Plugin.provider(instance)` for provider instances and `Plugin.memory(factory)` for memory. See [`ProviderProfile`](/docs/developer-guide/plugins/sdk/provider-profile#provider-profile) for model providers.

## ContextEngine

Base class all context engines must implement.

`from hermes_sdk.context import ContextEngine` or `from hermes_sdk.providers import ContextEngine`

```
class ContextEngine(ABC):
    last_prompt_tokens: int = 0
    last_completion_tokens: int = 0
    last_total_tokens: int = 0
    threshold_tokens: int = 0
    context_length: int = 0
    compression_count: int = 0
    awaiting_real_usage_after_compression: bool = False
    threshold_percent: float = 0.75
    protect_first_n: int = 3
    protect_last_n: int = 6
    emit_automatic_compaction_status: bool = True
```

### ContextEngine.name

Short identifier (e.g. 'compressor', 'lcm').

Required in subclasses.

```
ContextEngine.name: str
```

### ContextEngine.update\_from\_response

Update tracked token usage after every LLM call.

Required in subclasses.

```
ContextEngine.update_from_response(usage: dict[str, Any]) -> None
```

### ContextEngine.should\_compress

Return True if compaction should fire this turn.

Required in subclasses.

```
ContextEngine.should_compress(prompt_tokens: int | None = None) -> bool
```

### ContextEngine.should\_compress\_info

Return `(should_compress, reason)`.

```
ContextEngine.should_compress_info(prompt_tokens: int | None = None) -> tuple[bool, str | None]
```

### ContextEngine.compress

Compact `messages` into a valid OpenAI-format list that fits the budget.

Required in subclasses.

```
ContextEngine.compress(messages: list[dict[str, Any]], current_tokens: Optional[int] = None, focus_topic: Optional[str] = None, force: bool = False, memory_context: str = '') -> list[dict[str, Any]]
```

### ContextEngine.prune\_tool\_results\_only

Deterministically trim old tool-result payloads without an LLM call.

```
ContextEngine.prune_tool_results_only(messages: list[dict[str, Any]], current_tokens: int | None = None, *, cold_cache: bool = False, turn_start: int | None = None) -> tuple[list[dict[str, Any]], int]
```

### ContextEngine.select\_context

Optionally _select_ (replace) the context for THIS request, pre-generation.

```
ContextEngine.select_context(request_messages: list[dict[str, Any]], *, conversation_messages: list[dict[str, Any]] | None = None, incoming_message: dict[str, Any] | None = None, budget_tokens: int = 0) -> list[dict[str, Any]] | None
```

### ContextEngine.on\_turn\_complete

Observe a finished turn (complement of `select_context()`) to index/update routing state for the next request.

```
ContextEngine.on_turn_complete(messages: list[dict[str, Any]], usage: dict[str, Any] | None = None, **kwargs: Any) -> None
```

### ContextEngine.should\_compress\_preflight

Cheap rough check before the API call (no real token count yet); default skips.

```
ContextEngine.should_compress_preflight(messages: list[dict[str, Any]]) -> bool
```

### ContextEngine.should\_defer\_preflight\_to\_real\_usage

True when preflight should trust recent real usage over the noisy rough estimate (avoids re-compacting after a compressed request already fit).

```
ContextEngine.should_defer_preflight_to_real_usage(rough_tokens: int) -> bool
```

### ContextEngine.get\_automatic\_compaction\_status\_message

User-visible status for automatic compaction, or `None` to suppress it.

```
ContextEngine.get_automatic_compaction_status_message(*, phase: str, default_message: str, **context: Any) -> str | None
```

### ContextEngine.has\_content\_to\_compress

Preflight guard for gateway `/compress`: False reports "nothing to compress yet" without an LLM call (e.g. transcript entirely protected).

```
ContextEngine.has_content_to_compress(messages: list[dict[str, Any]]) -> bool
```

### ContextEngine.bind\_host

Receive the owning agent's host handles once, after construction and before `on_session_start`.

```
ContextEngine.bind_host(host: EngineHost) -> None
```

See [`EngineHost`](/docs/developer-guide/plugins/sdk/context#engine-host).

### ContextEngine.on\_turn\_snapshot

Observe a finalized turn without holding references into live history.

```
ContextEngine.on_turn_snapshot(turn: TurnSnapshot) -> None
```

See [`TurnSnapshot`](/docs/developer-guide/plugins/sdk/context#turn-snapshot).

### ContextEngine.on\_compaction\_started

The host is about to call `compress()`; one `on_compaction_ended` follows for the same attempt.

```
ContextEngine.on_compaction_started(event: CompactionStarted) -> None
```

See [`CompactionStarted`](/docs/developer-guide/plugins/sdk/context#compaction-started).

### ContextEngine.on\_compaction\_ended

The attempt's outcome. A manual `/compress` whose host commits its own transaction ends when that transaction commits or rolls back.

```
ContextEngine.on_compaction_ended(event: CompactionEnded) -> None
```

See [`CompactionEnded`](/docs/developer-guide/plugins/sdk/context#compaction-ended).

### ContextEngine.on\_session\_start

Session begins: load persisted state. kwargs may include hermes\_home, platform, model.

```
ContextEngine.on_session_start(session_id: str, **kwargs) -> None
```

### ContextEngine.on\_session\_end

Real session boundary (CLI exit, /reset, gateway expiry) — never per-turn.

```
ContextEngine.on_session_end(session_id: str, messages: list[dict[str, Any]]) -> None
```

### ContextEngine.compaction\_session

Host-owned `CompactionSession` for this engine: its window follows `context_length` and `threshold_tokens` (`agent.compaction.turn.runtime_bridge.engine_policy`); the host reads it for provider-stated window clamping and resets it at session boundaries. Engines need not touch it.

```
ContextEngine.compaction_session: CompactionSession
```

### ContextEngine.reset\_compaction\_session

Host-called at a session boundary: clear the `compaction_session` latches and window clamp.

```
ContextEngine.reset_compaction_session() -> None
```

### ContextEngine.discard\_pending\_compaction\_verdict

Host-called when the compacted thread or session is replaced (retired Codex thread, prompt or provider change, session reset): the pending verdict (`awaiting_real_usage_after_compression`) goes.

```
ContextEngine.discard_pending_compaction_verdict() -> None
```

### ContextEngine.on\_session\_reset

/new or /reset: reset per-session state (default: counters and token tracking).

```
ContextEngine.on_session_reset() -> None
```

### ContextEngine.get\_tool\_schemas

Tool schemas this engine exposes to the agent (default: none).

```
ContextEngine.get_tool_schemas() -> list[dict[str, Any]]
```

### ContextEngine.handle\_tool\_call

Handle a call to one of this engine's tools; must return a JSON string. kwargs may include `messages` (live in-memory list).

```
ContextEngine.handle_tool_call(name: str, args: dict[str, Any], **kwargs) -> str
```

### ContextEngine.get\_status

Status dict with the standard fields run\_agent.py expects.

```
ContextEngine.get_status() -> dict[str, Any]
```

### ContextEngine.clone\_for\_agent

Per-agent instance of a plugin-registered engine (the plugin system holds ONE shared instance; every AIAgent gets its own so a child's update\_model() cannot mutate the parent's). Override when the engine holds uncopyable state (locks, DB connections): return a fresh engine sharing the durable backend and copying only mutable budget state.

```
ContextEngine.clone_for_agent() -> ContextEngine
```

### ContextEngine.update\_model

Model switch / fallback: recompute threshold\_tokens (override for more).

```
ContextEngine.update_model(model: str, context_length: int, base_url: str = '', api_key: str = '', provider: str = '', api_mode: str = '') -> None
```

## MemoryProvider

Abstract base class for memory providers.

`from hermes_sdk.memory import MemoryProvider` or `from hermes_sdk.providers import MemoryProvider`

```
class MemoryProvider(ABC):
    pre_compress_checkpoint_api_version = 1
```

### MemoryProvider.name

Short identifier for this provider (e.g. 'builtin', 'honcho', 'hindsight').

Required in subclasses.

```
MemoryProvider.name: str
```

### MemoryProvider.is\_available

Configured, credentialed and ready? Gates activation; check config/deps only, no network.

Required in subclasses.

```
MemoryProvider.is_available() -> bool
```

### MemoryProvider.initialize

Initialize once at agent startup (connections, resources, threads).

Required in subclasses.

```
MemoryProvider.initialize(session_id: str, **kwargs) -> None
```

### MemoryProvider.bind\_store

Receive the session reader before initialization. It follows session changes and expires at shutdown.

```
MemoryProvider.bind_store(store: MemoryStore) -> None
```

See [`MemoryStore`](/docs/developer-guide/plugins/sdk/memory#memory-store).

### MemoryProvider.unavailable\_reason

User-facing hint for the "provider unavailable" warning (`initialize()` never runs then).

```
MemoryProvider.unavailable_reason() -> str
```

### MemoryProvider.system\_prompt\_block

STATIC system-prompt text; "" to skip. Recalled context goes through prefetch(), not here.

```
MemoryProvider.system_prompt_block() -> str
```

### MemoryProvider.prefetch

Formatted recall context for the upcoming turn ("" if none). Must be fast — recall in the background and return cached results; `session_id` scopes concurrent sessions.

```
MemoryProvider.prefetch(query: str, *, session_id: str = '') -> str
```

### MemoryProvider.queue\_prefetch

Queue a background recall after each turn; prefetch() consumes it next turn.

```
MemoryProvider.queue_prefetch(query: str, *, session_id: str = '') -> None
```

### MemoryProvider.recall\_status

What the most recent `prefetch` injected (`None` = no indicator). Must reflect only the LAST prefetch, never a stale prior count.

```
MemoryProvider.recall_status() -> Optional[RecallStatus]
```

See [`RecallStatus`](/docs/developer-guide/plugins/sdk/memory#recall-status).

### MemoryProvider.sync\_turn

Persist a completed turn (non-blocking). `messages` is the OpenAI-style list so far. `turn_author` (`{"id", "name", "is_bot"}`) is who wrote the user side; the manager sends it only to signatures that accept it.

```
MemoryProvider.sync_turn(user_content: str, assistant_content: str, *, session_id: str = '', messages: Optional[list[dict[str, Any]]] = None, turn_author: Optional[dict[str, Any]] = None) -> None
```

### MemoryProvider.get\_tool\_schemas

OpenAI function-calling schemas ({"name", "description", "parameters"}); \[\] if none.

Required in subclasses.

```
MemoryProvider.get_tool_schemas() -> list[dict[str, Any]]
```

### MemoryProvider.handle\_tool\_call

Handle one of this provider's tools; must return a JSON string.

```
MemoryProvider.handle_tool_call(tool_name: str, args: dict[str, Any], **kwargs) -> str
```

### MemoryProvider.shutdown

Clean shutdown — flush queues, close connections.

```
MemoryProvider.shutdown() -> None
```

### MemoryProvider.on\_turn\_start

Per-turn tick. kwargs may include remaining\_tokens, model, platform, tool\_count, author\_id, author\_name, author\_is\_bot, previous\_message. `model` is the turn's primary model id at turn start ("" when unset; a preset name under mixture-of-agents). The author trio names who wrote THIS turn (None, None, False without one): a shared session carries several participants, so a provider keying durable state on identity must read it per turn. `previous_message` is the secret-scrubbed text of the person's last message before this turn ("" on a first turn or an image-only one), from the transcript Hermes holds, so a resumed process can redo what a live one queued at the end of that turn. Context Hermes appended to an image turn (recalled memory, plugin and gateway notes) is not part of it. Best-effort: known runtime user-role rows and /steer messages are skipped, but a notice a gateway replays after a restart (cron delivery, process heartbeat, watch-disabled notice) can come through, and so can the notes on an image turn an older Hermes stored or that repair or compaction later merged with another turn.

```
MemoryProvider.on_turn_start(turn_number: int, message: str, **kwargs) -> None
```

### MemoryProvider.identity\_signature

Identity-mapping values that must bust a cached gateway agent when they change (writer identity, alias tables, session-name prefixing). Provider-namespaced keys, JSON-serializable values. The gateway calls this on an uninitialized instance on every inbound message, so keep it cheap and read-only.

```
MemoryProvider.identity_signature() -> dict[str, Any]
```

### MemoryProvider.on\_session\_end

End-of-session extraction; fires only at real session boundaries, never per-turn.

```
MemoryProvider.on_session_end(messages: list[dict[str, Any]]) -> None
```

### MemoryProvider.on\_session\_switch

session\_id reassigned mid-process (/resume, /branch, /reset, /new, compression) without teardown: rebind per-session state so later writes land in the right record. `reset` is True only for a genuinely new conversation (flush buffers); `rewound`: same id but the transcript was truncated.

```
MemoryProvider.on_session_switch(new_session_id: str, *, parent_session_id: str = '', reset: bool = False, rewound: bool = False, **kwargs) -> None
```

### MemoryProvider.on\_pre\_compress

Extract insights from `messages` about to be compressed, fed into the summary prompt.

```
MemoryProvider.on_pre_compress(messages: list[dict[str, Any]]) -> str
```

### MemoryProvider.on\_delegation

PARENT-side observation of a completed delegation (the subagent has no provider session).

```
MemoryProvider.on_delegation(task: str, result: str, *, child_session_id: str = '', **kwargs) -> None
```

### MemoryProvider.get\_config\_schema

Setup fields for `hermes memory setup` (\[\] if none): `key`, `description`, optional `secret` (goes to .env), `required`, `default`, `choices`, `type` (text | integer | number | boolean), `minimum`/`maximum`/`step`, `url`, `env_var` (explicit secret env var; default auto-generated).

```
MemoryProvider.get_config_schema() -> list[dict[str, Any]]
```

### MemoryProvider.save\_config

Write non-secret setup `values` to the provider's native config. Plugins MUST either override this or use only env vars (every schema field carrying `env_var`).

```
MemoryProvider.save_config(values: dict[str, Any], hermes_home: str) -> None
```

### MemoryProvider.on\_memory\_write

Mirror a built-in memory-tool write (`action`: add | replace | remove; `target`: memory | user; `metadata`: provenance such as write\_origin, session\_id, tool\_name). For replace/remove, `metadata["previous_content"]` is the full entry selected under the native-store lock. A memory-tool patch arrives as a replace whose `content` is the whole entry after the edit. Notifications follow a successful complete write or batch; each batch operation sees the preceding operation's result. An add of an entry already present is not sent, and `metadata["scope_version"]` is the target's committed content version after the write (see `CommittedScopeVersions`). Older callers may omit this field: `old_text` alone is not authoritative identity.

```
MemoryProvider.on_memory_write(action: str, target: str, content: str, metadata: Optional[dict[str, Any]] = None) -> None
```

### MemoryProvider.backup\_paths

Absolute paths of provider state OUTSIDE HERMES\_HOME for `hermes backup`/`import` (paths outside the home dir are skipped). MUST work without `initialize()` or network.

```
MemoryProvider.backup_paths() -> list[str]
```

### MemoryProvider.on\_profile\_created

A profile whose config selects this provider was just created by `create_profile` (CLI, dashboard, Desktop/TUI; a clone carries `memory.provider`). Not called for profile import. Set up per-profile provider state here (a peer, a host entry).

```
MemoryProvider.on_profile_created(profile_name: str, hermes_home: str) -> None
```

### MemoryProvider.on\_profile\_renamed

A profile whose config selects this provider was renamed; `hermes_home` is its new directory. Re-key anything the provider stores under the old profile name.

```
MemoryProvider.on_profile_renamed(old_name: str, new_name: str, hermes_home: str) -> None
```

### MemoryProvider.read\_config\_fields

`{"values": {field key: stored native value}, "placeholders": {field key: text}}`. A key absent from `values` reads as unset; a placeholder shows what a blank field resolves to. A stored secret may be included: it only marks the field as set and is never sent out.

```
MemoryProvider.read_config_fields(hermes_home: str) -> dict[str, Any]
```

### MemoryProvider.write\_config\_fields

Persist the submitted fields (only those present): natives already coerced, `None` clears a key, non-blank secrets included (core saves each to `.env` under its `env_key` once this returns). Raise `ValueError` (a subclass such as `json.JSONDecodeError` counts, also under `plugins.isolation: host`) to refuse the save (the dashboard shows it as a 400).

```
MemoryProvider.write_config_fields(values: dict[str, Any], hermes_home: str) -> None
```

## ModelProvider

A model provider. The optional hooks run in the plugin's process with plain data only.

`from hermes_sdk.models import ModelProvider` or `from hermes_sdk.providers import ModelProvider`

```
ModelProvider(
    name: str,
    transport: ApiEndpoint | ExternalProcess,
    aliases: tuple[str, ...] = (),
    display_name: str = '',
    models: tuple[str, ...] = (),
    supports_streaming: bool | None = None,
    usage_cost: Callable[[str, CallUsage], UsageCost | None] | None = None,
    account_usage: Callable[[ClientOptions], AccountUsage | None] | None = None,
    request_options: Callable[[RequestContext], Mapping[str, object]] | None = None,
    request_timeout_seconds: float | None = None,
    stale_timeout_seconds: float | None = None,
)
```

See [`ApiEndpoint`](/docs/developer-guide/plugins/sdk/models#api-endpoint), [`ExternalProcess`](/docs/developer-guide/plugins/sdk/models#external-process), [`CallUsage`](/docs/developer-guide/plugins/sdk/models#call-usage), [`UsageCost`](/docs/developer-guide/plugins/sdk/models#usage-cost), [`ClientOptions`](/docs/developer-guide/plugins/sdk/models#client-options), [`AccountUsage`](/docs/developer-guide/plugins/sdk/models#account-usage), [`RequestContext`](/docs/developer-guide/plugins/sdk/models#request-context).

### ModelProvider.register

Register in the current discovery scope, including isolated profile capture.

```
ModelProvider.register() -> None
```

### ModelProvider.profile

The native registry profile this declaration describes. Registers nothing.

```
ModelProvider.profile() -> ProviderProfile
```

See [`ProviderProfile`](/docs/developer-guide/plugins/sdk/provider-profile#provider-profile).

### ModelProvider.logins

Manage the external CLI's account metadata in the active Hermes profile.

```
ModelProvider.logins() -> ExternalLogins
```

See [`ExternalLogins`](/docs/developer-guide/plugins/sdk/models#external-logins).

## DEFAULT\_ASPECT\_RATIO

The aspect ratio used when a request names none or an unknown one.

`from hermes_sdk.providers import DEFAULT_ASPECT_RATIO`

```
DEFAULT_ASPECT_RATIO = 'landscape'
```

## ActionResult

Result of any action (click / type / scroll / drag / key / wait). `ok` is tool/transport success only — NOT the semantic verdict; read `effect` / `escalation` (cua-driver's structured verdict) to pick the next rung of the verify → escalate ladder. Structured fields are optional and additive: an older driver that omits `structuredContent` leaves them `None`, behavior unchanged.

`from hermes_sdk.providers import ActionResult`

```
ActionResult(
    ok: bool,
    action: str,
    message: str = '',
    capture: Optional[CaptureResult] = None,
    meta: dict[str, Any] = dict(),
    verified: Optional[bool] = None,
    effect: Optional[str] = None,
    escalation: Optional[dict[str, Any]] = None,
    path: Optional[str] = None,
    degraded: Optional[bool] = None,
    delivery_mode: Optional[str] = None,
    code: Optional[str] = None,
)
```

See [`CaptureResult`](/docs/developer-guide/plugins/sdk/providers#capture-result).

## BrowserBackend

A live page transport. Registration and page ownership stay with the host.

`from hermes_sdk.providers import BrowserBackend`

```
class BrowserBackend(Protocol): ...
```

### BrowserBackend.name

The backend's name.

```
BrowserBackend.name: str
```

### BrowserBackend.has\_page

Whether this task already has a live page.

```
BrowserBackend.has_page(task_id: str) -> bool
```

### BrowserBackend.evaluate

Evaluate JavaScript on the task's current page. `secret` marks an expression that holds a credential.

```
BrowserBackend.evaluate(task_id: str, expression: str, *, secret: bool) -> PageValue
```

See [`PageValue`](/docs/developer-guide/plugins/sdk/providers#page-value).

## BrowserPageBackend

A plugin browser whose live page `browser_vault` can evaluate JavaScript on.

`from hermes_sdk.providers import BrowserPageBackend`

```
class BrowserPageBackend(ProviderBase): ...
```

### BrowserPageBackend.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
BrowserPageBackend.name: str
```

### BrowserPageBackend.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name`.

```
BrowserPageBackend.display_name: str
```

### BrowserPageBackend.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
BrowserPageBackend.get_setup_schema() -> dict[str, Any]
```

### BrowserPageBackend.has\_page

True when this backend already holds a live page for `task_id` (the agent navigated it).

Required in subclasses.

```
BrowserPageBackend.has_page(task_id: str) -> bool
```

### BrowserPageBackend.evaluate

Evaluate `expression` on the task's current page and return its value; raise on failure.

Required in subclasses.

```
BrowserPageBackend.evaluate(task_id: str, expression: str, *, secret: bool) -> PageValue
```

See [`PageValue`](/docs/developer-guide/plugins/sdk/providers#page-value).

## BrowserProvider

Abstract base class for a cloud browser backend.

`from hermes_sdk.providers import BrowserProvider`

```
class BrowserProvider(ProviderBase): ...
```

### BrowserProvider.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
BrowserProvider.name: str
```

### BrowserProvider.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name`.

```
BrowserProvider.display_name: str
```

### BrowserProvider.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
BrowserProvider.get_setup_schema() -> dict[str, Any]
```

### BrowserProvider.is\_available

True when this provider can service calls. Cheap check only (env var, token readable, dep importable) — must NOT make network calls; runs at tool-registration time and on every `hermes tools` paint.

Required in subclasses.

```
BrowserProvider.is_available() -> bool
```

### BrowserProvider.create\_session

Create a cloud browser session and return the metadata dict from the module docstring. May raise `ValueError` (missing credentials) or `RuntimeError` (network / API failure); the dispatcher surfaces these to the user.

Required in subclasses.

```
BrowserProvider.create_session(task_id: str) -> dict[str, object]
```

### BrowserProvider.close\_session

Release a cloud session by provider session ID. Returns True on success, False on failure; should not raise (log and return False so the dispatcher's cleanup loop keeps moving).

Required in subclasses.

```
BrowserProvider.close_session(session_id: str) -> bool
```

### BrowserProvider.emergency\_cleanup

Best-effort teardown from atexit / signal handlers. Must tolerate missing credentials and network errors; must not raise.

Required in subclasses.

```
BrowserProvider.emergency_cleanup(session_id: str) -> None
```

## CaptureResult

Result of a screen capture call. mode="vision" → png\_b64 only; mode="ax" → elements only; mode="som" (default) → both: the PNG already carries numbered overlays drawn by the backend and `elements` holds the matching index → element mapping.

`from hermes_sdk.providers import CaptureResult`

```
CaptureResult(
    mode: str,
    width: int,
    height: int,
    png_b64: Optional[str] = None,
    elements: list[UIElement] = list(),
    app: str = '',
    window_title: str = '',
    png_bytes_len: int = 0,
    image_mime_type: Optional[str] = None,
    note: str = '',
    ax_max_elements: int = 0,
    ax_truncated: bool = False,
)
```

See [`UIElement`](/docs/developer-guide/plugins/sdk/providers#uielement).

### CaptureResult.walk\_note

Why `elements` may not be every control; empty when the walk finished.

```
CaptureResult.walk_note: str
```

## ComputerUseBackend

Lifecycle: `start()` before first use, `stop()` at shutdown. Pointer/keyboard actions take `delivery_mode` (background (default) | foreground) and `bring_to_front`; `button` is left | right | middle; `modifiers` a list of key names. `element` args are 1-based SOM indices from a prior capture. `direction` is up | down | left | right and `amount` is wheel ticks; `keys` is a combo such as 'cmd+s', 'ctrl+alt+t', 'return'.

`from hermes_sdk.providers import ComputerUseBackend`

```
class ComputerUseBackend(ABC):
    input_fence: Optional[Callable[[], None]] = None
```

### ComputerUseBackend.input\_target

The application and window that will receive input after capture or focus.

```
ComputerUseBackend.input_target() -> InputTarget
```

See [`InputTarget`](/docs/developer-guide/plugins/sdk/providers#input-target).

### ComputerUseBackend.start

Prepare the driver. Called before first use.

Required in subclasses.

```
ComputerUseBackend.start() -> None
```

### ComputerUseBackend.stop

Release the driver at shutdown.

Required in subclasses.

```
ComputerUseBackend.stop() -> None
```

### ComputerUseBackend.is\_available

Whether the driver can run on this host now.

Required in subclasses.

```
ComputerUseBackend.is_available() -> bool
```

### ComputerUseBackend.capture

Capture the screen, an application or one window.

Required in subclasses.

```
ComputerUseBackend.capture(mode: str = 'som', app: Optional[str] = None, pid: Optional[int] = None, window_id: Optional[int] = None) -> CaptureResult
```

See [`CaptureResult`](/docs/developer-guide/plugins/sdk/providers#capture-result).

### ComputerUseBackend.click

Click an element from a prior capture, or a point.

Required in subclasses.

```
ComputerUseBackend.click(*, element: Optional[int] = None, x: Optional[int] = None, y: Optional[int] = None, button: str = 'left', click_count: int = 1, modifiers: Optional[list[str]] = None, delivery_mode: Optional[str] = None, bring_to_front: bool = False) -> ActionResult
```

See [`ActionResult`](/docs/developer-guide/plugins/sdk/providers#action-result).

### ComputerUseBackend.drag

Drag between two elements or points.

Required in subclasses.

```
ComputerUseBackend.drag(*, from_element: Optional[int] = None, to_element: Optional[int] = None, from_xy: Optional[tuple[int, int]] = None, to_xy: Optional[tuple[int, int]] = None, button: str = 'left', modifiers: Optional[list[str]] = None, delivery_mode: Optional[str] = None, bring_to_front: bool = False) -> ActionResult
```

See [`ActionResult`](/docs/developer-guide/plugins/sdk/providers#action-result).

### ComputerUseBackend.scroll

Scroll by `amount` wheel ticks at an element or a point.

Required in subclasses.

```
ComputerUseBackend.scroll(*, direction: str, amount: int = 3, element: Optional[int] = None, x: Optional[int] = None, y: Optional[int] = None, modifiers: Optional[list[str]] = None, delivery_mode: Optional[str] = None, bring_to_front: bool = False) -> ActionResult
```

See [`ActionResult`](/docs/developer-guide/plugins/sdk/providers#action-result).

### ComputerUseBackend.type\_text

Type text into the current input target.

Required in subclasses.

```
ComputerUseBackend.type_text(text: str, *, delivery_mode: Optional[str] = None, bring_to_front: bool = False) -> ActionResult
```

See [`ActionResult`](/docs/developer-guide/plugins/sdk/providers#action-result).

### ComputerUseBackend.key

Press a key or key combination.

Required in subclasses.

```
ComputerUseBackend.key(keys: str, *, delivery_mode: Optional[str] = None, bring_to_front: bool = False) -> ActionResult
```

See [`ActionResult`](/docs/developer-guide/plugins/sdk/providers#action-result).

### ComputerUseBackend.list\_apps

List running applications with their bundle IDs, process IDs and window counts.

Required in subclasses.

```
ComputerUseBackend.list_apps() -> list[dict[str, Any]]
```

### ComputerUseBackend.list\_windows

Visible native windows with PID and window identifiers. Optional compatibility hook: backends that predate window discovery stay instantiable and report none.

```
ComputerUseBackend.list_windows() -> list[dict[str, Any]]
```

### ComputerUseBackend.focus\_app

Route input to an application by name or bundle ID.

Required in subclasses.

```
ComputerUseBackend.focus_app(app: str, raise_window: bool = False) -> ActionResult
```

See [`ActionResult`](/docs/developer-guide/plugins/sdk/providers#action-result).

### ComputerUseBackend.set\_value

Set an element's value directly, such as a pop-up menu selection.

Required in subclasses.

```
ComputerUseBackend.set_value(value: str, element: Optional[int] = None) -> ActionResult
```

See [`ActionResult`](/docs/developer-guide/plugins/sdk/providers#action-result).

### ComputerUseBackend.wait

Sleep for up to 30 seconds.

```
ComputerUseBackend.wait(seconds: float) -> ActionResult
```

See [`ActionResult`](/docs/developer-guide/plugins/sdk/providers#action-result).

## ComputerUseProvider

Factory for one computer\_use driver, registered via `ctx.register_computer_use_provider` from a provider plugin whose directory name is the `computer_use.backend` value (built-in: `plugins/computer_use/cua`). Only the selected provider is imported and instantiated. The model-facing tool schema is identical for every backend: an action the driver cannot perform returns `ActionResult(ok=False, code="unsupported_action", message=...)` rather than changing the schema.

`from hermes_sdk.providers import ComputerUseProvider`

```
class ComputerUseProvider(ProviderBase): ...
```

### ComputerUseProvider.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
ComputerUseProvider.name: str
```

### ComputerUseProvider.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name`.

```
ComputerUseProvider.display_name: str
```

### ComputerUseProvider.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
ComputerUseProvider.get_setup_schema() -> dict[str, Any]
```

### ComputerUseProvider.create\_backend

A fresh, unstarted backend for one Hermes session (the tool calls `start()`/`stop()`). `permission_mode` is `standard` | `bounded` | `unrestricted` (approval bypass active).

Required in subclasses.

```
ComputerUseProvider.create_backend(*, permission_mode: str) -> ComputerUseBackend
```

See [`ComputerUseBackend`](/docs/developer-guide/plugins/sdk/providers#computer-use-backend).

### ComputerUseProvider.is\_available

Usable on this host right now (the tool's `check_fn`). Cheap: no network, no spawning.

```
ComputerUseProvider.is_available() -> bool
```

### ComputerUseProvider.doctor

`hermes computer-use doctor` for this backend: print findings, return the exit code. `None` (default) means the backend ships no doctor.

```
ComputerUseProvider.doctor() -> Optional[int]
```

## ContextCompletionItem

A single autocomplete result from a context reference provider (a dataclass, so it crosses the plugin-host wire as data).

`from hermes_sdk.providers import ContextCompletionItem`

```
ContextCompletionItem(text: str, display: str = '', meta: str = '')
```

## ContextReferenceProvider

Base class for plugin @-prefix providers, registered via `PluginContext.register_context_reference()`.

`from hermes_sdk.providers import ContextReferenceProvider`

```
class ContextReferenceProvider(ABC):
    prefix: str = ''
    description: str = ''
```

### ContextReferenceProvider.autocomplete

Return autocomplete items for the given query string.

Required in subclasses.

```
ContextReferenceProvider.autocomplete(query: str, *, limit: int = 10) -> list[ContextCompletionItem]
```

See [`ContextCompletionItem`](/docs/developer-guide/plugins/sdk/providers#context-completion-item).

### ContextReferenceProvider.expand

Expand _target_ to prompt content. Return `None` to skip.

Required in subclasses.

```
ContextReferenceProvider.expand(target: str) -> str | None
```

## DelegationProvider

Abstract base class for a pluggable delegation strategy.

`from hermes_sdk.providers import DelegationProvider`

```
class DelegationProvider(ProviderBase): ...
```

### DelegationProvider.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
DelegationProvider.name: str
```

### DelegationProvider.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name`.

```
DelegationProvider.display_name: str
```

### DelegationProvider.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
DelegationProvider.get_setup_schema() -> dict[str, Any]
```

### DelegationProvider.settings

This backend's settings: `delegation.backends.<name>` (empty when unset or not a mapping).

```
DelegationProvider.settings(config: Mapping[str, Any]) -> Mapping[str, Any]
```

### DelegationProvider.summary

One user-facing line for backend pickers (`/delegation`); never shown to the model.

```
DelegationProvider.summary: str
```

### DelegationProvider.route\_keys

Keys of this backend's own route entries, beyond core's route fields, that settings editors may write and must keep (e.g. a per-route `daybreak` opt-in). Editors offer a control only when its key is listed here, so an older plugin never gets a setting it would ignore. The backend validates their values itself.

```
DelegationProvider.route_keys: tuple[str, ...]
```

### DelegationProvider.is\_available

Whether this provider can run here. MUST NOT make network calls. False fails delegation closed: a `delegate_task` call under this backend is a tool error naming it, never a run on another route.

```
DelegationProvider.is_available() -> bool
```

### DelegationProvider.task\_parameters

Extra per-task JSON-schema properties, `{name: schema}`, merged into `delegate_task`'s `tasks.items.properties`.

```
DelegationProvider.task_parameters(config: Mapping[str, Any]) -> dict[str, dict[str, Any]]
```

### DelegationProvider.description

Optional guidance appended to the `delegate_task` description (same caching rule as `task_parameters`).

```
DelegationProvider.description(config: Mapping[str, Any]) -> str
```

### DelegationProvider.route\_task

Return the route for one task (vocabulary in the module docstring).

Required in subclasses.

```
DelegationProvider.route_task(task: Mapping[str, Any], config: Mapping[str, Any]) -> dict[str, Any]
```

## DelegationRouteError

Raised by `DelegationProvider.route_task` to refuse a task; the message becomes the `delegate_task` tool error the model reads, so phrase it as an instruction.

`from hermes_sdk.providers import DelegationRouteError`

```
class DelegationRouteError(ValueError): ...
```

## ErrorKind

Failure taxonomy for `FetchResult.error`; lets the orchestrator apply kind-dependent policy once (stale-cache fallback on NETWORK/TIMEOUT/RATE\_LIMITED, never AUTH\_FAILED).

`from hermes_sdk.providers import ErrorKind`

```
class ErrorKind(str, Enum):
    NOT_CONFIGURED = 'not_configured'
    BINARY_MISSING = 'binary_missing'
    AUTH_FAILED = 'auth_failed'
    AUTH_EXPIRED = 'auth_expired'
    REF_INVALID = 'ref_invalid'
    NETWORK = 'network'
    EMPTY_VALUE = 'empty_value'
    TIMEOUT = 'timeout'
    RATE_LIMITED = 'rate_limited'
    INTERNAL = 'internal'
```

## FetchResult

Outcome of one source's fetch. `secrets` is what the source _would_ contribute; `applied`/`skipped` serve the legacy fetch-and-apply entry points and stay empty in `fetch()`.

`from hermes_sdk.providers import FetchResult`

```
FetchResult(
    secrets: dict[str, str] = dict(),
    applied: list[str] = list(),
    skipped: list[str] = list(),
    warnings: list[str] = list(),
    error: Optional[str] = None,
    error_kind: Optional[ErrorKind] = None,
    binary_path: Optional[Path] = None,
)
```

See [`ErrorKind`](/docs/developer-guide/plugins/sdk/providers#error-kind).

### FetchResult.ok

Whether the fetch finished without an error.

```
FetchResult.ok: bool
```

### FetchResult.fail

Record an error and return this result.

```
FetchResult.fail(error: str, kind: ErrorKind) -> FetchResult
```

See [`ErrorKind`](/docs/developer-guide/plugins/sdk/providers#error-kind).

## ImageGenProvider

Abstract base class for an image generation backend. Subclasses implement `name` and `generate`; `list_models` entries may add `speed` / `strengths` / `price` for the picker.

`from hermes_sdk.providers import ImageGenProvider`

```
class ImageGenProvider(CatalogProviderBase): ...
```

### ImageGenProvider.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
ImageGenProvider.name: str
```

### ImageGenProvider.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name.title()`.

```
ImageGenProvider.display_name: str
```

### ImageGenProvider.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
ImageGenProvider.get_setup_schema() -> dict[str, Any]
```

### ImageGenProvider.is\_available

True when this provider can service calls (API key present, SDK importable).

```
ImageGenProvider.is_available() -> bool
```

### ImageGenProvider.list\_models

Model catalog entries (`{"id": ..., "display": ...}` + provider-specific keys).

```
ImageGenProvider.list_models() -> list[dict[str, Any]]
```

### ImageGenProvider.default\_model

Id of the first catalog entry, or None when the catalog is empty.

```
ImageGenProvider.default_model() -> Optional[str]
```

### ImageGenProvider.capabilities

`modalities` (`"text"` and/or `"image"`) and `max_reference_images`; optionally `supports_upscale` (bool), `creative_controls` (names from the tool's creative-control vocabulary: `creativity`, `intensity`, `complexity`, `movement`, `thinking`, `resolution`) and `source_image_role` (`"style"` when image inputs set the look and are not edited). Surfaced in the dynamic tool schema so the model knows when `image_url` / `upscale` / each control is honored, and only declared controls are passed to `generate`; the text-only default keeps non-overriding providers backward compatible.

```
ImageGenProvider.capabilities() -> dict[str, Any]
```

### ImageGenProvider.generate

Generate an image, or edit `image_url` (`reference_image_urls` are extra style/composition refs, clamped to `max_reference_images`); any source image routes to the edit endpoint. Return `success_response` / `error_response`. Unknown `kwargs` MUST be ignored (forward compat); `upscale` (bool) is a post-generation high-res pass, reported as `upscaled: True` in `extra`.

Required in subclasses.

```
ImageGenProvider.generate(prompt: str, aspect_ratio: str = DEFAULT_ASPECT_RATIO, *, image_url: Optional[str] = None, reference_image_urls: Optional[list[str]] = None, **kwargs: Any) -> dict[str, Any]
```

See [`DEFAULT_ASPECT_RATIO`](/docs/developer-guide/plugins/sdk/providers#default-aspect-ratio).

## InputTarget

The application and window that receive input. `None` means unknown.

`from hermes_sdk.providers import InputTarget`

```
class InputTarget(TypedDict):
    app: str | None
    pid: int | None
    window_id: int | None
```

## PageValue

A plain JSON value returned from page JavaScript.

`from hermes_sdk.providers import PageValue`

```
PageValue: TypeAlias = None | bool | int | float | str | list['PageValue'] | dict[str, 'PageValue']
```

## RouteContext

The delegating turn as Hermes sees it where the turn runs, also for a provider in the plugin host.

`from hermes_sdk.providers import RouteContext`

```
RouteContext(source: str, owner_chat: Optional[bool] = None, cron: bool = False)
```

## SecretSource

One external secret backend. Subclasses set attributes + `fetch`.

`from hermes_sdk.providers import SecretSource`

```
class SecretSource(ABC):
    api_version: int = SECRET_SOURCE_API_VERSION
    name: str = ''
    label: str = ''
    shape: str = 'mapped'
    scheme: Optional[str] = None
    token_env_key: Optional[str] = None
    default_token_env: str = ''
    override_existing_default: bool = False
    remediation_hints: dict[ErrorKind, str] = {}
```

See [`ErrorKind`](/docs/developer-guide/plugins/sdk/providers#error-kind).

### SecretSource.fetch

Resolve this source's secrets. MUST NOT raise or prompt; `cfg` is the raw `secrets.<name>` section and may be malformed.

Required in subclasses.

```
SecretSource.fetch(cfg: dict, home_path: Path) -> FetchResult
```

See [`FetchResult`](/docs/developer-guide/plugins/sdk/providers#fetch-result).

### SecretSource.is\_enabled

Whether the source's config section turns it on.

```
SecretSource.is_enabled(cfg: dict) -> bool
```

### SecretSource.override\_existing

May this source overwrite vars .env / the shell already set? Never extends to vars claimed by another source (a config error the orchestrator warns about).

```
SecretSource.override_existing(cfg: dict) -> bool
```

### SecretSource.token\_env

Name of the env var holding this source's bootstrap credential.

```
SecretSource.token_env(cfg: dict) -> str
```

### SecretSource.protected\_env\_vars

Env vars the orchestrator must never let ANY source overwrite.

```
SecretSource.protected_env_vars(cfg: dict) -> frozenset[str]
```

### SecretSource.fetch\_timeout\_seconds

Wall-clock budget the orchestrator enforces around fetch().

```
SecretSource.fetch_timeout_seconds(cfg: dict) -> float
```

### SecretSource.config\_schema

Informational `{key: {"description": str, "default": Any}}` for setup UIs.

```
SecretSource.config_schema() -> dict
```

### SecretSource.remediation

One-line actionable next step for a failed fetch (pure); "" suppresses the hint.

```
SecretSource.remediation(kind: Optional[ErrorKind], cfg: dict) -> str
```

See [`ErrorKind`](/docs/developer-guide/plugins/sdk/providers#error-kind).

## TTSProvider

Abstract base class for a text-to-speech backend.

`from hermes_sdk.providers import TTSProvider`

```
class TTSProvider(CatalogProviderBase):
    streams_pcm: bool = False
    stream_sample_rate: Optional[int] = None
```

### TTSProvider.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
TTSProvider.name: str
```

### TTSProvider.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name.title()`.

```
TTSProvider.display_name: str
```

### TTSProvider.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
TTSProvider.get_setup_schema() -> dict[str, Any]
```

### TTSProvider.is\_available

True when this provider can service calls (API key present, SDK importable).

```
TTSProvider.is_available() -> bool
```

### TTSProvider.list\_models

Model catalog entries (`{"id": ..., "display": ...}` + provider-specific keys).

```
TTSProvider.list_models() -> list[dict[str, Any]]
```

### TTSProvider.default\_model

Id of the first catalog entry, or None when the catalog is empty.

```
TTSProvider.default_model() -> Optional[str]
```

### TTSProvider.list\_voices

Voice catalog entries: `{"id"}` required; `display` / `language` / `gender` / `preview_url` optional. Default: empty.

```
TTSProvider.list_voices() -> list[dict[str, Any]]
```

### TTSProvider.default\_voice

Id of the first voice entry, or None if not applicable.

```
TTSProvider.default_voice() -> Optional[str]
```

### TTSProvider.synthesize

Synthesize `text` into `output_path` and return the written path.

Required in subclasses.

```
TTSProvider.synthesize(text: str, output_path: str, *, voice: Optional[str] = None, model: Optional[str] = None, speed: Optional[float] = None, format: str = DEFAULT_OUTPUT_FORMAT, **extra: Any) -> str
```

### TTSProvider.stream

Stream synthesized audio bytes (optional).

```
TTSProvider.stream(text: str, *, voice: Optional[str] = None, model: Optional[str] = None, format: str = 'opus', **extra: Any) -> Iterator[bytes]
```

### TTSProvider.warm

Speech output was just turned on; pre-load so the first reply is hot. Called from the TTS lease path when this is the configured provider. Best-effort; default no-op.

```
TTSProvider.warm() -> None
```

### TTSProvider.release

Last speech-output lease released; free resident resources (counterpart of `warm`). Best-effort; default no-op.

```
TTSProvider.release() -> None
```

### TTSProvider.voice\_compatible

Whether output suits voice-bubble delivery (mirrors `tts.providers.<name>.voice_compatible`): True → the gateway converts to Opus via ffmpeg if needed; False → regular audio attachment. Default False (opt in).

```
TTSProvider.voice_compatible: bool
```

## TranscriptionProvider

Abstract base class for a speech-to-text backend.

`from hermes_sdk.providers import TranscriptionProvider`

```
class TranscriptionProvider(CatalogProviderBase): ...
```

### TranscriptionProvider.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
TranscriptionProvider.name: str
```

### TranscriptionProvider.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name.title()`.

```
TranscriptionProvider.display_name: str
```

### TranscriptionProvider.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
TranscriptionProvider.get_setup_schema() -> dict[str, Any]
```

### TranscriptionProvider.is\_available

True when this provider can service calls (API key present, SDK importable).

```
TranscriptionProvider.is_available() -> bool
```

### TranscriptionProvider.list\_models

Model catalog entries (`{"id": ..., "display": ...}` + provider-specific keys).

```
TranscriptionProvider.list_models() -> list[dict[str, Any]]
```

### TranscriptionProvider.default\_model

Id of the first catalog entry, or None when the catalog is empty.

```
TranscriptionProvider.default_model() -> Optional[str]
```

### TranscriptionProvider.transcribe

Transcribe `file_path` (existence + size already validated) into the module envelope.

Required in subclasses.

```
TranscriptionProvider.transcribe(file_path: str, *, model: Optional[str] = None, language: Optional[str] = None, **extra: Any) -> dict[str, Any]
```

### TranscriptionProvider.streaming\_capable

True when `open_stream_session` can transcribe live 16 kHz mono s16le PCM (`stt.streaming`). Default False: only the file-based `transcribe` is used.

```
TranscriptionProvider.streaming_capable: bool
```

### TranscriptionProvider.open\_stream\_session

A single-use live session for one utterance (streaming-capable providers only).

```
TranscriptionProvider.open_stream_session(*, language: Optional[str] = None, prompt: Optional[str] = None) -> TranscriptionStreamSession
```

See [`TranscriptionStreamSession`](/docs/developer-guide/plugins/sdk/providers#transcription-stream-session).

## TranscriptionStreamSession

Live audio -> transcript for one utterance. `push_audio` receives 16 kHz mono s16le PCM in any chunk size from one feeder thread; `finalize` flushes and returns the standard envelope (`success`/`transcript`/`provider`/`error`) and must not raise.

`from hermes_sdk.providers import TranscriptionStreamSession`

```
class TranscriptionStreamSession(abc.ABC): ...
```

### TranscriptionStreamSession.push\_audio

Feed one chunk of 16 kHz mono s16le PCM.

Required in subclasses.

```
TranscriptionStreamSession.push_audio(chunk: bytes) -> None
```

### TranscriptionStreamSession.finalize

End the session and return the transcription envelope (blocks until final).

Required in subclasses.

```
TranscriptionStreamSession.finalize() -> dict[str, Any]
```

### TranscriptionStreamSession.partial\_transcript

Latest non-final text, polled for live captions. Default: none.

```
TranscriptionStreamSession.partial_transcript() -> str
```

## UIElement

One interactable element on the current screen.

`from hermes_sdk.providers import UIElement`

```
UIElement(
    index: int,
    role: str,
    label: str = '',
    bounds: tuple[int, int, int, int] = (0, 0, 0, 0),
    app: str = '',
    pid: int = 0,
    window_id: int = 0,
    attributes: dict[str, Any] = dict(),
    element_token: Optional[str] = None,
)
```

## VideoGenProvider

Abstract base class for a video generation backend: implement `name` and `generate`. `list_models` entries are **model families** and may add `speed` / `strengths` / `price` / advisory `modalities`.

`from hermes_sdk.providers import VideoGenProvider`

```
class VideoGenProvider(CatalogProviderBase): ...
```

### VideoGenProvider.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
VideoGenProvider.name: str
```

### VideoGenProvider.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name.title()`.

```
VideoGenProvider.display_name: str
```

### VideoGenProvider.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
VideoGenProvider.get_setup_schema() -> dict[str, Any]
```

### VideoGenProvider.is\_available

True when this provider can service calls (API key present, SDK importable).

```
VideoGenProvider.is_available() -> bool
```

### VideoGenProvider.list\_models

Model catalog entries (`{"id": ..., "display": ...}` + provider-specific keys).

```
VideoGenProvider.list_models() -> list[dict[str, Any]]
```

### VideoGenProvider.default\_model

Id of the first catalog entry, or None when the catalog is empty.

```
VideoGenProvider.default_model() -> Optional[str]
```

### VideoGenProvider.capabilities

Supported features (keys below, all optional) used for soft validation, capability-gated params in the dynamic `video_generate` schema, and the picker. Default fails closed: text-only, no optional features. Optional `description_notes` (list of str) are appended to the `video_generate` description as `- <note>` lines, for backend-specific usage the model needs. Optional `supports_end_image` (bool) and `camera_motions` (list of str, the accepted values) advertise the `end_image_url` / `camera_motion` kwargs; a provider may repeat them per model in `list_models` entries. Optional `accepts_local_image_paths` (bool): `generate` takes local file paths for its image inputs itself, so `video_generate` hands them over un-inlined. Reference counts `max_reference_images` / `max_reference_videos` / `max_reference_audios` (0 = not taken) advertise the `reference_*_urls` lists for the selected model and route, and `min_reference_images` a required minimum; `video_generate` refuses lists the provider does not advertise instead of dropping them. Reference videos and audio reach `generate` as given (URL, `data:` URL or local path): a provider advertising them resolves local files itself. Optional `model_options` (name -> JSON schema) advertises model-specific options the tool nests under its `model_options` object and passes to `generate` as a dict; `model_options_media` (reference list -> count) widens a reference list's bound when `model_options.elements` is given (element media are named by index into the flat reference lists, so they stay on the guarded path). Optional `aspect_ratio_follows_input` (bool): an omitted `aspect_ratio` reaches `generate` as omitted instead of 16:9, because the start image or the model itself decides the framing. Optional `strict_duration` (bool): `video_generate` refuses a duration `whole_number` cannot read exactly, or one outside `min_duration`\-`max_duration` (both required with it), instead of rounding, clamping or dropping it. Optional `strict_controls` (bool): likewise for any other setting (`audio`, `upscale`, `seed`, `aspect_ratio`, `resolution`, `negative_prompt`). Under any of the three, a blank value is refused: only an absent one is omitted. A blank `negative_prompt` asks for nothing and passes.

```
VideoGenProvider.capabilities() -> dict[str, Any]
```

### VideoGenProvider.generate

Generate a video from a prompt, or animate `image_url` when given; return `success_response` / `error_response`. Unknown `kwargs` MUST be ignored. Known optional kwargs: `upscale` (bool), a post-generation high-res pass (providers that honor it report `upscaled: True` in `extra`); `end_image_url` (str), the last frame of an image-to-video job; `camera_motion` (str), one of the model's `camera_motions`; `reference_video_urls` / `reference_audio_urls` (list of str), reference-to-video inputs beside `reference_image_urls`; `model_options` (dict), the advertised model-specific options. A provider that cannot honour an end frame or camera move it was given returns an error rather than dropping it.

Required in subclasses.

```
VideoGenProvider.generate(prompt: str, *, model: Optional[str] = None, image_url: Optional[str] = None, reference_image_urls: Optional[list[str]] = None, duration: Optional[int] = None, aspect_ratio: str = DEFAULT_ASPECT_RATIO, resolution: str = DEFAULT_RESOLUTION, negative_prompt: Optional[str] = None, audio: Optional[bool] = None, seed: Optional[int] = None, **kwargs: Any) -> dict[str, Any]
```

See [`DEFAULT_ASPECT_RATIO`](/docs/developer-guide/plugins/sdk/providers#default-aspect-ratio).

## WebSearchProvider

Abstract base class for a web search/extract backend: implement `is_available` and at least one of `search` / `extract`; the `supports_*` flags route each capability.

`from hermes_sdk.providers import WebSearchProvider`

```
class WebSearchProvider(ProviderBase): ...
```

### WebSearchProvider.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
WebSearchProvider.name: str
```

### WebSearchProvider.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name`.

```
WebSearchProvider.display_name: str
```

### WebSearchProvider.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
WebSearchProvider.get_setup_schema() -> dict[str, Any]
```

### WebSearchProvider.is\_available

True when this provider can service calls. Cheap check only (env var, importable dep, instance URL) — NO network; runs at tool registration and on every `hermes tools` paint.

Required in subclasses.

```
WebSearchProvider.is_available() -> bool
```

### WebSearchProvider.supports\_search

True if this provider implements `search`.

```
WebSearchProvider.supports_search() -> bool
```

### WebSearchProvider.is\_keyless\_available

True when this provider can serve calls WITHOUT credentials (public anonymous free tiers such as Exa / Parallel MCP); used only when NO provider is configured or keyed. Must never make `is_available` True, or the legacy preference walk would route keyed users onto a higher-priority backend's free tier. Cheap, no network.

```
WebSearchProvider.is_keyless_available() -> bool
```

### WebSearchProvider.supports\_extract

True if this provider implements `extract` (sync or `async def` — the dispatcher awaits coroutine functions).

```
WebSearchProvider.supports_extract() -> bool
```

### WebSearchProvider.search

Execute a web search. Callers gate on `supports_search`.

```
WebSearchProvider.search(query: str, limit: int = 5) -> dict[str, Any]
```

### WebSearchProvider.extract

Extract content from URLs (callers gate on `supports_extract`); may be `async def`. Returns `[{"url", "title", "content", "raw_content", "metadata"?, "error"?}, ...]` (`error` only on per-URL failure). Ignore unknown `kwargs` (`format`, `include_raw`, `max_chars`).

```
WebSearchProvider.extract(urls: list[str], **kwargs: Any) -> Any
```

## error\_response

Build a uniform error response dict.

`from hermes_sdk.providers import error_response`

```
error_response(*, error: str, error_type: str = 'provider_error', provider: str = '', model: str = '', prompt: str = '', aspect_ratio: str = DEFAULT_ASPECT_RATIO) -> dict[str, Any]
```

See [`DEFAULT_ASPECT_RATIO`](/docs/developer-guide/plugins/sdk/providers#default-aspect-ratio).

## image\_result

Uniform success dict; `extra` keys are added without overriding standard ones.

`from hermes_sdk.providers import image_result`

```
image_result(*, image: str, model: str, prompt: str, aspect_ratio: str, provider: str, modality: str = 'text', extra: Optional[dict[str, Any]] = None) -> dict[str, Any]
```

## interrupted

Whether the user asked the call running on this thread to stop. Poll it in long provider work.

False outside a call from Hermes, and on a thread the provider started itself.

`from hermes_sdk.providers import interrupted`

```
interrupted() -> bool
```

## is\_page\_value

True when `value` is plain JSON data: built-in scalars, lists, and dicts keyed by strings.

`from hermes_sdk.providers import is_page_value`

```
is_page_value(value: object) -> TypeGuard[PageValue]
```

See [`PageValue`](/docs/developer-guide/plugins/sdk/providers#page-value).

## normalize\_reference\_images

Coerce a str or list into a clean list of non-blank strings; `None` when nothing usable remains so providers treat "no refs" as one sentinel.

`from hermes_sdk.providers import normalize_reference_images`

```
normalize_reference_images(value: Any) -> Optional[list[str]]
```

## resolve\_aspect\_ratio

Clamp to `VALID_ASPECT_RATIOS`; invalid values coerce to landscape so the tool surface forgives agent mistakes instead of rejecting them.

`from hermes_sdk.providers import resolve_aspect_ratio`

```
resolve_aspect_ratio(value: Optional[str]) -> str
```

## resolve\_output\_format

Clamp an output\_format to `VALID_OUTPUT_FORMATS`; invalid values coerce to `DEFAULT_OUTPUT_FORMAT` so the tool surface forgives agent mistakes instead of rejecting them.

`from hermes_sdk.providers import resolve_output_format`

```
resolve_output_format(value: Optional[str]) -> str
```

## save\_b64\_image

Decode base64 image data into `$HERMES_HOME/cache/generated/images/`; return the path. Without an _extension_ the file is named by what its bytes are (xAI answers in JPEG), `png` when unrecognised. Raises `ValueError` when the data is empty or decodes to more than 100 MB.

`from hermes_sdk.providers import save_b64_image`

```
save_b64_image(b64_data: str, *, prefix: str = 'image', extension: Optional[str] = None) -> Path
```

## save\_url\_image

Download an (often ephemeral) image URL into `$HERMES_HOME/cache/generated/images/`. Raises on network / HTTP / oversize / empty errors so callers can fall back to the bare URL.

`from hermes_sdk.providers import save_url_image`

```
save_url_image(url: str, *, prefix: str = 'image', timeout: float = 60.0, max_bytes: int = 25 * 1024 * 1024) -> Path
```

## save\_url\_video

Download an (often ephemeral) video URL into `$HERMES_HOME/cache/generated/videos/`; raises on network / HTTP / oversize / empty errors so callers can fall back to the URL. `trusted_origin` is only for URLs built from the operator's configured provider `base_url` (see `provider_media.save_url`).

`from hermes_sdk.providers import save_url_video`

```
save_url_video(url: str, *, prefix: str = 'video', timeout: float = 180.0, max_bytes: int = 200 * 1024 * 1024, headers: Optional[dict[str, str]] = None, require_video_content_type: bool = False, trusted_origin: bool = False) -> Path
```

## video\_error

Build a uniform error response dict.

`from hermes_sdk.providers import video_error`

```
video_error(*, error: str, error_type: str = 'provider_error', provider: str = '', model: str = '', prompt: str = '', aspect_ratio: str = '') -> dict[str, Any]
```

## video\_result

Uniform success dict; `extra` keys are added without overriding standard ones.

`from hermes_sdk.providers import video_result`

```
video_result(*, video: str, model: str, prompt: str, modality: str = 'text', aspect_ratio: str = '', duration: int = 0, provider: str, extra: Optional[dict[str, Any]] = None) -> dict[str, Any]
```
