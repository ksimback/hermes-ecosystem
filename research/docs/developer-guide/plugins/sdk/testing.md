# Testing a plugin offline

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/testing

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## FakeEvents

In-memory `EventService` recording every broadcast.

`from hermes_sdk.testing import FakeEvents`

```
FakeEvents()
```

### FakeEvents.emitted

Event names, without the plugin prefix, and payloads, oldest first.

```
FakeEvents.emitted: list[tuple[str, dict[str, Json]]] = []
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### FakeEvents.emit

Record a copy of the event. Raises `ValueError` for an event name Hermes refuses.

```
FakeEvents.emit(event: str, payload: Mapping[str, object] | None = None) -> bool
```

## FakeLlm

In-memory `LlmService` recording calls and returning stubbed replies.

`from hermes_sdk.testing import FakeLlm`

```
FakeLlm(responder: Callable[..., str] | None = None, *, structured: Callable[..., Completion] | None = None, default_reply: str = '')
```

See [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

### FakeLlm.calls

Every model call, oldest first.

```
FakeLlm.calls: list[dict[str, object]] = []
```

### FakeLlm.complete

Record the call and return the stubbed reply.

```
FakeLlm.complete(messages: Sequence[Mapping[str, object]], *, images: Sequence[Image] = (), max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> str
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image).

### FakeLlm.acomplete

Async form of `complete`.

```
FakeLlm.acomplete(messages: Sequence[Mapping[str, object]], *, images: Sequence[Image] = (), max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> str
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image).

### FakeLlm.structured

Record the call and return the stubbed completion. Raises `RuntimeError` without one.

```
FakeLlm.structured(instructions: str, inputs: Sequence[str | Image], *, schema: Mapping[str, object] | None = None, system: str | None = None, max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> Completion
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image), [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

### FakeLlm.astructured

Async form of `structured`.

```
FakeLlm.astructured(instructions: str, inputs: Sequence[str | Image], *, schema: Mapping[str, object] | None = None, system: str | None = None, max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> Completion
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image), [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

## FakeOAuth

In-memory `OAuthService` storing statuses without issuing real tokens.

`from hermes_sdk.testing import FakeOAuth`

```
FakeOAuth(statuses: Mapping[str, OAuthStatus] | None = None, *, responder: Callable[..., OAuthResponse] | None = None)
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status), [`OAuthResponse`](/docs/developer-guide/plugins/sdk/services#oauth-response).

### FakeOAuth.requests

Every OAuth request, oldest first.

```
FakeOAuth.requests: list[dict[str, object]] = []
```

### FakeOAuth.status

Return the configured status for this client.

```
FakeOAuth.status(client: str) -> OAuthStatus
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status).

### FakeOAuth.request

Record the request and return the stubbed response. Raises `OAuthError` without one.

```
FakeOAuth.request(client: str, method: str, url: str, *, json: object = None, content: bytes | None = None, headers: Mapping[str, str] | None = None, timeout: float = 30.0) -> OAuthResponse
```

See [`OAuthResponse`](/docs/developer-guide/plugins/sdk/services#oauth-response).

### FakeOAuth.sign\_in

Mark the client signed in, with any requested scopes, without opening a browser.

```
FakeOAuth.sign_in(client: str, *, open_browser: bool = True, timeout: float | None = None, redirect_uri: str | None = None, scopes: Sequence[str] | None = None) -> OAuthStatus
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status).

### FakeOAuth.sign\_out

Mark the client signed out. `False` when it already was.

```
FakeOAuth.sign_out(client: str) -> bool
```

## FakePolicy

In-memory `PolicyService` with configurable denials and blocked hosts.

`from hermes_sdk.testing import FakePolicy`

```
FakePolicy(*, version: str = '0.0.0-test', managed: set[str] | frozenset[str] = frozenset(), denied_reads: set[str] | frozenset[str] = frozenset(), denied_writes: set[str] | frozenset[str] = frozenset(), blocked_hosts: set[str] | frozenset[str] = frozenset(), connected_platforms: Sequence[str] = ())
```

### FakePolicy.version

Return the configured version.

```
FakePolicy.version() -> str
```

### FakePolicy.is\_managed

Whether the key overlaps a configured `managed` key.

```
FakePolicy.is_managed(key: str) -> bool
```

### FakePolicy.check\_read

Return a refusal for a path in `denied_reads`, else `None`.

```
FakePolicy.check_read(path: str | Path) -> str | None
```

### FakePolicy.check\_write

Return a refusal for a path in `denied_writes`, else `None`.

```
FakePolicy.check_write(path: str | Path) -> str | None
```

### FakePolicy.check\_navigation

Refuse a URL whose host is in `blocked_hosts`.

```
FakePolicy.check_navigation(url: str) -> NavigationDecision
```

See [`NavigationDecision`](/docs/developer-guide/plugins/sdk/services#navigation-decision).

### FakePolicy.check\_fetch

Return a refusal for a blocked host or an invalid URL, else `None`.

```
FakePolicy.check_fetch(url: str) -> str | None
```

### FakePolicy.cache\_path

Return the path unchanged.

```
FakePolicy.cache_path(path: str) -> str
```

### FakePolicy.protected\_paths

The configured `denied_writes`, sorted, whatever the home.

```
FakePolicy.protected_paths(home: str | Path | None = None) -> tuple[str, ...]
```

### FakePolicy.connected\_platforms

The configured platforms, sorted.

```
FakePolicy.connected_platforms() -> tuple[str, ...]
```

## FakeRedaction

In-memory `RedactionService` masking configured literal values.

`from hermes_sdk.testing import FakeRedaction`

```
FakeRedaction(*, secrets: Sequence[str] = (), registered: Sequence[str] = ())
```

### FakeRedaction.redact

Replace every configured value with `[REDACTED]`.

```
FakeRedaction.redact(text: str) -> str
```

### FakeRedaction.redact\_registered

Replace only the `registered` values with `[REDACTED]`.

```
FakeRedaction.redact_registered(text: str) -> str
```

### FakeRedaction.redact\_value

`redact` applied to every string and key. Key names are not judged.

```
FakeRedaction.redact_value(value: object) -> Json
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### FakeRedaction.proxy\_error

`redact` applied to the error text, or the host's own answer for a `proxy` with a secret.

No proxy environment is read and `urls` are not searched for a proxy.

```
FakeRedaction.proxy_error(exc: BaseException | str, *urls: str, proxy: str | None = None) -> str
```

## FakeSecrets

In-memory `SecretsService` with optional declared-name enforcement.

`from hermes_sdk.testing import FakeSecrets`

```
FakeSecrets(values: Mapping[str, str] | None = None, *, location: str = '<test-secrets>', declared: AbstractSet[str] | None = None)
```

### FakeSecrets.get

Return the value. Raises `ValueError` for a name missing from `declared`, when supplied.

```
FakeSecrets.get(name: str) -> str | None
```

### FakeSecrets.set

Store a value. Raises `ValueError` for reserved or undeclared names.

```
FakeSecrets.set(name: str, value: str) -> None
```

### FakeSecrets.delete

Remove a value if present. Raises `ValueError` for reserved or undeclared names.

```
FakeSecrets.delete(name: str) -> None
```

### FakeSecrets.location

Return the configured label.

```
FakeSecrets.location() -> str
```

## FakeServices

Local profile and session with disposable storage. Supply external services explicitly.

Missing network, history, scheduler, inventory and routing operations raise instead of calling Hermes. Test code can examine the recorded posts, injected turns and model calls after an invocation.

`from hermes_sdk.testing import FakeServices`

```
FakeServices(*, settings: Mapping[str, object] | FakeSettings | None = None, secrets: Mapping[str, str] | FakeSecrets | None = None, state: Mapping[str, object] | FakeState | None = None, session_id: str = '', cwd: str | Path | None = None, surface: str = 'test', llm: FakeLlm | None = None, redaction: FakeRedaction | None = None, policy: FakePolicy | None = None, oauth: FakeOAuth | None = None, providers: set[tuple[str, str]] | frozenset[tuple[str, str]] = frozenset(), profile_home: str | Path | None = None, profile: str = 'default', process_role: ProcessRole = 'cli', session: FakeSession | None = None, http: HttpService | None = None, sessions: SessionReader | None = None, models: ModelFacts | None = None, backends: Backends | None = None, tools: ToolsService | None = None, cron: CronService | None = None, mcp: McpService | None = None, host_settings: HostSettings | None = None, media: MediaService | None = None, inventory: Callable[[], PluginInventory] = _offline, skills: tuple[SkillInfo, ...] = (), curated_memory: Mapping[CuratedMemory, str] | None = None)
```

See [`FakeSettings`](/docs/developer-guide/plugins/sdk/testing#fake-settings), [`FakeSecrets`](/docs/developer-guide/plugins/sdk/testing#fake-secrets), [`FakeState`](/docs/developer-guide/plugins/sdk/testing#fake-state), [`FakeLlm`](/docs/developer-guide/plugins/sdk/testing#fake-llm), [`FakeRedaction`](/docs/developer-guide/plugins/sdk/testing#fake-redaction), [`FakePolicy`](/docs/developer-guide/plugins/sdk/testing#fake-policy), [`FakeOAuth`](/docs/developer-guide/plugins/sdk/testing#fake-oauth), [`ProcessRole`](/docs/developer-guide/plugins/sdk/services#process-role), [`FakeSession`](/docs/developer-guide/plugins/sdk/testing#fake-session), [`HttpService`](/docs/developer-guide/plugins/sdk/services#http-service), [`SessionReader`](/docs/developer-guide/plugins/sdk/services#session-reader), [`ModelFacts`](/docs/developer-guide/plugins/sdk/models#model-facts), [`Backends`](/docs/developer-guide/plugins/sdk/services#backends), [`ToolsService`](/docs/developer-guide/plugins/sdk/services#tools-service), [`CronService`](/docs/developer-guide/plugins/sdk/services#cron-service), [`McpService`](/docs/developer-guide/plugins/sdk/services#mcp-service), [`HostSettings`](/docs/developer-guide/plugins/sdk/services#host-settings), [`MediaService`](/docs/developer-guide/plugins/sdk/services#media-service), [`PluginInventory`](/docs/developer-guide/plugins/sdk/services#plugin-inventory), [`SkillInfo`](/docs/developer-guide/plugins/sdk/services#skill-info), [`CuratedMemory`](/docs/developer-guide/plugins/sdk/services#curated-memory).

### FakeServices.events

```
FakeServices.events = FakeEvents()
```

See [`FakeEvents`](/docs/developer-guide/plugins/sdk/testing#fake-events).

### FakeServices.disposed

Whether `dispose()` has already been called.

```
FakeServices.disposed: bool
```

### FakeServices.data\_dir

Temporary plugin-local data directory removed on `dispose()`.

Like Hermes, this does not create it: call `mkdir(parents=True, exist_ok=True)` before writing.

```
FakeServices.data_dir: Path
```

### FakeServices.legacy\_data\_dir

Temporary stand-in for the plugin's `ctx.state` directory, removed on `dispose()`. Not created.

```
FakeServices.legacy_data_dir: Path
```

### FakeServices.shared\_data\_dir

Temporary stand-in for the folder every profile shares, removed on `dispose()`. Not created.

Always available here. Hermes raises `PermissionError` for a plugin that is not a reviewed one.

```
FakeServices.shared_data_dir: Path
```

### FakeServices.profile\_home

Profile home directory (defaults to the temporary root removed on `dispose()`).

```
FakeServices.profile_home: Path
```

### FakeServices.media\_dir

Temporary generated-media directory created on demand and removed on exit.

```
FakeServices.media_dir(kind: MediaKind) -> Path
```

See [`MediaKind`](/docs/developer-guide/plugins/sdk/services#media-kind).

### FakeServices.has\_provider

Return whether `(family, name)` was registered in this fake harness.

```
FakeServices.has_provider(family: str, name: str) -> bool
```

### FakeServices.to\_services

Return the same bound profile services for every call in this activation.

```
FakeServices.to_services() -> Services
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

### FakeServices.dispose

Mark all fakes disposed and delete the backing temporary directory.

```
FakeServices.dispose() -> None
```

## FakeSession

A local conversation with a transcript of posts, edits and injected turns.

`from hermes_sdk.testing import FakeSession`

```
FakeSession(session_id: str = '', *, cwd: str | Path = '', surface: str = 'test', key: str = '', origin: SessionOrigin | None = None, source: str = '', platform: str = '', fork_origin: str = '', turn_origin: str | None = None, turn_client: ClientInfo | None = None, viewers: Sequence[ClientPresence] = (), webhook_delivery_platforms: Sequence[str] | None = None, delegated_child: bool = False, kanban_task_id: str | None = None, active_clients: Sequence[ClientPresence] = ())
```

See [`SessionOrigin`](/docs/developer-guide/plugins/sdk/services#session-origin), [`ClientInfo`](/docs/developer-guide/plugins/sdk/services#client-info), [`ClientPresence`](/docs/developer-guide/plugins/sdk/services#client-presence).

### FakeSession.posts

Posted messages by ID, with edits applied.

```
FakeSession.posts: dict[str, str] = {}
```

### FakeSession.injected

Text of every injected turn, oldest first.

```
FakeSession.injected: list[str] = []
```

### FakeSession.to\_session\_service

Return a `SessionService` that records into this fake.

```
FakeSession.to_session_service() -> SessionService
```

See [`SessionService`](/docs/developer-guide/plugins/sdk/services#session-service).

## FakeSettings

In-memory `SettingsService` supporting dotted keys and provider settings.

`from hermes_sdk.testing import FakeSettings`

```
FakeSettings(initial: Mapping[str, object] | None = None, *, provider_settings: Mapping[tuple[str, str, str], object] | None = None, platforms: Mapping[str, PlatformSettings] | None = None)
```

See [`PlatformSettings`](/docs/developer-guide/plugins/sdk/platform#platform-settings).

### FakeSettings.platform

Return the settings you supplied. Raises `ValueError` for a platform you did not supply.

```
FakeSettings.platform(name: str) -> PlatformSettings
```

See [`PlatformSettings`](/docs/developer-guide/plugins/sdk/platform#platform-settings).

### FakeSettings.get

Return a copy of the stored value, or `default`.

```
FakeSettings.get(key: str, default: object = None) -> object
```

### FakeSettings.set

Store a copy of the value under a dotted key.

```
FakeSettings.set(key: str, value: object) -> None
```

### FakeSettings.provider

Return a configured provider setting, or `default`. Raises `ValueError` for a provider you did not supply.

```
FakeSettings.provider(family: str, name: str, key: str, default: object = None) -> object
```

## FakeState

In-memory `StateService` storing JSON values.

`from hermes_sdk.testing import FakeState`

```
FakeState(initial: Mapping[str, object] | None = None)
```

### FakeState.get

Return a copy of the stored value, or `default`.

```
FakeState.get(key: str, default: object = None) -> object
```

### FakeState.set

Store a copy of a JSON value.

```
FakeState.set(key: str, value: object) -> None
```

### FakeState.delete

Remove the key if present.

```
FakeState.delete(key: str) -> None
```

## TestHost

Run one plugin offline with a disposable profile.

`python with TestHost(plugin, services=FakeServices(session_id="demo")) as host: result = host.call_tool("tally", {"count": 3})`

Use as a context manager (`with TestHost(plugin) as host:`) or call `dispose()` explicitly in a `finally` block. Callback exceptions propagate directly to the test. Pass `services=FakeServices(...)` to configure a profile. The host owns those fakes. Setup tasks need an async test: use `async with TestHost(plugin) as host:` or `await host.aclose()` so their cleanup finishes before the fakes are disposed. `wait` never sleeps: `interrupt_after` counts timed waits before interruption per command (default: interrupt immediately). A wait without a timeout always interrupts. Does not simulate cross-plugin hook reducer ordering or `plugin_host` subprocess RPC.

`from hermes_sdk.testing import TestHost`

```
TestHost(plugin: Plugin, *, services: FakeServices | None = None, plugin_id: str = 'test-plugin', ui: CliUI | None = None, interrupt_after: int = 0)
```

See [`Plugin`](/docs/developer-guide/plugins/sdk/plugin#plugin), [`FakeServices`](/docs/developer-guide/plugins/sdk/testing#fake-services), [`CliUI`](/docs/developer-guide/plugins/sdk/commands#cli-ui).

### TestHost.echoed

Lines that CLI handlers printed with `echo`.

```
TestHost.echoed: list[str] = []
```

### TestHost.disposed

Whether this host and its `FakeServices` have been disposed.

```
TestHost.disposed: bool
```

### TestHost.is\_tool\_available

Evaluate a declared tool's `available` predicate against `FakeServices`.

```
TestHost.is_tool_available(name: str) -> bool
```

### TestHost.call\_tool

Pass already decoded inputs to `Tool.parse` and return the handler's value.

No model argument repair or middleware runs here. Invalid arguments raise `ArgumentError`.

```
TestHost.call_tool(name: str, arguments: Mapping[str, object] | None = None, *, task_id: str | None = None, conversation_id: str | None = None, user_task: str | None = None) -> object
```

### TestHost.fire\_hook

Deliver `event` to matching subscribers and return each lowered result.

Results are validated and lowered through `hermes_sdk.hooks.lower` in registration order, without applying cross-plugin reducers.

```
TestHost.fire_hook(selector: Hook[object, object] | str, event: object) -> list[object]
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook).

### TestHost.run\_command

Invoke a declared CLI command or slash command by name.

```
TestHost.run_command(name: str, args: Sequence[str] | Mapping[str, CliValue] | str = ()) -> object
```

See [`CliValue`](/docs/developer-guide/plugins/sdk/commands#cli-value).

### TestHost.dispose

Run cleanup callbacks in reverse order, then remove the temporary profile.

Setup tasks are cancelled but not awaited. Use `aclose()` when a test spawns them.

```
TestHost.dispose() -> None
```

### TestHost.aclose

Stop accepting tasks, run cleanup callbacks, wait for pending tasks, then dispose fakes.

```
TestHost.aclose() -> None
```
