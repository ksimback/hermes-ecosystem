# Core plugin API

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/plugin

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [API\_VERSION](#api-version)Copy Anchor Link

Version of the Python plugin API, independent of the Hermes release and plugin manifest version.

`from hermes_sdk import API_VERSION`

Copy Text

```
API_VERSION: str = '0.1.0-beta'
```

## [HookContext](#hook-context)Copy Anchor Link

Identity of the plugin receiving the event.

`from hermes_sdk import HookContext`

Copy Text

```
@dataclass(frozen=True, slots=True)
class HookContext:
    plugin_id: str
```

### [HookContext.services](#hook-context-services)Copy Anchor Link

The serving profile's services. Raises `RuntimeError` when none are bound.

Copy Text

```
HookContext.services: Services
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

### [HookContext.session](#hook-context-session)Copy Anchor Link

The chat behind this call. Raises `RuntimeError` when there is none.

Copy Text

```
HookContext.session: SessionService
```

See [`SessionService`](/docs/developer-guide/plugins/sdk/services#session-service).

## [Plugin](#plugin)Copy Anchor Link

Export a module-level `plugin` to declare tools and event handlers.

`from hermes_sdk import Plugin`

Copy Text

```
Plugin()
```

### [Plugin.include](#plugin-include)Copy Anchor Link

Copy a feature's declarations in order. Only the root plugin owns setup.

Copy Text

```
Plugin.include(group: Plugin) -> None
```

### [Plugin.provider](#plugin-provider)Copy Anchor Link

Register an instance or a factory receiving this activation's Services.

Use `model_provider` for a model package's narrower ModelServices and `memory` for session-owned memory. An instance that implements `__call__` remains an instance.

Hermes refuses some providers by install source or plugin isolation, which stops the whole plugin from loading. With `optional=True` it logs a warning, skips that provider and loads the rest. An error raised by the factory itself still stops the plugin.

Copy Text

```
Plugin.provider(instance: Provider | ProviderFactory, *, optional: bool = False) -> None
```

### [Plugin.providers](#plugin-providers)Copy Anchor Link

Provider instances in registration order.

Copy Text

```
Plugin.providers: tuple[Provider, ...]
```

### [Plugin.provider\_factories](#plugin-provider-factories)Copy Anchor Link

Provider factories in registration order.

Copy Text

```
Plugin.provider_factories: tuple[ProviderFactory, ...]
```

### [Plugin.optional\_providers](#plugin-optional-providers)Copy Anchor Link

The provider instances and factories declared with `optional=True`.

Copy Text

```
Plugin.optional_providers: tuple[Provider | ProviderFactory, ...]
```

### [Plugin.model\_provider](#plugin-model-provider)Copy Anchor Link

Build a ModelProvider or ProviderProfile with package storage in a model-provider plugin.

Copy Text

```
Plugin.model_provider(factory: ModelFactory) -> None
```

### [Plugin.model\_factories](#plugin-model-factories)Copy Anchor Link

Model provider factories in registration order.

Copy Text

```
Plugin.model_factories: tuple[ModelFactory, ...]
```

### [Plugin.speech](#plugin-speech)Copy Anchor Link

Build a TTSProvider or TranscriptionProvider with this activation's Services.

Copy Text

```
Plugin.speech(factory: SpeechFactory) -> None
```

### [Plugin.speech\_factories](#plugin-speech-factories)Copy Anchor Link

Speech provider factories in registration order.

Copy Text

```
Plugin.speech_factories: tuple[SpeechFactory, ...]
```

### [Plugin.memory](#plugin-memory)Copy Anchor Link

Give each memory manager its own provider instead of sharing a session-bound instance.

Copy Text

```
Plugin.memory(factory: Callable[[], MemoryProvider]) -> None
```

See [`MemoryProvider`](/docs/developer-guide/plugins/sdk/providers#memory-provider).

### [Plugin.memory\_factory](#plugin-memory-factory)Copy Anchor Link

The declared memory provider factory, if any.

Copy Text

```
Plugin.memory_factory: Callable[[], MemoryProvider] | None
```

See [`MemoryProvider`](/docs/developer-guide/plugins/sdk/providers#memory-provider).

### [Plugin.extensions](#plugin-extensions)Copy Anchor Link

Commands, skills, RPC methods, auxiliary tasks, locale directories and idle tasks in registration order.

Copy Text

```
Plugin.extensions: tuple[Extension, ...]
```

### [Plugin.command](#plugin-command)Copy Anchor Link

Handle a slash command with (CommandContext, raw\_args), even when tools are hidden.

Copy Text

```
Plugin.command(name: str, description: str = '', *, args_hint: str = '', argument_mode: Literal['options', 'text', 'mixed'] | None = None, busy_policy: Literal['dispatch'] | None = None) -> Callable[[SlashHandler], SlashHandler]
```

### [Plugin.cli\_command](#plugin-cli-command)Copy Anchor Link

Declare a local CLI action. Hermes parses only the declared arguments before dispatch.

A name with spaces declares a subcommand: `"fish speak"` runs as `hermes fish speak`. The handler receives the options declared on each parent command as well. A command with subcommands takes only options. Each of `aliases` is one word that also works in place of the last word of `name`: `"fish list"` with `aliases=("ls",)` also runs as `hermes fish ls`. Hermes skips an alias of a top-level command, with a warning, when Hermes or another plugin already uses that name. Another plugin's command of that name replaces the alias.

Copy Text

```
Plugin.cli_command(name: str, description: str = '', *, arguments: tuple[CliArgument, ...] = (), aliases: Sequence[str] = ()) -> Callable[[CliHandler], CliHandler]
```

See [`CliArgument`](/docs/developer-guide/plugins/sdk/commands#cli-argument).

### [Plugin.rpc](#plugin-rpc)Copy Anchor Link

Serve a session RPC under plugin.<plugin\_id>.<name>.

Copy Text

```
Plugin.rpc(name: str) -> Callable[[RpcHandler], RpcHandler]
```

### [Plugin.auxiliary\_task](#plugin-auxiliary-task)Copy Anchor Link

Declare a named auxiliary model task; Hermes owns routing and override policy.

Copy Text

```
Plugin.auxiliary_task(name: str, *, display_name: str, description: str, defaults: dict[str, object] | None = None, inherit_from: str | None = None) -> None
```

### [Plugin.skill](#plugin-skill)Copy Anchor Link

Publish a read-only skill from a package-relative file.

Copy Text

```
Plugin.skill(name: str, path: str | Path, description: str = '') -> None
```

### [Plugin.blueprint](#plugin-blueprint)Copy Anchor Link

Offer an Automation Blueprint as `<plugin name>:<key>` in `/blueprint` and the automations gallery.

The templates take `{slot}` placeholders; `{minute}` and `{hour}` come from a slot named `time` and `{dow}` from one named `recurrence` or `day`. Hermes checks the templates when the plugin activates and refuses the activation for a blueprint it cannot fill.

Copy Text

```
Plugin.blueprint(key: str, *, title: str, description: str, schedule_template: str, prompt_template: str, category: str = 'general', slots: Sequence[BlueprintSlot] = (), deliver_default: str = 'origin', skills: Sequence[str] = (), tags: Sequence[str] = ()) -> None
```

See [`BlueprintSlot`](/docs/developer-guide/plugins/sdk/services#blueprint-slot).

### [Plugin.blueprints](#plugin-blueprints)Copy Anchor Link

Automation Blueprint declarations in registration order.

Copy Text

```
Plugin.blueprints: tuple[Blueprint, ...]
```

### [Plugin.locale\_dir](#plugin-locale-dir)Copy Anchor Link

Publish language packs: the `<lang>[.tui|.desktop].yaml` files of a package-relative directory.

Hermes adds them while the plugin is enabled and skips a broken file with a warning.

Copy Text

```
Plugin.locale_dir(path: str | Path) -> None
```

### [Plugin.idle\_task](#plugin-idle-task)Copy Anchor Link

Run a handler on its own thread while Hermes is idle, at most once per `interval_hours`.

The handler receives `(services, run)` and may return a short summary. A run starts only after `min_idle_hours` without activity, and the first waits one interval unless `first_run` is `"immediate"`. Intervals under one hour count as one. `hermes plugins idle-tasks` lists the runs and pauses or resumes the task.

Copy Text

```
Plugin.idle_task(name: str, *, interval_hours: float, min_idle_hours: float = 2.0, first_run: Literal['defer', 'immediate'] = 'defer') -> Callable[[_Idle], _Idle]
```

### [Plugin.platform](#plugin-platform)Copy Anchor Link

Declare a gateway transport. Hermes builds one with `create` for each gateway adapter.

Copy Text

```
Plugin.platform(platform: Platform) -> None
```

See [`Platform`](/docs/developer-guide/plugins/sdk/platform#platform).

### [Plugin.platforms](#plugin-platforms)Copy Anchor Link

Platform declarations in registration order.

Copy Text

```
Plugin.platforms: tuple[Platform, ...]
```

See [`Platform`](/docs/developer-guide/plugins/sdk/platform#platform).

### [Plugin.button](#plugin-button)Copy Anchor Link

Receive authorized taps on Telegram inline buttons whose data `button_data(prefix, ...)` made.

The handler gets (Services, ButtonPress); returned text answers the tap.

Copy Text

```
Plugin.button(prefix: str) -> Callable[[ButtonHandler], ButtonHandler]
```

See [`ButtonHandler`](/docs/developer-guide/plugins/sdk/platform#button-handler).

### [Plugin.http\_route](#plugin-http-route)Copy Anchor Link

Serve `method /plugins/<plugin id><path>` on the API server to callers with its key.

The handler gets (Services, RouteRequest) and returns a RouteResponse. `{name}` segments of `path` arrive in `RouteRequest.params`.

Copy Text

```
Plugin.http_route(method: HttpMethod, path: str) -> Callable[[RouteHandler], RouteHandler]
```

See [`HttpMethod`](/docs/developer-guide/plugins/sdk/platform#http-method), [`RouteHandler`](/docs/developer-guide/plugins/sdk/platform#route-handler).

### [Plugin.endpoints](#plugin-endpoints)Copy Anchor Link

Button and API route declarations in registration order.

Copy Text

```
Plugin.endpoints: tuple[Button | HttpRoute, ...]
```

### [Plugin.surfaces](#plugin-surfaces)Copy Anchor Link

Display and session declarations in inclusion order.

Copy Text

```
Plugin.surfaces: tuple[surface.Surface, ...]
```

See [`Surface`](/docs/developer-guide/plugins/sdk/surface#surface).

### [Plugin.approval\_transport](#plugin-approval-transport)Copy Anchor Link

Declare a sync or async presenter. Return `request.respond(choice)` for the displayed request.

Copy Text

```
Plugin.approval_transport(name: str, present: surface.Presenter) -> None
```

See [`Presenter`](/docs/developer-guide/plugins/sdk/surface#presenter).

### [Plugin.system\_prompt\_section](#plugin-system-prompt-section)Copy Anchor Link

Add text or a renderer receiving a PromptSession.

All sections share one limit, sized to the session's context window. `max_chars` is a lower limit of this section's own. A section over either is replaced by a short stub naming the file with its full text.

A renderer that declares a `services` parameter also receives this activation's Services.

Copy Text

```
Plugin.system_prompt_section(id: str, content: surface.PromptContent, *, max_chars: int | None = None) -> None
```

See [`PromptContent`](/docs/developer-guide/plugins/sdk/surface#prompt-content).

### [Plugin.redaction\_patterns](#plugin-redaction-patterns)Copy Anchor Link

Add token regexes for the process lifetime. Invalid patterns and short prefixes (<2) are skipped.

Copy Text

```
Plugin.redaction_patterns(patterns: list[str] | tuple[str, ...]) -> None
```

### [Plugin.session\_env](#plugin-session-env)Copy Anchor Link

Resolve named variables for each child process. HERMES\_\* names remain host-owned.

Copy Text

```
Plugin.session_env(names: str | list[str] | tuple[str, ...], resolver: surface.Resolver) -> None
```

See [`Resolver`](/docs/developer-guide/plugins/sdk/surface#resolver).

### [Plugin.setup](#plugin-setup)Copy Anchor Link

Run once at profile activation. Return optional cleanup for orderly unload.

Copy Text

```
Plugin.setup(fn: _Setup) -> _Setup
```

### [Plugin.initializer](#plugin-initializer)Copy Anchor Link

The declared setup callback, if any.

Copy Text

```
Plugin.initializer: Setup | None
```

### [Plugin.tools](#plugin-tools)Copy Anchor Link

Tool declarations in registration order.

Copy Text

```
Plugin.tools: tuple[Tool, ...]
```

### [Plugin.subscriptions](#plugin-subscriptions)Copy Anchor Link

Hook subscriptions in registration order.

Copy Text

```
Plugin.subscriptions: tuple[Subscription, ...]
```

### [Plugin.tool](#plugin-tool)Copy Anchor Link

Declare a tool. The toolset defaults to the plugin ID. Keep an existing toolset name to preserve user selections. The display icon and environment names describe the tool; only `available` controls listing. Hermes supplies the first `ToolCall`.

`default_platforms` names the platforms where the tool starts enabled until the user saves a choice in `hermes tools`. A toolset is limited this way only when each of its tools names platforms; without it the tool starts enabled everywhere.

Copy Text

```
Plugin.tool(fn: _F, *, available: Callable[[], bool] | Callable[[Services], bool] | None = None, toolset: str | None = None, summary: str = '', emoji: str = '', requires_env: tuple[str, ...] = (), default_platforms: Sequence[str] | None = None) -> _F
Plugin.tool(*, available: Callable[[], bool] | Callable[[Services], bool] | None = None, toolset: str | None = None, summary: str = '', emoji: str = '', requires_env: tuple[str, ...] = (), default_platforms: Sequence[str] | None = None) -> Callable[[_F], _F]
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

### [Plugin.on](#plugin-on)Copy Anchor Link

Subscribe to a domain event. A held response waits for the output transforms before delivery.

Copy Text

```
Plugin.on(event: OutputHook, *, hold_stream: bool = False) -> Callable[[_Output], _Output]
Plugin.on(event: Hook[_Event, _Answer]) -> Callable[[Handler[_Event, _Answer]], Handler[_Event, _Answer]]
```

See [`OutputHook`](/docs/developer-guide/plugins/sdk/hook-types#output-hook), [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook).

### [Plugin.wrappers](#plugin-wrappers)Copy Anchor Link

Declared middleware in registration order.

Copy Text

```
Plugin.wrappers: tuple[Wrapper, ...]
```

### [Plugin.middleware](#plugin-middleware)Copy Anchor Link

Rewrite a request or wrap execution with a synchronous handler.

Copy Text

```
Plugin.middleware(target: Middleware[_F]) -> Callable[[_F], _F]
```

See [`Middleware`](/docs/developer-guide/plugins/sdk/middleware#middleware).

### [Plugin.owns](#plugin-owns)Copy Anchor Link

Whether this callback is already part of the declaration.

Copy Text

```
Plugin.owns(callback: Callable[..., object]) -> bool
```

### [Plugin.declarations](#plugin-declarations)Copy Anchor Link

Names to publish with the package, independent of current availability.

Copy Text

```
Plugin.declarations() -> dict[str, list[str]]
```

## [ToolCall](#tool-call)Copy Anchor Link

The calling chat and its optional task. A task can change within one chat.

Outside a chat the session ID is empty. Without a task, `task_id` is `None`. `conversation_id` stays the same when compression moves a chat to a new session ID. `user_task` is the user's request the agent is working on. Each is `None` when the caller gave none.

`from hermes_sdk import ToolCall`

Copy Text

```
@dataclass(frozen=True, slots=True)
class ToolCall:
    session_id: str
    task_id: str | None = None
    conversation_id: str | None = field(default=None, kw_only=True)
    user_task: str | None = field(default=None, kw_only=True)
```

### [ToolCall.services](#tool-call-services)Copy Anchor Link

The serving profile's services. Raises `RuntimeError` when none are bound.

Copy Text

```
ToolCall.services: Services
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

### [ToolCall.session](#tool-call-session)Copy Anchor Link

The chat behind this call. Raises `RuntimeError` when there is none.

Copy Text

```
ToolCall.session: SessionService
```

See [`SessionService`](/docs/developer-guide/plugins/sdk/services#session-service).

### [ToolCall.interrupted](#tool-call-interrupted)Copy Anchor Link

Whether the caller has requested this tool to stop.

Copy Text

```
ToolCall.interrupted: bool
```

## [ToolError](#tool-error)Copy Anchor Link

Report an expected failure to the model. `details` adds JSON fields beside `error`.

`from hermes_sdk import ToolError`

Copy Text

```
ToolError(message: str, details: Mapping[str, str | int | float | bool | None] = (lambda: MappingProxyType({}))())
```

## [ToolParams](#tool-params)Copy Anchor Link

Group the model's inputs in one strict object. Field aliases are the public argument names.

`from hermes_sdk import ToolParams`

Copy Text

```
class ToolParams(BaseModel):
    model_config = ConfigDict(strict=True, extra='forbid', allow_inf_nan=False, validate_default=True)
```

## [Types in plugin signatures](#types-in-plugin-signatures)Copy Anchor Link

These local type names describe callbacks and declarations. They are not imports from `hermes_sdk`.

Copy Text

```
OutputHandler = Callable[[HookContext, ModelOutput], str | None]
_F = TypeVar('_F', bound=Callable[..., object])
ModelFactory = Callable[[ModelServices], 'ProviderProfile | ModelProvider']
ProviderFactory = Callable[[Services], 'Provider']
SpeechFactory = Callable[[Services], 'TTSProvider | TranscriptionProvider']
Setup = Callable[[SetupContext], Callable[[], None] | None]
_Setup = TypeVar('_Setup', bound=Setup)
_Output = TypeVar('_Output', bound=OutputHandler)
_Idle = TypeVar('_Idle', bound=IdleHandler)
_Event = TypeVar('_Event')
_Answer = TypeVar('_Answer')
Handler = Callable[[HookContext, _Event], _Answer]
RpcHandler = Callable[[RpcContext, Mapping[str, object]], object]
_SHORT_OPTION = re.compile('-[A-Za-z]')
_HOST_SHORT_OPTIONS = frozenset({'-h', '-p', '-c', '-r'})
_HOST_OPTIONS = _HOST_SHORT_OPTIONS | {'--help', '--profile', '--continue', '--resume'}
CliScalar = str | int | float | bool
CliValue = CliScalar | tuple[CliScalar, ...] | None
CliStyle = Literal['info', 'success', 'warning', 'error', 'header']
SlashHandler = Callable[[CommandContext, str], str | None | Awaitable[str | None]]
CliHandler = Callable[[CliContext, Mapping[str, CliValue]], str | CliResult | None]
IdleHandler = Callable[[Services, 'IdleTaskRun'], str | None]
Extension = SlashCommand | CliCommand | Skill | AuxiliaryTask | Rpc | LocaleDir | IdleTask
_GATEWAY_ADAPTER_EXPORTS = frozenset({'ApprovalCard', 'Attachment', 'Authorized', 'ButtonPress', 'ChatInfo', 'ClarifyCard', 'DeleteTransport', 'Dispatch', 'EditTransport', 'HomeChat', 'Inbound', 'IntakeAllowed', 'Media', 'Outbound', 'PlatformAdapter', 'PlatformSettings', 'ProcessingTransport', 'Receipt', 'ReportFailure', 'ReportStatus', 'ResumeTransport', 'RouteRequest', 'RouteResponse', 'TypingTransport', 'VoiceTransport'})
_PLUGIN_ADAPTER_EXPORTS = frozenset({'PluginAdapter', 'CardAdapter'})
_ENV_NAME = re.compile('[A-Z][A-Z0-9_]*')
_ENV_FIELDS = ('home_channel_env', 'allowed_users_env', 'allow_all_env', 'allow_bots_env', 'group_allowed_chats_env', 'dm_policy_env', 'group_policy_env')
_CALLBACK_FIELDS = ('available', 'create', 'configured', 'seed', 'credential', 'standalone_send', 'parse_target', 'target_ref_syntax', 'config_connected', 'binds_port', 'setup')
ButtonHandler = Callable[[Services, 'ButtonPress'], str | None | Awaitable[str | None]]
RouteHandler = Callable[[Services, 'RouteRequest'], 'RouteResponse | Awaitable[RouteResponse]']
HttpMethod = Literal['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
_PREFIX = re.compile('[a-z][a-z0-9-]{3,15}')
_PATH = re.compile('(?:/[A-Za-z0-9._~-]+|/\\{[a-z_][a-z0-9_]*\\})+')
_TELEGRAM_DATA_BYTES = 64
Provider = BrowserProvider | BrowserPageBackend | ModelProvider | ImageGenProvider | TTSProvider | TerminalEnvironmentProvider | TranscriptionProvider | VideoGenProvider | ProviderProfile | ContextEngine | ContextReferenceProvider | DelegationProvider | WebSearchProvider | SecretSource | ComputerUseProvider
_remote_interrupt: Callable[[], bool] | None = None
```

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/plugin.md)
