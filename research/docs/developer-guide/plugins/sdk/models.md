# Model providers and CLI logins

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/models

Copy MarkdownOpen in AI

Unreleased

No minimum Hermes Agent version has been announced.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [AccountUsage](#account-usage)Copy Anchor Link

A provider account's limits as its usage endpoint reports them, without credentials or the raw reply.

`unavailable_reason` names why no limits could be read for a signed-in account.

`from hermes_sdk.models import AccountUsage`

Copy Text

```
AccountUsage(
    provider: str,
    title: str,
    fetched_at: float,
    plan: str = '',
    windows: tuple[UsageWindow, ...] = (),
    details: tuple[str, ...] = (),
    unavailable_reason: str = '',
)
```

See [`UsageWindow`](/docs/developer-guide/plugins/sdk/models#usage-window).

## [AcpOptions](#acp-options)Copy Anchor Link

Options for the host's Agent Client Protocol subprocess.

`from hermes_sdk.models import AcpOptions`

Copy Text

```
AcpOptions(env: Mapping[str, str] = dict(), select_model: bool = True, timeout: float | None = None)
```

## [ApiEndpoint](#api-endpoint)Copy Anchor Link

An OpenAI-compatible endpoint. The host resolves credentials from the named keys.

`from hermes_sdk.models import ApiEndpoint`

Copy Text

```
ApiEndpoint(base_url: str, env_vars: tuple[str, ...])
```

## [AsyncCompletions](#async-completions)Copy Anchor Link

Completions that serve both kinds of caller: Hermes calls `create` from synchronous code and awaits `acreate` from asynchronous code, so neither has to inspect its caller. `acreate(stream=True)` returns an async iterator of chunks.

`from hermes_sdk.models import AsyncCompletions`

Copy Text

```
class AsyncCompletions(Completions, Protocol): ...
```

See [`Completions`](/docs/developer-guide/plugins/sdk/models#completions).

### [AsyncCompletions.create](#async-completions-create)Copy Anchor Link

Send one chat completion request.

Copy Text

```
AsyncCompletions.create(**kwargs: object) -> object
```

### [AsyncCompletions.acreate](#async-completions-acreate)Copy Anchor Link

Send one chat completion request without blocking the event loop.

Copy Text

```
AsyncCompletions.acreate(**kwargs: object) -> object
```

## [CallUsage](#call-usage)Copy Anchor Link

The tokens one model call used, as Hermes counted them for pricing.

`input_tokens` excludes cached reads and writes. `reported` is the usage object the provider's reply carried, as plain data (a client may add its own fields there, such as a native cost).

`from hermes_sdk.models import CallUsage`

Copy Text

```
CallUsage(
    input_tokens: int = 0,
    output_tokens: int = 0,
    cache_read_tokens: int = 0,
    cache_write_tokens: int = 0,
    reasoning_tokens: int = 0,
    reported: Mapping[str, object] = (lambda: MappingProxyType({}))(),
)
```

## [ClientFactory](#client-factory)Copy Anchor Link

Builds a `ProcessClient` for an `ExternalProcess`.

`from hermes_sdk.models import ClientFactory`

Copy Text

```
class ClientFactory(Protocol): ...
```

### [ClientFactory.**call**](#client-factory-call)Copy Anchor Link

Build a client. Hermes supplies only the options that apply.

Copy Text

```
ClientFactory.__call__(**kwargs: Unpack[ClientOptions]) -> ProcessClient
```

See [`ClientOptions`](/docs/developer-guide/plugins/sdk/models#client-options), [`ProcessClient`](/docs/developer-guide/plugins/sdk/models#process-client).

## [ClientOptions](#client-options)Copy Anchor Link

Keyword arguments Hermes can pass to a client factory.

`from hermes_sdk.models import ClientOptions`

Copy Text

```
class ClientOptions(TypedDict):
    api_key: str | None
    base_url: str | None
    default_headers: dict[str, str] | None
    command: str | None
    args: list[str] | None
    acp_command: str | None
    acp_args: list[str] | None
    acp_cwd: str | None
    env: dict[str, str]
```

## [Completions](#completions)Copy Anchor Link

`client.chat.completions` of a process client. `create(stream=True)` returns an iterator of chunks.

`from hermes_sdk.models import Completions`

Copy Text

```
class Completions(Protocol): ...
```

### [Completions.create](#completions-create)Copy Anchor Link

Send one chat completion request.

Copy Text

```
Completions.create(**kwargs: object) -> object
```

## [ExternalLogin](#external-login)Copy Anchor Link

Account metadata only. The login reference stays in the pool.

`from hermes_sdk.models import ExternalLogin`

Copy Text

```
ExternalLogin(
    id: str,
    label: str,
    kind: str,
    state: LoginState,
    reset_at: float | None,
    login_dir: str,
)
```

See [`LoginState`](/docs/developer-guide/plugins/sdk/models#login-state).

## [ExternalLogins](#external-logins)Copy Anchor Link

The pooled logins of one registered `external_process` provider in the active profile.

`from hermes_sdk.models import ExternalLogins`

Copy Text

```
ExternalLogins(provider: str)
```

### [ExternalLogins.logins](#external-logins-logins)Copy Anchor Link

Every pooled login with its current state.

Copy Text

```
ExternalLogins.logins() -> tuple[ExternalLogin, ...]
```

See [`ExternalLogin`](/docs/developer-guide/plugins/sdk/models#external-login).

### [ExternalLogins.find](#external-logins-find)Copy Anchor Link

Return the login with this ID, or `None`.

Copy Text

```
ExternalLogins.find(login_id: str) -> ExternalLogin | None
```

See [`ExternalLogin`](/docs/developer-guide/plugins/sdk/models#external-login).

### [ExternalLogins.add](#external-logins-add)Copy Anchor Link

Add a login the CLI already holds. `priority` sets its place in the rotation.

Copy Text

```
ExternalLogins.add(reference: str, *, label: str, kind: str, login_dir: str = '', priority: int | None = None) -> ExternalLogin
```

See [`ExternalLogin`](/docs/developer-guide/plugins/sdk/models#external-login).

### [ExternalLogins.sign\_out](#external-logins-sign-out)Copy Anchor Link

Take a login out of rotation until it is reinstated, as a request on a signed-out login does.

Copy Text

```
ExternalLogins.sign_out(login_id: str, message: str) -> None
```

### [ExternalLogins.reinstate](#external-logins-reinstate)Copy Anchor Link

Return a login to rotation. `False` when the ID is unknown.

Copy Text

```
ExternalLogins.reinstate(login_id: str) -> bool
```

### [ExternalLogins.record\_login\_dir](#external-logins-record-login-dir)Copy Anchor Link

Save the CLI's config folder for a login. `False` when the ID is unknown.

Copy Text

```
ExternalLogins.record_login_dir(login_id: str, login_dir: str) -> bool
```

## [ExternalProcess](#external-process)Copy Anchor Link

A CLI transport. Command and argument overrides are resolved by the host at launch.

`from hermes_sdk.models import ExternalProcess`

Copy Text

```
ExternalProcess(
    command: str,
    args: tuple[str, ...] = (),
    command_env_vars: tuple[str, ...] = (),
    args_env_var: str = '',
    login_args: tuple[str, ...] = (),
    login_dir_env_var: str = '',
    auth_handler: Callable[[str, Namespace], bool] | None = None,
    client: ClientFactory | None = None,
    keep_env: tuple[str, ...] = (),
    acp: AcpOptions | None = None,
)
```

See [`ClientFactory`](/docs/developer-guide/plugins/sdk/models#client-factory), [`AcpOptions`](/docs/developer-guide/plugins/sdk/models#acp-options).

## [LoginState](#login-state)Copy Anchor Link

Whether a pooled login is in use, ready, rate limited or signed out.

`from hermes_sdk.models import LoginState`

Copy Text

```
LoginState = Literal['active', 'ready', 'rate_limited', 'signed_out']
```

## [ModelFacts](#model-facts)Copy Anchor Link

What Hermes knows about models in this profile, for a plugin's own pickers and checks.

Every answer is read now and never includes a credential.

`from hermes_sdk.models import ModelFacts`

Copy Text

```
class ModelFacts(Protocol): ...
```

### [ModelFacts.providers](#model-facts-providers)Copy Anchor Link

The providers `hermes model` offers in this profile.

Copy Text

```
ModelFacts.providers() -> tuple[ProviderRow, ...]
```

See [`ProviderRow`](/docs/developer-guide/plugins/sdk/models#provider-row).

### [ModelFacts.models](#model-facts-models)Copy Anchor Link

The models Hermes lists for _provider_ (the catalog's, or the endpoint's when it lists them).

Copy Text

```
ModelFacts.models(provider: str) -> tuple[str, ...]
```

### [ModelFacts.efforts](#model-facts-efforts)Copy Anchor Link

The reasoning levels _model_ takes on _provider_ (empty: none, or unknown).

Copy Text

```
ModelFacts.efforts(provider: str, model: str) -> tuple[str, ...]
```

### [ModelFacts.known](#model-facts-known)Copy Anchor Link

Whether _provider_ names a provider or custom endpoint Hermes can resolve.

Copy Text

```
ModelFacts.known(provider: str) -> bool
```

### [ModelFacts.route](#model-facts-route)Copy Anchor Link

The profile's main provider and model.

Copy Text

```
ModelFacts.route() -> ModelRoute
```

See [`ModelRoute`](/docs/developer-guide/plugins/sdk/models#model-route).

### [ModelFacts.account\_usage](#model-facts-account-usage)Copy Anchor Link

Read _provider_'s account limits with the profile's sign-in, without refreshing or rotating it.

None when the provider reports no limits or no sign-in is present.

Copy Text

```
ModelFacts.account_usage(provider: str) -> AccountUsage | None
```

See [`AccountUsage`](/docs/developer-guide/plugins/sdk/models#account-usage).

## [ModelRoute](#model-route)Copy Anchor Link

The provider and model the profile's conversations use, as config.yaml has them now.

`from hermes_sdk.models import ModelRoute`

Copy Text

```
ModelRoute(provider: str, model: str)
```

## [ProcessClient](#process-client)Copy Anchor Link

The client an `ExternalProcess` factory returns.

`from hermes_sdk.models import ProcessClient`

Copy Text

```
class ProcessClient(Protocol): ...
```

### [ProcessClient.chat](#process-client-chat)Copy Anchor Link

The object that holds `completions`.

Copy Text

```
ProcessClient.chat: Chat
```

### [ProcessClient.close](#process-client-close)Copy Anchor Link

Release the client's process and connections.

Copy Text

```
ProcessClient.close() -> None
```

## [ProviderRow](#provider-row)Copy Anchor Link

A model provider the profile can use now: Hermes' own or a plugin's with credentials present, or a custom endpoint (`custom` True, `base_url` set without credentials, query or fragment).

`from hermes_sdk.models import ProviderRow`

Copy Text

```
ProviderRow(
    id: str,
    label: str,
    custom: bool = False,
    base_url: str = '',
)
```

## [RequestContext](#request-context)Copy Anchor Link

The request a `ModelProvider.request_options` hook adds fields to.

`effort` is the reasoning level asked for (`none` when reasoning is off, None when unset), as configured. `auxiliary` is a side task (titles, compression summaries) rather than the conversation; `delegated_child` is a subagent's turn, sharing its parent's prompt cache.

`from hermes_sdk.models import RequestContext`

Copy Text

```
RequestContext(
    model: str,
    effort: str | None = None,
    auxiliary: bool = False,
    delegated_child: bool = False,
)
```

## [UsageCost](#usage-cost)Copy Anchor Link

The price of one model call: Hermes' own, or the one a `ModelProvider.usage_cost` hook returns.

`amount_usd` is None when the price is unknown; `included` is a subscription route with no per-call invoice. `label` is the text Hermes shows (`~$0.0046`, `included`, `n/a`). `notes` say what the amount is not (`not subscription invoice`).

`from hermes_sdk.models import UsageCost`

Copy Text

```
class UsageCost(TypedDict):
    amount_usd: float | None
    status: Literal['actual', 'estimated', 'included', 'unknown']
    label: str
    notes: NotRequired[tuple[str, ...]]
```

## [UsageWindow](#usage-window)Copy Anchor Link

One limit of a provider account. `scope` `model` caps one model family, never the account.

`from hermes_sdk.models import UsageWindow`

Copy Text

```
UsageWindow(
    label: str,
    used_percent: float | None = None,
    reset_at: float | None = None,
    detail: str = '',
    scope: Literal['account', 'model'] = 'account',
)
```

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/models.md)
