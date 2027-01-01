# Profile services and media

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/services

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## BackendInfo

One selectable backend of a family: Hermes' own or an enabled plugin's.

`available` False carries the `reason` it cannot run (the user-facing fix). `route_keys` are a delegation backend's own route-entry keys an editor may write.

`from hermes_sdk import BackendInfo` or `from hermes_sdk.services import BackendInfo`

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

## Backends

The backend families' selection, and the settings of the plugin's own backends.

Each family keeps its selection and each backend's own settings in config.yaml:

-   `delegation`: `delegation.backend` and `delegation.backends.<name>`
-   `tts`: `tts.provider` and `tts.<name>`
-   `transcription`: `stt.provider` and `stt.<name>`
-   `web`: `web.backend` and `web.<name>`
-   `browser`: `browser.cloud_provider` and `browser.<name>`

`list`, `section` and `task_choices` answer for `delegation` only; an unsupported family raises `ValueError`. Every write goes to the active profile's config.yaml in one locked transaction and raises `PermissionError` on a package-manager-managed install. Outside `delegation`, changing a value the administrator pins raises it too. A key Remote Config locks refuses the whole write.

`from hermes_sdk import Backends` or `from hermes_sdk.services import Backends`

```
class Backends(Protocol): ...
```

### Backends.list

Hermes' own backends first (`default` for delegation), then every enabled plugin's, unavailable ones included with their reason.

```
Backends.list(family: str) -> tuple[BackendInfo, ...]
```

See [`BackendInfo`](/docs/developer-guide/plugins/sdk/services#backend-info).

### Backends.selected

The family's saved choice. Unset is `default` for `delegation` and empty for the others, where Hermes picks one itself.

```
Backends.selected(family: str) -> str
```

### Backends.select

Save _name_ as the family's choice.

Running sessions keep what they were built with and pick it up from their next session. `now` (the command being run) rebuilds that conversation's tools at its next turn instead (one prompt-cache break; never a fork's or a subagent's). Raises `ValueError` for a backend that cannot run, before anything is written, and when `now` names no conversation.

Outside `delegation`, _name_ must be a provider this plugin registered (a web provider's keyless tier counts as able to run), and `now` raises `ValueError`, as does a name Hermes would not resolve to that provider (a command provider of the same name, for example). A call during a model's turn or tool call raises `PermissionError`, and under `plugins.isolation: host` so does one from a background thread or task: only the user's own command, CLI, dashboard or setup action may change the choice.

```
Backends.select(family: str, name: str, *, now: CommandContext | None = None) -> None
```

See [`CommandContext`](/docs/developer-guide/plugins/sdk/commands#command-context).

### Backends.section

Public routing defaults and only the settings of backends this plugin owns.

```
Backends.section(family: str) -> Mapping[str, Json]
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### Backends.task\_choices

The per-task choices a new session's `delegate_task` offers the model, for a plugin's own form.

Read from the serving profile's current configuration, whichever plugin provides the backend, and never its settings. A running chat keeps the choices its tools were built with. Empty when the selected backend offers none (`default` never does), cannot run here or fails to answer.

This loads no plugin. A dashboard process may not have loaded the profile's plugins yet: then the answer is empty, and `list` lacks the name `selected` returns. Hermes releases without this call lack the method: check `hasattr(services.backends, "task_choices")`.

```
Backends.task_choices(family: str = 'delegation') -> tuple[TaskChoice, ...]
```

See [`TaskChoice`](/docs/developer-guide/plugins/sdk/services#task-choice).

### Backends.config

The settings block of backend _name_, one this plugin registered, as config.yaml has it now; empty when unset.

```
Backends.config(name: str, *, family: str = 'delegation') -> Mapping[str, Json]
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### Backends.update\_config

Read-modify-write that block: _change_ edits a copy in place and the result is saved in one transaction. When config.yaml changes in between, _change_ runs again on the new block. A backend this plugin did not register raises `ValueError`.

`select=True` also makes _name_ the family's choice in that transaction, under the rules of `select`.

```
Backends.update_config(name: str, change: Callable[[dict[str, Json]], None], *, family: str = 'delegation', select: bool = False) -> None
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## Choice

One answer a picker offers: `value` is what the call returns.

`from hermes_sdk import Choice` or `from hermes_sdk.services import Choice`

```
Choice(value: str, label: str, description: str = '')
```

## Completion

One structured answer. `data` is the parsed JSON value when the answer is one, else None.

`provider` and `model` name the route that answered. `cost` is Hermes' price for the call.

`from hermes_sdk import Completion` or `from hermes_sdk.services import Completion`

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

## CronJob

A scheduled job this plugin created, as the serving profile stores it now.

`schedule` is the form Hermes displays (`every 30m`, `0 9 * * *`). `state` is `scheduled`, `paused`, `completed` or `error`. Times are ISO 8601 in the profile's time zone.

`from hermes_sdk import CronJob` or `from hermes_sdk.services import CronJob`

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
    timezone: str | None = None,
    output_dir: str = '',
    paused_reason: str | None = None,
)
```

## CronService

Scheduled jobs of the serving profile that this plugin created.

Jobs run through the profile's scheduler like `hermes cron` jobs, with the same prompt checks and scheduler registration. Another plugin's or the user's job reads as unknown: changing one raises `LookupError`. A refused value raises `ValueError` before anything is saved.

`from hermes_sdk import CronService` or `from hermes_sdk.services import CronService`

```
class CronService(Protocol): ...
```

### CronService.list

This plugin's jobs, paused and finished ones included, in creation order.

```
CronService.list() -> tuple[CronJob, ...]
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### CronService.get

One of this plugin's jobs, or `None` for any other ID.

```
CronService.get(job_id: str) -> CronJob | None
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### CronService.create

Save and schedule a job. `schedule` repeats for `30m`, `every 2h` or a cron expression and runs once for an ISO time. `deliver` defaults to the calling chat, else `local`; `repeat` limits the number of runs.

`paused` saves the job without scheduling it until `resume`; `paused_reason` needs it. `timezone` is the IANA zone the schedule is read in, instead of the profile's. `enabled_toolsets` limits the job's agent to those toolsets, none for `()`; it cannot turn on one the profile disables. Enabled MCP servers are added to it unless it names one or `no_mcp`.

Inside a scheduled run, creating requires `cron.allow_agent_scheduling` (`PermissionError`). A job saved but not registered with an external scheduler raises `RuntimeError`; it stays listed, and `update`, `pause` or `resume` retries the registration.

```
CronService.create(schedule: str, prompt: str, *, name: str | None = None, deliver: str | None = None, skills: Sequence[str] = (), repeat: int | None = None, paused: bool = False, paused_reason: str | None = None, timezone: str | None = None, enabled_toolsets: Sequence[str] | None = None) -> CronJob
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### CronService.ensure\_named

This plugin's job named exactly `name`, created under the rules of `create` when it has none.

A paused or finished job counts while Hermes keeps it, and an existing one is returned as stored: the other arguments do not change it. Hermes removes a finished one-time job `cron.completed_retention_days` (7 by default) after its run; the next call then creates and schedules it again, so a plugin that wants it once must record that itself. An active job is registered with the scheduler again. More than one match raises `CronAmbiguousError`. Threads of one Hermes process cannot create a job twice; separate processes that may race need their own lock.

```
CronService.ensure_named(name: str, schedule: str, prompt: str, *, deliver: str | None = None, skills: Sequence[str] = (), repeat: int | None = None, enabled_toolsets: Sequence[str] | None = None) -> CronJob
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### CronService.preview\_next\_run

When a job created now with this schedule would first run (ISO 8601), without saving one.

`None` for a time that has passed. An invalid schedule or zone raises `ValueError`.

```
CronService.preview_next_run(schedule: str, *, timezone: str | None = None) -> str | None
```

### CronService.delivery\_platforms

Platforms that receive a job's output, lower-case; empty when it is only saved.

Without `job_id`, answers for the scheduled run executing this call, `None` outside one. With it, for that saved job of the profile, whoever created it, and `None` when there is none. Only platform names are returned, never a chat.

```
CronService.delivery_platforms(job_id: str | None = None) -> tuple[str, ...] | None
```

### CronService.agent\_scheduling\_allowed

Whether a scheduled run may create jobs here (`cron.allow_agent_scheduling`).

```
CronService.agent_scheduling_allowed: bool
```

### CronService.update

Change the given fields of a job; `None` leaves a field as it is.

```
CronService.update(job_id: str, *, name: str | None = None, schedule: str | None = None, prompt: str | None = None, deliver: str | None = None, skills: Sequence[str] | None = None, repeat: int | None = None) -> CronJob
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### CronService.pause

Stop future runs until `resume`. A finished job raises `ValueError`.

```
CronService.pause(job_id: str, *, reason: str | None = None) -> CronJob
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### CronService.resume

Schedule a paused job again. A run missed while paused follows the profile's catch-up policy.

```
CronService.resume(job_id: str) -> CronJob
```

See [`CronJob`](/docs/developer-guide/plugins/sdk/services#cron-job).

### CronService.remove

Delete a job and its saved output, stopping a run in progress.

```
CronService.remove(job_id: str) -> None
```

## HostSetting

A value read from `HostSettings`.

`from hermes_sdk import HostSetting` or `from hermes_sdk.services import HostSetting`

```
HostSetting = str | int | float | bool | None
```

## HostSettings

Hermes' own choices in the serving profile, read-only, from a list Hermes keeps.

`from hermes_sdk import HostSettings` or `from hermes_sdk.services import HostSettings`

```
class HostSettings(Protocol): ...
```

### HostSettings.get

One setting as config.yaml has it, or Hermes' default. `None` when unset or not a scalar.

-   `display.language`
-   `terminal`: `backend`, `cwd`, `home_mode`
-   `browser`: `cloud_provider`, `engine`, `headed`, `command_timeout`, `inactivity_timeout`, `allow_private_urls`, `auto_local_for_private_urls`, `use_real_profile`, `dialog_policy`, `dialog_timeout_s`, `restrict_evaluate`, `allow_unsafe_evaluate`, `snapshot_threshold`
-   `web`: `backend`, `search_backend`, `extract_backend`, `extract_char_limit`, `keyless_fallback`, `keyless_rescue`, `cache_enabled`, `cache_ttl_minutes`
-   `gateway`: `trust_env`, `max_inbound_media_bytes`
-   `voice`: `silence_threshold`, `voice_chat_mode`
-   `auxiliary.vision`: `provider`, `model`, `base_url` (without credentials), `timeout`, `temperature`

A plugin also reads the keys named after itself: `terminal.<plugin>_*` (dashes become underscores) and `browser.<plugin>.*`, except names that hold a credential and keys that belong to another installed plugin. Any other key raises `ValueError`.

```
HostSettings.get(key: str) -> HostSetting
```

See [`HostSetting`](/docs/developer-guide/plugins/sdk/services#host-setting).

## HttpError

A request Hermes did not send or could not complete. The message is safe to show the user.

`from hermes_sdk import HttpError` or `from hermes_sdk.services import HttpError`

```
HttpError(message: str, reason: HttpFailure = 'failed')
```

See [`HttpFailure`](/docs/developer-guide/plugins/sdk/services#http-failure).

## HttpFailure

`refused`: Hermes policy forbids the URL, host or credential. `failed`: retry later.

`from hermes_sdk import HttpFailure` or `from hermes_sdk.services import HttpFailure`

```
HttpFailure = Literal['sign_in_required', 'refused', 'failed']
```

## HttpResponse

The server's answer. Hermes replaces a credential it attached with `[REDACTED]`.

`from hermes_sdk import HttpResponse` or `from hermes_sdk.services import HttpResponse`

```
HttpResponse(status: int, headers: Mapping[str, str], body: bytes)
```

### HttpResponse.text

The body decoded as UTF-8. Invalid bytes are replaced.

```
HttpResponse.text: str
```

### HttpResponse.json

The body parsed as JSON.

```
HttpResponse.json() -> object
```

## HttpService

Requests Hermes sends for this plugin under the active profile's network policy.

`from hermes_sdk import HttpService` or `from hermes_sdk.services import HttpService`

```
class HttpService(Protocol): ...
```

### HttpService.request

Send one request and return the answer; a redirect is returned, never followed.

Without `auth`, the URL must pass `PolicyService.check_fetch` and every address the host resolves at connect time must be public. `auth` names an `oauth:` client of this plugin or a Hermes sign-in listed under `requires_auth`; Hermes attaches that credential only for the client's or sign-in's own hosts. Raises `HttpError`, or `OAuthError` for an `oauth:` client.

```
HttpService.request(method: str, url: str, *, headers: Mapping[str, str] | None = None, json: object = None, content: bytes | None = None, auth: str | None = None, timeout: float = 30.0) -> HttpResponse
```

See [`HttpResponse`](/docs/developer-guide/plugins/sdk/services#http-response).

## Image

A picture for the model: `(mime type, bytes)`, such as `("image/png", data)`.

`from hermes_sdk import Image` or `from hermes_sdk.services import Image`

```
Image = tuple[str, bytes]
```

## LlmService

Complete a chat with the active profile's host-managed model.

`task` selects an auxiliary task registered by this plugin. The host enforces routing policy. `purpose` labels the call for usage reporting. `images` are sent after the last user message; the model must read pictures.

`from hermes_sdk import LlmService` or `from hermes_sdk.services import LlmService`

```
class LlmService(Protocol): ...
```

### LlmService.complete

Send the messages and return the reply text.

```
LlmService.complete(messages: Sequence[Mapping[str, object]], *, images: Sequence[Image] = (), max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> str
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image).

### LlmService.acomplete

`complete` without blocking the event loop.

```
LlmService.acomplete(messages: Sequence[Mapping[str, object]], *, images: Sequence[Image] = (), max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> str
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image).

### LlmService.structured

Ask for one JSON value about _inputs_ (text and pictures, at least one).

With a JSON _schema_ the answer is validated against it and a mismatch raises `ValueError`. An answer that is not JSON leaves `data` None.

```
LlmService.structured(instructions: str, inputs: Sequence[str | Image], *, schema: Mapping[str, object] | None = None, system: str | None = None, max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> Completion
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image), [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

### LlmService.astructured

`structured` without blocking the event loop.

```
LlmService.astructured(instructions: str, inputs: Sequence[str | Image], *, schema: Mapping[str, object] | None = None, system: str | None = None, max_tokens: int | None = None, task: str | None = None, purpose: str | None = None, temperature: float | None = None, timeout: float | None = None) -> Completion
```

See [`Image`](/docs/developer-guide/plugins/sdk/services#image), [`Completion`](/docs/developer-guide/plugins/sdk/services#completion).

## McpResult

One MCP tool answer. `ok` False carries the error Hermes or the server reported.

`structured` is the tool's `structuredContent` when it sent one. `truncated` marks a text answer cut at 100,000 characters; a JSON answer is never cut.

`from hermes_sdk import McpResult` or `from hermes_sdk.services import McpResult`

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

## McpService

Tools of the MCP servers the user granted this plugin in its `mcp_allowlist` setting.

`from hermes_sdk import McpService` or `from hermes_sdk.services import McpService`

```
class McpService(Protocol): ...
```

### McpService.call

Call _tool_ on _server_ through Hermes' own connection, trust checks and circuit breaker.

Raises `PermissionError` unless `plugins.entries.<plugin>.mcp_allowlist` names _server_. `timeout` is clamped to 1-600 seconds.

```
McpService.call(server: str, tool: str, args: Mapping[str, object] | None = None, *, timeout: float = 30.0) -> McpResult
```

See [`McpResult`](/docs/developer-guide/plugins/sdk/services#mcp-result).

## MediaService

Speech and generated media through the profile's selected routes and native policy.

`from hermes_sdk import MediaService` or `from hermes_sdk.services import MediaService`

```
class MediaService(Protocol): ...
```

### MediaService.settings

Effective speech choices, without provider credentials.

```
MediaService.settings() -> SpeechSettings
```

See [`SpeechSettings`](/docs/developer-guide/plugins/sdk/services#speech-settings).

### MediaService.transcribe

Transcribe with the profile's selected provider and the host's file and upload checks.

`Transcript.language` is a two-letter ISO 639-1 code (`en`), or the three-letter ISO 639-3 code of a language without one (`yue`), whichever provider answered. Region and script are dropped: Brazilian Portuguese is `pt`. `Transcript.language_probability` is there only when the provider detected the language itself, not when the user set one.

TinyASR, faster-whisper and ElevenLabs Scribe report both. For a short clip TinyASR chooses, and rates its choice, among the languages this user is known to speak. xAI, Gemini and OpenAI's `gpt-transcribe` report the language only; Gemini and `gpt-transcribe` leave it out when they heard several. Other built-in providers and command providers report neither. A transcription plugin can report both. A recording split for upload has a language when all its parts agree, and no probability.

```
MediaService.transcribe(path: str, *, model: str | None = None) -> Transcript
```

See [`Transcript`](/docs/developer-guide/plugins/sdk/services#transcript).

### MediaService.transcribe\_local

Use an installed local recognizer only. Never installs one or uploads the recording.

```
MediaService.transcribe_local(path: str, *, model: str | None = None) -> Transcript
```

See [`Transcript`](/docs/developer-guide/plugins/sdk/services#transcript).

### MediaService.synthesize

Speak with the configured backend. A long reply can produce several files.

`previous_text` is what was said just before, so the tone carries over when a plugin speaks an answer sentence by sentence. It is a hint and is never spoken. ElevenLabs uses it, except on its Eleven v3 models; every other provider ignores it.

```
MediaService.synthesize(text: str, *, previous_text: str | None = None) -> SpeechAudio
```

See [`SpeechAudio`](/docs/developer-guide/plugins/sdk/services#speech-audio).

### MediaService.stream\_pcm

Send mono signed PCM16 chunks and their sample rate to a synchronous receiver.

Return anything but `True` from the receiver to stop after that chunk. The result is `False` when no audio was delivered. `previous_text` works as in `synthesize`.

```
MediaService.stream_pcm(text: str, receive: Callable[[bytes, int], bool], *, previous_text: str | None = None) -> bool
```

### MediaService.cache

Cache an expiring provider URL with the host's redirect checks and size limits.

```
MediaService.cache(kind: Literal['image', 'video'], url: str) -> str
```

### MediaService.save\_inbound

Store a received file in this profile's media cache for an `Inbound` message.

Hermes classifies it by name and type as the built-in platforms do; `kind` decides only when those are ambiguous. Raises `ValueError` for an image Hermes cannot read.

```
MediaService.save_inbound(data: bytes, *, filename: str = '', mime_type: str = '', kind: Literal['image', 'video', 'audio', 'document'] | None = None) -> Attachment
```

See [`Attachment`](/docs/developer-guide/plugins/sdk/platform#attachment).

### MediaService.max\_inbound\_bytes

The largest received file the user lets Hermes hold in memory. `0` means no limit.

Check a file's announced size before downloading it.

```
MediaService.max_inbound_bytes() -> int
```

### MediaService.accepts\_images

Whether the current model route accepts images inline in tool results.

```
MediaService.accepts_images() -> bool
```

### MediaService.native\_image

Prepare an inline image for the current model without a separate vision call.

```
MediaService.native_image(source: str, question: str) -> NativeImage
```

See [`NativeImage`](/docs/developer-guide/plugins/sdk/services#native-image).

## ModelServices

Read storage, declared secrets and host facts inside provider methods, not discovery.

`from hermes_sdk import ModelServices` or `from hermes_sdk.services import ModelServices`

```
@dataclass(frozen=True, slots=True)
class ModelServices:
    secrets: SecretsReader = field(repr=False)
    version: str
```

See [`SecretsReader`](/docs/developer-guide/plugins/sdk/services#secrets-reader).

### ModelServices.data\_dir

The package's data directory under the active profile.

```
ModelServices.data_dir: Path
```

### ModelServices.login\_dir

The serving profile's folder for this package's CLI sign-ins, `<profile>/cli-logins/<package>`.

Not created. Hermes' own Sign in adds pooled accounts in folders inside it.

```
ModelServices.login_dir: Path
```

### ModelServices.inherited\_login\_dir

This package's `login_dir` in the default profile, while the serving profile inherits its logins.

`None` in the default profile and with `auth.inherit_default_logins: false`. Refreshing an inherited login may need files kept there. Not created. Raises `PermissionError` unless the package is bundled or an official or verified catalog install at the reviewed pin.

```
ModelServices.inherited_login_dir: Path | None
```

### ModelServices.cli\_prefix

How a command for the serving profile starts, for instructions a user copies.

`hermes` for the default profile, `hermes -p <name>` for a named one. Also `hermes -p default` while another profile is the user's active one, since a bare `hermes` would open that profile.

```
ModelServices.cli_prefix: str
```

### ModelServices.owner\_setting

This package's setting _key_ as the install owner set it, for guards a served profile must not lift.

One value from each owner config that sets it: the profile this Hermes process started for, then the install's default profile. The serving profile's own config never counts. Raises `PermissionError` when an owner config cannot be read, so a guard can refuse.

```
ModelServices.owner_setting(key: str) -> tuple[object, ...]
```

### ModelServices.plugin\_setting

This plugin's own setting _key_ in the serving profile's config, or _default_ when it is not set.

Read-only and read fresh on every call, from `plugins.entries.<id>.settings`. Dots select nested values. A package shipped inside another plugin (`provides_model_providers`) reads that plugin's settings. YAML dates and times arrive as ISO 8601 strings. For a guard a served profile must not lift, use `owner_setting`.

```
ModelServices.plugin_setting(key: str, default: object = None) -> object
```

### ModelServices.serves\_other\_profile

Whether this call serves a profile other than the one this Hermes process started for.

Also `True` where Hermes cannot tell: in a gateway's separate cron worker when that gateway serves several profiles, and in a call with no profile bound there.

```
ModelServices.serves_other_profile: bool
```

### ModelServices.owner\_secret

A declared variable as the profile this Hermes process started for holds it, to share its login.

`None` when that profile has no value, in a gateway's separate cron worker, and while an owner config turns on the package's `owner_secret_opt_out` setting or cannot be read. _name_ needs `requires_env` or `optional_env`. Raises `ValueError` when either declaration is missing and `PermissionError` unless the package is bundled or an official or verified catalog install.

```
ModelServices.owner_secret(name: str) -> str | None
```

### ModelServices.is\_owner\_path

Whether the absolute _path_ is the location `owner_secret(name)` holds, without revealing it.

Answers while the owner's opt-out is on, so a package can refuse a served profile pointed at the owner's login folder. Links are followed. `None` means unknown: in a gateway's separate cron worker, or when the owner's value is a relative path. Needs the same declaration and install as `owner_secret`.

```
ModelServices.is_owner_path(name: str, path: str | PathLike[str]) -> bool | None
```

### ModelServices.process\_env

A new environment for a process this package starts, with Hermes' secrets removed.

Built by Hermes for the serving profile. Hermes passes basic runtime variables such as PATH, HOME, USER and TZ, and the standard proxy and CA bundle variables. A proxy URL may contain a user name and password, so do not log this mapping.

Each name in _keep_ carries that profile's own value and needs `requires_env` or `optional_env`. Names Hermes never passes to a child raise `ValueError`.

```
ModelServices.process_env(keep: Sequence[str] = ()) -> dict[str, str]
```

### ModelServices.env\_present

Which of _names_ are set to a non-empty value for the serving profile. Returns no values.

Counts variables Hermes removes from a child, such as another provider's base URL, so a package can refuse a conflicting setup. So a name can be reported as set although `process_env(keep)` does not pass it to a served profile's child. Each name needs `requires_env` or `optional_env`; any other raises `ValueError`.

```
ModelServices.env_present(names: Sequence[str]) -> frozenset[str]
```

### ModelServices.logins

The pooled logins of _provider_, an OAuth or external-process provider this package published.

Any enabled plugin may use it, however it was installed. Any provider of someone else raises `PermissionError`, and so does a name that another loaded plugin, Hermes or an endpoint in `config.yaml` also uses. Logins another package saved through this handle are not listed, and Hermes never picks one while this package publishes the provider. An inherited login saved any other way is listed only for a package that is bundled or an official or verified catalog install at the reviewed pin.

`subject_extra_keys` names the fields where logins this plugin saved without `add` keep their account ID, as in `OAuthPKCEConfig`. `add` then finds and replaces those too. Naming a token field raises `ValueError`.

```
ModelServices.logins(provider: str, *, subject_extra_keys: Sequence[str] = ()) -> OwnedLogins
```

See [`OwnedLogins`](/docs/developer-guide/plugins/sdk/models#owned-logins).

### ModelServices.external\_logins

`logins` for an `ExternalProcess` provider, which can also read the stored references.

Raises `ValueError` for an OAuth provider: Hermes never hands out its tokens this way.

```
ModelServices.external_logins(provider: str) -> OwnedExternalLogins
```

See [`OwnedExternalLogins`](/docs/developer-guide/plugins/sdk/models#owned-external-logins).

## NavigationDecision

A normalized navigation target or a refusal. Rule details accompany blocklist hits.

`from hermes_sdk import NavigationDecision` or `from hermes_sdk.services import NavigationDecision`

```
class NavigationDecision(TypedDict):
    url: str | None
    error: str | None
    host: str | None
    rule: str | None
    source: str | None
```

## OAuthError

A sign-in operation Hermes could not complete. The message is safe to show the user.

`from hermes_sdk import OAuthError` or `from hermes_sdk.services import OAuthError`

```
class OAuthError(HttpError):
    reason: HttpFailure = reason
```

See [`HttpError`](/docs/developer-guide/plugins/sdk/services#http-error), [`HttpFailure`](/docs/developer-guide/plugins/sdk/services#http-failure).

## OAuthResponse

The answer to an `OAuthService.request` call.

`from hermes_sdk import OAuthResponse` or `from hermes_sdk.services import OAuthResponse`

```
OAuthResponse = HttpResponse
```

See [`HttpResponse`](/docs/developer-guide/plugins/sdk/services#http-response).

## OAuthService

Sign-ins for the OAuth clients this plugin declares under `oauth:` in `plugin.yaml`.

Hermes runs the browser sign-in, stores the grant in the active profile, refreshes it under a lock and attaches the token to requests for the declared hosts. The plugin never receives a token. Each call raises `OAuthError` when it cannot complete.

`from hermes_sdk import OAuthService` or `from hermes_sdk.services import OAuthService`

```
class OAuthService(Protocol): ...
```

### OAuthService.status

Return the stored sign-in state for this client.

```
OAuthService.status(client: str) -> OAuthStatus
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status).

### OAuthService.request

Send to a declared host with the token attached; redirects are returned, not followed.

A `401` answer makes Hermes refresh the grant once and send the same request again, unless another request already replaced the rejected token.

```
OAuthService.request(client: str, method: str, url: str, *, json: object = None, content: bytes | None = None, headers: Mapping[str, str] | None = None, timeout: float = 30.0) -> OAuthResponse
```

See [`OAuthResponse`](/docs/developer-guide/plugins/sdk/services#oauth-response).

### OAuthService.sign\_in

Run the browser sign-in in the user's terminal. Refused where nobody can answer it.

`redirect_uri` replaces the declared one for this sign-in, for a user whose own OAuth app lists another. It must be `http` or `https` on `127.0.0.1` or `localhost` with a port; for `https` Hermes serves a temporary self-signed certificate that the browser warns about. `scopes` asks for fewer of the declared scopes, never for others.

```
OAuthService.sign_in(client: str, *, open_browser: bool = True, timeout: float | None = None, redirect_uri: str | None = None, scopes: Sequence[str] | None = None) -> OAuthStatus
```

See [`OAuthStatus`](/docs/developer-guide/plugins/sdk/services#oauth-status).

### OAuthService.sign\_out

Remove the stored grant from this profile. `False` when there was none.

```
OAuthService.sign_out(client: str) -> bool
```

## OAuthStatus

The stored sign-in for one declared client, without any token.

`from hermes_sdk import OAuthStatus` or `from hermes_sdk.services import OAuthStatus`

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

### OAuthStatus.signed\_in

Whether the client has a usable sign-in.

```
OAuthStatus.signed_in: bool
```

## PolicyService

Ask the owning host about policy without reading its configuration.

`from hermes_sdk import PolicyService` or `from hermes_sdk.services import PolicyService`

```
class PolicyService(Protocol): ...
```

### PolicyService.version

The host release used for plugin compatibility checks.

```
PolicyService.version() -> str
```

### PolicyService.is\_managed

Would replacing this dotted setting affect an operator pin?

```
PolicyService.is_managed(key: str) -> bool
```

### PolicyService.check\_read

Return the host's refusal or None. Pass an absolute path for a non-host workspace.

```
PolicyService.check_read(path: str | Path) -> str | None
```

### PolicyService.check\_write

Return a write denial or None. This check does not grant approval.

```
PolicyService.check_write(path: str | Path) -> str | None
```

### PolicyService.check\_fetch

Return why Hermes would not fetch this URL server-side, or None.

Applies the secret-in-URL, site blocklist and private-address checks that `Services.http` applies before it sends. Redirect targets need their own check.

```
PolicyService.check_fetch(url: str) -> str | None
```

### PolicyService.check\_navigation

Check token patterns, metadata endpoints and site rules for local browsing.

This does not authorize server-side fetching or check redirect targets.

```
PolicyService.check_navigation(url: str) -> NavigationDecision
```

See [`NavigationDecision`](/docs/developer-guide/plugins/sdk/services#navigation-decision).

### PolicyService.cache\_path

Translate an existing host cache path for the active terminal backend.

```
PolicyService.cache_path(path: str) -> str
```

### PolicyService.protected\_paths

Credential files and directories `check_write` refuses, sorted; a directory ends in a separator.

`home` selects the user home to list. By default it covers each home Hermes guards.

```
PolicyService.protected_paths(home: str | Path | None = None) -> tuple[str, ...]
```

### PolicyService.connected\_platforms

Messaging platforms this profile's running gateway reports connected, sorted. Empty when none runs.

```
PolicyService.connected_platforms() -> tuple[str, ...]
```

## PostedMessage

A message this plugin posted in the session's chat. A refused post has `ok` False and an `error` code.

`from hermes_sdk import PostedMessage` or `from hermes_sdk.services import PostedMessage`

```
@dataclass(frozen=True, slots=True)
class PostedMessage:
    ok: bool
    message_id: str | None
    error: str | None
```

### PostedMessage.edit

Replace the text in place, or post it again where the chat cannot edit.

Hermes edits only in the chat of the session the current call serves.

```
PostedMessage.edit(text: str) -> PostedMessage
```

## ProcessRole

What the Hermes parent process is running as. `serve`: a `hermes serve` or `hermes dashboard` backend.

`from hermes_sdk import ProcessRole` or `from hermes_sdk.services import ProcessRole`

```
ProcessRole = Literal['gateway', 'tui', 'cli', 'worker', 'serve']
```

## Profiles

Profile names on this machine and the profile serving this activation.

`from hermes_sdk import Profiles` or `from hermes_sdk.services import Profiles`

```
Profiles(names: tuple[str, ...], active: str)
```

## RedactionService

Mask sensitive values before displaying or exporting text.

`from hermes_sdk import RedactionService` or `from hermes_sdk.services import RedactionService`

```
class RedactionService(Protocol): ...
```

### RedactionService.redact

Mask recognized secrets in text.

```
RedactionService.redact(text: str) -> str
```

### RedactionService.redact\_registered

Mask only exact values registered for redaction in this profile.

```
RedactionService.redact_registered(text: str) -> str
```

### RedactionService.redact\_value

Copy a JSON value with secrets masked in its strings, keys and credential-named fields.

Keys that become equal once masked are numbered, as in `*** (2)`, so no entry is lost.

Tuples become lists. A structure Hermes cannot verify comes back as a placeholder. Raises `TypeError` or `ValueError` for a value that is not JSON or is too large.

```
RedactionService.redact_value(value: object) -> Json
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

### RedactionService.proxy\_error

Text for a failed request that repeats no proxy credential.

Pass the request's target URLs, and name a proxy your plugin chose with `proxy`. If a proxy that could have carried the request holds credentials, a path or a query, the answer names only the error type and the proxy host. Otherwise it is the error text after `redact`.

A proxy URL with a login is also recognized among `urls`, but one without an `@` is not. A target with both an explicit port and an `@` in its path may be taken for such a proxy.

```
RedactionService.proxy_error(exc: BaseException | str, *urls: str, proxy: str | None = None) -> str
```

## SecretsReader

Only names in requires\_env or optional\_env are available.

`from hermes_sdk import SecretsReader` or `from hermes_sdk.services import SecretsReader`

```
class SecretsReader(Protocol): ...
```

### SecretsReader.get

Return the declared secret, or `None` when it is not set.

```
SecretsReader.get(name: str) -> str | None
```

### SecretsReader.location

Display label for the active profile's environment file, for setup messages only.

```
SecretsReader.location() -> str
```

## SecretsService

Declared secrets of the active profile, readable and writable.

`from hermes_sdk import SecretsService` or `from hermes_sdk.services import SecretsService`

```
class SecretsService(SecretsReader, Protocol): ...
```

See [`SecretsReader`](/docs/developer-guide/plugins/sdk/services#secrets-reader).

### SecretsService.get

Return the declared secret, or `None` when it is not set.

```
SecretsService.get(name: str) -> str | None
```

### SecretsService.location

Display label for the active profile's environment file, for setup messages only.

```
SecretsService.location() -> str
```

### SecretsService.set

Save a `requires_env` or `optional_env` value to the active profile's environment file.

Raises `ValueError` for any other name, a name Hermes reads, one that another installed plugin requires (`requires_env`, or a required `config_schema` secret), and one the administrator pins. Plugins that all list a name as optional share it.

```
SecretsService.set(name: str, value: str) -> None
```

### SecretsService.delete

Remove a declared value from that file, under the same rules. A name the file does not hold is ignored, so a value the shell exports stays.

```
SecretsService.delete(name: str) -> None
```

## Services

Plugin-owned storage and host operations, independent of any one conversation.

`from hermes_sdk import Services` or `from hermes_sdk.services import Services`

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

### Services.media

Speech, cached media and inline images for the serving profile.

```
Services.media: MediaService
```

See [`MediaService`](/docs/developer-guide/plugins/sdk/services#media-service).

### Services.profile

Name of the serving profile, never a profile selector.

```
Services.profile: str
```

### Services.profiles

Profile names on this machine and the one being served.

```
Services.profiles: Profiles
```

See [`Profiles`](/docs/developer-guide/plugins/sdk/services#profiles).

### Services.process\_role

Role of the Hermes parent, including when this plugin runs in a child.

```
Services.process_role: ProcessRole
```

See [`ProcessRole`](/docs/developer-guide/plugins/sdk/services#process-role).

### Services.cli\_prefix

How a command for the serving profile starts, for instructions a user copies.

`hermes` for the default profile, `hermes -p <name>` for a named one. Also `hermes -p default` while another profile is the user's active one, since a bare `hermes` would open that profile.

```
Services.cli_prefix: str
```

### Services.skills

Every loadable skill in the serving profile's skill folders, disabled ones included.

```
Services.skills() -> tuple[SkillInfo, ...]
```

See [`SkillInfo`](/docs/developer-guide/plugins/sdk/services#skill-info).

### Services.inventory

Plugins, tools and platforms registered in this profile now. Listing a tool does not grant a call.

```
Services.inventory() -> PluginInventory
```

See [`PluginInventory`](/docs/developer-guide/plugins/sdk/services#plugin-inventory).

### Services.has\_provider

Check a plugin provider slot in this profile, not credentials or readiness.

Use the family from `register_<family>_provider`, such as `tts` or `transcription`. Unknown families raise `ValueError`.

```
Services.has_provider(family: str, name: str) -> bool
```

### Services.data\_dir

The plugin's existing profile-local data path. Create it before writing.

```
Services.data_dir: Path
```

### Services.legacy\_data\_dir

Where `ctx.state.data_dir` kept this plugin's files, for moving them to `data_dir`. Not created.

```
Services.legacy_data_dir: Path
```

### Services.shared\_data\_dir

One folder for this plugin across every profile of the install. Not created.

Only for data that is the same in all profiles, such as one install-wide key. Processes of several profiles can write here at once, so lock or replace files atomically. Raises `PermissionError` unless the plugin is bundled with Hermes or installed from its catalog at tier verified or official.

```
Services.shared_data_dir: Path
```

### Services.curated\_memory

Text of the serving profile's curated memory file, read-only. Empty when missing or unreadable.

```
Services.curated_memory(target: CuratedMemory) -> str
```

See [`CuratedMemory`](/docs/developer-guide/plugins/sdk/services#curated-memory).

### Services.profile\_home

Resolve the serving profile for existing plugin files outside data\_dir.

```
Services.profile_home: Path
```

### Services.media\_dir

The profile's directory for generated files of this kind, created if needed.

Put `MEDIA:<path>` on its own line in a reply to deliver a file from it.

```
Services.media_dir(kind: MediaKind) -> Path
```

See [`MediaKind`](/docs/developer-guide/plugins/sdk/services#media-kind).

## SessionHit

One message matching a search, with a short excerpt around the match.

`from hermes_sdk import SessionHit` or `from hermes_sdk.services import SessionHit`

```
SessionHit(
    session_id: str,
    role: str,
    snippet: str,
    timestamp: float | None,
)
```

## SessionInfo

One stored conversation as a listing shows it. Times are epoch seconds.

`from hermes_sdk import SessionInfo` or `from hermes_sdk.services import SessionInfo`

```
SessionInfo(
    session_id: str,
    source: str,
    title: str | None,
    model: str | None,
    started_at: float,
    last_active: float | None,
    message_count: int,
    tool_call_count: int = 0,
    transcript_revision: int = 0,
    parent_session_id: str | None = None,
    ended_at: float | None = None,
    preview: str | None = None,
)
```

## SessionMessage

One transcript row: its role and text, with the tool that produced a tool row.

`from hermes_sdk import SessionMessage` or `from hermes_sdk.services import SessionMessage`

```
SessionMessage(
    role: str,
    text: str,
    timestamp: float,
    tool_name: str | None = None,
    message_id: str | None = None,
)
```

## SessionOrigin

The messaging chat a session runs in, with the platform's own IDs.

`from hermes_sdk import SessionOrigin` or `from hermes_sdk.services import SessionOrigin`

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

## SessionReader

The serving profile's stored conversations.

Listings and search skip background sources (`tool`, `oneshot`, `kanban`) unless asked for them. A session that is unknown or belongs to another profile reads as empty; reads never raise for it. Every call raises `SessionStoreError` when the store itself fails.

`from hermes_sdk import SessionReader` or `from hermes_sdk.services import SessionReader`

```
class SessionReader(Protocol): ...
```

### SessionReader.get

One session by its exact ID, whatever its source, or `None` when it is unknown.

```
SessionReader.get(session_id: str) -> SessionInfo | None
```

See [`SessionInfo`](/docs/developer-guide/plugins/sdk/services#session-info).

### SessionReader.lineage

IDs of the compression chain holding this session, oldest first; empty when it is unknown.

A session that was never compressed is its own chain. `lineage(a)[0] == lineage(b)[0]` tells whether two IDs are one conversation.

```
SessionReader.lineage(session_id: str) -> tuple[str, ...]
```

### SessionReader.list

Sessions by last activity, newest first, skipping `offset` of them. `limit` is 1 to 100.

`sources` keeps only those sources, such as `("cron", "webhook")`, and `exclude_sources` drops some. `include_internal` adds the background sources, which `sources` alone does not. A compressed `tool` run is listed under its first session; `lineage` names the others. Delegated child sessions are never listed. `include_preview` fills `SessionInfo.preview`.

```
SessionReader.list(*, limit: int = 20, offset: int = 0, sources: Sequence[str] | None = None, exclude_sources: Sequence[str] | None = None, include_archived: bool = False, include_hidden: bool = False, include_internal: bool = False, include_preview: bool = False) -> tuple[SessionInfo, ...]
```

See [`SessionInfo`](/docs/developer-guide/plugins/sdk/services#session-info).

### SessionReader.transcript

The session's rows, oldest first. With `limit` (1 to 100), only the newest that many.

`offset` skips that many of the newest rows first, so raising it by `limit` pages back.

```
SessionReader.transcript(session_id: str, *, limit: int | None = None, offset: int = 0, view: TranscriptView = 'display') -> tuple[SessionMessage, ...]
```

See [`TranscriptView`](/docs/developer-guide/plugins/sdk/services#transcript-view), [`SessionMessage`](/docs/developer-guide/plugins/sdk/services#session-message).

### SessionReader.last\_messages

The newest message a chat shows for each session, for up to 100 sessions in one call.

Internal prompts, compaction summaries and replies without text are skipped, and a message sent during a turn reads as the user wrote it. When a session was just compressed and holds nothing else, its earlier segment answers. A picture sent without words has empty `text`.

`roles` keeps only those roles, such as `("user", "assistant")`, and `None` can answer with a tool row. A session with no such message, or one that is unknown, has no entry.

```
SessionReader.last_messages(session_ids: Sequence[str], *, roles: Sequence[str] | None = None) -> Mapping[str, SessionMessage]
```

See [`SessionMessage`](/docs/developer-guide/plugins/sdk/services#session-message).

### SessionReader.usage

Token counts and spend for one session, or `None` when it is unknown.

```
SessionReader.usage(session_id: str) -> SessionUsage | None
```

See [`SessionUsage`](/docs/developer-guide/plugins/sdk/services#session-usage).

### SessionReader.search

Full-text search over message text, best matches first. `limit` is 1 to 100.

```
SessionReader.search(query: str, *, limit: int = 20) -> tuple[SessionHit, ...]
```

See [`SessionHit`](/docs/developer-guide/plugins/sdk/services#session-hit).

### SessionReader.delete

Delete a session with its compression lineage and delegated children; return the removed IDs.

Hermes refuses with `PermissionError` while a turn or compression holds the session, and runs the usual cleanup and `hooks.session.deleted` subscribers after the delete.

```
SessionReader.delete(session_id: str) -> tuple[str, ...]
```

### SessionReader.record\_delivery

Save a delivered notice as a new session holding one assistant message, and return it.

For a notification channel that keeps a transcript per delivery: send a preview, and link the full text by `session_id`. Skip it when the message names a session already (`Outbound.metadata["session_id"]`). Hermes picks the ID (`<platform>_delivery_<hex>`) and the source: your platform, or `cron` when `scheduled`. A title is cut to 80 characters and numbered when taken. `platform` is needed only by a plugin that registered several.

The gateway serving the profile writes it, so this works from its process, `hermes send` and standalone cron alike. It can wait several seconds: in async code, call it from a thread.

Raises `PermissionError` unless the plugin is bundled or a verified or official catalog install and registered the platform, `ValueError` for empty text or text over 1 MiB, and `SessionStoreError` when no gateway serves the profile, its store failed, or the save is unconfirmed. The message says whether the delivery was not saved, was saved but could not be read back, or is unconfirmed. Repeat the call only when it was not saved.

```
SessionReader.record_delivery(text: str, *, title: str | None = None, scheduled: bool = False, platform: str | None = None) -> SessionInfo
```

See [`SessionInfo`](/docs/developer-guide/plugins/sdk/services#session-info).

## SessionService

The session a call serves: its identity, workspace and chat.

Every chat operation reaches only this session, as Hermes bound it for the current call.

`from hermes_sdk import SessionService` or `from hermes_sdk.services import SessionService`

```
@dataclass(frozen=True, slots=True)
class SessionService:
    session_id: str
```

### SessionService.key

The gateway's route key for this conversation, empty outside a gateway session.

```
SessionService.key: str
```

### SessionService.origin

The messaging chat, or `None` for a local client, cron, or a call outside a session.

```
SessionService.origin: SessionOrigin | None
```

See [`SessionOrigin`](/docs/developer-guide/plugins/sdk/services#session-origin).

### SessionService.chat\_type

The origin's chat type, empty without a messaging chat.

```
SessionService.chat_type: str
```

### SessionService.post

Show _text_ in this session's chat now, outside the reply. Refusals come back as a result.

```
SessionService.post(text: str) -> PostedMessage
```

See [`PostedMessage`](/docs/developer-guide/plugins/sdk/services#posted-message).

### SessionService.ask

Ask the person to pick one choice and return its value.

Returns `None` when they cancel or nothing here can ask: only a synchronous slash command can ask, on a surface with a picker.

```
SessionService.ask(question: str, choices: Sequence[Choice]) -> str | None
```

See [`Choice`](/docs/developer-guide/plugins/sdk/services#choice).

### SessionService.inject

Queue _text_ as the next user message of this session. `True` when a host accepted it.

A messaging chat requires `allow_gateway_injection: true` in this plugin's entry.

```
SessionService.inject(text: str) -> bool
```

### SessionService.cwd

The turn's workspace, or the profile terminal directory outside a local turn.

```
SessionService.cwd: str
```

### SessionService.surface

The calling client or messaging platform, empty outside a session.

```
SessionService.surface: str
```

### SessionService.cron

The scheduled job run executing this call in this profile, else `None`.

Delegated child agents read `None`: they are not the scheduled run.

```
SessionService.cron: CronExecution | None
```

See [`CronExecution`](/docs/developer-guide/plugins/sdk/services#cron-execution).

### SessionService.source

The label a local session was created with: `cli`, `tui`, `gui`, `acp`, `tool`, `oneshot` or one Hermes gives a session it starts. Empty for a messaging chat, cron, or outside a session.

```
SessionService.source: str
```

### SessionService.platform

The platform the session is bound to: `local` for a gateway session opened in a Hermes client, else the messaging platform. Empty outside a session. `surface` names the client instead.

```
SessionService.platform: str
```

### SessionService.fork\_origin

`background_review`, `side_question` or `plugin_fork:<plugin id>` in an agent Hermes forked from the conversation, else empty.

```
SessionService.fork_origin: str
```

### SessionService.turn\_origin

What inside Hermes started this turn: `process_notification`, `delegation_result` or `kanban_wake`. `None` for every other turn; later releases may add values.

```
SessionService.turn_origin: str | None
```

### SessionService.turn\_client

The client that sent this turn, or `None` when it announced nothing or none did.

```
SessionService.turn_client: ClientInfo | None
```

See [`ClientInfo`](/docs/developer-guide/plugins/sdk/services#client-info).

### SessionService.viewers

Clients showing this session now, one per connection. Empty in a delegated child.

```
SessionService.viewers: tuple[ClientPresence, ...]
```

See [`ClientPresence`](/docs/developer-guide/plugins/sdk/services#client-presence).

### SessionService.active\_clients

Every client connected to this gateway now, whichever session or profile it shows.

Tells whether the user is active anywhere. Each entry has only `kind`, `idle_seconds`, `basis` and `can_alert`: `name` and `connection_id` stay empty. Empty in a delegated child and outside a gateway.

Raises `PermissionError` unless the plugin is bundled with Hermes or installed from the Hermes plugin catalog at tier verified or official.

```
SessionService.active_clients: tuple[ClientPresence, ...]
```

See [`ClientPresence`](/docs/developer-guide/plugins/sdk/services#client-presence).

### SessionService.webhook\_delivery\_platforms

Where a webhook turn already delivers its reply, empty when it is only logged. `None` for a turn no webhook started.

```
SessionService.webhook_delivery_platforms: tuple[str, ...] | None
```

### SessionService.in\_delegated\_child

Whether this call runs for a `delegate_task` child agent, or with `include_subprocesses` in a process such a child started.

```
SessionService.in_delegated_child(*, include_subprocesses: bool = False) -> bool
```

### SessionService.kanban\_task\_id

The Kanban task this worker owns, or `None` outside one and in its delegated children.

```
SessionService.kanban_task_id: str | None
```

## SessionUsage

Token counts and spend recorded for one session.

`from hermes_sdk import SessionUsage` or `from hermes_sdk.services import SessionUsage`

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

## SettingsService

Read and write keys relative to this plugin's settings.

`from hermes_sdk import SettingsService` or `from hermes_sdk.services import SettingsService`

```
class SettingsService(Protocol): ...
```

### SettingsService.get

Return the setting, or `default` when it is absent.

```
SettingsService.get(key: str, default: object = None) -> object
```

### SettingsService.set

Save the setting in this plugin's own section.

```
SettingsService.set(key: str, value: object) -> None
```

### SettingsService.provider

Read one public setting of a media provider registered by this plugin.

```
SettingsService.provider(family: str, name: str, key: str, default: object = None) -> object
```

### SettingsService.platform

The `platforms.<name>` settings of a platform this plugin declared, read fresh each time.

Raises `ValueError` for any other platform, and in `@plugin.setup`, which runs before Hermes registers the platform.

```
SettingsService.platform(name: str) -> PlatformSettings
```

See [`PlatformSettings`](/docs/developer-guide/plugins/sdk/platform#platform-settings).

## SetupContext

Profile services available before this plugin receives calls.

`from hermes_sdk import SetupContext` or `from hermes_sdk.services import SetupContext`

```
@dataclass(frozen=True, slots=True)
class SetupContext:
    plugin_id: str
    services: Services
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

### SetupContext.spawn

Run a coroutine until it completes or this activation unloads. Cleanup cancels pending tasks.

```
SetupContext.spawn(coro: Coroutine[object, object, object], name: str | None = None) -> None
```

### SetupContext.on\_cleanup

Release an acquired resource even if a later setup step fails.

```
SetupContext.on_cleanup(callback: Callable[[], None]) -> None
```

## SkillInfo

One skill in the serving profile's skill folders. `name` is what the skill loader accepts.

`enabled` False: the user turned it off, for every platform or for the calling one.

`from hermes_sdk import SkillInfo` or `from hermes_sdk.services import SkillInfo`

```
SkillInfo(
    name: str,
    description: str,
    category: str | None,
    enabled: bool,
    path: Path,
)
```

## StateService

Read, write and delete durable JSON key/value state owned by this plugin.

`from hermes_sdk import StateService` or `from hermes_sdk.services import StateService`

```
class StateService(Protocol): ...
```

### StateService.get

Return the stored value, or `default` when the key is absent.

```
StateService.get(key: str, default: object = None) -> object
```

### StateService.set

Store a JSON value under this key.

```
StateService.set(key: str, value: object) -> None
```

### StateService.delete

Remove the key.

```
StateService.delete(key: str) -> None
```

## TaskChoice

One `delegate_task` per-task field with a fixed set of values, as the model is offered it.

`parameter` is the field to set, such as `option`. `values` are what it accepts, in the backend's order. `description` is the text the model reads for that field.

`from hermes_sdk import TaskChoice` or `from hermes_sdk.services import TaskChoice`

```
TaskChoice(parameter: str, values: tuple[str, ...], description: str = '')
```

## ToolsService

Call another tool with the current invocation's grants and approvals.

`from hermes_sdk import ToolsService` or `from hermes_sdk.services import ToolsService`

```
class ToolsService(Protocol): ...
```

### ToolsService.call

Return a decoded tool result or its original plain text. Requires a running tool.

```
ToolsService.call(name: str, args: Mapping[str, object]) -> object
```

## CURATED\_MEMORY\_DELIMITER

What separates the entries in the text `Services.curated_memory` returns.

`from hermes_sdk.services import CURATED_MEMORY_DELIMITER`

```
CURATED_MEMORY_DELIMITER = '\n§\n'
```

## BlueprintSlot

A single fillable field on a blueprint.

`from hermes_sdk.services import BlueprintSlot`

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

## ClientInfo

A Hermes client as it announced itself. Its own label, so never grant anything on it.

`from hermes_sdk.services import ClientInfo`

```
ClientInfo(name: str | None = None, version: str | None = None, kind: str | None = None)
```

## ClientPresence

One live client connection. Reported by the client, not verified.

`from hermes_sdk.services import ClientPresence`

```
ClientPresence(
    name: str | None = None,
    kind: str | None = None,
    idle_seconds: float | None = None,
    basis: str | None = None,
    can_alert: bool | None = None,
    connection_id: str = '',
)
```

## CronAmbiguousError

This plugin has more than one job with the requested name. Nothing was created.

`from hermes_sdk.services import CronAmbiguousError`

```
class CronAmbiguousError(RuntimeError): ...
```

## CronExecution

One run of a cron job. `scheduled_instant` is `None` for a run started off schedule.

`from hermes_sdk.services import CronExecution`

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

## CuratedMemory

`user`: the profile's `USER.md`. `memory`: the agent's own notes in `MEMORY.md`.

`from hermes_sdk.services import CuratedMemory`

```
CuratedMemory = Literal['user', 'memory']
```

## DashboardBackend

`from hermes_sdk.services import DashboardBackend`

```
class DashboardBackend(Protocol): ...
```

### DashboardBackend.build\_router

```
DashboardBackend.build_router(services: DashboardServices) -> APIRouter
```

See [`DashboardServices`](/docs/developer-guide/plugins/sdk/services#dashboard-services).

## DashboardServices

`from hermes_sdk.services import DashboardServices`

```
@dataclass(frozen=True, slots=True)
class DashboardServices:
    plugin_id: str
```

### DashboardServices.services

This plugin's own `Services`, for the profile of the current request.

```
DashboardServices.services: Services
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

### DashboardServices.reconcile\_platforms

Start, restart or stop this plugin's own gateway platforms after their settings changed.

```
DashboardServices.reconcile_platforms() -> None
```

### DashboardServices.recent\_sessions

List visible sessions under the request's profile, not the profile that imported the router.

```
DashboardServices.recent_sessions(limit: int = 20) -> tuple[SessionSummary, ...]
```

## EventService

Send this plugin's own events to connected Hermes clients.

`from hermes_sdk.services import EventService`

```
class EventService(Protocol): ...
```

### EventService.emit

Broadcast `plugin.<plugin id>.<event>` with a JSON object to every connected client.

`True` means Hermes accepted the event, not that a client was connected. Raises `ValueError` for an event name or plugin ID that cannot form one, and `TypeError` for a payload that is not JSON.

```
EventService.emit(event: str, payload: Mapping[str, object] | None = None) -> bool
```

## IdleTaskRun

What the task function receives: plain data, so it crosses the isolated plugin host too (the plugin reaches its own `ctx` through the closure that registered the task).

`from hermes_sdk.services import IdleTaskRun`

```
IdleTaskRun(
    name: str,
    idle_for_seconds: float,
    last_run_at: Optional[str],
    run_count: int,
)
```

## MediaKind

Kinds of generated media with a profile directory.

`from hermes_sdk.services import MediaKind`

```
MediaKind = Literal['audio', 'images', 'videos']
```

## NativeImage

An inline image for the model, with a text summary as fallback.

`from hermes_sdk.services import NativeImage`

```
NativeImage(text: str, data_url: str, summary: str)
```

## OAuthFailure

`refused`: an undeclared client or host, or a sign-in nobody can answer. `failed`: retry later.

`from hermes_sdk.services import OAuthFailure`

```
OAuthFailure = HttpFailure
```

See [`HttpFailure`](/docs/developer-guide/plugins/sdk/services#http-failure).

## OAuthState

`sign_in_needed`: the plugin changed its `oauth:` entry since the user signed in.

`from hermes_sdk.services import OAuthState`

```
OAuthState = Literal['signed_in', 'signed_out', 'sign_in_needed', 'revoked']
```

## PluginInventory

A point-in-time listing, not permission to invoke a tool.

`from hermes_sdk.services import PluginInventory`

```
PluginInventory(plugins: tuple[RegisteredPlugin, ...], tools: tuple[RegisteredTool, ...], platforms: tuple[RegisteredPlatform, ...] = ())
```

See [`RegisteredPlugin`](/docs/developer-guide/plugins/sdk/services#registered-plugin), [`RegisteredTool`](/docs/developer-guide/plugins/sdk/services#registered-tool), [`RegisteredPlatform`](/docs/developer-guide/plugins/sdk/services#registered-platform).

## RegisteredPlatform

One gateway platform and the plugin that registered it, empty for Hermes' own.

`from hermes_sdk.services import RegisteredPlatform`

```
RegisteredPlatform(name: str, plugin_name: str = '')
```

## RegisteredPlugin

One discovered plugin and whether it is enabled.

`from hermes_sdk.services import RegisteredPlugin`

```
RegisteredPlugin(
    key: str,
    name: str,
    version: str,
    kind: str,
    enabled: bool,
)
```

## RegisteredTool

One registered tool and its toolset.

`from hermes_sdk.services import RegisteredTool`

```
RegisteredTool(name: str, toolset: str, description: str)
```

## SessionStoreError

The profile's session store could not be read or updated. The message names no path.

`from hermes_sdk.services import SessionStoreError`

```
class SessionStoreError(RuntimeError): ...
```

## SpeechAudio

Synthesized audio files. A long reply can produce several.

`from hermes_sdk.services import SpeechAudio`

```
SpeechAudio(paths: tuple[str, ...], provider: str, voice_compatible: bool)
```

## SpeechSettings

The profile's effective speech choices, without credentials.

`from hermes_sdk.services import SpeechSettings`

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

## Transcript

Transcribed text and the provider that produced it. `language` is the language spoken, as a code such as `en`, and `language_probability` (0 to 1) how sure the provider was when it detected it. Either is `None` when not reported; `MediaService.transcribe` lists who reports what.

`from hermes_sdk.services import Transcript`

```
Transcript(
    text: str,
    provider: str,
    *,
    language: str | None = None,
    language_probability: float | None = None,
)
```

## TranscriptView

`display`: the conversation's stored rows, those a compaction archived included. Rows a chat does not show, such as internal prompts and compaction summaries, are among them. `active`: the rows the model still gets, so a compaction's summary stands for what it replaced.

`from hermes_sdk.services import TranscriptView`

```
TranscriptView = Literal['display', 'active']
```

## configure\_sqlite

Put a plugin's own database in the journal mode Hermes uses, and return that mode.

WAL where it is safe, else `delete`: Hermes avoids WAL on SQLite builds and filesystems that can corrupt it, and follows the active profile's `database.journal_mode`. A database already in WAL stays there. Call it right after connecting, before creating tables. `label` names the database in Hermes' log. Raises `sqlite3.OperationalError` when the mode cannot be set. It runs where the plugin runs, so the connection never leaves that process.

`from hermes_sdk.services import configure_sqlite`

```
configure_sqlite(conn: sqlite3.Connection, *, label: str = 'plugin.db') -> str
```

## is\_default\_soul

Whether _text_ is a `SOUL.md` Hermes wrote itself, current or older, that nobody edited.

`from hermes_sdk.services import is_default_soul`

```
is_default_soul(text: str) -> bool
```
