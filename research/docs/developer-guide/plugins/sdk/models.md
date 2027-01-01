# Model providers and CLI logins

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/models

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## DEFAULT\_OAUTH\_TIMEOUT\_SECONDS

`from hermes_sdk.models import DEFAULT_OAUTH_TIMEOUT_SECONDS`

```
DEFAULT_OAUTH_TIMEOUT_SECONDS = 600.0
```

## POOL\_SOURCE

`from hermes_sdk.models import POOL_SOURCE`

```
POOL_SOURCE = 'manual:loopback_pkce'
```

## AccountUsage

A provider account's limits as its usage endpoint reports them, without credentials or the raw reply.

`unavailable_reason` names why no limits could be read for a signed-in account. `model_shares` pairs a model with its share of the usage so far: parts of one allowance, not limits per model.

`from hermes_sdk.models import AccountUsage`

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

## AcpOptions

Options for the host's Agent Client Protocol subprocess.

`from hermes_sdk.models import AcpOptions`

```
AcpOptions(env: Mapping[str, str] = dict(), select_model: bool = True, timeout: float | None = None)
```

## ApiEndpoint

An OpenAI-compatible endpoint. The host resolves credentials from the named keys.

`from hermes_sdk.models import ApiEndpoint`

```
ApiEndpoint(base_url: str, env_vars: tuple[str, ...])
```

## AsyncCompletions

Completions that serve both kinds of caller: Hermes calls `create` from synchronous code and awaits `acreate` from asynchronous code, so neither has to inspect its caller. `acreate(stream=True)` returns an async iterator of chunks.

`from hermes_sdk.models import AsyncCompletions`

```
class AsyncCompletions(Completions, Protocol): ...
```

See [`Completions`](/docs/developer-guide/plugins/sdk/models#completions).

### AsyncCompletions.create

Send one chat completion request.

```
AsyncCompletions.create(**kwargs: object) -> object
```

### AsyncCompletions.acreate

Send one chat completion request without blocking the event loop.

```
AsyncCompletions.acreate(**kwargs: object) -> object
```

## AuthError

Structured auth error with UX mapping hints.

`from hermes_sdk.models import AuthError`

```
AuthError(message: str, *, provider: str = '', code: Optional[str] = None, relogin_required: bool = False, retry_after: Optional[float] = None, retryable: Optional[bool] = None)
```

## CallUsage

The tokens one model call used, as Hermes counted them for pricing.

`input_tokens` excludes cached reads and writes. `reported` is the usage object the provider's reply carried, as plain data (a client may add its own fields there, such as a native cost).

`from hermes_sdk.models import CallUsage`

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

## ClientFactory

Builds a `ProcessClient` for an `ExternalProcess`.

`from hermes_sdk.models import ClientFactory`

```
class ClientFactory(Protocol): ...
```

### ClientFactory.**call**

Build a client. Hermes supplies only the options that apply.

```
ClientFactory.__call__(**kwargs: Unpack[ClientOptions]) -> ProcessClient
```

See [`ClientOptions`](/docs/developer-guide/plugins/sdk/models#client-options), [`ProcessClient`](/docs/developer-guide/plugins/sdk/models#process-client).

## ClientOptions

Keyword arguments Hermes can pass to a client factory.

`from hermes_sdk.models import ClientOptions`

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

## Completions

`client.chat.completions` of a process client. `create(stream=True)` returns an iterator of chunks.

`from hermes_sdk.models import Completions`

```
class Completions(Protocol): ...
```

### Completions.create

Send one chat completion request.

```
Completions.create(**kwargs: object) -> object
```

## CostBreakdown

What each kind of token cost in US dollars, for the kinds the call used.

Reasoning tokens are billed as `output`. `request` is a flat fee per call.

`from hermes_sdk.models import CostBreakdown`

```
class CostBreakdown(TypedDict, total=False):
    input: float
    output: float
    cache_read: float
    cache_write: float
    request: float
```

## ExternalLogin

Account metadata only. The login reference stays in the pool.

`from hermes_sdk.models import ExternalLogin`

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

## ExternalLogins

The pooled logins of one registered `external_process` provider in the active profile.

`from hermes_sdk.models import ExternalLogins`

```
ExternalLogins(provider: str)
```

### ExternalLogins.logins

Every pooled login with its current state, without those saved by another plugin package.

```
ExternalLogins.logins() -> tuple[ExternalLogin, ...]
```

See [`ExternalLogin`](/docs/developer-guide/plugins/sdk/models#external-login).

### ExternalLogins.find

Return the login with this ID, or `None`.

```
ExternalLogins.find(login_id: str) -> ExternalLogin | None
```

See [`ExternalLogin`](/docs/developer-guide/plugins/sdk/models#external-login).

### ExternalLogins.add

Add a login the CLI already holds. `priority` sets its place in the rotation.

```
ExternalLogins.add(reference: str, *, label: str, kind: str, login_dir: str = '', priority: int | None = None) -> ExternalLogin
```

See [`ExternalLogin`](/docs/developer-guide/plugins/sdk/models#external-login).

### ExternalLogins.sign\_out

Take a login out of rotation until it is reinstated, as a request on a signed-out login does.

```
ExternalLogins.sign_out(login_id: str, message: str) -> None
```

### ExternalLogins.reinstate

Return a login to rotation. `False` when the ID is unknown.

```
ExternalLogins.reinstate(login_id: str) -> bool
```

### ExternalLogins.record\_login\_dir

Save the CLI's config folder for a login. `False` when the ID is unknown.

```
ExternalLogins.record_login_dir(login_id: str, login_dir: str) -> bool
```

## ExternalProcess

A CLI transport. Command and argument overrides are resolved by the host at launch.

`from hermes_sdk.models import ExternalProcess`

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

## LoginState

Whether a pooled login is in use, ready, rate limited or signed out.

`from hermes_sdk.models import LoginState`

```
LoginState = Literal['active', 'ready', 'rate_limited', 'signed_out']
```

## ModelFacts

What Hermes knows about models in this profile, for a plugin's own pickers and checks.

Every answer is read now and never includes a credential.

`from hermes_sdk.models import ModelFacts`

```
class ModelFacts(Protocol): ...
```

### ModelFacts.providers

The providers `hermes model` offers in this profile.

A picker for another route than the main one passes that route as `current_*`, so its endpoint and model are listed too. An empty value keeps the profile's own, but `model.base_url` is never paired with another provider: `custom` without a URL is the custom endpoint the profile configures, if any. Hermes never calls `current_base_url`: an endpoint the profile does not configure lists only `current_model`.

```
ModelFacts.providers(*, current_provider: str = '', current_model: str = '', current_base_url: str = '') -> tuple[ProviderRow, ...]
```

See [`ProviderRow`](/docs/developer-guide/plugins/sdk/models#provider-row).

### ModelFacts.models

The models Hermes lists for _provider_ (the catalog's, or the endpoint's when it lists them).

`current_model` and `current_base_url` describe a route on _provider_ that is not the main one. Hermes never calls `current_base_url`.

```
ModelFacts.models(provider: str, *, current_model: str = '', current_base_url: str = '') -> tuple[str, ...]
```

### ModelFacts.efforts

The reasoning levels _model_ takes on _provider_ (empty: none, or unknown).

```
ModelFacts.efforts(provider: str, model: str) -> tuple[str, ...]
```

### ModelFacts.known

Whether _provider_ names a provider or custom endpoint Hermes can resolve.

```
ModelFacts.known(provider: str) -> bool
```

### ModelFacts.normalize\_provider

The provider id Hermes uses for _name_ (`claude` is `anthropic`); a name without an alias is lowercased.

A custom endpoint the profile configures under _name_ keeps that name.

```
ModelFacts.normalize_provider(name: str) -> str
```

### ModelFacts.service\_tier

The speed tier _tier_ names (`normal`, `fast` or `ultrafast`) if _model_ on _provider_ offers it.

None when the route does not offer it; `ValueError` for a word that is no tier. A provider may still refuse `ultrafast` to an account without it. `base_url` is the endpoint of a route that names its own; _provider_ may then be empty.

```
ModelFacts.service_tier(provider: str, model: str, tier: str, *, base_url: str | None = None) -> str | None
```

### ModelFacts.route

The profile's main provider and model.

```
ModelFacts.route() -> ModelRoute
```

See [`ModelRoute`](/docs/developer-guide/plugins/sdk/models#model-route).

### ModelFacts.account\_usage

Read _provider_'s account limits with the profile's sign-in, without refreshing or rotating it.

None when the provider reports no limits or no sign-in is present.

```
ModelFacts.account_usage(provider: str) -> AccountUsage | None
```

See [`AccountUsage`](/docs/developer-guide/plugins/sdk/models#account-usage).

## ModelRoute

The provider and model the profile's conversations use, as config.yaml has them now.

`base_url` is the endpoint Hermes calls for them, without credentials, query or fragment. It is empty when Hermes cannot name it for certain: `auto`, a provider without an HTTP endpoint, or one whose endpoint depends on the sign-in or key. Do not send a key to a guess instead.

`from hermes_sdk.models import ModelRoute`

```
ModelRoute(provider: str, model: str, base_url: str = '')
```

## OAuthLoginCancelled

Neutral retryable cancellation when the user declines OAuth consent (`error=access_denied`).

`from hermes_sdk.models import OAuthLoginCancelled`

```
class OAuthLoginCancelled(AuthError): ...
```

See [`AuthError`](/docs/developer-guide/plugins/sdk/models#auth-error).

## OAuthPKCEConfig

Public-client OAuth metadata for one provider. No client secret — PKCE is the proof.

`from hermes_sdk.models import OAuthPKCEConfig`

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

## OwnedExternalLogins

The pooled logins of an `ExternalProcess` provider, from `ModelServices.external_logins`.

A reference can be a token. Give it to the CLI and nothing else.

`from hermes_sdk.models import OwnedExternalLogins`

```
@dataclass(frozen=True, slots=True)
class OwnedExternalLogins(OwnedLogins):
    provider: str
```

See [`OwnedLogins`](/docs/developer-guide/plugins/sdk/models#owned-logins).

### OwnedExternalLogins.logins

Every login in rotation order. It refreshes no token.

```
OwnedExternalLogins.logins() -> tuple[OwnedLogin, ...]
```

See [`OwnedLogin`](/docs/developer-guide/plugins/sdk/models#owned-login).

### OwnedExternalLogins.add

Save a sign-in in the serving profile. `priority` sets its place in the rotation, from 0.

For an OAuth provider _reference_ is the access token, `expires_at` is in epoch seconds, and this profile's own login with the same `subject` is replaced. For an external CLI _reference_ is what its client gets as `api_key`: a token, or a name for the folder in `login_dir`.

A named profile with a login of its own no longer uses the default profile's.

```
OwnedExternalLogins.add(reference: str, *, label: str, kind: str = '', login_dir: str = '', priority: int | None = None, refresh_token: str = '', expires_at: float | None = None, subject: str = '') -> OwnedLogin
```

See [`OwnedLogin`](/docs/developer-guide/plugins/sdk/models#owned-login).

### OwnedExternalLogins.remove

Delete a login. `False` when this profile has none of its own with that ID.

```
OwnedExternalLogins.remove(login_id: str) -> bool
```

### OwnedExternalLogins.find\_reference

The login stored with exactly this reference, to refuse a duplicate.

```
OwnedExternalLogins.find_reference(reference: str) -> OwnedLogin | None
```

See [`OwnedLogin`](/docs/developer-guide/plugins/sdk/models#owned-login).

### OwnedExternalLogins.sign\_out

Take a login out of rotation until it is reinstated. `False` when this profile has none of its own with that ID.

```
OwnedExternalLogins.sign_out(login_id: str, message: str) -> bool
```

### OwnedExternalLogins.reinstate

Return a login to rotation. `False` when this profile has none of its own with that ID.

```
OwnedExternalLogins.reinstate(login_id: str) -> bool
```

### OwnedExternalLogins.current

The login Hermes would use next and its reference, or `None` when none is usable. Nothing is counted or rotated. `None` too when that login is not a CLI login this package may use.

```
OwnedExternalLogins.current() -> tuple[OwnedLogin, str] | None
```

See [`OwnedLogin`](/docs/developer-guide/plugins/sdk/models#owned-login).

### OwnedExternalLogins.reference

The reference stored for a login, or `None` when the ID is unknown or the login holds an OAuth token or API key instead.

```
OwnedExternalLogins.reference(login_id: str) -> str | None
```

### OwnedExternalLogins.record\_login\_dir

Save the CLI's config folder for a login. `False` when the ID is unknown.

```
OwnedExternalLogins.record_login_dir(login_id: str, login_dir: str) -> bool
```

## OwnedLogin

One pooled login of a provider this package published. It never carries a token.

`from hermes_sdk.models import OwnedLogin`

```
OwnedLogin(
    id: str,
    label: str,
    kind: str,
    state: LoginState,
    reset_at: float | None,
    login_dir: str = '',
    subject: str = '',
    inherited: bool = False,
    limit_bench: bool = False,
)
```

See [`LoginState`](/docs/developer-guide/plugins/sdk/models#login-state).

## OwnedLogins

The pooled logins of a provider this package published, from `ModelServices.logins`.

Every call answers for the profile being served and checks again that the package may use them.

`refresh_credential` may read logins, but a call that changes one raises `RuntimeError` there: Hermes holds the login store until it has saved the refreshed login. Report a dead login by raising `AuthError` with `relogin_required=True`.

`from hermes_sdk.models import OwnedLogins`

```
@dataclass(frozen=True, slots=True)
class OwnedLogins:
    provider: str
```

### OwnedLogins.logins

Every login in rotation order. It refreshes no token.

```
OwnedLogins.logins() -> tuple[OwnedLogin, ...]
```

See [`OwnedLogin`](/docs/developer-guide/plugins/sdk/models#owned-login).

### OwnedLogins.add

Save a sign-in in the serving profile. `priority` sets its place in the rotation, from 0.

For an OAuth provider _reference_ is the access token, `expires_at` is in epoch seconds, and this profile's own login with the same `subject` is replaced. For an external CLI _reference_ is what its client gets as `api_key`: a token, or a name for the folder in `login_dir`.

A named profile with a login of its own no longer uses the default profile's.

```
OwnedLogins.add(reference: str, *, label: str, kind: str = '', login_dir: str = '', priority: int | None = None, refresh_token: str = '', expires_at: float | None = None, subject: str = '') -> OwnedLogin
```

See [`OwnedLogin`](/docs/developer-guide/plugins/sdk/models#owned-login).

### OwnedLogins.remove

Delete a login. `False` when this profile has none of its own with that ID.

```
OwnedLogins.remove(login_id: str) -> bool
```

### OwnedLogins.find\_reference

The login stored with exactly this reference, to refuse a duplicate.

```
OwnedLogins.find_reference(reference: str) -> OwnedLogin | None
```

See [`OwnedLogin`](/docs/developer-guide/plugins/sdk/models#owned-login).

### OwnedLogins.sign\_out

Take a login out of rotation until it is reinstated. `False` when this profile has none of its own with that ID.

```
OwnedLogins.sign_out(login_id: str, message: str) -> bool
```

### OwnedLogins.reinstate

Return a login to rotation. `False` when this profile has none of its own with that ID.

```
OwnedLogins.reinstate(login_id: str) -> bool
```

## ProcessClient

The client an `ExternalProcess` factory returns.

`from hermes_sdk.models import ProcessClient`

```
class ProcessClient(Protocol): ...
```

### ProcessClient.chat

The object that holds `completions`.

```
ProcessClient.chat: Chat
```

### ProcessClient.close

Release the client's process and connections.

```
ProcessClient.close() -> None
```

## ProviderRow

A model provider the profile can use now: Hermes' own or a plugin's with credentials present, or a custom endpoint (`custom` True, `base_url` set without credentials, query or fragment).

`sign_in` is True for a provider reached through an account sign-in (OAuth) instead of an API key; `anthropic` takes either and is False. `model_count` is how many models Hermes lists for it.

`from hermes_sdk.models import ProviderRow`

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

## ReasoningEffort

Every reasoning level Hermes accepts in config and routes, weakest first. `ModelFacts.efforts` lists the ones a model takes; `clamp_effort` maps a level onto the ones an endpoint accepts.

`from hermes_sdk.models import ReasoningEffort`

```
ReasoningEffort = Literal['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'ultra', 'persistent']
```

## RequestContext

The request a `ModelProvider.request_options` hook adds fields to.

`effort` is the reasoning level asked for (`none` when reasoning is off, None when unset), as configured. `auxiliary` is a side task (titles, compression summaries) rather than the conversation; `delegated_child` is a subagent's turn, sharing its parent's prompt cache.

`from hermes_sdk.models import RequestContext`

```
RequestContext(
    model: str,
    effort: str | None = None,
    auxiliary: bool = False,
    delegated_child: bool = False,
)
```

## UnscopedSecretError

A secret was read in multiplex mode with no scope installed.

`from hermes_sdk.models import UnscopedSecretError`

```
UnscopedSecretError(secret_name: str = '', developer_detail: str = '')
```

## UsageCost

The price of one model call: Hermes' own, or the one a `ModelProvider.usage_cost` hook returns.

`amount_usd` is None when the price is unknown; `included` is a subscription route with no per-call invoice. `label` is the text Hermes shows (`~$0.0046`, `included`, `n/a`). `notes` say what the amount is not (`not subscription invoice`). `breakdown` adds up to `amount_usd` when Hermes priced the call by token kind; it is absent when only a total, or no price, is known.

`from hermes_sdk.models import UsageCost`

```
class UsageCost(TypedDict):
    amount_usd: float | None
    status: Literal['actual', 'estimated', 'included', 'unknown']
    label: str
    notes: NotRequired[tuple[str, ...]]
    breakdown: NotRequired[CostBreakdown]
```

See [`CostBreakdown`](/docs/developer-guide/plugins/sdk/models#cost-breakdown).

## UsageWindow

One limit of a provider account. `scope` `model` caps one model family, never the account.

`from hermes_sdk.models import UsageWindow`

```
UsageWindow(
    label: str,
    used_percent: float | None = None,
    reset_at: float | None = None,
    detail: str = '',
    scope: Literal['account', 'model'] = 'account',
)
```

## clamp\_effort

Clamp a requested reasoning effort onto a wire's supported levels.

`from hermes_sdk.models import clamp_effort`

```
clamp_effort(effort: Optional[str], supported: Optional[Sequence[str]], overrides: Optional[dict[str, str]] = None) -> Optional[str]
```

## default\_httpx\_verify

`from hermes_sdk.models import default_httpx_verify`

```
default_httpx_verify = _default_verify
```

## format\_cost\_label

Cost display label: zero → "$0.00"; sub-cent → "$0.0046" (4 dp, or "$<0.0001" when it rounds to 0.0000 so the label never reads as zero); else "~$1.23". Shared by per-response labels and insights cost buckets.

`from hermes_sdk.models import format_cost_label`

```
format_cost_label(amount: Decimal) -> str
```

## is\_sibling\_cache\_scope

True when _scope_ is the one a parent's children share (`sibling_cache_scope`).

`from hermes_sdk.models import is_sibling_cache_scope`

```
is_sibling_cache_scope(scope: Any) -> bool
```

## login

Run the browser Authorization-Code + PKCE flow; returns the pool fields for the new grant.

`from hermes_sdk.models import login`

```
login(provider: str, cfg: OAuthPKCEConfig, *, open_browser: bool = True, manual_callback_reader: Optional[Callable[[], Optional[str]]] = None, force_consent: bool = False) -> dict[str, Any]
```

See [`OAuthPKCEConfig`](/docs/developer-guide/plugins/sdk/models#oauth-pkceconfig).

## make\_user\_dir

`Path.mkdir` (same arguments and defaults) that keeps an elevated Windows creation usable by the same user unelevated.

`from hermes_sdk.models import make_user_dir`

```
make_user_dir(path: str | Path, mode: int = 511, *, parents: bool = False, exist_ok: bool = False, elevated: bool | None = None) -> Path
```

## normalize\_type\_array

`from hermes_sdk.models import normalize_type_array`

```
normalize_type_array = _normalize_type_array
```

## parse\_exact\_service\_tier

Strict `parse_service_tier` for an explicit client pick: `""` pins normal, an unknown word raises `ValueError` instead of silently reading as normal.

`from hermes_sdk.models import parse_exact_service_tier`

```
parse_exact_service_tier(raw: Any) -> str
```

## parse\_reasoning\_effort

Parse a reasoning effort level into a config dict.

`from hermes_sdk.models import parse_reasoning_effort`

```
parse_reasoning_effort(effort) -> dict | None
```

## parse\_retry\_after\_seconds

Parse a `Retry-After` value (numeric / HTTP-date) or a headers mapping (both casings tried) into seconds, clamped at 0.0; None when absent / unparseable. A mapping's `retry-after-ms` wins over `Retry-After`, matching the OpenAI SDK whose own retries Hermes disables (Azure sends it); under a second it counts as 1 s, the least `Retry-After` can ask for, so a 20 ms hint cannot spend every retry at once.

`from hermes_sdk.models import parse_retry_after_seconds`

```
parse_retry_after_seconds(value_or_headers: Any) -> Optional[float]
```

## provider\_http\_client

A new HTTP client for a provider endpoint, with the proxy and TLS settings Hermes' own calls use.

Applies the `ssl_ca_cert` and `ssl_verify` of the custom provider configured at _base\_url_. It has no read timeout, for streamed replies; pass `timeout=` to a request that needs one. Close it after use.

`from hermes_sdk.models import provider_http_client`

```
provider_http_client(base_url: str) -> httpx.Client
```

## read\_streaming\_error\_body

Read a non-OK streaming body with a byte cap and a hard deadline.

`from hermes_sdk.models import read_streaming_error_body`

```
read_streaming_error_body(response: httpx.Response, *, max_bytes: int = DEFAULT_ERROR_BODY_MAX_BYTES, timeout_s: float = DEFAULT_ERROR_BODY_TIMEOUT_S) -> str
```

## start\_pkce\_session

Bind the loopback callback server and construct the PKCE authorize URL for in-app/Desktop flows.

`from hermes_sdk.models import start_pkce_session`

```
start_pkce_session(provider: str, cfg: OAuthPKCEConfig, *, force_consent: bool = False) -> PKCELoopbackSession
```

See [`OAuthPKCEConfig`](/docs/developer-guide/plugins/sdk/models#oauth-pkceconfig).

## strip\_nullable\_unions

Collapse `anyOf`/`oneOf` nullable unions (MCP/Pydantic optional fields) to the single non-null branch: Anthropic rejects the null branch and optionality already lives in the parent's `required`. Only when a null branch was dropped AND exactly one non-null branch survives. `keep_nullable_hint` sets `nullable: true` for runtime `"null"` → `None` coercion.

`from hermes_sdk.models import strip_nullable_unions`

```
strip_nullable_unions(schema: Any, *, keep_nullable_hint: bool = True) -> Any
```
