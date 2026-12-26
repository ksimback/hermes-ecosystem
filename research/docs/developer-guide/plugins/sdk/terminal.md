# Terminal environments

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/terminal

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## TerminalEnvironmentProvider

Abstract base class for a pluggable terminal execution backend.

`from hermes_sdk.providers import TerminalEnvironmentProvider` or `from hermes_sdk.terminal import TerminalEnvironmentProvider`

```
class TerminalEnvironmentProvider(ProviderBase):
    is_remote: bool = True
    is_container: bool = True
    session_isolated_when_nonpersistent: bool = False
    supports_streams: bool = False
    serves_hosted_scopes: bool = False
```

### TerminalEnvironmentProvider.name

Stable short identifier used as the provider's config-key value.

Required in subclasses.

```
TerminalEnvironmentProvider.name: str
```

### TerminalEnvironmentProvider.display\_name

Human-readable label shown in `hermes tools`. Defaults to `name`.

```
TerminalEnvironmentProvider.display_name: str
```

### TerminalEnvironmentProvider.get\_setup\_schema

Provider row for the `hermes tools` picker.

```
TerminalEnvironmentProvider.get_setup_schema() -> dict[str, Any]
```

### TerminalEnvironmentProvider.description

One-line description shown in backend pickers.

```
TerminalEnvironmentProvider.description: str
```

### TerminalEnvironmentProvider.skip\_container\_guards

Whether the sandbox is disposable enough to skip dangerous-command approval.

```
TerminalEnvironmentProvider.skip_container_guards: bool
```

### TerminalEnvironmentProvider.cache\_path\_base

Where synced cache files land in the backend, or `None` when host paths apply.

```
TerminalEnvironmentProvider.cache_path_base: str | None
```

### TerminalEnvironmentProvider.default\_cwd

Where commands start when `terminal.cwd` is unset. `None` means `/root`.

```
TerminalEnvironmentProvider.default_cwd: str | None
```

### TerminalEnvironmentProvider.strip\_env\_keys

Vendor credential variables removed from every subprocess the agent starts.

```
TerminalEnvironmentProvider.strip_env_keys: frozenset[str]
```

### TerminalEnvironmentProvider.env\_description

Prompt-builder fallback for where commands run when the live probe fails (e.g. `"a Daytona workspace (Linux)"`).

```
TerminalEnvironmentProvider.env_description: str
```

### TerminalEnvironmentProvider.is\_available

True when this backend can service commands. Cheap, NO network calls: runs during UI paints.

Required in subclasses.

```
TerminalEnvironmentProvider.is_available() -> bool
```

### TerminalEnvironmentProvider.check\_requirements

Full requirements check with the merged terminal env config; log actionable errors before returning False.

```
TerminalEnvironmentProvider.check_requirements(config: dict[str, object]) -> bool
```

### TerminalEnvironmentProvider.probe

Dashboard picker health `(status, detail)`; status `ready`/`needs_setup`/`unavailable`. Never raise; <~2s.

```
TerminalEnvironmentProvider.probe() -> tuple[str, str]
```

### TerminalEnvironmentProvider.setup\_instructions

Lines printed by `hermes setup` after selection (the wizard persists `terminal.backend` itself).

```
TerminalEnvironmentProvider.setup_instructions() -> list[str]
```

### TerminalEnvironmentProvider.post\_setup

Optional interactive hook run by `hermes setup` after selection (prompt for tokens, install SDKs).

```
TerminalEnvironmentProvider.post_setup() -> None
```

### TerminalEnvironmentProvider.post\_setup\_with\_ui

What `hermes setup` calls. Runs `post_setup`, with _ui_ when the override declares it.

```
TerminalEnvironmentProvider.post_setup_with_ui(ui: CliUI) -> None
```

See [`CliUI`](/docs/developer-guide/plugins/sdk/commands#cli-ui).

### TerminalEnvironmentProvider.doctor\_checks

`hermes doctor` rows `(ok, label, detail)`; default reflects `is_available`.

```
TerminalEnvironmentProvider.doctor_checks() -> list[tuple[bool, str, str]]
```

### TerminalEnvironmentProvider.create\_environment

Create a terminal session. MUST accept `**kwargs` and ignore unknown keys so the factory can evolve without breaking older plugins. `task_id` keys reuse/persistence; `container_config` carries `container_cpu/memory/disk/persistent` when `is_container`. Inside a hosted scope (only for `serves_hosted_scopes`) it also receives `scope` and `sandbox`; the sandbox to create or resume is `sandbox` alone.

Required in subclasses.

```
TerminalEnvironmentProvider.create_environment(*, cwd: str, timeout: int, task_id: str = 'default', image: str | None = None, container_config: dict[str, object] | None = None, **kwargs: object) -> TerminalEnvironment
```

See [`TerminalEnvironment`](/docs/developer-guide/plugins/sdk/terminal#terminal-environment).

## DEFAULT\_SANDBOX\_IMAGE

The image container backends use unless the user pins one.

`from hermes_sdk.terminal import DEFAULT_SANDBOX_IMAGE`

```
DEFAULT_SANDBOX_IMAGE: str
```

## SCRATCH\_DIR\_MARKER\_ENV

The variable naming the scratch directory Hermes gives commands.

`from hermes_sdk.terminal import SCRATCH_DIR_MARKER_ENV`

```
SCRATCH_DIR_MARKER_ENV: str
```

## SCRATCH\_TMP\_ENV\_VARS

The temporary-directory variables Hermes points at that scratch directory.

`from hermes_sdk.terminal import SCRATCH_TMP_ENV_VARS`

```
SCRATCH_TMP_ENV_VARS: tuple[str, ...]
```

## EnvironmentConnectionError

The backend cannot be reached. Raised from `create_environment`, the agent gets `reason` and `retry_hint` as a degraded result and the next command creates the environment again.

`from hermes_sdk.terminal import EnvironmentConnectionError`

```
EnvironmentConnectionError(reason: str, *, retry_hint: str = '')
```

## HostLaunch

Launch metadata only. A prefix must preserve inherited descriptors when handoff is active.

`from hermes_sdk.terminal import HostLaunch`

```
HostLaunch(cwd: str, kind: Literal['login', 'command', 'service'], secret_handoff: bool)
```

## HostSandbox

Wrap host processes without taking ownership of the shell or its secret channel.

`from hermes_sdk.terminal import HostSandbox`

```
class HostSandbox(ShellPolicy, abc.ABC):
    supports_background: bool = True
    background_refusal: str = 'This sandbox ends with each command, so it cannot run background processes.'
```

See [`ShellPolicy`](/docs/developer-guide/plugins/sdk/terminal#shell-policy).

### HostSandbox.prepare

Transform the command body, which runs after restoring shell state.

```
HostSandbox.prepare(command: str, cwd: str) -> str
```

### HostSandbox.accept\_cwd

Whether an observed directory may become the next command's default.

```
HostSandbox.accept_cwd(cwd: str) -> bool
```

### HostSandbox.close

Release backend resources. Safe to repeat on finalization.

```
HostSandbox.close() -> None
```

### HostSandbox.prefix

Nonempty argv prefix. Raise if the sandbox cannot run this launch.

Required in subclasses.

```
HostSandbox.prefix(launch: HostLaunch) -> tuple[str, ...]
```

See [`HostLaunch`](/docs/developer-guide/plugins/sdk/terminal#host-launch).

### HostSandbox.open

Use an existing scratch directory visible at the same path inside and outside the sandbox. Under `plugins.isolation: host` Hermes runs the shell and calls this sandbox in the plugin host.

```
HostSandbox.open(*, cwd: str, timeout: int, scratch: str, persistent: bool = True) -> TerminalEnvironment
```

See [`TerminalEnvironment`](/docs/developer-guide/plugins/sdk/terminal#terminal-environment).

## ProcessHandle

A running script with cancellable, streaming output.

`from hermes_sdk.terminal import ProcessHandle`

```
class ProcessHandle(Protocol): ...
```

### ProcessHandle.poll

Return the exit status, or `None` while the script runs.

```
ProcessHandle.poll() -> int | None
```

### ProcessHandle.kill

Stop the script.

```
ProcessHandle.kill() -> None
```

### ProcessHandle.wait

Wait for the script to exit and return its status.

```
ProcessHandle.wait(timeout: float | None = None) -> int
```

### ProcessHandle.stdout

The script's output stream, if captured.

```
ProcessHandle.stdout: IO[str] | None
```

### ProcessHandle.returncode

The exit status, or `None` while the script runs.

```
ProcessHandle.returncode: int | None
```

## ScriptBackend

Run Bash in a separate filesystem. No host files or descriptors cross this boundary.

`from hermes_sdk.terminal import ScriptBackend`

```
class ScriptBackend(ShellPolicy, abc.ABC): ...
```

See [`ShellPolicy`](/docs/developer-guide/plugins/sdk/terminal#shell-policy).

### ScriptBackend.prepare

Transform the command body, which runs after restoring shell state.

```
ScriptBackend.prepare(command: str, cwd: str) -> str
```

### ScriptBackend.accept\_cwd

Whether an observed directory may become the next command's default.

```
ScriptBackend.accept_cwd(cwd: str) -> bool
```

### ScriptBackend.close

Release backend resources. Safe to repeat on finalization.

```
ScriptBackend.close() -> None
```

### ScriptBackend.start

Start the script with stderr merged into text stdout.

Required in subclasses.

```
ScriptBackend.start(request: ShellScript) -> ProcessHandle
```

See [`ShellScript`](/docs/developer-guide/plugins/sdk/terminal#shell-script), [`ProcessHandle`](/docs/developer-guide/plugins/sdk/terminal#process-handle).

### ScriptBackend.open

The backend owns its target-side scratch directory and its cleanup. In-process only: its process handles cannot cross the plugin host, so `plugins.isolation: host` refuses it before any script starts.

```
ScriptBackend.open(*, cwd: str, timeout: int, scratch: str, persistent: bool = True) -> TerminalEnvironment
```

See [`TerminalEnvironment`](/docs/developer-guide/plugins/sdk/terminal#terminal-environment).

## ShellBackend

Run Bash in a sandbox reached through a local command, such as a container's `exec`.

`from hermes_sdk.terminal import ShellBackend`

```
class ShellBackend(ShellPolicy, abc.ABC):
    passwordless_sudo_probe: bool = False
```

See [`ShellPolicy`](/docs/developer-guide/plugins/sdk/terminal#shell-policy).

### ShellBackend.prepare

Transform the command body, which runs after restoring shell state.

```
ShellBackend.prepare(command: str, cwd: str) -> str
```

### ShellBackend.accept\_cwd

Whether an observed directory may become the next command's default.

```
ShellBackend.accept_cwd(cwd: str) -> bool
```

### ShellBackend.close

Release backend resources. Safe to repeat on finalization.

```
ShellBackend.close() -> None
```

### ShellBackend.exec\_prefix

Local argv that runs its remainder in the sandbox, or `None` while the sandbox is not running. `interactive` keeps stdin open. Ignore `user` if the backend cannot switch accounts.

Required in subclasses.

```
ShellBackend.exec_prefix(*, user: str | None = None, interactive: bool = True) -> tuple[str, ...] | None
```

### ShellBackend.open

`scratch` is a writable directory inside the sandbox. Works in both plugin isolation modes: Hermes runs the shell and asks this backend for the argv.

```
ShellBackend.open(*, cwd: str, timeout: int, scratch: str, persistent: bool = True) -> TerminalEnvironment
```

See [`TerminalEnvironment`](/docs/developer-guide/plugins/sdk/terminal#terminal-environment).

## ShellPolicy

Sandbox rules applied inside one environment, including the initial shell.

`from hermes_sdk.terminal import ShellPolicy`

```
class ShellPolicy: ...
```

### ShellPolicy.prepare

Transform the command body, which runs after restoring shell state.

```
ShellPolicy.prepare(command: str, cwd: str) -> str
```

### ShellPolicy.accept\_cwd

Whether an observed directory may become the next command's default.

```
ShellPolicy.accept_cwd(cwd: str) -> bool
```

### ShellPolicy.close

Release backend resources. Safe to repeat on finalization.

```
ShellPolicy.close() -> None
```

## ShellScript

A complete Bash script with its working directory and shell state already encoded.

`from hermes_sdk.terminal import ShellScript`

```
ShellScript(
    script: str,
    login: bool,
    timeout: int,
    stdin: str | None,
)
```

## TerminalEnvironment

One terminal session. Explicit working directories need not change the session cwd.

`from hermes_sdk.terminal import TerminalEnvironment`

```
class TerminalEnvironment(Protocol): ...
```

### TerminalEnvironment.cwd

The session's current working directory.

```
TerminalEnvironment.cwd: str
```

### TerminalEnvironment.execute

Run one command and return its result.

```
TerminalEnvironment.execute(command: str, cwd: str = '', *, timeout: int | None = None, stdin_data: str | None = None, rewrite_compound_background: bool = True, bounded_capture: bool = False, yield_handler: Callable[[ProcessHandle, str, str], dict[str, object]] | None = None, allow_cwd_fallback: bool = False) -> dict[str, object]
```

See [`ProcessHandle`](/docs/developer-guide/plugins/sdk/terminal#process-handle).

### TerminalEnvironment.get\_temp\_dir

Return a temporary directory inside the environment.

```
TerminalEnvironment.get_temp_dir() -> str
```

### TerminalEnvironment.cleanup

Release the environment's resources.

```
TerminalEnvironment.cleanup() -> None
```

## sanitize\_task\_id\_for\_path

The directory name core's backends use for a task's sandbox. A rewritten ID carries a digest to stay distinct.

`from hermes_sdk.terminal import sanitize_task_id_for_path`

```
sanitize_task_id_for_path(task_id: str) -> str
```

## transform\_output

The `terminal.transform_output` hook target. Return `ReplaceOutput` to change captured command output.

`from hermes_sdk.terminal import transform_output`

```
transform_output = _hooks.transform_output
```
