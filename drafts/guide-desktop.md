# Hermes Desktop: The Complete Guide — Install, Features, Plugins

The Hermes Desktop guide. Live version: https://hermesatlas.com/guide/desktop/ — facts sourced from the official Hermes Desktop docs. Current release is v1.1.3 (as of 2027-01-01).

## TL;DR

Hermes Desktop is not a separate product — it is the same agent as the CLI with a native UI. Official docs: same config, same API keys, same sessions, same skills, same memory; "anything you do here shows up there." Runs on macOS, Windows, and Linux; starts and manages its own local backend, so it never requires separate server setup. Best starting point for most new users.

## Install (macOS · Windows · Ubuntu/Linux)

- Fresh install: download from the official Hermes Desktop page. macOS 13+ is Apple Silicon only (there is no Intel desktop app; Intel Macs use the `install.sh` CLI installer); Windows needs Windows 11 22H2 or newer (x64 and ARM64, as a signed MSIX package); Linux builds target mainstream glibc distros (the team tests latest Ubuntu).
- Already run the CLI? Type `hermes desktop` — the app picks up your existing config, keys, sessions, and skills. Nothing to migrate. On Ubuntu, this route is usually smoother than hunting a distro package.
- Prefer a browser tab? The Webapp serves the same Desktop workspace from your own gateway. It is off by default; turn it on with `webapp.enabled` or Settings → Web Access.

## Desktop-only capabilities

- Multi-session, multi-window chat with live tool activity, drag-and-drop attachments, side-by-side preview rail, queue editing, find-in-transcript.
- Bot Mode: a roster of named agent profiles (each bot IS a Hermes profile), on by default, with group rooms and CLI parity (`hermes -p <bot> chat`).
- Memory Graph, HUD floating mode, Quick Entry global hotkey.
- Multi-connection: attach to several backends at once — local agent plus remote gateways on a VPS, home server, or managed Hermes Cloud instances.
- Per-session YOLO toggle and a live context-usage meter with token breakdown by category.

## Plugins and skills

Python plugins, skills, and MCP servers are shared with every Hermes surface, because every session runs in the one gateway: anything installed for the CLI is live in the app, and Bot Mode profiles inherit the same capabilities. Desktop also has its own separate plugin format — a single ESM file at `$HERMES_HOME/desktop-plugins/<id>/plugin.js` that imports `@hermes/plugin-sdk` and adds panes, pages, sidebar items, palette commands and themes to the app, hot-reloading on save. Installing, enabling and troubleshooting plugins: the plugins guide (hermesatlas.com/guide/plugins/). Curated picks: the Hermes Skills Hub (hermesatlas.com/skills/); community plugins & extensions in the ecosystem catalog (hermesatlas.com/ecosystem/); memory setups in the Memory Guidebook (hermesatlas.com/guide/memory/).

## Connecting to a VPS or cloud instance

"Remote backend" means the Hermes gateway you keep running on the remote machine, reached through its Webapp listener on port 9120 — the app attaches to it; it does not start it for you, so install the gateway as a service with `hermes gateway install`. On the remote machine:

```bash
hermes auth add nous
hermes webapp register --public-url https://<your-hostname>
hermes webapp --host 127.0.0.1 --port 9120 --no-open
hermes gateway restart --detach
hermes webapp --status
```

Then add that URL in the app under Settings → Machines. Guidance from the docs: leave port 9120 on `127.0.0.1` and put HTTPS in front of it with Tailscale Serve, Cloudflare Tunnel, or a TLS reverse proxy; never port-forward it directly to the internet. Nous Portal OAuth is the recommended sign-in for all remote access; username/password is discouraged — a last resort on an isolated LAN, never on an internet-facing host. The same gateway process also serves your messaging channels, so there is only one service to keep alive.

## Known rough edges

- Electron download (~114MB) when building from source (`hermes desktop` from a CLI/source install) can hang on throttling networks. The build does not retry or switch to a mirror by itself: set `ELECTRON_MIRROR` to a mirror you trust and run `hermes desktop --build-only --force-build`. The signed Windows and macOS packages carry their own Python and Node, so first launch builds nothing.
- macOS TCC permission prompts and Gatekeeper on first run are expected — the backend runs real agent commands; a signing-identity setup reduces the friction.
- If a remote host's SSH key changes, Desktop hard-fails ("latches") rather than silently retrying.
- It is the heaviest way to run Hermes; the lightest server install is Docker, not Desktop.

## Desktop vs CLI/TUI

Same agent, shared state — start in one, resume in the other. Desktop is best at multi-session work, the Bot Mode roster, remote-gateway management, and visual context controls. The CLI/TUI is best at worktree-parallel agents (`hermes -w`), background sessions, shell passthrough, and scripting; the TUI is officially "the recommended way to run Hermes interactively." Choose Desktop if you're new or juggle several agents/machines; choose the terminal if you script your tools.

## FAQ

**Is Hermes Desktop different from the CLI?** No — same agent, native UI ("not a separate product or a lightweight clone"). Sessions move freely between app and terminal.

**Install on Ubuntu?** Download the Linux build, or run `hermes desktop` if the CLI is installed.

**Plugins?** Yes — Python plugins, skills and MCP servers are shared with every surface, and Desktop also has its own plugin format (a single `plugin.js` file using `@hermes/plugin-sdk`) for panes, pages and themes. See the plugins guide (hermesatlas.com/guide/plugins/); browse curated skills and community plugins on the Atlas.

**Connect to a VPS or Hermes Cloud?** Yes, several at once. The app connects to the Hermes gateway running on that machine, through its Webapp listener. Put HTTPS in front of it (Tailscale Serve or Cloudflare Tunnel) and sign in with Nous Portal OAuth; username/password is a last resort on an isolated LAN. Hermes Cloud needs only a sign-in.

**Why the macOS permission prompts?** The backend executes real commands; TCC/Gatekeeper gating is expected on first run.
