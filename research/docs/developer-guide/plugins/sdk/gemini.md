# Gemini helpers

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/gemini

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## DEFAULT\_GEMINI\_BASE\_URL

`from hermes_sdk.gemini import DEFAULT_GEMINI_BASE_URL`

```
DEFAULT_GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta'
```

## GEMINI\_DEFAULT\_MAX\_OUTPUT\_TOKENS

`from hermes_sdk.gemini import GEMINI_DEFAULT_MAX_OUTPUT_TOKENS`

```
GEMINI_DEFAULT_MAX_OUTPUT_TOKENS = 65535
```

## OUTPUT\_BUDGET\_HOP\_TOKENS

`from hermes_sdk.gemini import OUTPUT_BUDGET_HOP_TOKENS`

```
OUTPUT_BUDGET_HOP_TOKENS = 32768
```

## VERTEX\_EXPRESS\_BASE\_URL

`from hermes_sdk.gemini import VERTEX_EXPRESS_BASE_URL`

```
VERTEX_EXPRESS_BASE_URL = 'https://aiplatform.googleapis.com/v1beta1/publishers/google'
```

## bare\_gemini\_model\_id

Strip Gemini's own provider prefix from an aggregator-style model id. The native Gemini client puts this id in the request URL, so thinking rules keyed on the model must see the same one. Import-light (no HTTP stack), for provider plugins that load before the app's HTTP client.

`from hermes_sdk.gemini import bare_gemini_model_id`

```
bare_gemini_model_id(model: Optional[str]) -> str
```

## build\_gemini\_thinking\_config

Translate Hermes/OpenRouter-style reasoning config to Gemini thinkingConfig.

`from hermes_sdk.gemini import build_gemini_thinking_config`

```
build_gemini_thinking_config(model: str, reasoning_config: dict | None) -> dict | None
```

## effective\_gemini\_max\_output\_tokens

Native `maxOutputTokens`: an omitted/invalid cap becomes the published ceiling (Gemini truncates on its low internal default); an explicit cap is raised to the ceiling when thinking is enabled so thoughts don't starve the answer.

`from hermes_sdk.gemini import effective_gemini_max_output_tokens`

```
effective_gemini_max_output_tokens(max_tokens: Optional[int], thinking_config: Any) -> int
```

## gemini\_accepts\_parameters\_json\_schema

`FunctionDeclaration.parametersJsonSchema` exists only in the `v1beta` surface of generativelanguage (absent from `v1` / `v1alpha` content.proto); other versions and unknown proxies get the legacy `parameters` subset.

`from hermes_sdk.gemini import gemini_accepts_parameters_json_schema`

```
gemini_accepts_parameters_json_schema(base_url: str) -> bool
```

## gemini\_requires\_tool\_call\_ids

Gemini 3+ needs explicit functionCall/functionResponse ids so replayed parallel tool calls pair with their responses; 2.x rejects the field.

`from hermes_sdk.gemini import gemini_requires_tool_call_ids`

```
gemini_requires_tool_call_ids(model: str) -> bool
```

## gemini\_sampling\_deprecated

Gemini 3.6+ (Gemini 4 Argon included) ignores `temperature`/`top_p`/`top_k` and Google slated them for removal; older families (2.x, 3.0-3.5) keep them.

`from hermes_sdk.gemini import gemini_sampling_deprecated`

```
gemini_sampling_deprecated(model: str) -> bool
```

## gemini\_thinking\_config

Native Gemini `thinkingConfig` (camelCase) for a Hermes reasoning config, or `None` when the model takes no such field or no reasoning config is set. Published for provider plugins on the native Gemini wire: the shared effort mapping plus the `xhigh` lift, keyed on `bare_gemini_model_id` (the id the native client sends); the caller picks the request format.

`from hermes_sdk.gemini import gemini_thinking_config`

```
gemini_thinking_config(model: Optional[str], reasoning_config: object) -> Optional[dict]
```

## gemini\_top\_thinking\_level

`thinking_config` with `xhigh` for the efforts above `high` on the models that take it (the shared Gemini 4+ mapping stops at `high`). The gemini and vertex profiles both apply it before shaping the wire.

`from hermes_sdk.gemini import gemini_top_thinking_level`

```
gemini_top_thinking_level(model: Optional[str], reasoning_config: object, thinking_config: dict) -> dict
```

## gemini\_uses\_thinking\_level

Gemini 3 and every later generation steer thinking with the `thinkingLevel` enum (`thinkingBudget` is deprecated there), as do the `gemini-*-latest` aliases, which Google hot-swaps to the newest release of each variant.

`from hermes_sdk.gemini import gemini_uses_thinking_level`

```
gemini_uses_thinking_level(model: str) -> bool
```

## gemini\_version

(major, minor) of a Gemini model id: `gemini-4-argon` and unversioned Gemini 4+ ids such as `gemini-helium` -> (4, 0), `google/gemini-3.8-flash` -> (3, 8); (0, 0) for non-Gemini and legacy/moving unversioned ids (`gemini-flash-latest`, `gemini-exp-1206`).

`from hermes_sdk.gemini import gemini_version`

```
gemini_version(model: str) -> tuple[int, int]
```

## is\_gemini\_openai\_compat\_base\_url

True for Google AI Studio's OpenAI-compatible `…/openai` subpath.

`from hermes_sdk.gemini import is_gemini_openai_compat_base_url`

```
is_gemini_openai_compat_base_url(base_url: Any) -> bool
```

## is\_gemini\_studio\_base\_url

True only for the exact Google AI Studio (generativelanguage) hostname.

`from hermes_sdk.gemini import is_gemini_studio_base_url`

```
is_gemini_studio_base_url(base_url: Any) -> bool
```

## is\_native\_gemini\_base\_url

True when the endpoint speaks Gemini's native REST API (not `/openai`).

`from hermes_sdk.gemini import is_native_gemini_base_url`

```
is_native_gemini_base_url(base_url: str) -> bool
```

## is\_vertex\_express\_base\_url

An aiplatform host speaking the native API with an API key: the bare express surface, or its `…/projects/{p}/locations/{l}` form, which reaches models served only in `global` (Gemini 4). The OAuth Vertex provider's `…/endpoints/openapi` base is OpenAI-compatible and must stay off the native adapter.

`from hermes_sdk.gemini import is_vertex_express_base_url`

```
is_vertex_express_base_url(base_url: str) -> bool
```

## normalize\_gemini\_base\_url

Gemini native base URL with the API version segment guaranteed. Google's own client treats the base as a host root and appends the version itself, so users configure `GEMINI_BASE_URL` (or a proxy root like `http://localhost:4000/gemini`) that way; our request builders expect `{base}/models/{model}:generateContent` — without `/v1beta` that is a guaranteed 404. Trailing slashes and an `/openai` suffix are stripped; an existing version segment (`v1`, `v1beta`, `v1alpha`, ...) is kept; empty input returns `DEFAULT_GEMINI_BASE_URL`. Only the LAST path segment is inspected, so `.../v1beta/extra` still gets `/v1beta` appended; this does not decide routing (see `is_native_gemini_base_url`).

`from hermes_sdk.gemini import normalize_gemini_base_url`

```
normalize_gemini_base_url(base_url: Optional[str]) -> str
```

## normalize\_gemini\_thinking\_config

Normalize a camelCase or snake\_case Gemini thinking config dict to native camelCase.

`from hermes_sdk.gemini import normalize_gemini_thinking_config`

```
normalize_gemini_thinking_config(config: Any) -> Optional[dict[str, Any]]
```

## output\_budget\_hops

Upper-bound hop count for `max_output_tokens`; 1 when it fits in a single request.

`from hermes_sdk.gemini import output_budget_hops`

```
output_budget_hops(max_output_tokens: Any) -> int
```

## output\_budget\_stale\_multiplier

Stale-timeout multiplier for a non-streaming request carrying `extra_body.max_output_tokens`.

`from hermes_sdk.gemini import output_budget_stale_multiplier`

```
output_budget_stale_multiplier(api_payload: Any) -> int
```

## snake\_case\_gemini\_thinking\_config

Convert Gemini thinking config keys to the OpenAI-compat field names.

`from hermes_sdk.gemini import snake_case_gemini_thinking_config`

```
snake_case_gemini_thinking_config(config: dict | None) -> dict | None
```

## thinking\_requests\_output\_headroom

True when Gemini will spend output tokens on thinking: thought tokens bill against `maxOutputTokens`, so a global 4096/16384 cap can be consumed entirely by high thinking (`finishReason=MAX_TOKENS`, no answer).

`from hermes_sdk.gemini import thinking_requests_output_headroom`

```
thinking_requests_output_headroom(thinking_config: Any) -> bool
```
