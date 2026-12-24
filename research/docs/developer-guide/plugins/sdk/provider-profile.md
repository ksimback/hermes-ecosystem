# Model provider profile

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/provider-profile

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [ProviderProfile](#provider-profile)Copy Anchor Link

Base provider profile — subclass or instantiate with overrides.

`from hermes_sdk.providers import ProviderProfile`

Copy Text

```
ProviderProfile(
    name: str,
    api_mode: str = 'chat_completions',
    aliases: tuple = (),
    display_name: str = '',
    description: str = '',
    signup_url: str = '',
    hidden: bool = False,
    env_vars: tuple = (),
    base_url: str = '',
    models_url: str = '',
    auth_type: str = 'api_key',
    supports_health_check: bool = True,
    supports_model_listing: bool = True,
    auth_handler: Callable[[str, Any], Any] | None = None,
    refresh_credential: Callable[[Any], Any] | None = None,
    classify_api_error: Callable[..., Any] | None = None,
    supports_vision: bool = False,
    supports_vision_tool_messages: bool = True,
    supports_prompt_cache_key: bool = False,
    native_reasoning_details_type: str | None = None,
    process_command: str = '',
    process_args: tuple = (),
    process_command_env_vars: tuple = (),
    process_args_env_var: str = '',
    fallback_models: tuple = (),
    model_aliases: dict = dict(),
    hostname: str = '',
    default_headers: dict[str, str] = dict(),
    fixed_temperature: Any = None,
    default_max_tokens: int | None = None,
    unsupported_response_formats: tuple = (),
    default_aux_model: str = '',
    model_capabilities: dict[str, dict[str, Any]] = dict(),
    *,
    supports_streaming: bool | None = None,
    prompt_cache_max_ttl: str | None = None,
    prompt_cache_markers_from_catalog: bool = False,
    prompt_cache_spec: str | None = None,
    login_args: tuple = (),
    use_builtin_acp: bool = False,
    acp_options: AcpOptions | None = None,
    acp_keep_env: tuple[str, ...] = (),
    login_dir_env_var: str = '',
    serves_cli_logins: tuple = (),
    forwards_max_tokens: bool = False,
    account_card: dict[str, Any] = dict(),
    account_status: Callable[[], Any] | None = None,
    start_device_login: Callable[[], Any] | None = None,
    poll_device_login: Callable[[Any], Any] | None = None,
    save_device_login: Callable[[Any], None] | None = None,
    start_pkce_login: Callable[[], PKCEStartResult | PKCESession] | None = None,
    disconnect_account: Callable[..., Any] | None = None,
    proactive_refresh_margin_seconds: int | None = None,
    secret_env_vars: tuple[str, ...] = (),
    single_use_refresh_token: bool = False,
    model_setup_flow: Callable[[Any, str, Any], Any] | None = None,
    setup_reasoning_efforts: Callable[[str], Any] | None = None,
    request_timeout_seconds: float | None = None,
    stale_timeout_seconds: float | None = None,
    hostnames: tuple = (),
    metadata_hostnames: tuple = (),
    models_dev_id: str = '',
    ambient_credentials: bool = False,
    responses_replay_item_ids: bool = True,
    responses_prompt_cache_key: bool = True,
    responses_issuer_kind: str = '',
    responses_trusts_completed_status: bool = True,
    responses_native_compaction: bool = True,
    responses_profile_reasoning: bool = False,
    message_carrier_opaque: str = '',
    message_carrier_text: str = '',
    replays_tool_call_signatures: bool = False,
    picker_catalog: Callable[[bool], Any] | None = None,
    static_models: tuple = (),
    catalog_credential_files: tuple = (),
    relay_aware_catalog: bool = False,
    picker_after: str = '',
    picker_group: tuple = (),
    catalog_aliases: bool = False,
    aggregator: bool = False,
    provider_overlay: dict = dict(),
    overlay_aliases: tuple = (),
    registry_auth_type: str = '',
    base_url_env_var: str = '',
    registry_after: str = '',
    strict_client: bool = False,
)
```

See [`AcpOptions`](/docs/developer-guide/plugins/sdk/models#acp-options).

### [ProviderProfile.supports\_callable\_usage\_key](#provider-profile-supports-callable-usage-key)Copy Anchor Link

Whether `fetch_account_usage` accepts a callable API key.

Copy Text

```
ProviderProfile.supports_callable_usage_key: bool = False
```

### [ProviderProfile.fetch\_account\_usage](#provider-profile-fetch-account-usage)Copy Anchor Link

Return an account-usage snapshot for this provider, if available.

Copy Text

```
ProviderProfile.fetch_account_usage(*, base_url: str | None = None, api_key: str | None = None) -> AccountUsageSnapshot | AccountUsage | None
```

See [`AccountUsage`](/docs/developer-guide/plugins/sdk/models#account-usage).

### [ProviderProfile.account\_usage\_policy](#provider-profile-account-usage-policy)Copy Anchor Link

How surfaces fetch and display this provider's account usage (see `AccountUsagePolicy`).

Copy Text

```
ProviderProfile.account_usage_policy() -> Mapping[str, Any] | None
```

### [ProviderProfile.resolve\_aux\_model](#provider-profile-resolve-aux-model)Copy Anchor Link

Return a LIVE cheap-model id for auxiliary tasks, or "".

Copy Text

```
ProviderProfile.resolve_aux_model(*, vision: bool = False) -> str
```

### [ProviderProfile.get\_hostname](#provider-profile-get-hostname)Copy Anchor Link

Return the provider's base hostname for URL-based detection.

Copy Text

```
ProviderProfile.get_hostname() -> str
```

### [ProviderProfile.prepare\_messages](#provider-profile-prepare-messages)Copy Anchor Link

Provider-specific message preprocessing.

Copy Text

```
ProviderProfile.prepare_messages(messages: list[dict[str, Any]]) -> list[dict[str, Any]]
```

### [ProviderProfile.build\_extra\_body](#provider-profile-build-extra-body)Copy Anchor Link

Provider-specific extra\_body fields.

Copy Text

```
ProviderProfile.build_extra_body(*, session_id: str | None = None, **context: Any) -> dict[str, Any]
```

### [ProviderProfile.default\_reasoning\_config](#provider-profile-default-reasoning-config)Copy Anchor Link

Reasoning config the main loop sends when `agent.reasoning_effort` is unset.

Copy Text

```
ProviderProfile.default_reasoning_config(model: str | None = None) -> dict | None
```

### [ProviderProfile.build\_api\_kwargs\_extras](#provider-profile-build-api-kwargs-extras)Copy Anchor Link

Provider-specific kwargs split between extra\_body and top-level api\_kwargs.

Copy Text

```
ProviderProfile.build_api_kwargs_extras(*, reasoning_config: dict | None = None, **context: Any) -> tuple[dict[str, Any], dict[str, Any]]
```

### [ProviderProfile.build\_client\_kwargs\_extras](#provider-profile-build-client-kwargs-extras)Copy Anchor Link

Provider-specific OpenAI client keyword arguments.

Copy Text

```
ProviderProfile.build_client_kwargs_extras(**context: Any) -> dict[str, Any]
```

### [ProviderProfile.default\_vision\_model](#provider-profile-default-vision-model)Copy Anchor Link

Return a default vision model id for this provider, or None.

Copy Text

```
ProviderProfile.default_vision_model() -> str | None
```

### [ProviderProfile.get\_model\_context\_length](#provider-profile-get-model-context-length)Copy Anchor Link

Provider-qualified context bound; explicit user overrides take precedence.

Copy Text

```
ProviderProfile.get_model_context_length(model: str) -> int | None
```

### [ProviderProfile.get\_usage\_cost](#provider-profile-get-usage-cost)Copy Anchor Link

Optional `hermes_sdk.models.UsageCost` or `CostResult` from canonical usage; distinguish estimates from invoices.

Copy Text

```
ProviderProfile.get_usage_cost(model: str, usage: Any) -> Any | None
```

### [ProviderProfile.get\_max\_tokens](#provider-profile-get-max-tokens)Copy Anchor Link

Return the default max\_tokens cap for _model_.

Copy Text

```
ProviderProfile.get_max_tokens(model: str | None) -> int | None
```

### [ProviderProfile.supported\_reasoning\_efforts](#provider-profile-supported-reasoning-efforts)Copy Anchor Link

Declared reasoning-effort vocabulary for _model_ on this provider.

Copy Text

```
ProviderProfile.supported_reasoning_efforts(model: str | None) -> tuple[str, ...] | None
```

### [ProviderProfile.api\_mode\_for\_model](#provider-profile-api-mode-for-model)Copy Anchor Link

Wire (`api_mode`) this provider serves _model_ on, or None to keep the static `api_mode`.

Copy Text

```
ProviderProfile.api_mode_for_model(model: str, *, api_key: str | None = None) -> str | None
```

### [ProviderProfile.client\_headers](#provider-profile-client-headers)Copy Anchor Link

Default headers for an OpenAI client built for _base\_url_, or None when this profile has no endpoint-specific headers there (core then uses the static `default_headers`). `has_images` asks for the headers of a request-scoped client carrying native image parts. Core merges user `model.default_headers` over the result and re-adds missing keys on snapshot rebuilds.

Copy Text

```
ProviderProfile.client_headers(*, base_url: str, api_key: str = '', has_images: bool = False) -> dict[str, str] | None
```

### [ProviderProfile.request\_headers](#provider-profile-request-headers)Copy Anchor Link

Per-request headers (`extra_headers`) for _base\_url_; `user_initiated` is True only on the first attempt of a user turn's first API call (attribution). Pure: core memoizes the answer per argument set.

Copy Text

```
ProviderProfile.request_headers(*, base_url: str, model: str = '', user_initiated: bool = False) -> dict[str, str]
```

### [ProviderProfile.max\_tokens\_param](#provider-profile-max-tokens-param)Copy Anchor Link

`"max_completion_tokens"` / `"max_tokens"` for requests to _base\_url_, or None for the core heuristic (direct OpenAI / Azure host or newer OpenAI model families). Pure: memoized per arguments.

Copy Text

```
ProviderProfile.max_tokens_param(*, base_url: str, model: str = '') -> str | None
```

### [ProviderProfile.listed](#provider-profile-listed)Copy Anchor Link

Whether discovery surfaces may offer this provider.

Copy Text

```
ProviderProfile.listed() -> bool
```

### [ProviderProfile.create\_client](#provider-profile-create-client)Copy Anchor Link

Return a provider-specific client, or `None` for the standard one.

Copy Text

```
ProviderProfile.create_client(**client_kwargs: Any) -> Any | None
```

### [ProviderProfile.setup\_status](#provider-profile-setup-status)Copy Anchor Link

External-process providers: `{available, logged_in, plan, detail, login_command}` from the CLI itself so setup can gate on login. `None` = nothing to report beyond executable presence.

Copy Text

```
ProviderProfile.setup_status(**kwargs: Any) -> dict[str, Any] | None
```

### [ProviderProfile.discover\_models](#provider-profile-discover-models)Copy Anchor Link

External-process providers: the account's live picker as `[{id, label, note}]` without any inference request; `None` falls back to `fallback_models`.

Copy Text

```
ProviderProfile.discover_models(**kwargs: Any) -> list[dict[str, Any]] | None
```

### [ProviderProfile.fetch\_models](#provider-profile-fetch-models)Copy Anchor Link

Fetch the live model list from the provider's models endpoint.

Copy Text

```
ProviderProfile.fetch_models(*, api_key: str | None = None, base_url: str | None = None, timeout: float = 8.0) -> list[str] | None
```

### [ProviderProfile.live\_context\_length](#provider-profile-live-context-length)Copy Anchor Link

Context window from the provider's live, credentialed catalog; consulted after the persistent cache.

Copy Text

```
ProviderProfile.live_context_length(model: str, *, api_key: str = '', base_url: str = '') -> int | None
```

### [ProviderProfile.normalize\_model\_id](#provider-profile-normalize-model-id)Copy Anchor Link

Provider-native id for _model_ (alias table, catalog repair); None = core's generic normalization.

Copy Text

```
ProviderProfile.normalize_model_id(model: str, *, api_key: str = '') -> str | None
```

### [ProviderProfile.resolve\_api\_key\_secret](#provider-profile-resolve-api-key-secret)Copy Anchor Link

Provider-owned `(runtime_api_key, source)` resolution; None = generic env/pool ladder.

Copy Text

```
ProviderProfile.resolve_api_key_secret() -> tuple[str, str] | None
```

### [ProviderProfile.runtime\_base\_url](#provider-profile-runtime-base-url)Copy Anchor Link

Credential-derived endpoint; None defers to bundled, then generic.

Copy Text

```
ProviderProfile.runtime_base_url(*, api_key: str, default: str, env_url: str) -> str | None
```

### [ProviderProfile.prepare\_pool\_entry](#provider-profile-prepare-pool-entry)Copy Anchor Link

Turn the selected pool row's secret into the runtime key (may update `entry`); default as-is.

Copy Text

```
ProviderProfile.prepare_pool_entry(entry: Any, api_key: str) -> str
```

### [ProviderProfile.seed\_pool\_credentials](#provider-profile-seed-pool-credentials)Copy Anchor Link

Pool rows `{source, access_token, base_url, label}` this provider seeds itself; skip any source in `suppressed_sources` (`hermes auth remove`). Plain data, so it crosses `plugins.isolation: host`. Overriding it replaces generic env seeding (that loop would overwrite exchanged tokens with the raw env value), so an override returns `[]` for none; only the base implementation keeps generic env seeding.

Copy Text

```
ProviderProfile.seed_pool_credentials(*, suppressed_sources: frozenset[str], explicitly_configured: bool) -> list[dict] | None
```

### [ProviderProfile.remove\_credential\_source](#provider-profile-remove-credential-source)Copy Anchor Link

`hermes auth remove` of _source_: `(sources_to_suppress, hints)`; None = generic removal.

Copy Text

```
ProviderProfile.remove_credential_source(source: str) -> tuple[tuple[str, ...], tuple[str, ...]] | None
```

### [ProviderProfile.refresh\_runtime\_credentials](#provider-profile-refresh-runtime-credentials)Copy Anchor Link

Re-mint the live client's `(api_key, base_url or None)` on `reason` (`unauthorized` | `stale` | `auxiliary_unauthorized`); None = nothing fresher. Error path only, I/O allowed.

Copy Text

```
ProviderProfile.refresh_runtime_credentials(*, reason: str) -> tuple[str, str | None] | None
```

### [ProviderProfile.is\_stale\_credential\_error](#provider-profile-is-stale-credential-error)Copy Anchor Link

True when a non-auth error really means the credential went stale (pure, no I/O).

Copy Text

```
ProviderProfile.is_stale_credential_error(*, status_code: int | None, message: str) -> bool
```

### [ProviderProfile.credential\_refresh\_notice](#provider-profile-credential-refresh-notice)Copy Anchor Link

Status line after `refresh_runtime_credentials(reason=...)` succeeded; "" = generic wording.

Copy Text

```
ProviderProfile.credential_refresh_notice(*, reason: str) -> str
```

### [ProviderProfile.request\_rejection\_hint](#provider-profile-request-rejection-hint)Copy Anchor Link

User-facing lines explaining an endpoint's hard rejection of _any_ route (pure); default none.

Copy Text

```
ProviderProfile.request_rejection_hint(*, status_code: int | None, base_url: str) -> tuple[str, ...]
```

### [ProviderProfile.external\_auth\_evidence](#provider-profile-external-auth-evidence)Copy Anchor Link

Subprocess-free `(verified, source)` login evidence for an external CLI; None = binary resolves.

Copy Text

```
ProviderProfile.external_auth_evidence() -> tuple[bool, str | None] | None
```

### [ProviderProfile.missing\_credentials\_hint](#provider-profile-missing-credentials-hint)Copy Anchor Link

One sentence appended to every "No usable credentials found" surface (runtime resolution, CLI and Desktop readiness), e.g. the provider's own sign-in command; None = the generic message alone.

Copy Text

```
ProviderProfile.missing_credentials_hint() -> str | None
```

### [ProviderProfile.missing\_command\_hint](#provider-profile-missing-command-hint)Copy Anchor Link

External-process providers: the next step when `process_command` resolves nowhere, e.g. the CLI's install command (pure, no subprocess); None = the generic "Install it" sentence.

Copy Text

```
ProviderProfile.missing_command_hint() -> str | None
```

### [ProviderProfile.login\_env](#provider-profile-login-env)Copy Anchor Link

External-process providers: env assignments the CLI's own sign-in needs for THIS profile's login (e.g. its config directory), shown before the binary in sign-in hints. Pure, no subprocess.

Copy Text

```
ProviderProfile.login_env() -> dict[str, str]
```

### [ProviderProfile.reasoning\_payload](#provider-profile-reasoning-payload)Copy Anchor Link

Verbatim `reasoning` object the endpoint takes for _model_ (catalog-clamped), or None for none. Pure: memoized per arguments.

Copy Text

```
ProviderProfile.reasoning_payload(model: str | None, reasoning_config: dict | None, *, base_url: str) -> dict | None
```

### [ProviderProfile.replay\_message\_carriers](#provider-profile-replay-message-carriers)Copy Anchor Link

Captured message carriers (`message_carrier_*` keys) to put back on a replayed assistant message. Decide from which keys are present, not their content: core asks once per (model, base\_url, key set) and replays the same keys for every message with that key set (an answer whose values are not copies of input values is asked per message).

Copy Text

```
ProviderProfile.replay_message_carriers(values: dict[str, Any], *, model: str | None, base_url: str) -> dict[str, Any]
```

### [ProviderProfile.replays\_function\_thought\_signature](#provider-profile-replays-function-thought-signature)Copy Anchor Link

True when replayed tool calls keep `function.thought_signature` (stripped everywhere else). Pure: memoized per arguments.

Copy Text

```
ProviderProfile.replays_function_thought_signature(*, model: str | None, base_url: str) -> bool
```

### [ProviderProfile.probe\_models](#provider-profile-probe-models)Copy Anchor Link

`(model ids or None, probed_url, resolved_base_url)` for a `/models` probe of _base\_url_ this provider answers from its own catalog; None = the generic HTTP probe.

Copy Text

```
ProviderProfile.probe_models(*, base_url: str, api_key: str | None = None, timeout: float = 5.0) -> tuple[list[str] | None, str, str] | None
```

### [ProviderProfile.invalidate\_catalog\_cache](#provider-profile-invalidate-catalog-cache)Copy Anchor Link

Drop in-process catalog memos (`/model --refresh`); default none.

Copy Text

```
ProviderProfile.invalidate_catalog_cache() -> None
```

### [ProviderProfile.implicit\_max\_output\_tokens](#provider-profile-implicit-max-output-tokens)Copy Anchor Link

Default output-token budget reserved by context compaction when `max_tokens` is unset; None = no implicit reservation.

Copy Text

```
ProviderProfile.implicit_max_output_tokens(*, model: str | None = None, base_url: str = '') -> int | None
```

### [ProviderProfile.validate\_setup\_api\_key](#provider-profile-validate-setup-api-key)Copy Anchor Link

Optional setup-time API key check (e.g. paid-tier probe); False aborts saving the provider.

Copy Text

```
ProviderProfile.validate_setup_api_key(api_key: str, *, base_url: str = '') -> bool
```

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/provider-profile.md)
