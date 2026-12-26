# Building a Browser Provider PluginCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/browser-provider-plugin

Copy MarkdownOpen in AI

Legacy native API

`ctx.register_browser_provider` is deprecated for new Python plugins. Use `plugin.provider(...)` with [`BrowserProvider`](/docs/developer-guide/plugins/sdk/providers#browser-provider); start with the [Python SDK guide](/docs/developer-guide/plugins/sdk-guide). Existing plugins keep loading, and this page documents their API.

Browser provider plugins register a **cloud browser backend**: when `browser.cloud_provider` selects it, `browser_exec` (and the CDP tools `browser_cdp`, `browser_dialog`, `browser_vault`) drive a remote browser session it creates instead of a local Chromium. Built-in providers — Browserbase, Browser Use, and Firecrawl — all ship as plugins under `plugins/browser/<name>/`. You can add a new one, or override a bundled one, by dropping a directory next to them.

tip

Browser backends are one of several **backend plugins** Hermes supports. The others (with their own ABCs) are [Web Search Provider Plugins](/docs/developer-guide/web-search-provider-plugin) (which this ABC deliberately mirrors), [Image Generation](/docs/developer-guide/image-gen-provider-plugin), [Video Generation](/docs/developer-guide/video-gen-provider-plugin), [Memory Providers](/docs/developer-guide/memory-provider-plugin), [Context Engines](/docs/developer-guide/context-engine-plugin), [Secret Sources](/docs/developer-guide/secret-source-plugin), and [Model Providers](/docs/developer-guide/model-provider-plugin). General tool/hook/CLI plugins live in [Build a Hermes Plugin](/docs/developer-guide/plugins).

## [How it fits together](#how-it-fits-together)Copy Anchor Link

A browser provider does **not** implement browsing. It implements **session lifecycle**: create a remote browser session, hand back a CDP websocket URL, and tear the session down. Hermes hands the CDP URL you return to `browser_exec`, which drives the page from there — every provider gets the full browser toolset (`browser_exec`, `browser_cdp`, `browser_dialog`, `browser_vault`) for free.

The active provider is selected by `browser.cloud_provider` in `config.yaml`; the resolver in `browser/session_cloud.py` is a pure registry lookup with no per-provider conditionals.

## [Discovery](#discovery)Copy Anchor Link

Hermes scans for browser backends in three places:

1.  **Bundled** — `<repo>/plugins/browser/<name>/` (auto-loaded with `kind: backend`)
2.  **User** — `~/.hermes/plugins/browser/<name>/` (opt-in via `plugins.enabled` or `hermes plugins enable <name>`)
3.  **Pip** — packages declaring a `hermes_agent.plugins` entry point

Each plugin's `register(ctx)` calls `ctx.register_browser_provider(...)`, which puts the instance into the registry in `agent/browser_registry.py`.

## [Directory structure](#directory-structure)Copy Anchor Link

Copy Text

```
plugins/browser/my-backend/
├── __init__.py     # register() entry point
├── provider.py     # BrowserProvider subclass
└── plugin.yaml     # Manifest with kind: backend and provides_browser_providers
```

`plugin.yaml`:

Copy Text

```
name: browser-my-backend
version: 1.0.0
description: "My cloud browser backend. Requires MY_BACKEND_API_KEY."
author: you
kind: backend
provides_browser_providers:
  - my-backend
```

`__init__.py`:

Copy Text

```
from plugins.browser.my_backend.provider import MyBackendProvider


def register(ctx) -> None:
    ctx.register_browser_provider(MyBackendProvider())
```

## [The BrowserProvider ABC](#the-browserprovider-abc)Copy Anchor Link

Implement `agent.browser_provider.BrowserProvider`. Three lifecycle methods plus identity:

Copy Text

```
from agent.browser_provider import BrowserProvider


class MyBackendProvider(BrowserProvider):
    @property
    def name(self) -> str:
        return "my-backend"          # the browser.cloud_provider config value

    @property
    def display_name(self) -> str:
        return "My Backend"          # shown in `hermes tools`

    def is_available(self) -> bool:
        """Cheap check only — env var present, dep importable.
        NO network calls: runs at tool-registration time and on every
        `hermes tools` paint."""
        return bool(os.environ.get("MY_BACKEND_API_KEY"))

    def create_session(self, task_id: str) -> dict:
        """Create a remote browser session; return the session-metadata contract."""
        session = my_api.create_browser(...)
        return {
            "session_name": f"my-backend-{task_id}",  # unique session name
            "bb_session_id": session.id,              # provider session ID (for cleanup)
            "cdp_url": session.cdp_ws_url,            # CDP websocket URL
            "features": {"stealth": True},            # feature flags you enabled
        }

    def close_session(self, session_id: str) -> bool:
        """Terminate by provider session ID. Log-and-return-False on error —
        never raise, so the dispatcher's cleanup loop keeps moving."""
        ...

    def emergency_cleanup(self, session_id: str) -> None:
        """Best-effort teardown from atexit/signal handlers. Must not raise."""
        ...
```

### [The session-metadata contract](#the-session-metadata-contract)Copy Anchor Link

`create_session()` must return at least `session_name`, `bb_session_id`, `cdp_url`, and `features`. Two quirks worth knowing:

-   **`bb_session_id` is a legacy key name** kept verbatim for backward compatibility with the browser session code — it holds _your_ provider's session ID regardless of vendor. Don't rename it.
-   `create_session()` **may raise** — `ValueError` for missing credentials, `RuntimeError` for network/API failures. The dispatcher surfaces these to the user. This differs from `close_session`/`emergency_cleanup`, which must never raise.

An optional `external_call_id` key supports managed-gateway billing.

### [`get_setup_schema()` — the `hermes tools` picker row](#get_setup_schema--the-hermes-tools-picker-row)Copy Anchor Link

Override this to appear as a first-class option in the Browser Automation picker with API-key prompts (an optional `post_setup` key names an install hook to run after selection):

Copy Text

```
def get_setup_schema(self) -> dict:
    return {
        "name": "My Backend",
        "badge": "paid",
        "tag": "Cloud browser with stealth and proxies",
        "env_vars": [
            {"key": "MY_BACKEND_API_KEY",
             "prompt": "My Backend API key",
             "url": "https://mybackend.example"},
        ],
    }
```

Per the project standard for tool backends: if a backend can't be selected and configured through `hermes tools`, it isn't done — "set this env var manually" is not an integration.

## [Users configure it](#users-configure-it)Copy Anchor Link

Copy Text

```
browser:
  cloud_provider: my-backend
```

## [Reference implementations](#reference-implementations)Copy Anchor Link

The three bundled providers under `plugins/browser/` are the canonical examples, in ascending complexity: `firecrawl` (simplest), `browser_use`, and `browserbase` (stealth/proxy/keep-alive feature flags with graceful fallback when paid features are unavailable). Copy the closest one.

## [Checklist](#checklist)Copy Anchor Link

-    `name` is lowercase and stable (it's a config value users write)
-    `is_available()` makes zero network calls
-    `create_session()` returns the full metadata contract (`bb_session_id` key name intact)
-    `close_session()` / `emergency_cleanup()` never raise
-    `get_setup_schema()` exposes your env vars so `hermes tools` can configure the backend
-    `plugin.yaml` declares `kind: backend` + `provides_browser_providers`

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/browser-provider-plugin.md)
