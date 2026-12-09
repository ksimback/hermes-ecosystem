# Run Hermes Agent with Nous PortalCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/guides/run-hermes-with-nous-portal

Guides & Tutorials

This guide walks you through running Hermes Agent on a [Nous Portal](https://portal.nousresearch.com) subscription end to end — from signing up to verifying that every tool routes correctly. If you just want the overview of what the Portal is and what's in the subscription, see the [Nous Portal integration page](/docs/integrations/nous-portal). This page is the task script.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   Hermes Agent installed ([Quickstart](/docs/getting-started/quickstart))
-   A web browser on the machine you're setting up (or SSH port forwarding — see [OAuth over SSH](/docs/guides/oauth-over-ssh))
-   About 5 minutes

You do **not** need: an OpenAI key, an Anthropic key, a web search account, a FAL account, a Browser Use account, or any other per-vendor credential. That's the whole point.

## [1\. Get a subscription](#1-get-a-subscription)Copy Anchor Link

Open [portal.nousresearch.com/manage-subscription](https://portal.nousresearch.com/manage-subscription), sign up, and pick a plan.

Already subscribed? Skip to step 2.

## [2\. Run the one-shot setup](#2-run-the-one-shot-setup)Copy Anchor Link

Copy Text

```
hermes setup --portal
```

This single command does five things:

1.  Opens your browser to portal.nousresearch.com for OAuth login
2.  Stores the refresh token at `~/.hermes/auth.json`
3.  Sets `model.provider: nous` in `~/.hermes/config.yaml`
4.  Picks a default agentic model (`anthropic/claude-sonnet-4.6` or similar)
5.  Turns on the Tool Gateway for web search, image generation, TTS, and browser automation

When it finishes, you're back at your terminal ready to chat.

### [What if I'm SSH'd into a server?](#what-if-im-sshd-into-a-server)Copy Anchor Link

OAuth needs a browser, but the loopback callback runs on the machine where Hermes is running. Two options:

Copy Text

```
# Option A: SSH port forwarding (preferred)
ssh -N -L 8642:127.0.0.1:8642 user@remote-host    # in a local terminal
hermes setup --portal                              # on the remote, open the printed URL in your local browser

# Option B: device-code login (works from Cloud Shell, Codespaces, EC2 Instance Connect)
hermes auth add nous --type oauth
# Then re-run `hermes setup --portal` to wire the provider + gateway
```

See [OAuth over SSH / Remote Hosts](/docs/guides/oauth-over-ssh) for the full walkthrough including ProxyJump chains, mosh/tmux, and ControlMaster gotchas.

## [3\. Verify it worked](#3-verify-it-worked)Copy Anchor Link

Copy Text

```
hermes portal info
```

You should see:

Copy Text

```
  Nous Portal
  ───────────
  Auth:    ✓ logged in
  Portal:  https://portal.nousresearch.com
  Model:   ✓ using Nous as inference provider

  Tool Gateway
  ────────────
  Web search & extract  via Nous Portal
  Image generation      via Nous Portal
  Text-to-speech        via Nous Portal
  Browser automation    via Nous Portal
```

If any line shows something other than "via Nous Portal" or the auth line says "not logged in", jump to [Troubleshooting](#troubleshooting) below.

## [4\. Run your first conversation](#4-run-your-first-conversation)Copy Anchor Link

Copy Text

```
hermes chat
```

Try something that exercises both the model and the Tool Gateway:

Copy Text

```
Hey, search the web for "Hermes Agent release notes" and summarize the top 3 hits.
```

You should see Hermes call `web_search` (through the gateway) and respond with a summary. If the search runs and the response makes sense, you're done — the Portal is wired up end to end.

## [5\. Pick the model you actually want](#5-pick-the-model-you-actually-want)Copy Anchor Link

`hermes setup --portal` lets you pick a model during setup, but the whole point of the subscription is access to the full catalog — switch any time with `/model` mid-session:

Copy Text

```
/model anthropic/claude-sonnet-4.6     # best general-purpose agentic
/model openai/gpt-5.4                  # strong reasoning + tool calling
/model google/gemini-3.8-flash         # huge context window
/model deepseek/deepseek-v3.2          # cost-effective coder
/model anthropic/claude-opus-4.6       # heavyweight for hard problems
```

Or pop the picker to browse:

Copy Text

```
/model
```

Pick a different default permanently:

Copy Text

```
# in your terminal, outside any session
hermes config set model.default anthropic/claude-sonnet-4.6
```

### [Don't pick Hermes-4 for agent work](#dont-pick-hermes-4-for-agent-work)Copy Anchor Link

Hermes-4-70B and Hermes-4-405B are available on the Portal at deep discounts, but they're **chat/reasoning models**, not tool-call-tuned. They will struggle with multi-step agent loops. Use them for conversation/research work through the [subscription proxy](/docs/user-guide/features/subscription-proxy) from non-agent tools. For Hermes Agent itself, stick to the frontier agentic models above.

The Portal's own [info page](https://portal.nousresearch.com/info) carries this warning too — it's the official Nous guidance, not just a Hermes-side opinion.

## [6\. (Optional) Customize Tool Gateway routing](#6-optional-customize-tool-gateway-routing)Copy Anchor Link

The gateway is opt-in per tool, not all-or-nothing. If you already have a Browserbase account and want to keep using it while routing web search and image generation through Nous, that's supported:

Copy Text

```
hermes tools
# → Web search       → "Nous Subscription"     (recommended)
# → Image generation → "Nous Subscription"     (recommended)
# → Browser          → "Browserbase"           (your existing key)
# → TTS              → "Nous Subscription"     (recommended)
```

These rows appear in `hermes tools` even before you've logged into Nous Portal — if you pick "Nous Subscription" without an active session, Hermes runs the Portal login inline (without changing your inference provider or your other tools).

Verify your mix with:

Copy Text

```
hermes portal tools
```

You'll see per-tool routing — `via Nous Portal` for the ones routed through the subscription, and the partner name (`browserbase`, `firecrawl`, etc.) for the ones using your own keys.

## [7\. (Optional) Enable voice mode](#7-optional-enable-voice-mode)Copy Anchor Link

Because the Tool Gateway includes OpenAI TTS, [voice mode](/docs/user-guide/features/voice-mode) works without a separate OpenAI key:

Copy Text

```
hermes setup tts
# → pick "Nous Subscription" for TTS
# → pick a speech-to-text backend (local faster-whisper is free, no setup)
```

Then in any messaging-platform session (Telegram, Discord, Signal, etc.), send a voice message and Hermes will transcribe it, respond, and reply with synthesized voice — all on your Portal subscription.

## [8\. (Optional) Cron + always-on workflows](#8-optional-cron--always-on-workflows)Copy Anchor Link

The Portal subscription works for [cron jobs](/docs/user-guide/features/cron) and [batch processing](/docs/user-guide/features/batch-processing) the same way it works for interactive chat — the OAuth refresh token is reused automatically. No additional setup; just schedule cron jobs and they'll bill against your subscription.

Copy Text

```
hermes cron create "0 9 * * *" \
  "Search the web for top AI news and summarize the 5 most important stories" \
  --name "Daily AI news"
```

The cron job runs unattended, calls the model + web search + summarization all through your Portal subscription.

## [Agents and multi-user setups](#profiles-and-multi-user-setups)Copy Anchor Link

If you use [Hermes agents](/docs/user-guide/profiles) (e.g. a separate config per project), each agent is an independent credential island: an agent that has never signed in to the Portal fails closed instead of adopting another agent's session. Sign in once per agent with `hermes -p <name> portal` — when a shared Portal session already exists on the machine it offers to import it without a browser round-trip, and from then on the shared token store keeps that agent's token current. See [Agent setup](/docs/integrations/nous-portal#profile-setup).

For team setups where multiple humans share a machine, each human has their own Portal account → each home directory holds its own `~/.hermes/auth.json` → no token sharing across users. This is the right boundary.

## [Troubleshooting](#troubleshooting)Copy Anchor Link

### [`hermes portal info` shows "not logged in" after `hermes setup --portal`](#hermes-portal-info-shows-not-logged-in-after-hermes-setup---portal)Copy Anchor Link

The OAuth flow didn't complete. Re-run it:

Copy Text

```
hermes portal
```

If your browser doesn't open or the callback fails, you're likely on a remote/headless host — see [OAuth over SSH](/docs/guides/oauth-over-ssh) for the port-forwarding workarounds.

### ["Model: currently openrouter" (or some other provider) instead of "using Nous as inference provider"](#model-currently-openrouter-or-some-other-provider-instead-of-using-nous-as-inference-provider)Copy Anchor Link

Your local config drifted. The OAuth worked but `model.provider` is still pointing at a different provider. Fix:

Copy Text

```
hermes config set model.provider nous
```

Or interactively:

Copy Text

```
hermes model
# pick Nous Portal
```

Re-verify with `hermes portal info`.

### [Tool Gateway tools showing partner names instead of "via Nous Portal"](#tool-gateway-tools-showing-partner-names-instead-of-via-nous-portal)Copy Anchor Link

Per-tool config is overriding the gateway. Run:

Copy Text

```
hermes tools
# pick "Nous Subscription" for any tool you want gateway-routed
```

Some users intentionally mix — e.g. routing web through Nous but using their own Browserbase key for browser. If that's intentional, leave it alone. If not, this command fixes it.

### ["Re-authentication required" mid-session](#re-authentication-required-mid-session)Copy Anchor Link

Your Portal refresh token was invalidated (password change, manual revoke, session expiry). The token is now quarantined locally so Hermes doesn't replay it endlessly. Just log in again:

Copy Text

```
hermes auth add nous
```

The quarantine clears automatically on successful re-login.

### [Model I want isn't in the `/model` picker](#model-i-want-isnt-in-the-model-picker)Copy Anchor Link

The Portal catalog draws on OpenRouter's model list (300+) plus models served through proprietary or secondary providers. If a model is missing, try typing the OpenRouter-style slug directly:

Copy Text

```
/model anthropic/claude-opus-4.6
/model openai/o1-2025-12-17
```

If a model is genuinely unavailable, [open an issue](https://github.com/NousResearch/hermes-agent/issues) — most gaps are routing config we can update.

### [Billing not appearing on my Portal account](#billing-not-appearing-on-my-portal-account)Copy Anchor Link

`hermes portal info` will tell you whether you're actually routing through the Portal or some other provider. Common causes:

-   `model.provider` set to `openrouter`/`anthropic`/etc. instead of `nous`
-   An OAuth refresh failure that fell back to a different configured provider
-   Multiple Hermes agents where you're using the wrong one (check `hermes profile list`)

### [Want to revoke and start clean](#want-to-revoke-and-start-clean)Copy Anchor Link

Copy Text

```
hermes auth logout nous       # wipes the local refresh token
# Then re-run setup or remove the subscription from the Portal web UI
```

## [What this gets you, in plain numbers](#what-this-gets-you-in-plain-numbers)Copy Anchor Link

Without Portal

With Portal

1× OpenRouter / Anthropic / OpenAI key in `.env`

1× OAuth refresh token, no `.env` keys

1× web search key

Web routed through gateway

1× FAL key for image gen

Image gen routed through gateway

1× Browser Use / Browserbase key for browser

Browser routed through gateway

1× OpenAI key for TTS / voice mode

TTS routed through gateway

5 separate dashboards, top-ups, invoices

1 subscription, 1 invoice

Cross-machine: replicate all 5 keys

Cross-machine: re-OAuth once

That's the deal. If you're using more than two of those backends anyway, the subscription pays for itself.

## [See also](#see-also)Copy Anchor Link

-   **[Nous Portal integration page](/docs/integrations/nous-portal)** — Overview of what's in the subscription
-   **[Tool Gateway](/docs/user-guide/features/tool-gateway)** — Full details on every gateway-routed tool
-   **[Subscription proxy](/docs/user-guide/features/subscription-proxy)** — Use your Portal subscription from non-Hermes tools
-   **[Voice mode](/docs/user-guide/features/voice-mode)** — Set up voice conversations on the Portal subscription
-   **[OAuth over SSH](/docs/guides/oauth-over-ssh)** — Remote / headless login patterns
-   **[Agents](/docs/user-guide/profiles)** — Share one Portal login across multiple Hermes configurations

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/guides/run-hermes-with-nous-portal.md)

[

Run Nemotron 3 Ultra free in Hermes Agent

Previous Page

](/docs/guides/run-nemotron-3-ultra-free)[

Tips & Best Practices

Next Page

](/docs/guides/tips)
