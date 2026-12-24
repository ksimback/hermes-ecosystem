# Testing a plugin offline

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/testing

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [FakeEvents](#fake-events)Copy Anchor Link

In-memory `EventService` recording every broadcast.

`from hermes_sdk.testing import FakeEvents`

Copy Text

```
FakeEvents()
```

### [FakeEvents.emitted](#fake-events-emitted)Copy Anchor Link

Event names, without the plugin prefix, and payloads, oldest first.

Copy Text

```
FakeEvents.emitted: list[tuple[str, dict[str, Json]]] = []
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### [FakeEvents.emit](#fake-events-emit)Copy Anchor Link

Record a copy of the event. Raises `ValueError` for an event name Hermes refuses.

Copy Text

```
FakeEvents.emit(event: str, payload: Mapping[str, object] | None = None) -> bool
```

## [FakeLlm](#fake-llm)Copy Anchor Link

In-memory `LlmService` recording calls and returning stubbed replies.

`from hermes_sdk.testing import FakeLlm`

Copy Text

```
FakeLlm(responder: Callable[..., str] | None = None, *, structured: Callable[..., Completion] | None = None, default_reply: str = '')
```

See [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

### [FakeLlm.calls](#fake-llm-calls)Copy Anchor Link

Every model call, oldest first.

Copy Text

```
FakeLlm.calls: list[dict[str, object]] = []
```

### [FakeLlm.complete](#fake-llm-complete)Copy Anchor Link

Record the call and return the stubbed reply.

Copy Text

```
FakeLlm.complete(messages: Sequence[Mapping[str, object]], *, images: Sequence[Image] = (), max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> str
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image).

### [FakeLlm.acomplete](#fake-llm-acomplete)Copy Anchor Link

Async form of `complete`.

Copy Text

```
FakeLlm.acomplete(messages: Sequence[Mapping[str, object]], *, images: Sequence[Image] = (), max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> str
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image).

### [FakeLlm.structured](#fake-llm-structured)Copy Anchor Link

Record the call and return the stubbed completion. Raises `RuntimeError` without one.

Copy Text

```
FakeLlm.structured(instructions: str, inputs: Sequence[str | Image], *, schema: Mapping[str, object] | None = None, system: str | None = None, max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> Completion
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image), [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

### [FakeLlm.astructured](#fake-llm-astructured)Copy Anchor Link

Async form of `structured`.

Copy Text

```
FakeLlm.astructured(instructions: str, inputs: Sequence[str | Image], *, schema: Mapping[str, object] | None = None, system: str | None = None, max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> Completion
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image), [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

## [FakeOAuth](#fake-oauth)Copy Anchor Link

In-memory `OAuthService` storing statuses without issuing real tokens.

`from hermes_sdk.testing import FakeOAuth`

Copy Text

```
FakeOAuth(statuses: Mapping[str, OAuthStatus] | None = None, *, responder: Callable[..., OAuthResponse] | None = None)
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status), [`OAuthResponse`](/docs/developer-guide/plugins/sdk/services#oauth-response).

### [FakeOAuth.requests](#fake-oauth-requests)Copy Anchor Link

Every OAuth request, oldest first.

Copy Text

```
FakeOAuth.requests: list[dict[str, object]] = []
```

### [FakeOAuth.status](#fake-oauth-status)Copy Anchor Link

Return the configured status for this client.

Copy Text

```
FakeOAuth.status(client: str) -> OAuthStatus
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status).

### [FakeOAuth.request](#fake-oauth-request)Copy Anchor Link

Record the request and return the stubbed response. Raises `OAuthError` without one.

Copy Text

```
FakeOAuth.request(client: str, method: str, url: str, *, json: object = None, content: bytes | None = None, headers: Mapping[str, str] | None = None, timeout: float = 30.0) -> OAuthResponse
```

See [`OAuthResponse`](/docs/developer-guide/plugins/sdk/services#oauth-response).

### [FakeOAuth.sign\_in](#fake-oauth-sign-in)Copy Anchor Link

Mark the client signed in, with any requested scopes, without opening a browser.

Copy Text

```
FakeOAuth.sign_in(client: str, *, open_browser: bool = True, timeout: float | None = None, redirect_uri: str | None = None, scopes: Sequence[str] | None = None) -> OAuthStatus
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status).

### [FakeOAuth.sign\_out](#fake-oauth-sign-out)Copy Anchor Link

Mark the client signed out. `False` when it already was.

Copy Text

```
FakeOAuth.sign_out(client: str) -> bool
```

## [FakePolicy](#fake-policy)Copy Anchor Link

In-memory `PolicyService` with configurable denials and blocked hosts.

`from hermes_sdk.testing import FakePolicy`

Copy Text

```
FakePolicy(*, version: str = '0.0.0-test', managed: set[str] | frozenset[str] = frozenset(), denied_reads: set[str] | frozenset[str] = frozenset(), denied_writes: set[str] | frozenset[str] = frozenset(), blocked_hosts: set[str] | frozenset[str] = frozenset(), connected_platforms: Sequence[str] = ())
```

### [FakePolicy.version](#fake-policy-version)Copy Anchor Link

Return the configured version.

Copy Text

```
FakePolicy.version() -> str
```

### [FakePolicy.is\_managed](#fake-policy-is-managed)Copy Anchor Link

Whether the key overlaps a configured `managed` key.

Copy Text

```
FakePolicy.is_managed(key: str) -> bool
```

### [FakePolicy.check\_read](#fake-policy-check-read)Copy Anchor Link

Return a refusal for a path in `denied_reads`, else `None`.

Copy Text

```
FakePolicy.check_read(path: str | Path) -> str | None
```

### [FakePolicy.check\_write](#fake-policy-check-write)Copy Anchor Link

Return a refusal for a path in `denied_writes`, else `None`.

Copy Text

```
FakePolicy.check_write(path: str | Path) -> str | None
```

### [FakePolicy.check\_navigation](#fake-policy-check-navigation)Copy Anchor Link

Refuse a URL whose host is in `blocked_hosts`.

Copy Text

```
FakePolicy.check_navigation(url: str) -> NavigationDecision
```

See [`NavigationDecision`](/docs/developer-guide/plugins/sdk/services#navigation-decision).

### [FakePolicy.check\_fetch](#fake-policy-check-fetch)Copy Anchor Link

Return a refusal for a blocked host or an invalid URL, else `None`.

Copy Text

```
FakePolicy.check_fetch(url: str) -> str | None
```

### [FakePolicy.cache\_path](#fake-policy-cache-path)Copy Anchor Link

Return the path unchanged.

Copy Text

```
FakePolicy.cache_path(path: str) -> str
```

### [FakePolicy.protected\_paths](#fake-policy-protected-paths)Copy Anchor Link

The configured `denied_writes`, sorted, whatever the home.

Copy Text

```
FakePolicy.protected_paths(home: str | Path | None = None) -> tuple[str, ...]
```

### [FakePolicy.connected\_platforms](#fake-policy-connected-platforms)Copy Anchor Link

The configured platforms, sorted.

Copy Text

```
FakePolicy.connected_platforms() -> tuple[str, ...]
```

## [FakeRedaction](#fake-redaction)Copy Anchor Link

In-memory `RedactionService` masking configured literal values.

`from hermes_sdk.testing import FakeRedaction`

Copy Text

```
FakeRedaction(*, secrets: Sequence[str] = (), registered: Sequence[str] = ())
```

### [FakeRedaction.redact](#fake-redaction-redact)Copy Anchor Link

Replace every configured value with `[REDACTED]`.

Copy Text

```
FakeRedaction.redact(text: str) -> str
```

### [FakeRedaction.redact\_registered](#fake-redaction-redact-registered)Copy Anchor Link

Replace only the `registered` values with `[REDACTED]`.

Copy Text

```
FakeRedaction.redact_registered(text: str) -> str
```

### [FakeRedaction.redact\_value](#fake-redaction-redact-value)Copy Anchor Link

`redact` applied to every string and key. Key names are not judged.

Copy Text

```
FakeRedaction.redact_value(value: object) -> Json
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### [FakeRedaction.proxy\_error](#fake-redaction-proxy-error)Copy Anchor Link

`redact` applied to the error text, or the host's own answer for a `proxy` with a secret.

No proxy environment is read and `urls` are not searched for a proxy.

Copy Text

```
FakeRedaction.proxy_error(exc: BaseException | str, *urls: str, proxy: str | None = None) -> str
```

## [FakeSecrets](#fake-secrets)Copy Anchor Link

In-memory `SecretsService` with optional declared-name enforcement.

`from hermes_sdk.testing import FakeSecrets`

Copy Text

```
FakeSecrets(values: Mapping[str, str] | None = None, *, location: str = '<test-secrets>', declared: AbstractSet[str] | None = None)
```

### [FakeSecrets.get](#fake-secrets-get)Copy Anchor Link

Return the value. Raises `ValueError` for a name missing from `declared`, when supplied.

Copy Text

```
FakeSecrets.get(name: str) -> str | None
```

### [FakeSecrets.set](#fake-secrets-set)Copy Anchor Link

Store a value. Raises `ValueError` for reserved or undeclared names.

Copy Text

```
FakeSecrets.set(name: str, value: str) -> None
```

### [FakeSecrets.delete](#fake-secrets-delete)Copy Anchor Link

Remove a value if present. Raises `ValueError` for reserved or undeclared names.

Copy Text

```
FakeSecrets.delete(name: str) -> None
```

### [FakeSecrets.location](#fake-secrets-location)Copy Anchor Link

Return the configured label.

Copy Text

```
FakeSecrets.location() -> str
```

## [FakeServices](#fake-services)Copy Anchor Link

Local profile and session with disposable storage. Supply external services explicitly.

Missing network, history, scheduler, inventory and routing operations raise instead of calling Hermes. Test code can examine the recorded posts, injected turns and model calls after an invocation.

`from hermes_sdk.testing import FakeServices`

Copy Text

```
FakeServices(*, settings: Mapping[str, object] | FakeSettings | None = None, secrets: Mapping[str, str] | FakeSecrets | None = None, state: Mapping[str, object] | FakeState | None = None, session_id: str = '', cwd: str | Path | None = None, surface: str = 'test', llm: FakeLlm | None = None, redaction: FakeRedaction | None = None, policy: FakePolicy | None = None, oauth: FakeOAuth | None = None, providers: set[tuple[str, str]] | frozenset[tuple[str, str]] = frozenset(), profile_home: str | Path | None = None, profile: str = 'default', process_role: ProcessRole = 'cli', session: FakeSession | None = None, http: HttpService | None = None, sessions: SessionReader | None = None, models: ModelFacts | None = None, backends: Backends | None = None, tools: ToolsService | None = None, cron: CronService | None = None, mcp: McpService | None = None, host_settings: HostSettings | None = None, media: MediaService | None = None, inventory: Callable[[], PluginInventory] = _offline, skills: tuple[SkillInfo, ...] = (), curated_memory: Mapping[CuratedMemory, str] | None = None)
```

See [`FakeSettings`](/docs/developer-guide/plugins/sdk/testing#fake-settings), [`FakeSecrets`](/docs/developer-guide/plugins/sdk/testing#fake-secrets), [`FakeState`](/docs/developer-guide/plugins/sdk/testing#fake-state), [`FakeLlm`](/docs/developer-guide/plugins/sdk/testing#fake-llm), [`FakeRedaction`](/docs/developer-guide/plugins/sdk/testing#fake-redaction), [`FakePolicy`](/docs/developer-guide/plugins/sdk/testing#fake-policy), [`FakeOAuth`](/docs/developer-guide/plugins/sdk/testing#fake-oauth), [`ProcessRole`](/docs/developer-guide/plugins/sdk/services#process-role), [`FakeSession`](/docs/developer-guide/plugins/sdk/testing#fake-session), [`HttpService`](/docs/developer-guide/plugins/sdk/services#http-service), [`SessionReader`](/docs/developer-guide/plugins/sdk/services#session-reader), [`ModelFacts`](/docs/developer-guide/plugins/sdk/models#model-facts), [`Backends`](/docs/developer-guide/plugins/sdk/services#backends), [`ToolsService`](/docs/developer-guide/plugins/sdk/services#tools-service), [`CronService`](/docs/developer-guide/plugins/sdk/services#cron-service), [`McpService`](/docs/developer-guide/plugins/sdk/services#mcp-service), [`HostSettings`](/docs/developer-guide/plugins/sdk/services#host-settings), [`MediaService`](/docs/developer-guide/plugins/sdk/services#media-service), [`PluginInventory`](/docs/developer-guide/plugins/sdk/services#plugin-inventory), [`SkillInfo`](/docs/developer-guide/plugins/sdk/services#skill-info), [`CuratedMemory`](/docs/developer-guide/plugins/sdk/services#curated-memory).

### [FakeServices.events](#fake-services-events)Copy Anchor Link

Copy Text

```
FakeServices.events = FakeEvents()
```

See [`FakeEvents`](/docs/developer-guide/plugins/sdk/testing#fake-events).

### [FakeServices.disposed](#fake-services-disposed)Copy Anchor Link

Whether `dispose()` has already been called.

Copy Text

```
FakeServices.disposed: bool
```

### [FakeServices.data\_dir](#fake-services-data-dir)Copy Anchor Link

Temporary plugin-local data directory removed on `dispose()`.

Like Hermes, this does not create it: call `mkdir(parents=True, exist_ok=True)` before writing.

Copy Text

```
FakeServices.data_dir: Path
```

### [FakeServices.legacy\_data\_dir](#fake-services-legacy-data-dir)Copy Anchor Link

Temporary stand-in for the plugin's `ctx.state` directory, removed on `dispose()`. Not created.

Copy Text

```
FakeServices.legacy_data_dir: Path
```

### [FakeServices.profile\_home](#fake-services-profile-home)Copy Anchor Link

Profile home directory (defaults to the temporary root removed on `dispose()`).

Copy Text

```
FakeServices.profile_home: Path
```

### [FakeServices.media\_dir](#fake-services-media-dir)Copy Anchor Link

Temporary generated-media directory created on demand and removed on exit.

Copy Text

```
FakeServices.media_dir(kind: MediaKind) -> Path
```

See [`MediaKind`](/docs/developer-guide/plugins/sdk/services#media-kind).

### [FakeServices.has\_provider](#fake-services-has-provider)Copy Anchor Link

Return whether `(family, name)` was registered in this fake harness.

Copy Text

```
FakeServices.has_provider(family: str, name: str) -> bool
```

### [FakeServices.to\_services](#fake-services-to-services)Copy Anchor Link

Return the same bound profile services for every call in this activation.

Copy Text

```
FakeServices.to_services() -> Services
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

### [FakeServices.dispose](#fake-services-dispose)Copy Anchor Link

Mark all fakes disposed and delete the backing temporary directory.

Copy Text

```
FakeServices.dispose() -> None
```

## [FakeSession](#fake-session)Copy Anchor Link

A local conversation with a transcript of posts, edits and injected turns.

`from hermes_sdk.testing import FakeSession`

Copy Text

```
FakeSession(session_id: str = '', *, cwd: str | Path = '', surface: str = 'test', key: str = '', origin: SessionOrigin | None = None, source: str = '', platform: str = '', fork_origin: str = '', turn_origin: str | None = None, turn_client: ClientInfo | None = None, viewers: Sequence[ClientPresence] = (), webhook_delivery_platforms: Sequence[str] | None = None, delegated_child: bool = False, kanban_task_id: str | None = None)
```

See [`SessionOrigin`](/docs/developer-guide/plugins/sdk/services#session-origin), [`ClientInfo`](/docs/developer-guide/plugins/sdk/services#client-info), [`ClientPresence`](/docs/developer-guide/plugins/sdk/services#client-presence).

### [FakeSession.posts](#fake-session-posts)Copy Anchor Link

Posted messages by ID, with edits applied.

Copy Text

```
FakeSession.posts: dict[str, str] = {}
```

### [FakeSession.injected](#fake-session-injected)Copy Anchor Link

Text of every injected turn, oldest first.

Copy Text

```
FakeSession.injected: list[str] = []
```

### [FakeSession.to\_session\_service](#fake-session-to-session-service)Copy Anchor Link

Return a `SessionService` that records into this fake.

Copy Text

```
FakeSession.to_session_service() -> SessionService
```

See [`SessionService`](/docs/developer-guide/plugins/sdk/services#session-service).

## [FakeSettings](#fake-settings)Copy Anchor Link

In-memory `SettingsService` supporting dotted keys and provider settings.

`from hermes_sdk.testing import FakeSettings`

Copy Text

```
FakeSettings(initial: Mapping[str, object] | None = None, *, provider_settings: Mapping[tuple[str, str, str], object] | None = None, platforms: Mapping[str, PlatformSettings] | None = None)
```

See [`PlatformSettings`](/docs/developer-guide/plugins/sdk/platform#platform-settings).

### [FakeSettings.platform](#fake-settings-platform)Copy Anchor Link

Return the settings you supplied. Raises `ValueError` for a platform you did not supply.

Copy Text

```
FakeSettings.platform(name: str) -> PlatformSettings
```

See [`PlatformSettings`](/docs/developer-guide/plugins/sdk/platform#platform-settings).

### [FakeSettings.get](#fake-settings-get)Copy Anchor Link

Return a copy of the stored value, or `default`.

Copy Text

```
FakeSettings.get(key: str, default: object = None) -> object
```

### [FakeSettings.set](#fake-settings-set)Copy Anchor Link

Store a copy of the value under a dotted key.

Copy Text

```
FakeSettings.set(key: str, value: object) -> None
```

### [FakeSettings.provider](#fake-settings-provider)Copy Anchor Link

Return a configured provider setting, or `default`. Raises `ValueError` for a provider you did not supply.

Copy Text

```
FakeSettings.provider(family: str, name: str, key: str, default: object = None) -> object
```

## [FakeState](#fake-state)Copy Anchor Link

In-memory `StateService` storing JSON values.

`from hermes_sdk.testing import FakeState`

Copy Text

```
FakeState(initial: Mapping[str, object] | None = None)
```

### [FakeState.get](#fake-state-get)Copy Anchor Link

Return a copy of the stored value, or `default`.

Copy Text

```
FakeState.get(key: str, default: object = None) -> object
```

### [FakeState.set](#fake-state-set)Copy Anchor Link

Store a copy of a JSON value.

Copy Text

```
FakeState.set(key: str, value: object) -> None
```

### [FakeState.delete](#fake-state-delete)Copy Anchor Link

Remove the key if present.

Copy Text

```
FakeState.delete(key: str) -> None
```

## [TestHost](#test-host)Copy Anchor Link

Run one plugin offline with a disposable profile.

`python with TestHost(plugin, services=FakeServices(session_id="demo")) as host: result = host.call_tool("tally", {"count": 3})`

Use as a context manager (`with TestHost(plugin) as host:`) or call `dispose()` explicitly in a `finally` block. Callback exceptions propagate directly to the test. Pass `services=FakeServices(...)` to configure a profile. The host owns those fakes. Setup tasks need an async test: use `async with TestHost(plugin) as host:` or `await host.aclose()` so their cleanup finishes before the fakes are disposed. `wait` never sleeps: `interrupt_after` counts timed waits before interruption per command (default: interrupt immediately). A wait without a timeout always interrupts. Does not simulate cross-plugin hook reducer ordering or `plugin_host` subprocess RPC.

`from hermes_sdk.testing import TestHost`

Copy Text

```
TestHost(plugin: Plugin, *, services: FakeServices | None = None, plugin_id: str = 'test-plugin', ui: CliUI | None = None, interrupt_after: int = 0)
```

See [`Plugin`](/docs/developer-guide/plugins/sdk/plugin#plugin), [`FakeServices`](/docs/developer-guide/plugins/sdk/testing#fake-services), [`CliUI`](/docs/developer-guide/plugins/sdk/commands#cli-ui).

### [TestHost.echoed](#test-host-echoed)Copy Anchor Link

Lines that CLI handlers printed with `echo`.

Copy Text

```
TestHost.echoed: list[str] = []
```

### [TestHost.disposed](#test-host-disposed)Copy Anchor Link

Whether this host and its `FakeServices` have been disposed.

Copy Text

```
TestHost.disposed: bool
```

### [TestHost.is\_tool\_available](#test-host-is-tool-available)Copy Anchor Link

Evaluate a declared tool's `available` predicate against `FakeServices`.

Copy Text

```
TestHost.is_tool_available(name: str) -> bool
```

### [TestHost.call\_tool](#test-host-call-tool)Copy Anchor Link

Pass already decoded inputs to `Tool.parse` and return the handler's value.

No model argument repair or middleware runs here. Invalid arguments raise `ArgumentError`.

Copy Text

```
TestHost.call_tool(name: str, arguments: Mapping[str, object] | None = None, *, task_id: str | None = None, conversation_id: str | None = None, user_task: str | None = None) -> object
```

### [TestHost.fire\_hook](#test-host-fire-hook)Copy Anchor Link

Deliver `event` to matching subscribers and return each lowered result.

Results are validated and lowered through `hermes_sdk.hooks.lower` in registration order, without applying cross-plugin reducers.

Copy Text

```
TestHost.fire_hook(selector: Hook[object, object] | str, event: object) -> list[object]
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook).

### [TestHost.run\_command](#test-host-run-command)Copy Anchor Link

Invoke a declared CLI command or slash command by name.

Copy Text

```
TestHost.run_command(name: str, args: Sequence[str] | Mapping[str, CliValue] | str = ()) -> object
```

See [`CliValue`](/docs/developer-guide/plugins/sdk/commands#cli-value).

### [TestHost.dispose](#test-host-dispose)Copy Anchor Link

Run cleanup callbacks in reverse order, then remove the temporary profile.

Setup tasks are cancelled but not awaited. Use `aclose()` when a test spawns them.

Copy Text

```
TestHost.dispose() -> None
```

### [TestHost.aclose](#test-host-aclose)Copy Anchor Link

Stop accepting tasks, run cleanup callbacks, wait for pending tasks, then dispose fakes.

Copy Text

```
TestHost.aclose() -> None
```

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/testing.md)
