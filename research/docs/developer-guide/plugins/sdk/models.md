# Model providers and CLI logins

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/models

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [DEFAULT\_OAUTH\_TIMEOUT\_SECONDS](#default-oauth-timeout-seconds)Copy Anchor Link

`from hermes_sdk.models import DEFAULT_OAUTH_TIMEOUT_SECONDS`

Copy Text

```
DEFAULT_OAUTH_TIMEOUT_SECONDS = 600.0
```

## [POOL\_SOURCE](#pool-source)Copy Anchor Link

`from hermes_sdk.models import POOL_SOURCE`

Copy Text

```
POOL_SOURCE = 'manual:loopback_pkce'
```

## [AccountUsage](#account-usage)Copy Anchor Link

A provider account's limits as its usage endpoint reports them, without credentials or the raw reply.

`unavailable_reason` names why no limits could be read for a signed-in account. `model_shares` pairs a model with its share of the usage so far: parts of one allowance, not limits per model.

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
    model_shares: tuple[tuple[str, float], ...] = (),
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

## [AuthError](#auth-error)Copy Anchor Link

Structured auth error with UX mapping hints.

`from hermes_sdk.models import AuthError`

Copy Text

```
AuthError(message: str, *, provider: str = '', code: Optional[str] = None, relogin_required: bool = False, retry_after: Optional[float] = None, retryable: Optional[bool] = None)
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
class ClientOptions(TypedDict, total=False):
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

## [CostBreakdown](#cost-breakdown)Copy Anchor Link

What each kind of token cost in US dollars, for the kinds the call used.

Reasoning tokens are billed as `output`. `request` is a flat fee per call.

`from hermes_sdk.models import CostBreakdown`

Copy Text

```
class CostBreakdown(TypedDict, total=False):
    input: float
    output: float
    cache_read: float
    cache_write: float
    request: float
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

A picker for another route than the main one passes that route as `current_*`, so its endpoint and model are listed too. An empty value keeps the profile's own, but `model.base_url` is never paired with another provider: `custom` without a URL is the custom endpoint the profile configures, if any. Hermes never calls `current_base_url`: an endpoint the profile does not configure lists only `current_model`.

Copy Text

```
ModelFacts.providers(*, current_provider: str = '', current_model: str = '', current_base_url: str = '') -> tuple[ProviderRow, ...]
```

See [`ProviderRow`](/docs/developer-guide/plugins/sdk/models#provider-row).

### [ModelFacts.models](#model-facts-models)Copy Anchor Link

The models Hermes lists for _provider_ (the catalog's, or the endpoint's when it lists them).

`current_model` and `current_base_url` describe a route on _provider_ that is not the main one. Hermes never calls `current_base_url`.

Copy Text

```
ModelFacts.models(provider: str, *, current_model: str = '', current_base_url: str = '') -> tuple[str, ...]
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

### [ModelFacts.normalize\_provider](#model-facts-normalize-provider)Copy Anchor Link

The provider id Hermes uses for _name_ (`claude` is `anthropic`); a name without an alias is lowercased.

A custom endpoint the profile configures under _name_ keeps that name.

Copy Text

```
ModelFacts.normalize_provider(name: str) -> str
```

### [ModelFacts.service\_tier](#model-facts-service-tier)Copy Anchor Link

The speed tier _tier_ names (`normal`, `fast` or `ultrafast`) if _model_ on _provider_ offers it.

None when the route does not offer it; `ValueError` for a word that is no tier. A provider may still refuse `ultrafast` to an account without it. `base_url` is the endpoint of a route that names its own; _provider_ may then be empty.

Copy Text

```
ModelFacts.service_tier(provider: str, model: str, tier: str, *, base_url: str | None = None) -> str | None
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

`base_url` is the endpoint Hermes calls for them, without credentials, query or fragment. It is empty when Hermes cannot name it for certain: `auto`, a provider without an HTTP endpoint, or one whose endpoint depends on the sign-in or key. Do not send a key to a guess instead.

`from hermes_sdk.models import ModelRoute`

Copy Text

```
ModelRoute(provider: str, model: str, base_url: str = '')
```

## [OAuthLoginCancelled](#oauth-login-cancelled)Copy Anchor Link

Neutral retryable cancellation when the user declines OAuth consent (`error=access_denied`).

`from hermes_sdk.models import OAuthLoginCancelled`

Copy Text

```
class OAuthLoginCancelled(AuthError): ...
```

See [`AuthError`](/docs/developer-guide/plugins/sdk/models#auth-error).

## [OAuthPKCEConfig](#oauth-pkceconfig)Copy Anchor Link

Public-client OAuth metadata for one provider. No client secret — PKCE is the proof.

`from hermes_sdk.models import OAuthPKCEConfig`

Copy Text

```
OAuthPKCEConfig(
    client_id: str,
    authorize_url: str,
    token_url: str,
    scopes: tuple[str, ...] = (),
    redirect_port: int = 0,
    redirect_path: str = '/callback',
    audience: Optional[str] = None,
    extra_authorize_params: Mapping[str, str] = dict(),
    extra_token_params: Mapping[str, str] = dict(),
    allowed_hosts: tuple[str, ...] = (),
    timeout_seconds: float = DEFAULT_OAUTH_TIMEOUT_SECONDS,
    label: str = '',
    token_request: Optional[Callable[[dict[str, str]], Mapping[str, Any]]] = None,
    scope_separator: str = ' ',
    redirect_host: str = '127.0.0.1',
    oidc_nonce: bool = False,
    allow_manual_callback_paste: bool = True,
    subject_extra_keys: tuple[str, ...] = ('sub',),
    redirect_tls: bool = False,
)
```

See [`DEFAULT_OAUTH_TIMEOUT_SECONDS`](/docs/developer-guide/plugins/sdk/models#default-oauth-timeout-seconds).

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

`sign_in` is True for a provider reached through an account sign-in (OAuth) instead of an API key; `anthropic` takes either and is False. `model_count` is how many models Hermes lists for it.

`from hermes_sdk.models import ProviderRow`

Copy Text

```
ProviderRow(
    id: str,
    label: str,
    custom: bool = False,
    base_url: str = '',
    sign_in: bool = False,
    model_count: int = 0,
)
```

## [ReasoningEffort](#reasoning-effort)Copy Anchor Link

Every reasoning level Hermes accepts in config and routes, weakest first. `ModelFacts.efforts` lists the ones a model takes; `clamp_effort` maps a level onto the ones an endpoint accepts.

`from hermes_sdk.models import ReasoningEffort`

Copy Text

```
ReasoningEffort = Literal['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'ultra', 'persistent']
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

## [UnscopedSecretError](#unscoped-secret-error)Copy Anchor Link

A secret was read in multiplex mode with no scope installed.

`from hermes_sdk.models import UnscopedSecretError`

Copy Text

```
UnscopedSecretError(secret_name: str = '', developer_detail: str = '')
```

## [UsageCost](#usage-cost)Copy Anchor Link

The price of one model call: Hermes' own, or the one a `ModelProvider.usage_cost` hook returns.

`amount_usd` is None when the price is unknown; `included` is a subscription route with no per-call invoice. `label` is the text Hermes shows (`~$0.0046`, `included`, `n/a`). `notes` say what the amount is not (`not subscription invoice`). `breakdown` adds up to `amount_usd` when Hermes priced the call by token kind; it is absent when only a total, or no price, is known.

`from hermes_sdk.models import UsageCost`

Copy Text

```
class UsageCost(TypedDict):
    amount_usd: float | None
    status: Literal['actual', 'estimated', 'included', 'unknown']
    label: str
    notes: NotRequired[tuple[str, ...]]
    breakdown: NotRequired[CostBreakdown]
```

See [`CostBreakdown`](/docs/developer-guide/plugins/sdk/models#cost-breakdown).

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

## [clamp\_effort](#clamp_effort)Copy Anchor Link

Clamp a requested reasoning effort onto a wire's supported levels.

`from hermes_sdk.models import clamp_effort`

Copy Text

```
clamp_effort(effort: Optional[str], supported: Optional[Sequence[str]], overrides: Optional[dict[str, str]] = None) -> Optional[str]
```

## [default\_httpx\_verify](#default_httpx_verify)Copy Anchor Link

`from hermes_sdk.models import default_httpx_verify`

Copy Text

```
default_httpx_verify = _default_verify
```

## [format\_cost\_label](#format_cost_label)Copy Anchor Link

Cost display label: zero → "$0.00"; sub-cent → "$0.0046" (4 dp, or "$<0.0001" when it rounds to 0.0000 so the label never reads as zero); else "~$1.23". Shared by per-response labels and insights cost buckets.

`from hermes_sdk.models import format_cost_label`

Copy Text

```
format_cost_label(amount: Decimal) -> str
```

## [is\_sibling\_cache\_scope](#is_sibling_cache_scope)Copy Anchor Link

True when _scope_ is the one a parent's children share (`sibling_cache_scope`).

`from hermes_sdk.models import is_sibling_cache_scope`

Copy Text

```
is_sibling_cache_scope(scope: Any) -> bool
```

## [login](#login)Copy Anchor Link

Run the browser Authorization-Code + PKCE flow; returns the pool fields for the new grant.

`from hermes_sdk.models import login`

Copy Text

```
login(provider: str, cfg: OAuthPKCEConfig, *, open_browser: bool = True, manual_callback_reader: Optional[Callable[[], Optional[str]]] = None, force_consent: bool = False) -> dict[str, Any]
```

See [`OAuthPKCEConfig`](/docs/developer-guide/plugins/sdk/models#oauth-pkceconfig).

## [make\_user\_dir](#make_user_dir)Copy Anchor Link

`Path.mkdir` (same arguments and defaults) that keeps an elevated Windows creation usable by the same user unelevated.

`from hermes_sdk.models import make_user_dir`

Copy Text

```
make_user_dir(path: str | Path, mode: int = 511, *, parents: bool = False, exist_ok: bool = False, elevated: bool | None = None) -> Path
```

## [normalize\_type\_array](#normalize_type_array)Copy Anchor Link

`from hermes_sdk.models import normalize_type_array`

Copy Text

```
normalize_type_array = _normalize_type_array
```

## [parse\_exact\_service\_tier](#parse_exact_service_tier)Copy Anchor Link

Strict `parse_service_tier` for an explicit client pick: `""` pins normal, an unknown word raises `ValueError` instead of silently reading as normal.

`from hermes_sdk.models import parse_exact_service_tier`

Copy Text

```
parse_exact_service_tier(raw: Any) -> str
```

## [parse\_reasoning\_effort](#parse_reasoning_effort)Copy Anchor Link

Parse a reasoning effort level into a config dict.

`from hermes_sdk.models import parse_reasoning_effort`

Copy Text

```
parse_reasoning_effort(effort) -> dict | None
```

## [parse\_retry\_after\_seconds](#parse_retry_after_seconds)Copy Anchor Link

Parse a `Retry-After` value (numeric / HTTP-date) or a headers mapping (both casings tried) into seconds, clamped at 0.0; None when absent / unparseable.

`from hermes_sdk.models import parse_retry_after_seconds`

Copy Text

```
parse_retry_after_seconds(value_or_headers: Any) -> Optional[float]
```

## [provider\_http\_client](#provider_http_client)Copy Anchor Link

A new HTTP client for a provider endpoint, with the proxy and TLS settings Hermes' own calls use.

Applies the `ssl_ca_cert` and `ssl_verify` of the custom provider configured at _base\_url_. It has no read timeout, for streamed replies; pass `timeout=` to a request that needs one. Close it after use.

`from hermes_sdk.models import provider_http_client`

Copy Text

```
provider_http_client(base_url: str) -> httpx.Client
```

## [read\_streaming\_error\_body](#read_streaming_error_body)Copy Anchor Link

Read a non-OK streaming body with a byte cap and a hard deadline.

`from hermes_sdk.models import read_streaming_error_body`

Copy Text

```
read_streaming_error_body(response: httpx.Response, *, max_bytes: int = DEFAULT_ERROR_BODY_MAX_BYTES, timeout_s: float = DEFAULT_ERROR_BODY_TIMEOUT_S) -> str
```

## [start\_pkce\_session](#start_pkce_session)Copy Anchor Link

Bind the loopback callback server and construct the PKCE authorize URL for in-app/Desktop flows.

`from hermes_sdk.models import start_pkce_session`

Copy Text

```
start_pkce_session(provider: str, cfg: OAuthPKCEConfig, *, force_consent: bool = False) -> PKCELoopbackSession
```

See [`OAuthPKCEConfig`](/docs/developer-guide/plugins/sdk/models#oauth-pkceconfig).

## [strip\_nullable\_unions](#strip_nullable_unions)Copy Anchor Link

Collapse `anyOf`/`oneOf` nullable unions (MCP/Pydantic optional fields) to the single non-null branch: Anthropic rejects the null branch and optionality already lives in the parent's `required`. Only when a null branch was dropped AND exactly one non-null branch survives. `keep_nullable_hint` sets `nullable: true` for runtime `"null"` → `None` coercion.

`from hermes_sdk.models import strip_nullable_unions`

Copy Text

```
strip_nullable_unions(schema: Any, *, keep_nullable_hint: bool = True) -> Any
```

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/models.md)
