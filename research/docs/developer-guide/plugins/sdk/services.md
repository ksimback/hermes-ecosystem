# Profile services and media

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/services

Copy MarkdownOpen in AI

Unreleased

No minimum Hermes Agent version has been announced.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [BackendInfo](#backend-info)Copy Anchor Link

One selectable backend of a family: Hermes' own or an enabled plugin's.

`available` False carries the `reason` it cannot run (the user-facing fix). `route_keys` are a delegation backend's own route-entry keys an editor may write.

`from hermes_sdk import BackendInfo` or `from hermes_sdk.services import BackendInfo`

Copy Text

```
BackendInfo(
    name: str,
    label: str,
    summary: str = '',
    available: bool = True,
    reason: str = '',
    route_keys: tuple[str, ...] = (),
)
```

## [Backends](#backends)Copy Anchor Link

The backend families' selection, and the settings of the plugin's own backends.

Each family keeps its selection and each backend's own settings in config.yaml:

-   `delegation`: `delegation.backend` and `delegation.backends.<name>`
-   `tts`: `tts.provider` and `tts.<name>`
-   `transcription`: `stt.provider` and `stt.<name>`
-   `web`: `web.backend` and `web.<name>`
-   `browser`: `browser.cloud_provider` and `browser.<name>`

`list` and `section` answer for `delegation` only; an unsupported family raises `ValueError`. Every write goes to the active profile's config.yaml in one locked transaction and raises `PermissionError` on a package-manager-managed install. Outside `delegation`, changing a value the administrator pins raises it too. A key Remote Config locks refuses the whole write.

`from hermes_sdk import Backends` or `from hermes_sdk.services import Backends`

Copy Text

```
class Backends(Protocol): ...
```

### [Backends.list](#backends-list)Copy Anchor Link

Hermes' own backends first (`default` for delegation), then every enabled plugin's, unavailable ones included with their reason.

Copy Text

```
Backends.list(family: str) -> tuple[BackendInfo, ...]
```

See [`BackendInfo`](/docs/developer-guide/plugins/sdk/services#backend-info).

### [Backends.selected](#backends-selected)Copy Anchor Link

The family's saved choice. Unset is `default` for `delegation` and empty for the others, where Hermes picks one itself.

Copy Text

```
Backends.selected(family: str) -> str
```

### [Backends.select](#backends-select)Copy Anchor Link

Save _name_ as the family's choice.

Running sessions keep what they were built with and pick it up from their next session. `now` (the command being run) rebuilds that conversation's tools at its next turn instead (one prompt-cache break; never a fork's or a subagent's). Raises `ValueError` for a backend that cannot run, before anything is written, and when `now` names no conversation.

Outside `delegation`, _name_ must be a provider this plugin registered (a web provider's keyless tier counts as able to run), and `now` raises `ValueError`, as does a name Hermes would not resolve to that provider (a command provider of the same name, for example). A call during a model's turn or tool call raises `PermissionError`, and under `plugins.isolation: host` so does one from a background thread or task: only the user's own command, CLI, dashboard or setup action may change the choice.

Copy Text

```
Backends.select(family: str, name: str, *, now: CommandContext | None = None) -> None
```

See [`CommandContext`](/docs/developer-guide/plugins/sdk/commands#command-context).

### [Backends.section](#backends-section)Copy Anchor Link

Public routing defaults and only the settings of backends this plugin owns.

Copy Text

```
Backends.section(family: str) -> Mapping[str, Json]
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### [Backends.config](#backends-config)Copy Anchor Link

The settings block of backend _name_, one this plugin registered, as config.yaml has it now; empty when unset.

Copy Text

```
Backends.config(name: str, *, family: str = 'delegation') -> Mapping[str, Json]
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### [Backends.update\_config](#backends-update-config)Copy Anchor Link

Read-modify-write that block: _change_ edits a copy in place and the result is saved in one transaction. When config.yaml changes in between, _change_ runs again on the new block. A backend this plugin did not register raises `ValueError`.

`select=True` also makes _name_ the family's choice in that transaction, under the rules of `select`.

Copy Text

```
Backends.update_config(name: str, change: Callable[[dict[str, Json]], None], *, family: str = 'delegation', select: bool = False) -> None
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## [Choice](#choice)Copy Anchor Link

One answer a picker offers: `value` is what the call returns.

`from hermes_sdk import Choice` or `from hermes_sdk.services import Choice`

Copy Text

```
Choice(value: str, label: str, description: str = '')
```

## [Completion](#completion)Copy Anchor Link

One structured answer. `data` is the parsed JSON value when the answer is one, else None.

`provider` and `model` name the route that answered. `cost` is Hermes' price for the call.

`from hermes_sdk import Completion` or `from hermes_sdk.services import Completion`

Copy Text

```
Completion(
    text: str,
    model: str,
    data: Json = None,
    provider: str = '',
    input_tokens: int = 0,
    output_tokens: int = 0,
    cost: UsageCost | None = None,
)
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json), [`UsageCost`](/docs/developer-guide/plugins/sdk/models#usage-cost).

## [CronJob](#cron-job)Copy Anchor Link

A scheduled job this plugin created, as the serving profile stores it now.

`schedule` is the form Hermes displays (`every 30m`, `0 9 * * *`). `state` is `scheduled`, `paused`, `completed` or `error`. Times are ISO 8601 in the profile's time zone.

`from hermes_sdk import CronJob` or `from hermes_sdk.services import CronJob`

Copy Text

```
CronJob(
    id: str,
    name: str,
    prompt: str,
    schedule: str,
    skills: tuple[str, ...],
    deliver: str,
    state: str,
    next_run_at: str | None,
    last_run_at: str | None,
    last_status: str | None,
)
```

## [CronService](#cron-service)Copy Anchor Link

Scheduled jobs of the serving profile that this plugin created.

Jobs run through the profile's scheduler like `hermes cron` jobs, with the same prompt checks and scheduler registration. Another plugin's or the user's job reads as unknown: changing one raises `LookupError`. A refused value raises `ValueError` before anything is saved.

`from hermes_sdk import CronService` or `from hermes_sdk.services import CronService`

Copy Text

```
class CronService(Protocol): ...
```

### [CronService.list](#cron-service-list)Copy Anchor Link

This plugin's jobs, paused and finished ones included, in creation order.

Copy Text

```
CronService.list() -> tuple[CronJob, ...]
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### [CronService.create](#cron-service-create)Copy Anchor Link

Save and schedule a job. `schedule` repeats for `30m`, `every 2h` or a cron expression and runs once for an ISO time. `deliver` defaults to the calling chat, else `local`; `repeat` limits the number of runs.

Inside a scheduled run, creating requires `cron.allow_agent_scheduling` (`PermissionError`). A job saved but not registered with an external scheduler raises `RuntimeError`; it stays listed, and `update`, `pause` or `resume` retries the registration.

Copy Text

```
CronService.create(schedule: str, prompt: str, *, name: str | None = None, deliver: str | None = None, skills: Sequence[str] = (), repeat: int | None = None) -> CronJob
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### [CronService.update](#cron-service-update)Copy Anchor Link

Change the given fields of a job; `None` leaves a field as it is.

Copy Text

```
CronService.update(job_id: str, *, name: str | None = None, schedule: str | None = None, prompt: str | None = None, deliver: str | None = None, skills: Sequence[str] | None = None, repeat: int | None = None) -> CronJob
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### [CronService.pause](#cron-service-pause)Copy Anchor Link

Stop future runs until `resume`. A finished job raises `ValueError`.

Copy Text

```
CronService.pause(job_id: str, *, reason: str | None = None) -> CronJob
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### [CronService.resume](#cron-service-resume)Copy Anchor Link

Schedule a paused job again. A run missed while paused follows the profile's catch-up policy.

Copy Text

```
CronService.resume(job_id: str) -> CronJob
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### [CronService.remove](#cron-service-remove)Copy Anchor Link

Delete a job and its saved output, stopping a run in progress.

Copy Text

```
CronService.remove(job_id: str) -> None
```

## [HostSetting](#host-setting)Copy Anchor Link

A value read from `HostSettings`.

`from hermes_sdk import HostSetting` or `from hermes_sdk.services import HostSetting`

Copy Text

```
HostSetting = str | int | float | bool | None
```

## [HostSettings](#host-settings)Copy Anchor Link

Hermes' own choices in the serving profile, read-only, from a list Hermes keeps.

`from hermes_sdk import HostSettings` or `from hermes_sdk.services import HostSettings`

Copy Text

```
class HostSettings(Protocol): ...
```

### [HostSettings.get](#host-settings-get)Copy Anchor Link

One setting as config.yaml has it, or Hermes' default. `None` when unset or not a scalar.

-   `display.language`
-   `terminal`: `backend`, `cwd`, `home_mode`
-   `browser`: `cloud_provider`, `engine`, `headed`, `command_timeout`, `inactivity_timeout`, `allow_private_urls`, `auto_local_for_private_urls`, `use_real_profile`, `dialog_policy`, `dialog_timeout_s`, `restrict_evaluate`, `allow_unsafe_evaluate`, `snapshot_threshold`
-   `web`: `backend`, `search_backend`, `extract_backend`, `extract_char_limit`, `keyless_fallback`, `keyless_rescue`, `cache_enabled`, `cache_ttl_minutes`
-   `gateway`: `trust_env`, `max_inbound_media_bytes`
-   `voice`: `silence_threshold`, `voice_chat_mode`
-   `auxiliary.vision`: `provider`, `model`, `base_url` (without credentials), `timeout`, `temperature`

A plugin also reads the keys named after itself: `terminal.<plugin>_*` (dashes become underscores) and `browser.<plugin>.*`, except names that hold a credential and keys that belong to another installed plugin. Any other key raises `ValueError`.

Copy Text

```
HostSettings.get(key: str) -> HostSetting
```

See [`HostSetting`](/docs/developer-guide/plugins/sdk/services#host-setting).

## [HttpError](#http-error)Copy Anchor Link

A request Hermes did not send or could not complete. The message is safe to show the user.

`from hermes_sdk import HttpError` or `from hermes_sdk.services import HttpError`

Copy Text

```
HttpError(message: str, reason: HttpFailure = 'failed')
```

See [`HttpFailure`](/docs/developer-guide/plugins/sdk/services#http-failure).

## [HttpFailure](#http-failure)Copy Anchor Link

`refused`: Hermes policy forbids the URL, host or credential. `failed`: retry later.

`from hermes_sdk import HttpFailure` or `from hermes_sdk.services import HttpFailure`

Copy Text

```
HttpFailure = Literal['sign_in_required', 'refused', 'failed']
```

## [HttpResponse](#http-response)Copy Anchor Link

The server's answer. Hermes replaces a credential it attached with `[REDACTED]`.

`from hermes_sdk import HttpResponse` or `from hermes_sdk.services import HttpResponse`

Copy Text

```
HttpResponse(status: int, headers: Mapping[str, str], body: bytes)
```

### [HttpResponse.text](#http-response-text)Copy Anchor Link

The body decoded as UTF-8. Invalid bytes are replaced.

Copy Text

```
HttpResponse.text: str
```

### [HttpResponse.json](#http-response-json)Copy Anchor Link

The body parsed as JSON.

Copy Text

```
HttpResponse.json() -> object
```

## [HttpService](#http-service)Copy Anchor Link

Requests Hermes sends for this plugin under the active profile's network policy.

`from hermes_sdk import HttpService` or `from hermes_sdk.services import HttpService`

Copy Text

```
class HttpService(Protocol): ...
```

### [HttpService.request](#http-service-request)Copy Anchor Link

Send one request and return the answer; a redirect is returned, never followed.

Without `auth`, the URL must pass `PolicyService.check_fetch` and every address the host resolves at connect time must be public. `auth` names an `oauth:` client of this plugin or a Hermes sign-in listed under `requires_auth`; Hermes attaches that credential only for the client's or sign-in's own hosts. Raises `HttpError`, or `OAuthError` for an `oauth:` client.

Copy Text

```
HttpService.request(method: str, url: str, *, headers: Mapping[str, str] | None = None, json: object = None, content: bytes | None = None, auth: str | None = None, timeout: float = 30.0) -> HttpResponse
```

See [`HttpResponse`](/docs/developer-guide/plugins/sdk/services#http-response).

## [Image](#image)Copy Anchor Link

A picture for the model: `(mime type, bytes)`, such as `("image/png", data)`.

`from hermes_sdk import Image` or `from hermes_sdk.services import Image`

Copy Text

```
Image = tuple[str, bytes]
```

## [LlmService](#llm-service)Copy Anchor Link

Complete a chat with the active profile's host-managed model.

`task` selects an auxiliary task registered by this plugin. The host enforces routing policy. `purpose` labels the call for usage reporting. `images` are sent after the last user message; the model must read pictures.

`from hermes_sdk import LlmService` or `from hermes_sdk.services import LlmService`

Copy Text

```
class LlmService(Protocol): ...
```

### [LlmService.complete](#llm-service-complete)Copy Anchor Link

Send the messages and return the reply text.

Copy Text

```
LlmService.complete(messages: Sequence[Mapping[str, object]], *, images: Sequence[Image] = (), max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> str
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image).

### [LlmService.acomplete](#llm-service-acomplete)Copy Anchor Link

`complete` without blocking the event loop.

Copy Text

```
LlmService.acomplete(messages: Sequence[Mapping[str, object]], *, images: Sequence[Image] = (), max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> str
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image).

### [LlmService.structured](#llm-service-structured)Copy Anchor Link

Ask for one JSON value about _inputs_ (text and pictures, at least one).

With a JSON _schema_ the answer is validated against it and a mismatch raises `ValueError`. An answer that is not JSON leaves `data` None.

Copy Text

```
LlmService.structured(instructions: str, inputs: Sequence[str | Image], *, schema: Mapping[str, object] | None = None, system: str | None = None, max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> Completion
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image), [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

### [LlmService.astructured](#llm-service-astructured)Copy Anchor Link

`structured` without blocking the event loop.

Copy Text

```
LlmService.astructured(instructions: str, inputs: Sequence[str | Image], *, schema: Mapping[str, object] | None = None, system: str | None = None, max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> Completion
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image), [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

## [McpResult](#mcp-result)Copy Anchor Link

One MCP tool answer. `ok` False carries the error Hermes or the server reported.

`structured` is the tool's `structuredContent` when it sent one. `truncated` marks an answer cut at 64 KB.

`from hermes_sdk import McpResult` or `from hermes_sdk.services import McpResult`

Copy Text

```
McpResult(
    ok: bool,
    result: Json = None,
    error: str | None = None,
    structured: Json = None,
    truncated: bool = False,
)
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## [McpService](#mcp-service)Copy Anchor Link

Tools of the MCP servers the user granted this plugin in its `mcp_allowlist` setting.

`from hermes_sdk import McpService` or `from hermes_sdk.services import McpService`

Copy Text

```
class McpService(Protocol): ...
```

### [McpService.call](#mcp-service-call)Copy Anchor Link

Call _tool_ on _server_ through Hermes' own connection, trust checks and circuit breaker.

Raises `PermissionError` unless `plugins.entries.<plugin>.mcp_allowlist` names _server_. `timeout` is clamped to 1-600 seconds.

Copy Text

```
McpService.call(server: str, tool: str, args: Mapping[str, object] | None = None, *, timeout: float = 30.0) -> McpResult
```

See [`McpResult`](/docs/developer-guide/plugins/sdk/services#mcp-result).

## [MediaService](#media-service)Copy Anchor Link

Speech and generated media through the profile's selected routes and native policy.

`from hermes_sdk import MediaService` or `from hermes_sdk.services import MediaService`

Copy Text

```
class MediaService(Protocol): ...
```

### [MediaService.settings](#media-service-settings)Copy Anchor Link

Effective speech choices, without provider credentials.

Copy Text

```
MediaService.settings() -> SpeechSettings
```

See [`SpeechSettings`](/docs/developer-guide/plugins/sdk/services#speech-settings).

### [MediaService.transcribe](#media-service-transcribe)Copy Anchor Link

Transcribe with the profile's selected provider and the host's file and upload checks.

Copy Text

```
MediaService.transcribe(path: str, *, model: str | None = None) -> Transcript
```

See [`Transcript`](/docs/developer-guide/plugins/sdk/services#transcript).

### [MediaService.transcribe\_local](#media-service-transcribe-local)Copy Anchor Link

Use an installed local recognizer only. Never installs one or uploads the recording.

Copy Text

```
MediaService.transcribe_local(path: str, *, model: str | None = None) -> Transcript
```

See [`Transcript`](/docs/developer-guide/plugins/sdk/services#transcript).

### [MediaService.synthesize](#media-service-synthesize)Copy Anchor Link

Speak with the configured backend. A long reply can produce several files.

Copy Text

```
MediaService.synthesize(text: str) -> SpeechAudio
```

See [`SpeechAudio`](/docs/developer-guide/plugins/sdk/services#speech-audio).

### [MediaService.stream\_pcm](#media-service-stream-pcm)Copy Anchor Link

Send mono signed PCM16 chunks and their sample rate to a synchronous receiver.

Return anything but `True` from the receiver to stop after that chunk. The result is `False` when no audio was delivered.

Copy Text

```
MediaService.stream_pcm(text: str, receive: Callable[[bytes, int], bool]) -> bool
```

### [MediaService.cache](#media-service-cache)Copy Anchor Link

Cache an expiring provider URL with the host's redirect checks and size limits.

Copy Text

```
MediaService.cache(kind: Literal['image', 'video'], url: str) -> str
```

### [MediaService.save\_inbound](#media-service-save-inbound)Copy Anchor Link

Store a received file in this profile's media cache for an `Inbound` message.

Hermes classifies it by name and type as the built-in platforms do; `kind` decides only when those are ambiguous. Raises `ValueError` for an image Hermes cannot read.

Copy Text

```
MediaService.save_inbound(data: bytes, *, filename: str = '', mime_type: str = '', kind: Literal['image', 'video', 'audio', 'document'] | None = None) -> Attachment
```

See [`Attachment`](/docs/developer-guide/plugins/sdk/platform#attachment).

### [MediaService.max\_inbound\_bytes](#media-service-max-inbound-bytes)Copy Anchor Link

The largest received file the user lets Hermes hold in memory. `0` means no limit.

Check a file's announced size before downloading it.

Copy Text

```
MediaService.max_inbound_bytes() -> int
```

### [MediaService.accepts\_images](#media-service-accepts-images)Copy Anchor Link

Whether the current model route accepts images inline in tool results.

Copy Text

```
MediaService.accepts_images() -> bool
```

### [MediaService.native\_image](#media-service-native-image)Copy Anchor Link

Prepare an inline image for the current model without a separate vision call.

Copy Text

```
MediaService.native_image(source: str, question: str) -> NativeImage
```

See [`NativeImage`](/docs/developer-guide/plugins/sdk/services#native-image).

## [ModelServices](#model-services)Copy Anchor Link

Read storage, declared secrets and host facts inside provider methods, not discovery.

`from hermes_sdk import ModelServices` or `from hermes_sdk.services import ModelServices`

Copy Text

```
@dataclass(frozen=True, slots=True)
class ModelServices:
    secrets: SecretsReader = field(repr=False)
    version: str
```

See [`SecretsReader`](/docs/developer-guide/plugins/sdk/services#secrets-reader).

### [ModelServices.data\_dir](#model-services-data-dir)Copy Anchor Link

The package's data directory under the active profile.

Copy Text

```
ModelServices.data_dir: Path
```

### [ModelServices.login\_dir](#model-services-login-dir)Copy Anchor Link

The serving profile's folder for this package's CLI sign-ins, `<profile>/cli-logins/<package>`.

Not created. Hermes' own Sign in adds pooled accounts in folders inside it.

Copy Text

```
ModelServices.login_dir: Path
```

### [ModelServices.cli\_prefix](#model-services-cli-prefix)Copy Anchor Link

How a command for the serving profile starts, for instructions a user copies.

`hermes` for the default profile, `hermes -p <name>` for a named one. Also `hermes -p default` while another profile is the user's active one, since a bare `hermes` would open that profile.

Copy Text

```
ModelServices.cli_prefix: str
```

### [ModelServices.owner\_setting](#model-services-owner-setting)Copy Anchor Link

This package's setting _key_ as the install owner set it, for guards a served profile must not lift.

One value from each owner config that sets it: the profile this Hermes process started for, then the install's default profile. The serving profile's own config never counts. Raises `PermissionError` when an owner config cannot be read, so a guard can refuse.

Copy Text

```
ModelServices.owner_setting(key: str) -> tuple[object, ...]
```

### [ModelServices.process\_env](#model-services-process-env)Copy Anchor Link

A new environment for a process this package starts, with Hermes' secrets removed.

Built by Hermes for the serving profile. Each name in _keep_ carries that profile's own value. Hermes passes basic runtime variables such as PATH and HOME. Each additional name needs `requires_env` or `optional_env`. Names Hermes never passes to a child raise `ValueError`.

Copy Text

```
ModelServices.process_env(keep: Sequence[str] = ()) -> dict[str, str]
```

## [NavigationDecision](#navigation-decision)Copy Anchor Link

A normalized navigation target or a refusal. Rule details accompany blocklist hits.

`from hermes_sdk import NavigationDecision` or `from hermes_sdk.services import NavigationDecision`

Copy Text

```
class NavigationDecision(TypedDict):
    url: str | None
    error: str | None
    host: str | None
    rule: str | None
    source: str | None
```

## [OAuthError](#oauth-error)Copy Anchor Link

A sign-in operation Hermes could not complete. The message is safe to show the user.

`from hermes_sdk import OAuthError` or `from hermes_sdk.services import OAuthError`

Copy Text

```
class OAuthError(HttpError):
    reason: HttpFailure = reason
```

See [`HttpError`](/docs/developer-guide/plugins/sdk/services#http-error), [`HttpFailure`](/docs/developer-guide/plugins/sdk/services#http-failure).

## [OAuthResponse](#oauth-response)Copy Anchor Link

The answer to an `OAuthService.request` call.

`from hermes_sdk import OAuthResponse` or `from hermes_sdk.services import OAuthResponse`

Copy Text

```
OAuthResponse = HttpResponse
```

See [`HttpResponse`](/docs/developer-guide/plugins/sdk/services#http-response).

## [OAuthService](#oauth-service)Copy Anchor Link

Sign-ins for the OAuth clients this plugin declares under `oauth:` in `plugin.yaml`.

Hermes runs the browser sign-in, stores the grant in the active profile, refreshes it under a lock and attaches the token to requests for the declared hosts. The plugin never receives a token. Each call raises `OAuthError` when it cannot complete.

`from hermes_sdk import OAuthService` or `from hermes_sdk.services import OAuthService`

Copy Text

```
class OAuthService(Protocol): ...
```

### [OAuthService.status](#oauth-service-status)Copy Anchor Link

Return the stored sign-in state for this client.

Copy Text

```
OAuthService.status(client: str) -> OAuthStatus
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status).

### [OAuthService.request](#oauth-service-request)Copy Anchor Link

Send to a declared host with the token attached; redirects are returned, not followed.

A `401` answer makes Hermes refresh the grant once and send the same request again, unless another request already replaced the rejected token.

Copy Text

```
OAuthService.request(client: str, method: str, url: str, *, json: object = None, content: bytes | None = None, headers: Mapping[str, str] | None = None, timeout: float = 30.0) -> OAuthResponse
```

See [`OAuthResponse`](/docs/developer-guide/plugins/sdk/services#oauth-response).

### [OAuthService.sign\_in](#oauth-service-sign-in)Copy Anchor Link

Run the browser sign-in in the user's terminal. Refused where nobody can answer it.

`redirect_uri` replaces the declared one for this sign-in, for a user whose own OAuth app lists another. It must be `http` or `https` on `127.0.0.1` or `localhost` with a port; for `https` Hermes serves a temporary self-signed certificate that the browser warns about. `scopes` asks for fewer of the declared scopes, never for others.

Copy Text

```
OAuthService.sign_in(client: str, *, open_browser: bool = True, timeout: float | None = None, redirect_uri: str | None = None, scopes: Sequence[str] | None = None) -> OAuthStatus
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status).

### [OAuthService.sign\_out](#oauth-service-sign-out)Copy Anchor Link

Remove the stored grant from this profile. `False` when there was none.

Copy Text

```
OAuthService.sign_out(client: str) -> bool
```

## [OAuthStatus](#oauth-status)Copy Anchor Link

The stored sign-in for one declared client, without any token.

`from hermes_sdk import OAuthStatus` or `from hermes_sdk.services import OAuthStatus`

Copy Text

```
OAuthStatus(
    client: str,
    state: OAuthState,
    expires_at: float | None = None,
    scopes: tuple[str, ...] = (),
    refreshable: bool = False,
    revoked_reason: str | None = None,
)
```

See [`OAuthState`](/docs/developer-guide/plugins/sdk/services#oauth-state).

### [OAuthStatus.signed\_in](#oauth-status-signed-in)Copy Anchor Link

Whether the client has a usable sign-in.

Copy Text

```
OAuthStatus.signed_in: bool
```

## [PolicyService](#policy-service)Copy Anchor Link

Ask the owning host about policy without reading its configuration.

`from hermes_sdk import PolicyService` or `from hermes_sdk.services import PolicyService`

Copy Text

```
class PolicyService(Protocol): ...
```

### [PolicyService.version](#policy-service-version)Copy Anchor Link

The host release used for plugin compatibility checks.

Copy Text

```
PolicyService.version() -> str
```

### [PolicyService.is\_managed](#policy-service-is-managed)Copy Anchor Link

Would replacing this dotted setting affect an operator pin?

Copy Text

```
PolicyService.is_managed(key: str) -> bool
```

### [PolicyService.check\_read](#policy-service-check-read)Copy Anchor Link

Return the host's refusal or None. Pass an absolute path for a non-host workspace.

Copy Text

```
PolicyService.check_read(path: str | Path) -> str | None
```

### [PolicyService.check\_write](#policy-service-check-write)Copy Anchor Link

Return a write denial or None. This check does not grant approval.

Copy Text

```
PolicyService.check_write(path: str | Path) -> str | None
```

### [PolicyService.check\_fetch](#policy-service-check-fetch)Copy Anchor Link

Return why Hermes would not fetch this URL server-side, or None.

Applies the secret-in-URL, site blocklist and private-address checks that `Services.http` applies before it sends. Redirect targets need their own check.

Copy Text

```
PolicyService.check_fetch(url: str) -> str | None
```

### [PolicyService.check\_navigation](#policy-service-check-navigation)Copy Anchor Link

Check token patterns, metadata endpoints and site rules for local browsing.

This does not authorize server-side fetching or check redirect targets.

Copy Text

```
PolicyService.check_navigation(url: str) -> NavigationDecision
```

See [`NavigationDecision`](/docs/developer-guide/plugins/sdk/services#navigation-decision).

### [PolicyService.cache\_path](#policy-service-cache-path)Copy Anchor Link

Translate an existing host cache path for the active terminal backend.

Copy Text

```
PolicyService.cache_path(path: str) -> str
```

### [PolicyService.protected\_paths](#policy-service-protected-paths)Copy Anchor Link

Credential files and directories `check_write` refuses, sorted; a directory ends in a separator.

`home` selects the user home to list. By default it covers each home Hermes guards.

Copy Text

```
PolicyService.protected_paths(home: str | Path | None = None) -> tuple[str, ...]
```

### [PolicyService.connected\_platforms](#policy-service-connected-platforms)Copy Anchor Link

Messaging platforms this profile's running gateway reports connected, sorted. Empty when none runs.

Copy Text

```
PolicyService.connected_platforms() -> tuple[str, ...]
```

## [PostedMessage](#posted-message)Copy Anchor Link

A message this plugin posted in the session's chat. A refused post has `ok` False and an `error` code.

`from hermes_sdk import PostedMessage` or `from hermes_sdk.services import PostedMessage`

Copy Text

```
@dataclass(frozen=True, slots=True)
class PostedMessage:
    ok: bool
    message_id: str | None
    error: str | None
```

### [PostedMessage.edit](#posted-message-edit)Copy Anchor Link

Replace the text in place, or post it again where the chat cannot edit.

Hermes edits only in the chat of the session the current call serves.

Copy Text

```
PostedMessage.edit(text: str) -> PostedMessage
```

## [ProcessRole](#process-role)Copy Anchor Link

What the Hermes parent process is running as. `serve`: a `hermes serve` or `hermes dashboard` backend.

`from hermes_sdk import ProcessRole` or `from hermes_sdk.services import ProcessRole`

Copy Text

```
ProcessRole = Literal['gateway', 'tui', 'cli', 'worker', 'serve']
```

## [Profiles](#profiles)Copy Anchor Link

Profile names on this machine and the profile serving this activation.

`from hermes_sdk import Profiles` or `from hermes_sdk.services import Profiles`

Copy Text

```
Profiles(names: tuple[str, ...], active: str)
```

## [RedactionService](#redaction-service)Copy Anchor Link

Mask sensitive values before displaying or exporting text.

`from hermes_sdk import RedactionService` or `from hermes_sdk.services import RedactionService`

Copy Text

```
class RedactionService(Protocol): ...
```

### [RedactionService.redact](#redaction-service-redact)Copy Anchor Link

Mask recognized secrets in text.

Copy Text

```
RedactionService.redact(text: str) -> str
```

### [RedactionService.redact\_registered](#redaction-service-redact-registered)Copy Anchor Link

Mask only exact values registered for redaction in this profile.

Copy Text

```
RedactionService.redact_registered(text: str) -> str
```

### [RedactionService.redact\_value](#redaction-service-redact-value)Copy Anchor Link

Copy a JSON value with secrets masked in its strings, keys and credential-named fields.

Keys that become equal once masked are numbered, as in `*** (2)`, so no entry is lost.

Tuples become lists. A structure Hermes cannot verify comes back as a placeholder. Raises `TypeError` or `ValueError` for a value that is not JSON or is too large.

Copy Text

```
RedactionService.redact_value(value: object) -> Json
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### [RedactionService.proxy\_error](#redaction-service-proxy-error)Copy Anchor Link

Text for a failed request that repeats no proxy credential.

Pass the request's target URLs, and name a proxy your plugin chose with `proxy`. If a proxy that could have carried the request holds credentials, a path or a query, the answer names only the error type and the proxy host. Otherwise it is the error text after `redact`.

A proxy URL with a login is also recognized among `urls`, but one without an `@` is not. A target with both an explicit port and an `@` in its path may be taken for such a proxy.

Copy Text

```
RedactionService.proxy_error(exc: BaseException | str, *urls: str, proxy: str | None = None) -> str
```

## [SecretsReader](#secrets-reader)Copy Anchor Link

Only names in requires\_env or optional\_env are available.

`from hermes_sdk import SecretsReader` or `from hermes_sdk.services import SecretsReader`

Copy Text

```
class SecretsReader(Protocol): ...
```

### [SecretsReader.get](#secrets-reader-get)Copy Anchor Link

Return the declared secret, or `None` when it is not set.

Copy Text

```
SecretsReader.get(name: str) -> str | None
```

### [SecretsReader.location](#secrets-reader-location)Copy Anchor Link

Display label for the active profile's environment file, for setup messages only.

Copy Text

```
SecretsReader.location() -> str
```

## [SecretsService](#secrets-service)Copy Anchor Link

Declared secrets of the active profile, readable and writable.

`from hermes_sdk import SecretsService` or `from hermes_sdk.services import SecretsService`

Copy Text

```
class SecretsService(SecretsReader, Protocol): ...
```

See [`SecretsReader`](/docs/developer-guide/plugins/sdk/services#secrets-reader).

### [SecretsService.get](#secrets-service-get)Copy Anchor Link

Return the declared secret, or `None` when it is not set.

Copy Text

```
SecretsService.get(name: str) -> str | None
```

### [SecretsService.location](#secrets-service-location)Copy Anchor Link

Display label for the active profile's environment file, for setup messages only.

Copy Text

```
SecretsService.location() -> str
```

### [SecretsService.set](#secrets-service-set)Copy Anchor Link

Save a `requires_env` or `optional_env` value to the active profile's environment file.

Raises `ValueError` for any other name, a name Hermes reads, one that another installed plugin requires (`requires_env`, or a required `config_schema` secret), and one the administrator pins. Plugins that all list a name as optional share it.

Copy Text

```
SecretsService.set(name: str, value: str) -> None
```

### [SecretsService.delete](#secrets-service-delete)Copy Anchor Link

Remove a declared value from that file, under the same rules. A name the file does not hold is ignored, so a value the shell exports stays.

Copy Text

```
SecretsService.delete(name: str) -> None
```

## [Services](#services)Copy Anchor Link

Plugin-owned storage and host operations, independent of any one conversation.

`from hermes_sdk import Services` or `from hermes_sdk.services import Services`

Copy Text

```
@dataclass(frozen=True, slots=True)
class Services:
    settings: SettingsService
    secrets: SecretsService
    llm: LlmService
    redaction: RedactionService
    policy: PolicyService
    oauth: OAuthService
    sessions: SessionReader
    backends: Backends
    http: HttpService
    models: ModelFacts
    tools: ToolsService
    cron: CronService
    mcp: McpService
    host_settings: HostSettings
    events: EventService = field(default_factory=_unavailable_events)
    state: StateService = field(default_factory=_unavailable_state, kw_only=True)
```

See [`SettingsService`](/docs/developer-guide/plugins/sdk/services#settings-service), [`SecretsService`](/docs/developer-guide/plugins/sdk/services#secrets-service), [`LlmService`](/docs/developer-guide/plugins/sdk/services#llm-service), [`RedactionService`](/docs/developer-guide/plugins/sdk/services#redaction-service), [`PolicyService`](/docs/developer-guide/plugins/sdk/services#policy-service), [`OAuthService`](/docs/developer-guide/plugins/sdk/services#oauth-service), [`SessionReader`](/docs/developer-guide/plugins/sdk/services#session-reader), [`Backends`](/docs/developer-guide/plugins/sdk/services#backends), [`HttpService`](/docs/developer-guide/plugins/sdk/services#http-service), [`ModelFacts`](/docs/developer-guide/plugins/sdk/models#model-facts), [`ToolsService`](/docs/developer-guide/plugins/sdk/services#tools-service), [`CronService`](/docs/developer-guide/plugins/sdk/services#cron-service), [`McpService`](/docs/developer-guide/plugins/sdk/services#mcp-service), [`HostSettings`](/docs/developer-guide/plugins/sdk/services#host-settings), [`EventService`](/docs/developer-guide/plugins/sdk/services#event-service), [`StateService`](/docs/developer-guide/plugins/sdk/services#state-service).

### [Services.media](#services-media)Copy Anchor Link

Speech, cached media and inline images for the serving profile.

Copy Text

```
Services.media: MediaService
```

See [`MediaService`](/docs/developer-guide/plugins/sdk/services#media-service).

### [Services.profile](#services-profile)Copy Anchor Link

Name of the serving profile, never a profile selector.

Copy Text

```
Services.profile: str
```

### [Services.profiles](#services-profiles)Copy Anchor Link

Profile names on this machine and the one being served.

Copy Text

```
Services.profiles: Profiles
```

See [`Profiles`](/docs/developer-guide/plugins/sdk/services#profiles).

### [Services.process\_role](#services-process-role)Copy Anchor Link

Role of the Hermes parent, including when this plugin runs in a child.

Copy Text

```
Services.process_role: ProcessRole
```

See [`ProcessRole`](/docs/developer-guide/plugins/sdk/services#process-role).

### [Services.skills](#services-skills)Copy Anchor Link

Every loadable skill in the serving profile's skill folders, disabled ones included.

Copy Text

```
Services.skills() -> tuple[SkillInfo, ...]
```

See [`SkillInfo`](/docs/developer-guide/plugins/sdk/services#skill-info).

### [Services.inventory](#services-inventory)Copy Anchor Link

Plugins and tools registered in this profile now. Listing a tool does not grant a call.

Copy Text

```
Services.inventory() -> PluginInventory
```

See [`PluginInventory`](/docs/developer-guide/plugins/sdk/services#plugin-inventory).

### [Services.has\_provider](#services-has-provider)Copy Anchor Link

Check a plugin provider slot in this profile, not credentials or readiness.

Use the family from `register_<family>_provider`, such as `tts` or `transcription`. Unknown families raise `ValueError`.

Copy Text

```
Services.has_provider(family: str, name: str) -> bool
```

### [Services.data\_dir](#services-data-dir)Copy Anchor Link

The plugin's existing profile-local data path. Create it before writing.

Copy Text

```
Services.data_dir: Path
```

### [Services.legacy\_data\_dir](#services-legacy-data-dir)Copy Anchor Link

Where `ctx.state.data_dir` kept this plugin's files, for moving them to `data_dir`. Not created.

Copy Text

```
Services.legacy_data_dir: Path
```

### [Services.curated\_memory](#services-curated-memory)Copy Anchor Link

Text of the serving profile's curated memory file, read-only. Empty when missing or unreadable.

Copy Text

```
Services.curated_memory(target: CuratedMemory) -> str
```

See [`CuratedMemory`](/docs/developer-guide/plugins/sdk/services#curated-memory).

### [Services.profile\_home](#services-profile-home)Copy Anchor Link

Resolve the serving profile for existing plugin files outside data\_dir.

Copy Text

```
Services.profile_home: Path
```

### [Services.media\_dir](#services-media-dir)Copy Anchor Link

The profile's directory for generated files of this kind, created if needed.

Put `MEDIA:<path>` on its own line in a reply to deliver a file from it.

Copy Text

```
Services.media_dir(kind: MediaKind) -> Path
```

See [`MediaKind`](/docs/developer-guide/plugins/sdk/services#media-kind).

## [SessionHit](#session-hit)Copy Anchor Link

One message matching a search, with a short excerpt around the match.

`from hermes_sdk import SessionHit` or `from hermes_sdk.services import SessionHit`

Copy Text

```
SessionHit(
    session_id: str,
    role: str,
    snippet: str,
    timestamp: float | None,
)
```

## [SessionInfo](#session-info)Copy Anchor Link

One stored conversation as a listing shows it. Times are epoch seconds.

`from hermes_sdk import SessionInfo` or `from hermes_sdk.services import SessionInfo`

Copy Text

```
SessionInfo(
    session_id: str,
    source: str,
    title: str | None,
    model: str | None,
    started_at: float,
    last_active: float | None,
    message_count: int,
)
```

## [SessionMessage](#session-message)Copy Anchor Link

One transcript row: its role and text, with the tool that produced a tool row.

`from hermes_sdk import SessionMessage` or `from hermes_sdk.services import SessionMessage`

Copy Text

```
SessionMessage(
    role: str,
    text: str,
    timestamp: float,
    tool_name: str | None = None,
)
```

## [SessionOrigin](#session-origin)Copy Anchor Link

The messaging chat a session runs in, with the platform's own IDs.

`from hermes_sdk import SessionOrigin` or `from hermes_sdk.services import SessionOrigin`

Copy Text

```
SessionOrigin(
    platform: str,
    chat_id: str,
    chat_type: str = '',
    thread_id: str = '',
    user_id: str = '',
    user_name: str = '',
)
```

## [SessionReader](#session-reader)Copy Anchor Link

The serving profile's stored conversations.

Reads skip background sources (`tool`, `oneshot`, `kanban`) in listings and search. A session that is unknown or belongs to another profile reads as empty; reads never raise for it.

`from hermes_sdk import SessionReader` or `from hermes_sdk.services import SessionReader`

Copy Text

```
class SessionReader(Protocol): ...
```

### [SessionReader.list](#session-reader-list)Copy Anchor Link

Sessions by last activity, newest first, skipping `offset` of them. `limit` is 1 to 100.

Copy Text

```
SessionReader.list(*, limit: int = 20, offset: int = 0) -> tuple[SessionInfo, ...]
```

See [`SessionInfo`](/docs/developer-guide/plugins/sdk/services#session-info).

### [SessionReader.transcript](#session-reader-transcript)Copy Anchor Link

The rows people see, oldest first. With `limit`, only the newest that many.

Copy Text

```
SessionReader.transcript(session_id: str, *, limit: int | None = None) -> tuple[SessionMessage, ...]
```

See [`SessionMessage`](/docs/developer-guide/plugins/sdk/services#session-message).

### [SessionReader.usage](#session-reader-usage)Copy Anchor Link

Token counts and spend for one session, or `None` when it is unknown.

Copy Text

```
SessionReader.usage(session_id: str) -> SessionUsage | None
```

See [`SessionUsage`](/docs/developer-guide/plugins/sdk/services#session-usage).

### [SessionReader.search](#session-reader-search)Copy Anchor Link

Full-text search over message text, best matches first. `limit` is 1 to 100.

Copy Text

```
SessionReader.search(query: str, *, limit: int = 20) -> tuple[SessionHit, ...]
```

See [`SessionHit`](/docs/developer-guide/plugins/sdk/services#session-hit).

### [SessionReader.delete](#session-reader-delete)Copy Anchor Link

Delete a session with its compression lineage and delegated children; return the removed IDs.

Hermes refuses with `PermissionError` while a turn or compression holds the session, and runs the usual cleanup and `hooks.session.deleted` subscribers after the delete.

Copy Text

```
SessionReader.delete(session_id: str) -> tuple[str, ...]
```

## [SessionService](#session-service)Copy Anchor Link

The session a call serves: its identity, workspace and chat.

Every chat operation reaches only this session, as Hermes bound it for the current call.

`from hermes_sdk import SessionService` or `from hermes_sdk.services import SessionService`

Copy Text

```
@dataclass(frozen=True, slots=True)
class SessionService:
    session_id: str
```

### [SessionService.key](#session-service-key)Copy Anchor Link

The gateway's route key for this conversation, empty outside a gateway session.

Copy Text

```
SessionService.key: str
```

### [SessionService.origin](#session-service-origin)Copy Anchor Link

The messaging chat, or `None` for a local client, cron, or a call outside a session.

Copy Text

```
SessionService.origin: SessionOrigin | None
```

See [`SessionOrigin`](/docs/developer-guide/plugins/sdk/services#session-origin).

### [SessionService.chat\_type](#session-service-chat-type)Copy Anchor Link

The origin's chat type, empty without a messaging chat.

Copy Text

```
SessionService.chat_type: str
```

### [SessionService.post](#session-service-post)Copy Anchor Link

Show _text_ in this session's chat now, outside the reply. Refusals come back as a result.

Copy Text

```
SessionService.post(text: str) -> PostedMessage
```

See [`PostedMessage`](/docs/developer-guide/plugins/sdk/services#posted-message).

### [SessionService.ask](#session-service-ask)Copy Anchor Link

Ask the person to pick one choice and return its value.

Returns `None` when they cancel or nothing here can ask: only a synchronous slash command can ask, on a surface with a picker.

Copy Text

```
SessionService.ask(question: str, choices: Sequence[Choice]) -> str | None
```

See [`Choice`](/docs/developer-guide/plugins/sdk/services#choice).

### [SessionService.inject](#session-service-inject)Copy Anchor Link

Queue _text_ as the next user message of this session. `True` when a host accepted it.

A messaging chat requires `allow_gateway_injection: true` in this plugin's entry.

Copy Text

```
SessionService.inject(text: str) -> bool
```

### [SessionService.cwd](#session-service-cwd)Copy Anchor Link

The turn's workspace, or the profile terminal directory outside a local turn.

Copy Text

```
SessionService.cwd: str
```

### [SessionService.surface](#session-service-surface)Copy Anchor Link

The calling client or messaging platform, empty outside a session.

Copy Text

```
SessionService.surface: str
```

### [SessionService.cron](#session-service-cron)Copy Anchor Link

The scheduled job run executing this call in this profile, else `None`.

Delegated child agents read `None`: they are not the scheduled run.

Copy Text

```
SessionService.cron: CronExecution | None
```

See [`CronExecution`](/docs/developer-guide/plugins/sdk/services#cron-execution).

## [SessionUsage](#session-usage)Copy Anchor Link

Token counts and spend recorded for one session.

`from hermes_sdk import SessionUsage` or `from hermes_sdk.services import SessionUsage`

Copy Text

```
SessionUsage(
    session_id: str,
    model: str | None,
    api_calls: int,
    input_tokens: int,
    output_tokens: int,
    cache_read_tokens: int,
    cache_write_tokens: int,
    reasoning_tokens: int,
    cost_usd: float | None,
)
```

## [SettingsService](#settings-service)Copy Anchor Link

Read and write keys relative to this plugin's settings.

`from hermes_sdk import SettingsService` or `from hermes_sdk.services import SettingsService`

Copy Text

```
class SettingsService(Protocol): ...
```

### [SettingsService.get](#settings-service-get)Copy Anchor Link

Return the setting, or `default` when it is absent.

Copy Text

```
SettingsService.get(key: str, default: object = None) -> object
```

### [SettingsService.set](#settings-service-set)Copy Anchor Link

Save the setting in this plugin's own section.

Copy Text

```
SettingsService.set(key: str, value: object) -> None
```

### [SettingsService.provider](#settings-service-provider)Copy Anchor Link

Read one public setting of a media provider registered by this plugin.

Copy Text

```
SettingsService.provider(family: str, name: str, key: str, default: object = None) -> object
```

### [SettingsService.platform](#settings-service-platform)Copy Anchor Link

The `platforms.<name>` settings of a platform this plugin declared, read fresh each time.

Raises `ValueError` for any other platform, and in `@plugin.setup`, which runs before Hermes registers the platform.

Copy Text

```
SettingsService.platform(name: str) -> PlatformSettings
```

See [`PlatformSettings`](/docs/developer-guide/plugins/sdk/platform#platform-settings).

## [SetupContext](#setup-context)Copy Anchor Link

Profile services available before this plugin receives calls.

`from hermes_sdk import SetupContext` or `from hermes_sdk.services import SetupContext`

Copy Text

```
@dataclass(frozen=True, slots=True)
class SetupContext:
    plugin_id: str
    services: Services
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

### [SetupContext.spawn](#setup-context-spawn)Copy Anchor Link

Run a coroutine until it completes or this activation unloads. Cleanup cancels pending tasks.

Copy Text

```
SetupContext.spawn(coro: Coroutine[object, object, object], name: str | None = None) -> None
```

### [SetupContext.on\_cleanup](#setup-context-on-cleanup)Copy Anchor Link

Release an acquired resource even if a later setup step fails.

Copy Text

```
SetupContext.on_cleanup(callback: Callable[[], None]) -> None
```

## [SkillInfo](#skill-info)Copy Anchor Link

One skill in the serving profile's skill folders. `name` is what the skill loader accepts.

`enabled` False: the user turned it off, for every platform or for the calling one.

`from hermes_sdk import SkillInfo` or `from hermes_sdk.services import SkillInfo`

Copy Text

```
SkillInfo(
    name: str,
    description: str,
    category: str | None,
    enabled: bool,
    path: Path,
)
```

## [StateService](#state-service)Copy Anchor Link

Read, write and delete durable JSON key/value state owned by this plugin.

`from hermes_sdk import StateService` or `from hermes_sdk.services import StateService`

Copy Text

```
class StateService(Protocol): ...
```

### [StateService.get](#state-service-get)Copy Anchor Link

Return the stored value, or `default` when the key is absent.

Copy Text

```
StateService.get(key: str, default: object = None) -> object
```

### [StateService.set](#state-service-set)Copy Anchor Link

Store a JSON value under this key.

Copy Text

```
StateService.set(key: str, value: object) -> None
```

### [StateService.delete](#state-service-delete)Copy Anchor Link

Remove the key.

Copy Text

```
StateService.delete(key: str) -> None
```

## [ToolsService](#tools-service)Copy Anchor Link

Call another tool with the current invocation's grants and approvals.

`from hermes_sdk import ToolsService` or `from hermes_sdk.services import ToolsService`

Copy Text

```
class ToolsService(Protocol): ...
```

### [ToolsService.call](#tools-service-call)Copy Anchor Link

Return a decoded tool result or its original plain text. Requires a running tool.

Copy Text

```
ToolsService.call(name: str, args: Mapping[str, object]) -> object
```

## [BlueprintSlot](#blueprint-slot)Copy Anchor Link

A single fillable field on a blueprint.

`from hermes_sdk.services import BlueprintSlot`

Copy Text

```
BlueprintSlot(
    name: str,
    type: str,
    label: str,
    default: Any = None,
    options: tuple = (),
    optional: bool = False,
    help: str = '',
    strict: bool = True,
)
```

## [CronExecution](#cron-execution)Copy Anchor Link

One run of a cron job. `scheduled_instant` is `None` for a run started off schedule.

`from hermes_sdk.services import CronExecution`

Copy Text

```
CronExecution(
    job_id: str,
    job_name: str,
    execution_id: str,
    source: str,
    scheduled_instant: Optional[str],
    started_at: Optional[str],
    profile: str,
)
```

## [CuratedMemory](#curated-memory)Copy Anchor Link

`user`: the profile's `USER.md`. `memory`: the agent's own notes in `MEMORY.md`.

`from hermes_sdk.services import CuratedMemory`

Copy Text

```
CuratedMemory = Literal['user', 'memory']
```

## [EventService](#event-service)Copy Anchor Link

Send this plugin's own events to connected Hermes clients.

`from hermes_sdk.services import EventService`

Copy Text

```
class EventService(Protocol): ...
```

### [EventService.emit](#event-service-emit)Copy Anchor Link

Broadcast `plugin.<plugin id>.<event>` with a JSON object to every connected client.

`True` means Hermes accepted the event, not that a client was connected. Raises `ValueError` for an event name or plugin ID that cannot form one, and `TypeError` for a payload that is not JSON.

Copy Text

```
EventService.emit(event: str, payload: Mapping[str, object] | None = None) -> bool
```

## [IdleTaskRun](#idle-task-run)Copy Anchor Link

What the task function receives: plain data, so it crosses the isolated plugin host too (the plugin reaches its own `ctx` through the closure that registered the task).

`from hermes_sdk.services import IdleTaskRun`

Copy Text

```
IdleTaskRun(
    name: str,
    idle_for_seconds: float,
    last_run_at: Optional[str],
    run_count: int,
)
```

## [MediaKind](#media-kind)Copy Anchor Link

Kinds of generated media with a profile directory.

`from hermes_sdk.services import MediaKind`

Copy Text

```
MediaKind = Literal['audio', 'images', 'videos']
```

## [NativeImage](#native-image)Copy Anchor Link

An inline image for the model, with a text summary as fallback.

`from hermes_sdk.services import NativeImage`

Copy Text

```
NativeImage(text: str, data_url: str, summary: str)
```

## [OAuthFailure](#oauth-failure)Copy Anchor Link

`refused`: an undeclared client or host, or a sign-in nobody can answer. `failed`: retry later.

`from hermes_sdk.services import OAuthFailure`

Copy Text

```
OAuthFailure = HttpFailure
```

See [`HttpFailure`](/docs/developer-guide/plugins/sdk/services#http-failure).

## [OAuthState](#oauth-state)Copy Anchor Link

`sign_in_needed`: the plugin changed its `oauth:` entry since the user signed in.

`from hermes_sdk.services import OAuthState`

Copy Text

```
OAuthState = Literal['signed_in', 'signed_out', 'sign_in_needed', 'revoked']
```

## [PluginInventory](#plugin-inventory)Copy Anchor Link

A point-in-time listing, not permission to invoke a tool.

`from hermes_sdk.services import PluginInventory`

Copy Text

```
PluginInventory(plugins: tuple[RegisteredPlugin, ...], tools: tuple[RegisteredTool, ...])
```

See [`RegisteredPlugin`](/docs/developer-guide/plugins/sdk/services#registered-plugin), [`RegisteredTool`](/docs/developer-guide/plugins/sdk/services#registered-tool).

## [RegisteredPlugin](#registered-plugin)Copy Anchor Link

One discovered plugin and whether it is enabled.

`from hermes_sdk.services import RegisteredPlugin`

Copy Text

```
RegisteredPlugin(
    key: str,
    name: str,
    version: str,
    kind: str,
    enabled: bool,
)
```

## [RegisteredTool](#registered-tool)Copy Anchor Link

One registered tool and its toolset.

`from hermes_sdk.services import RegisteredTool`

Copy Text

```
RegisteredTool(name: str, toolset: str, description: str)
```

## [SpeechAudio](#speech-audio)Copy Anchor Link

Synthesized audio files. A long reply can produce several.

`from hermes_sdk.services import SpeechAudio`

Copy Text

```
SpeechAudio(paths: tuple[str, ...], provider: str, voice_compatible: bool)
```

## [SpeechSettings](#speech-settings)Copy Anchor Link

The profile's effective speech choices, without credentials.

`from hermes_sdk.services import SpeechSettings`

Copy Text

```
SpeechSettings(
    transcription_enabled: bool,
    transcription_provider: str,
    language: str | None,
    synthesis_provider: str,
    voice: str | None,
    wake_phrase: str,
    wake_surfaces: tuple[str, ...],
)
```

## [Transcript](#transcript)Copy Anchor Link

Transcribed text and the provider that produced it.

`from hermes_sdk.services import Transcript`

Copy Text

```
Transcript(text: str, provider: str)
```

## [is\_default\_soul](#is_default_soul)Copy Anchor Link

Whether _text_ is a `SOUL.md` Hermes wrote itself, current or older, that nobody edited.

`from hermes_sdk.services import is_default_soul`

Copy Text

```
is_default_soul(text: str) -> bool
```

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/services.md)
