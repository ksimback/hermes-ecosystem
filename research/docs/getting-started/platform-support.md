# Platform SupportCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/getting-started/platform-support

Getting Started

Hermes Agent maintains support for many platforms and distribution methods, but we can't support every possible install method.

* * *

## [Tier 1](#tier-1)Copy Anchor Link

We strive to never break installations and updates for these. Issues & regressions in Tier 1 are our first priority and take precedence over other platforms.

OS / Architecture

Installation methods

Notes

**macOS** (Apple Silicon)

[Hermes Desktop](https://hermesagent.com/), [`install.sh`](/docs/getting-started/installation)

The macOS desktop bundle (`Hermes Agent.app`) requires **macOS 13 Ventura or later** on Apple Silicon (`arm64`). Intel Macs and macOS 12 or earlier use [`install.sh`](/docs/getting-started/installation#linux--macos--wsl2).

[**Windows 10 / 11**](/docs/user-guide/windows-native) (x86\_64, aarch64)

[Microsoft Store / MSIX desktop](/docs/user-guide/windows-native), [`install.ps1`](/docs/getting-started/installation)

Desktop bundles (Microsoft Store and `.appinstaller` MSIX, x64 or ARM64) require **Windows 11 22H2 or later (`10.0.22621.0`)**. Windows 10 and Windows 11 earlier than 22H2 use [`install.ps1`](/docs/getting-started/installation#windows-native) or [WSL2](/docs/user-guide/windows-wsl-quickstart). Optional dependencies have [architecture limits](/docs/user-guide/windows-native).

**Linux / [WSL2](/docs/user-guide/windows-wsl-quickstart)** (x86\_64, aarch64)

[`install.sh`](/docs/getting-started/installation)

We test on the latest Ubuntu and WSL2. If your distro has glibc, systemd, and follows the Filesystem Hierarchy Standard, `install.sh` works broadly. Desktop AppImages require **Ubuntu 22.04 / Debian 12 (`glibc 2.35`)** on `x86_64` (CUDA/ROCm local engines require `glibc 2.38`) or **Ubuntu 24.04 / Debian 13 (`glibc 2.39`)** on `arm64`; no download page lists them yet ([details](/docs/getting-started/installation#desktop-packages-on-macos-windows-and-linux)).

[**Docker Container**](/docs/user-guide/docker) (x86\_64, aarch64)

[`docker pull`](/docs/user-guide/docker)

Docker installs do not support `hermes update`. Updating is done by running a new image.

* * *

## [Tier 2](#tier-2)Copy Anchor Link

These platforms are maintained in-tree only as a best effort. Releases may break them, and we can't promise we'll fix them promptly when they break.

PRs will be accepted to fix issues with them, but they will take precedence below fixing issues with Tier 1 platforms.

OS / Architecture

Installation methods

Notes

**Nix** (macOS, Linux, NixOS)

[Nix flake and modules](/docs/getting-started/nix-setup)

Nix owns runtime installation and updates.

**Android / [Termux](/docs/getting-started/termux)** (aarch64)

[Signed APT repository](/docs/getting-started/termux), then `pkg install hermes-agent`

Prerelease package with Python, Node, and TUI. Not built by default: only releases cut with `--with termux` (and `windows` and `macos-arm64`) update the APT channel. Run the gateway in a Termux session; Android can terminate background processes.

### [Build targets and support priority](#build-targets-and-support-priority)Copy Anchor Link

Releases build the macOS desktop bundle (`Hermes Agent.app`) for **Apple Silicon (`arm64`) on macOS 13 Ventura or later** (`LSMinimumSystemVersion` `13.0`, matching Electron 44's OS floor); no release or CI workflow builds or tests an Intel macOS (`x64`) bundle. The macOS update feed is arm64-only, so Intel Macs installed from an older desktop bundle get no update. Intel Macs and macOS 12 Monterey or earlier should use the [CLI / source installer (`install.sh`)](/docs/getting-started/installation#linux--macos--wsl2).

Windows desktop bundles (both the Microsoft Store package and the signed `.appinstaller` MSIX bundle, x64 and ARM64) require **Windows 11 22H2 or later (`10.0.22621.0`)**. Windows 10 and Windows 11 earlier than 22H2 are supported through the [Windows source installer (`install.ps1`)](/docs/getting-started/installation#windows-native) or [WSL2](/docs/user-guide/windows-wsl-quickstart).

The Termux APT package is **not built by default**: a release includes it only when it is cut with `release.py release --with termux`. A release without Termux leaves the Termux APT channel on its previous release. The legacy `Hermes-Setup.dmg` bootstrap installer is built for Apple Silicon only, so on an Intel Mac it reports "not supported on this Mac". Linux desktop AppImages (`x86_64` on Ubuntu 22.04 / Debian 12 `glibc 2.35+` with optional CUDA/ROCm engines on `glibc 2.38+`; `arm64` on Ubuntu 24.04 / Debian 13 `glibc 2.39+`) are built and install-smoked on canary tags. A canary updates the in-app updater feeds (`releases/linux/canary/canary-linux{,-arm64}.yml`) only when both architectures build and pass that smoke; otherwise the feeds keep the previous canary. A stable release cut with `release.py release --with linux` updates `releases/linux/stable/stable-linux{,-arm64}.yml` only after the release publishes, and only when the stable sequencer's reconcile finds the receipt recording that both architectures passed; otherwise the stable feeds stay where they were. Until Linux joins default release gating, default stable cuts leave Linux feeds unchanged. No release download page lists Linux AppImages yet, so [`install.sh`](/docs/getting-started/installation#linux--macos--wsl2) remains the Linux installer.

## [Unsupported](#unsupported)Copy Anchor Link

These platforms and distribution methods are **not** supported. We suggest that you migrate to a supported distribution method or platform. They may be broken right now, they may break more in the future. PRs to fix them will _not_ be accepted, and any code that keeps compatibility with them may be removed at any point.

-   Android / Termux on non-aarch64 devices (aarch64 is [supported](/docs/getting-started/termux) via our APT package)
-   installs via the AUR (we might upstream patches if it helps out <3)
-   32-bit x86 macOS, Intel x86\_64 macOS desktop bundles (none are built), and desktop bundles on macOS 12 Monterey or earlier (use [`install.sh`](/docs/getting-started/installation#linux--macos--wsl2) instead)
-   Windows desktop bundles (Microsoft Store or `.appinstaller` MSIX) on Windows 10 or Windows 11 earlier than 22H2 (use [`install.ps1`](/docs/getting-started/installation#windows-native) or [WSL2](/docs/user-guide/windows-wsl-quickstart) instead)
-   installs via `pypi` (e.g. `uv tool install hermes-agent`, `pip install hermes-agent`, etc.)
-   installs via `brew` (`brew install hermes-agent`)

If you are using an unsupported distribution method, please read the [the installation guide](/docs/getting-started/installation) to learn how to switch to a supported one.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/getting-started/platform-support.md)

[

Installation

Previous Page

](/docs/getting-started/installation)[

Android / Termux

Next Page

](/docs/getting-started/termux)
