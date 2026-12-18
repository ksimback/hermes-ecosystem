# Google Vertex AICopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/guides/google-vertex

Copy MarkdownOpen in AI

Hermes Agent supports **Gemini models on Google Cloud Vertex AI** through Vertex's OpenAI-compatible endpoint. Unlike [Hermes Agent with Gemini](/docs/guides/google-gemini) (which connects via your Google AI Ultra plan or a Gemini API key against `generativelanguage.googleapis.com`), Vertex gives you **enterprise-grade rate limits and GCP billing/credits**, and is the right choice when you want Gemini usage to draw on your Google Cloud account.

Vertex authenticates with OAuth2, not an API key

Vertex has **no static API key** for the standard endpoint. Every request needs a short-lived **OAuth2 access token** (≈1 hour TTL) minted from either a service-account JSON or Application Default Credentials (ADC). Hermes mints and **auto-refreshes** these tokens for you — you never paste a token by hand. This is why pasting a temporary token into a custom provider's `api_key` field does not work: it expires mid-session.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   **A Google Cloud project** with the **Vertex AI API enabled** and billing active.
-   **Credentials**, one of:
    -   a **service-account JSON** key file with the `roles/aiplatform.user` role, or
    -   **Application Default Credentials** via `gcloud auth application-default login` (or the metadata server when running on a GCP VM).
-   **`google-auth`** — installed automatically the first time you select Vertex (lazy install). Run `hermes setup` to repair a managed install if that fails.

## [Quick Start](#quick-start)Copy Anchor Link

Copy Text

```
# Option A — service account JSON (recommended for servers / gateways)
echo "VERTEX_CREDENTIALS_PATH=/path/to/service-account.json" >> ~/.hermes/.env

# Option B — Application Default Credentials (good for local dev)
gcloud auth application-default login

# Select Vertex as your provider
hermes model
# → Choose "More providers..." → "Google Vertex AI"
# → Enter your GCP project ID (or leave blank to use the one in your credentials)
# → Choose a region (default: global)
# → Select a Gemini model

# Start chatting
hermes chat
```

## [Configuration](#configuration)Copy Anchor Link

Vertex splits its settings by sensitivity:

-   The **credential path** is a pointer to a secret and lives in `~/.hermes/.env`.
-   **Project ID and region** are non-secret routing settings and live in `~/.hermes/config.yaml`.

`~/.hermes/.env`:

Copy Text

```
# One of these (checked in this order); omit both to use ADC:
VERTEX_CREDENTIALS_PATH=/path/to/service-account.json
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
```

`~/.hermes/config.yaml`:

Copy Text

```
model:
  default: google/gemini-3-flash-preview
  provider: vertex

vertex:
  project_id: my-gcp-project   # blank → use the project embedded in the credentials
  region: global               # "global" is required for the Gemini 3.x previews
```

Environment variables win over config.yaml

`VERTEX_PROJECT_ID` and `VERTEX_REGION` override the `vertex.project_id` / `vertex.region` values in `config.yaml`. Use them for per-shell overrides; keep the durable settings in `config.yaml`.

### [How authentication works](#how-authentication-works)Copy Anchor Link

1.  Hermes resolves credentials in this order: `VERTEX_CREDENTIALS_PATH` → `GOOGLE_APPLICATION_CREDENTIALS` → ADC.
2.  It mints an OAuth2 access token (`cloud-platform` scope) and caches it, refreshing when the token is within 5 minutes of expiry.
3.  The token is handed to a standard OpenAI client pointed at the Vertex endpoint:
    
    Copy Text
    
    ```
    https://aiplatform.googleapis.com/v1beta1/projects/{project}/locations/{region}/endpoints/openapi
    ```
    
    Regional locations use a `{region}-aiplatform.googleapis.com` host instead.
4.  If a session runs longer than the token lifetime and a request returns `401`, Hermes re-mints the token and retries automatically. On a long-running gateway, if ADC's refresh token has itself expired, Hermes falls back to the service-account JSON when one is configured.

## [Available Models](#available-models)Copy Anchor Link

Vertex requires the `google/` vendor prefix on model IDs. The `hermes model` picker offers:

Model

ID

Gemini 3.8 Flash

`google/gemini-3.8-flash`

Gemini 4 Neon

`google/gemini-4-neon`

Gemini Helium

`google/gemini-helium`

Gemini 4 Hydrogen

`google/gemini-4-hydrogen`

Gemini 4 Carbon

`google/gemini-4-carbon`

Gemini 4 Argon

`google/gemini-4-argon`

Gemini 3.7 Flash

`google/gemini-3.7-flash`

Gemini 3.1 Pro Preview

`google/gemini-3.1-pro-preview`

Gemini 3 Pro Preview

`google/gemini-3-pro-preview`

Gemini 3 Flash Preview

`google/gemini-3-flash-preview`

Gemini 3.5 Flash-Lite

`google/gemini-3.5-flash-lite`

Gemini 3.1 Flash Lite Preview

`google/gemini-3.1-flash-lite-preview`

Gemini 2.5 Deprecation (December 1)

Google is deprecating `gemini-2.5-pro` and `gemini-2.5-flash` on **December 1**. Migrate existing Vertex configs from `google/gemini-2.5-pro` to `google/gemini-3.8-flash` and from `google/gemini-2.5-flash` to `google/gemini-3.5-flash-lite`.

`global` region for Gemini 3.x

The Gemini 3.x preview models and the Gemini 4 models are served through the `global` endpoint. Regional endpoints (`us-central1`, etc.) may 404 them. Leave `region: global` unless you have a specific reason to pin a region.

## [Switching Models Mid-Session](#switching-models-mid-session)Copy Anchor Link

Copy Text

```
/model google/gemini-3-pro-preview
/model google/gemini-3-flash-preview
```

`/model` switches among already-configured providers and models; it does not collect new credentials. Configure Vertex with `hermes model` first.

## [Reasoning / Thinking](#reasoning--thinking)Copy Anchor Link

Vertex exposes Gemini's thinking budget through the OpenAI-compatible surface. Hermes maps its reasoning-effort setting onto `extra_body.google.thinking_config` automatically, so `reasoning_effort` works the same way it does on other Gemini surfaces. On Gemini Helium, Gemini 4 Hydrogen, and Gemini 4 Neon, the `xhigh`, `max` and `ultra` efforts send the `xhigh` thinking level; Gemini 4 Argon and Carbon stop at `high`. Gemini Helium also supports `minimal` as its floor (for `none` and `minimal`, with thoughts hidden for `none`); Argon, Carbon, Hydrogen, and Neon stay at `low`. Long decode (output past 64K) is not available on this surface.

## [Diagnostics](#diagnostics)Copy Anchor Link

Copy Text

```
hermes doctor
```

The doctor reports whether Vertex credentials can be resolved (service-account path or ADC) and whether the provider is configured.

## [Troubleshooting](#troubleshooting)Copy Anchor Link

### ["Vertex AI credentials could not be resolved"](#vertex-ai-credentials-could-not-be-resolved)Copy Anchor Link

Hermes found neither a service-account JSON nor working ADC. Either set `VERTEX_CREDENTIALS_PATH` in `~/.hermes/.env`, or run `gcloud auth application-default login`. If your project isn't embedded in the credentials, set `vertex.project_id` in `config.yaml`.

### [`google-auth` not installed](#google-auth-not-installed)Copy Anchor Link

Hermes lazy-installs it the first time you select the Vertex provider. If that fails, run `hermes setup` to repair the managed install.

### [404 on Gemini 3.x models](#404-on-gemini-3x-models)Copy Anchor Link

You are probably on a regional endpoint. Set `region: global` in the `vertex:` section of `config.yaml` (or unset `VERTEX_REGION`).

### [403 / permission denied](#403--permission-denied)Copy Anchor Link

The service account (or your ADC identity) needs the `roles/aiplatform.user` role on the project, and the Vertex AI API must be enabled for that project.

## [Related](#related)Copy Anchor Link

-   [Hermes Agent with Gemini](/docs/guides/google-gemini) — Google AI Ultra plan or Gemini API key without GCP
-   [AWS Bedrock](/docs/guides/aws-bedrock) — another native cloud-provider integration
-   [AI Providers](/docs/integrations/providers)
-   [Configuration](/docs/user-guide/configuration)

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/guides/google-vertex.md)
