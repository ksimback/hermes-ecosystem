# Terminal environments

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/terminal

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [TerminalEnvironmentProvider](#terminal-environment-provider)Copy Anchor Link

Abstract base class for a pluggable terminal execution backend.

`from hermes_sdk.providers import TerminalEnvironmentProvider` or `from hermes_sdk.terminal import TerminalEnvironmentProvider`

Copy Text

```
class TerminalEnvironmentProvider(ProviderBase):
    is_remote: bool = True
    is_container: bool = True
    session_isolated_when_nonpersistent: bool = False
    supports_streams: bool = False
    serves_hosted_scopes: bool = False
```

### [TerminalEnvironmentProvider.name](#terminal-environment-provider-name)Copy Anchor Link

Stable short identifier used as the provider's config-key value.

Required in subclasses.

Copy Text

```
TerminalEnvironmentProvider.name: str
```

### [TerminalEnvironmentProvider.display\_name](#terminal-environment-provider-display-name)Copy Anchor Link

Human-readable label shown in `hermes tools`. Defaults to `name`.

Copy Text

```
TerminalEnvironmentProvider.display_name: str
```

### [TerminalEnvironmentProvider.get\_setup\_schema](#terminal-environment-provider-get-setup-schema)Copy Anchor Link

Provider row for the `hermes tools` picker.

Copy Text

```
TerminalEnvironmentProvider.get_setup_schema() -> dict[str, Any]
```

### [TerminalEnvironmentProvider.description](#terminal-environment-provider-description)Copy Anchor Link

One-line description shown in backend pickers.

Copy Text

```
TerminalEnvironmentProvider.description: str
```

### [TerminalEnvironmentProvider.skip\_container\_guards](#terminal-environment-provider-skip-container-guards)Copy Anchor Link

Whether the sandbox is disposable enough to skip dangerous-command approval.

Copy Text

```
TerminalEnvironmentProvider.skip_container_guards: bool
```

### [TerminalEnvironmentProvider.cache\_path\_base](#terminal-environment-provider-cache-path-base)Copy Anchor Link

Where synced cache files land in the backend, or `None` when host paths apply.

Copy Text

```
TerminalEnvironmentProvider.cache_path_base: str | None
```

### [TerminalEnvironmentProvider.default\_cwd](#terminal-environment-provider-default-cwd)Copy Anchor Link

Where commands start when `terminal.cwd` is unset. `None` means `/root`.

Copy Text

```
TerminalEnvironmentProvider.default_cwd: str | None
```

### [TerminalEnvironmentProvider.strip\_env\_keys](#terminal-environment-provider-strip-env-keys)Copy Anchor Link

Vendor credential variables removed from every subprocess the agent starts.

Copy Text

```
TerminalEnvironmentProvider.strip_env_keys: frozenset[str]
```

### [TerminalEnvironmentProvider.env\_description](#terminal-environment-provider-env-description)Copy Anchor Link

Prompt-builder fallback for where commands run when the live probe fails (e.g. `"a Daytona workspace (Linux)"`).

Copy Text

```
TerminalEnvironmentProvider.env_description: str
```

### [TerminalEnvironmentProvider.is\_available](#terminal-environment-provider-is-available)Copy Anchor Link

True when this backend can service commands. Cheap, NO network calls: runs during UI paints.

Required in subclasses.

Copy Text

```
TerminalEnvironmentProvider.is_available() -> bool
```

### [TerminalEnvironmentProvider.check\_requirements](#terminal-environment-provider-check-requirements)Copy Anchor Link

Full requirements check with the merged terminal env config; log actionable errors before returning False.

Copy Text

```
TerminalEnvironmentProvider.check_requirements(config: dict[str, object]) -> bool
```

### [TerminalEnvironmentProvider.probe](#terminal-environment-provider-probe)Copy Anchor Link

Dashboard picker health `(status, detail)`; status `ready`/`needs_setup`/`unavailable`. Never raise; <~2s.

Copy Text

```
TerminalEnvironmentProvider.probe() -> tuple[str, str]
```

### [TerminalEnvironmentProvider.setup\_instructions](#terminal-environment-provider-setup-instructions)Copy Anchor Link

Lines printed by `hermes setup` after selection (the wizard persists `terminal.backend` itself).

Copy Text

```
TerminalEnvironmentProvider.setup_instructions() -> list[str]
```

### [TerminalEnvironmentProvider.post\_setup](#terminal-environment-provider-post-setup)Copy Anchor Link

Optional interactive hook run by `hermes setup` after selection (prompt for tokens, install SDKs).

Copy Text

```
TerminalEnvironmentProvider.post_setup() -> None
```

### [TerminalEnvironmentProvider.post\_setup\_with\_ui](#terminal-environment-provider-post-setup-with-ui)Copy Anchor Link

What `hermes setup` calls. Runs `post_setup`, with _ui_ when the override declares it.

Copy Text

```
TerminalEnvironmentProvider.post_setup_with_ui(ui: CliUI) -> None
```

See [`CliUI`](/docs/developer-guide/plugins/sdk/commands#cli-ui).

### [TerminalEnvironmentProvider.doctor\_checks](#terminal-environment-provider-doctor-checks)Copy Anchor Link

`hermes doctor` rows `(ok, label, detail)`; default reflects `is_available`.

Copy Text

```
TerminalEnvironmentProvider.doctor_checks() -> list[tuple[bool, str, str]]
```

### [TerminalEnvironmentProvider.create\_environment](#terminal-environment-provider-create-environment)Copy Anchor Link

Create a terminal session. MUST accept `**kwargs` and ignore unknown keys so the factory can evolve without breaking older plugins. `task_id` keys reuse/persistence; `container_config` carries `container_cpu/memory/disk/persistent` when `is_container`. Inside a hosted scope (only for `serves_hosted_scopes`) it also receives `scope` and `sandbox`; the sandbox to create or resume is `sandbox` alone.

Required in subclasses.

Copy Text

```
TerminalEnvironmentProvider.create_environment(*, cwd: str, timeout: int, task_id: str = 'default', image: str | None = None, container_config: dict[str, object] | None = None, **kwargs: object) -> TerminalEnvironment
```

See [`TerminalEnvironment`](/docs/developer-guide/plugins/sdk/terminal#terminal-environment).

## [DEFAULT\_SANDBOX\_IMAGE](#default-sandbox-image)Copy Anchor Link

The image container backends use unless the user pins one.

`from hermes_sdk.terminal import DEFAULT_SANDBOX_IMAGE`

Copy Text

```
DEFAULT_SANDBOX_IMAGE: str
```

## [SCRATCH\_DIR\_MARKER\_ENV](#scratch-dir-marker-env)Copy Anchor Link

The variable naming the scratch directory Hermes gives commands.

`from hermes_sdk.terminal import SCRATCH_DIR_MARKER_ENV`

Copy Text

```
SCRATCH_DIR_MARKER_ENV: str
```

## [SCRATCH\_TMP\_ENV\_VARS](#scratch-tmp-env-vars)Copy Anchor Link

The temporary-directory variables Hermes points at that scratch directory.

`from hermes_sdk.terminal import SCRATCH_TMP_ENV_VARS`

Copy Text

```
SCRATCH_TMP_ENV_VARS: tuple[str, ...]
```

## [EnvironmentConnectionError](#environment-connection-error)Copy Anchor Link

The backend cannot be reached. Raised from `create_environment`, the agent gets `reason` and `retry_hint` as a degraded result and the next command creates the environment again.

`from hermes_sdk.terminal import EnvironmentConnectionError`

Copy Text

```
EnvironmentConnectionError(reason: str, *, retry_hint: str = '')
```

## [HostLaunch](#host-launch)Copy Anchor Link

Launch metadata only. A prefix must preserve inherited descriptors when handoff is active.

`from hermes_sdk.terminal import HostLaunch`

Copy Text

```
HostLaunch(cwd: str, kind: Literal['login', 'command', 'service'], secret_handoff: bool)
```

## [HostSandbox](#host-sandbox)Copy Anchor Link

Wrap host processes without taking ownership of the shell or its secret channel.

`from hermes_sdk.terminal import HostSandbox`

Copy Text

```
class HostSandbox(ShellPolicy, abc.ABC):
    supports_background: bool = True
    background_refusal: str = 'This sandbox ends with each command, so it cannot run background processes.'
```

See [`ShellPolicy`](/docs/developer-guide/plugins/sdk/terminal#shell-policy).

### [HostSandbox.prepare](#host-sandbox-prepare)Copy Anchor Link

Transform the command body, which runs after restoring shell state.

Copy Text

```
HostSandbox.prepare(command: str, cwd: str) -> str
```

### [HostSandbox.accept\_cwd](#host-sandbox-accept-cwd)Copy Anchor Link

Whether an observed directory may become the next command's default.

Copy Text

```
HostSandbox.accept_cwd(cwd: str) -> bool
```

### [HostSandbox.close](#host-sandbox-close)Copy Anchor Link

Release backend resources. Safe to repeat on finalization.

Copy Text

```
HostSandbox.close() -> None
```

### [HostSandbox.prefix](#host-sandbox-prefix)Copy Anchor Link

Nonempty argv prefix. Raise if the sandbox cannot run this launch.

Required in subclasses.

Copy Text

```
HostSandbox.prefix(launch: HostLaunch) -> tuple[str, ...]
```

See [`HostLaunch`](/docs/developer-guide/plugins/sdk/terminal#host-launch).

### [HostSandbox.open](#host-sandbox-open)Copy Anchor Link

Use an existing scratch directory visible at the same path inside and outside the sandbox. Under `plugins.isolation: host` Hermes runs the shell and calls this sandbox in the plugin host.

Copy Text

```
HostSandbox.open(*, cwd: str, timeout: int, scratch: str, persistent: bool = True) -> TerminalEnvironment
```

See [`TerminalEnvironment`](/docs/developer-guide/plugins/sdk/terminal#terminal-environment).

## [ProcessHandle](#process-handle)Copy Anchor Link

A running script with cancellable, streaming output.

`from hermes_sdk.terminal import ProcessHandle`

Copy Text

```
class ProcessHandle(Protocol): ...
```

### [ProcessHandle.poll](#process-handle-poll)Copy Anchor Link

Return the exit status, or `None` while the script runs.

Copy Text

```
ProcessHandle.poll() -> int | None
```

### [ProcessHandle.kill](#process-handle-kill)Copy Anchor Link

Stop the script.

Copy Text

```
ProcessHandle.kill() -> None
```

### [ProcessHandle.wait](#process-handle-wait)Copy Anchor Link

Wait for the script to exit and return its status.

Copy Text

```
ProcessHandle.wait(timeout: float | None = None) -> int
```

### [ProcessHandle.stdout](#process-handle-stdout)Copy Anchor Link

The script's output stream, if captured.

Copy Text

```
ProcessHandle.stdout: IO[str] | None
```

### [ProcessHandle.returncode](#process-handle-returncode)Copy Anchor Link

The exit status, or `None` while the script runs.

Copy Text

```
ProcessHandle.returncode: int | None
```

## [ScriptBackend](#script-backend)Copy Anchor Link

Run Bash in a separate filesystem. No host files or descriptors cross this boundary.

`from hermes_sdk.terminal import ScriptBackend`

Copy Text

```
class ScriptBackend(ShellPolicy, abc.ABC): ...
```

See [`ShellPolicy`](/docs/developer-guide/plugins/sdk/terminal#shell-policy).

### [ScriptBackend.prepare](#script-backend-prepare)Copy Anchor Link

Transform the command body, which runs after restoring shell state.

Copy Text

```
ScriptBackend.prepare(command: str, cwd: str) -> str
```

### [ScriptBackend.accept\_cwd](#script-backend-accept-cwd)Copy Anchor Link

Whether an observed directory may become the next command's default.

Copy Text

```
ScriptBackend.accept_cwd(cwd: str) -> bool
```

### [ScriptBackend.close](#script-backend-close)Copy Anchor Link

Release backend resources. Safe to repeat on finalization.

Copy Text

```
ScriptBackend.close() -> None
```

### [ScriptBackend.start](#script-backend-start)Copy Anchor Link

Start the script with stderr merged into text stdout.

Required in subclasses.

Copy Text

```
ScriptBackend.start(request: ShellScript) -> ProcessHandle
```

See [`ShellScript`](/docs/developer-guide/plugins/sdk/terminal#shell-script), [`ProcessHandle`](/docs/developer-guide/plugins/sdk/terminal#process-handle).

### [ScriptBackend.open](#script-backend-open)Copy Anchor Link

The backend owns its target-side scratch directory and its cleanup. In-process only: its process handles cannot cross the plugin host, so `plugins.isolation: host` refuses it before any script starts.

Copy Text

```
ScriptBackend.open(*, cwd: str, timeout: int, scratch: str, persistent: bool = True) -> TerminalEnvironment
```

See [`TerminalEnvironment`](/docs/developer-guide/plugins/sdk/terminal#terminal-environment).

## [ShellBackend](#shell-backend)Copy Anchor Link

Run Bash in a sandbox reached through a local command, such as a container's `exec`.

`from hermes_sdk.terminal import ShellBackend`

Copy Text

```
class ShellBackend(ShellPolicy, abc.ABC):
    passwordless_sudo_probe: bool = False
```

See [`ShellPolicy`](/docs/developer-guide/plugins/sdk/terminal#shell-policy).

### [ShellBackend.prepare](#shell-backend-prepare)Copy Anchor Link

Transform the command body, which runs after restoring shell state.

Copy Text

```
ShellBackend.prepare(command: str, cwd: str) -> str
```

### [ShellBackend.accept\_cwd](#shell-backend-accept-cwd)Copy Anchor Link

Whether an observed directory may become the next command's default.

Copy Text

```
ShellBackend.accept_cwd(cwd: str) -> bool
```

### [ShellBackend.close](#shell-backend-close)Copy Anchor Link

Release backend resources. Safe to repeat on finalization.

Copy Text

```
ShellBackend.close() -> None
```

### [ShellBackend.exec\_prefix](#shell-backend-exec-prefix)Copy Anchor Link

Local argv that runs its remainder in the sandbox, or `None` while the sandbox is not running. `interactive` keeps stdin open. Ignore `user` if the backend cannot switch accounts.

Required in subclasses.

Copy Text

```
ShellBackend.exec_prefix(*, user: str | None = None, interactive: bool = True) -> tuple[str, ...] | None
```

### [ShellBackend.open](#shell-backend-open)Copy Anchor Link

`scratch` is a writable directory inside the sandbox. Works in both plugin isolation modes: Hermes runs the shell and asks this backend for the argv.

Copy Text

```
ShellBackend.open(*, cwd: str, timeout: int, scratch: str, persistent: bool = True) -> TerminalEnvironment
```

See [`TerminalEnvironment`](/docs/developer-guide/plugins/sdk/terminal#terminal-environment).

## [ShellPolicy](#shell-policy)Copy Anchor Link

Sandbox rules applied inside one environment, including the initial shell.

`from hermes_sdk.terminal import ShellPolicy`

Copy Text

```
class ShellPolicy: ...
```

### [ShellPolicy.prepare](#shell-policy-prepare)Copy Anchor Link

Transform the command body, which runs after restoring shell state.

Copy Text

```
ShellPolicy.prepare(command: str, cwd: str) -> str
```

### [ShellPolicy.accept\_cwd](#shell-policy-accept-cwd)Copy Anchor Link

Whether an observed directory may become the next command's default.

Copy Text

```
ShellPolicy.accept_cwd(cwd: str) -> bool
```

### [ShellPolicy.close](#shell-policy-close)Copy Anchor Link

Release backend resources. Safe to repeat on finalization.

Copy Text

```
ShellPolicy.close() -> None
```

## [ShellScript](#shell-script)Copy Anchor Link

A complete Bash script with its working directory and shell state already encoded.

`from hermes_sdk.terminal import ShellScript`

Copy Text

```
ShellScript(
    script: str,
    login: bool,
    timeout: int,
    stdin: str | None,
)
```

## [TerminalEnvironment](#terminal-environment)Copy Anchor Link

One terminal session. Explicit working directories need not change the session cwd.

`from hermes_sdk.terminal import TerminalEnvironment`

Copy Text

```
class TerminalEnvironment(Protocol): ...
```

### [TerminalEnvironment.cwd](#terminal-environment-cwd)Copy Anchor Link

The session's current working directory.

Copy Text

```
TerminalEnvironment.cwd: str
```

### [TerminalEnvironment.execute](#terminal-environment-execute)Copy Anchor Link

Run one command and return its result.

Copy Text

```
TerminalEnvironment.execute(command: str, cwd: str = '', *, timeout: int | None = None, stdin_data: str | None = None, rewrite_compound_background: bool = True, bounded_capture: bool = False, yield_handler: Callable[[ProcessHandle, str, str], dict[str, object]] | None = None, allow_cwd_fallback: bool = False) -> dict[str, object]
```

See [`ProcessHandle`](/docs/developer-guide/plugins/sdk/terminal#process-handle).

### [TerminalEnvironment.get\_temp\_dir](#terminal-environment-get-temp-dir)Copy Anchor Link

Return a temporary directory inside the environment.

Copy Text

```
TerminalEnvironment.get_temp_dir() -> str
```

### [TerminalEnvironment.cleanup](#terminal-environment-cleanup)Copy Anchor Link

Release the environment's resources.

Copy Text

```
TerminalEnvironment.cleanup() -> None
```

## [sanitize\_task\_id\_for\_path](#sanitize_task_id_for_path)Copy Anchor Link

The directory name core's backends use for a task's sandbox. A rewritten ID carries a digest to stay distinct.

`from hermes_sdk.terminal import sanitize_task_id_for_path`

Copy Text

```
sanitize_task_id_for_path(task_id: str) -> str
```

## [transform\_output](#transform_output)Copy Anchor Link

The `terminal.transform_output` hook target. Return `ReplaceOutput` to change captured command output.

`from hermes_sdk.terminal import transform_output`

Copy Text

```
transform_output = _hooks.transform_output
```

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/terminal.md)
