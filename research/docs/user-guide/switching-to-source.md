# Switching to a source installCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/switching-to-source

Using Hermes

A source checkout and a packaged app are separate installations. A bundled app continues to use its own payload; it does not adopt a nearby checkout. Use a source-built desktop when you want the GUI to run modified code.

User data normally lives outside the application:

Host

Default data location

Linux, macOS, WSL, Termux

`~/.hermes/`

Native Windows

`%LOCALAPPDATA%\hermes\`

Official Docker container

`/opt/data/`, mapped to host storage

`HERMES_HOME` and the selected agent can override these defaults. Record the actual source and destination homes before changing installations.

## [1\. Back up and stop the old runtime](#1-back-up-and-stop-the-old-runtime)Copy Anchor Link

From the existing installation, run:

Copy Text

```
hermes backup
hermes gateway status
```

Keep the backup outside any directory you plan to remove. Backups can contain credentials, so protect them accordingly.

Quit the desktop and stop gateways/services that you own before the handoff. Desktop quit and `hermes gateway stop` are different operations: quitting the app does not necessarily stop an independently managed messaging gateway.

The per-agent gateway lock prevents duplicate gateways. Session locks and SQLite concurrency are separate concerns; starting a second process does not itself switch SQLite journal mode. For the handoff, avoid mixed code versions writing the same home while either version performs migrations.

## [2\. Clone an independent checkout](#2-clone-an-independent-checkout)Copy Anchor Link

Copy Text

```
git clone https://github.com/NousResearch/hermes-agent.git
cd hermes-agent
```

For development, clone your fork instead and add the canonical repository as `upstream`. Select the branch or commit before preparing dependencies. Do not clone into a signed app package or overwrite the packaged runtime.

## [3\. Prepare the source runtime](#3-prepare-the-source-runtime)Copy Anchor Link

Read the [developer workflow](/docs/reference/package-management#developer-workflow) for native build prerequisites and current bootstrap limitations. Select your intended `HERMES_HOME` before preparation, then activate. Activation runs the bootstrap itself:

Copy Text

```
source ./activate
hermes --version
```

On native Windows, use PowerShell:

Copy Text

```
. .\activate.ps1
hermes --version
```

The bootstrap reads tool pins from `pm/lock.json` and delegates installation to PM. Current first-party code runs on Python 3.14. The wider `>=3.11,<3.15` package metadata only lets older installs run the updater before PM switches them to 3.14; it is not a runtime support range. The source default is the `all` extra, not the desktop bundle's `--all-extras`.

Activation composes the installed tool environment and defines `hermes` as this worktree's CLI. The function hides an older `hermes` command or MSIX alias and refuses outside the worktree. `deactivate` restores the shell environment and removes the function when you finish.

For test dependencies and manual environments, use the [development setup](/docs/developer-guide/contributing). See [Package management](/docs/reference/package-management) for selected Python generations and writable tool storage.

## [4\. Select data deliberately](#4-select-data-deliberately)Copy Anchor Link

For normal use on the same host, select the same `HERMES_HOME` and agent as the previous installation. For development, a separate home is safer because new code can migrate stored data.

POSIX example:

Copy Text

```
export HERMES_HOME="$HOME/hermes-source-data"
hermes setup
hermes
```

PowerShell example:

Copy Text

```
$env:HERMES_HOME = Join-Path $HOME 'hermes-source-data'
hermes setup
hermes
```

If you change the home after preparing PM state, run the bootstrap for that home before relying on its selected dependencies. Do not assume that changing the environment variable moves data or copies runtime state.

To build a source desktop, run `hermes desktop` from the prepared checkout. Opening the old packaged app still starts its packaged backend.

## [Docker users](#docker-users)Copy Anchor Link

`/opt/data` is a container path, not necessarily a usable host path. For a bind mount, use the host-side directory as the source process's `HERMES_HOME`. For a named volume or Docker Desktop VM storage, stop the old gateway first. Then export/import a backup or copy data through a controlled mount. Check ownership and permissions on the destination.

A local `docker build -t hermes-agent .` produces another image-managed install. It does not turn the running container into a self-updating source checkout. Recreate the container to use that image. See [Docker](/docs/user-guide/docker).

## [Nix and Termux users](#nix-and-termux-users)Copy Anchor Link

A local `nix run .` still runs a Nix-owned derivation. Its package files remain immutable and updates stay with Nix. Use `nix develop` for a development shell, or the source procedure above where the host supports it.

The Termux distribution is a bionic APT package. The desktop/server source bootstrap is not its supported development or repair route. Use the [Termux guide](/docs/getting-started/termux) for its package and build boundaries.

## [Switch back without assuming a downgrade is safe](#switch-back-without-assuming-a-downgrade-is-safe)Copy Anchor Link

Stop the source runtime, leave its activation, and open the packaged app. Inspect which CLI command resolves before using `hermes` again:

Copy Text

```
command -v hermes
```

On Windows, use `Get-Command hermes -All`. Do not replace an unrelated command or execution alias without checking its owner.

A newer source revision can change data formats. Returning to an older package is not the reverse of a schema migration. Preserve current data and restore a compatible pre-switch backup if the older package requires it.

Deleting the source checkout does not remove the packaged app. It also does not automatically collect every PM tool entry or Python generation. Use PM's diagnostics and garbage collection rather than deleting the shared data root.

## [Troubleshooting](#troubleshooting)Copy Anchor Link

-   **Wrong version:** inspect command resolution, then use `hermes --version` from the activated checkout.
-   **Missing dependencies:** run `python -m pm.cli install` from the intended source environment, then restart the affected Hermes process.
-   **Gateway already running:** inspect `hermes gateway status` for the selected agent. Stop the identified owner; do not kill unrelated processes.
-   **Different skills after first run:** newer code can sync bundled skills into the data home. A source checkout is not a read-only view of that home.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/switching-to-source.md)

[

Windows (WSL2)

Previous Page

](/docs/user-guide/windows-wsl-quickstart)[

Hermes Agent Configuration

Next Page

](/docs/user-guide/configuration)
