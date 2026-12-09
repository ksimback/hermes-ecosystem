# Run Nemotron 3 Ultra free in Hermes AgentCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/guides/run-nemotron-3-ultra-free

Guides & Tutorials

Nous Research has been inducted into the **Nemotron Coalition** of leading AI labs working with **NVIDIA** to advance open frontier foundation models. In honor of this, we've partnered with **Nebius** to provide **Nemotron 3 Ultra** free on [Nous Portal](https://portal.nousresearch.com) for two weeks (**June 4th – June 18th**). Follow the instructions below to try the model in your Hermes Agent today.

Limited-time offer

The `nvidia/nemotron-3-ultra:free` tier is available from **June 4th to June 18th**. The `:free` tag is what keeps it on the no-cost plan — pick that exact variant.

Pick whichever install fits you. The **desktop app** is the easiest — no terminal required. If you live in a terminal, the **command-line** install is right below it.

## [Option A — Desktop app (recommended)](#option-a--desktop-app-recommended)Copy Anchor Link

The simplest path: a one-click installer with a guided, point-and-click setup. No terminal needed.

### [1\. Download and install](#1-download-and-install)Copy Anchor Link

[Download the Hermes Desktop installer](https://hermesagent.com/) for macOS or Windows, then open it. On first launch it finishes setting itself up (usually under a minute).

### [2\. Connect Nous Portal](#2-connect-nous-portal)Copy Anchor Link

When the app opens, you'll see a "Let's get you set up" screen. Click **Nous Portal** (marked **Recommended**). Your browser opens — create a [Nous Portal](https://portal.nousresearch.com) account (or sign in), choose the **Free** plan, and authorize Hermes. The app connects automatically.

### [3\. Pick the free Nemotron 3 Ultra model](#3-pick-the-free-nemotron-3-ultra-model)Copy Anchor Link

After connecting, the app shows a **Default model** card. Click **Change**, search for **nemotron 3 ultra**, and select the variant tagged **Free tier**:

Copy Text

```
nvidia/nemotron-3-ultra:free
```

The `:free` tag is what keeps it on the no-cost tier — pick that variant.

### [4\. Start chatting](#4-start-chatting)Copy Anchor Link

Click **Start chatting**. That's it — you're talking to Nemotron 3 Ultra, free.

## [Option B — Command line](#option-b--command-line)Copy Anchor Link

Prefer the terminal?

### [1\. Install Hermes Agent](#1-install-hermes-agent)Copy Anchor Link

On macOS/Linux/WSL2/Android, run

Copy Text

```
curl -fsSL https://hermesagent.com/install.sh | bash
```

On Windows, run

Copy Text

```
iex (irm https://hermesagent.com/install.ps1)
```

Prefer to review first? Download [`install.sh`](https://hermesagent.com/install.sh), inspect it, then run it.

After it finishes, reload your shell:

Copy Text

```
source ~/.bashrc   # or source ~/.zshrc
```

### [2\. Run setup](#2-run-setup)Copy Anchor Link

Copy Text

```
hermes setup
```

At **How do you want to power Hermes?**, select **Sign in to Nous Portal**. Hermes opens a browser tab and waits for you to finish the next steps.

### [3\. Create a Nous Portal account](#3-create-a-nous-portal-account)Copy Anchor Link

In the browser, create a [Nous Portal](https://portal.nousresearch.com) account (or sign in) and choose the **Free** plan.

### [4\. Connect your account](#4-connect-your-account)Copy Anchor Link

When prompted to connect your account to Hermes Agent, click **Connect**. You'll see a confirmation once it's linked.

### [5\. Select the free Nemotron 3 Ultra model](#5-select-the-free-nemotron-3-ultra-model)Copy Anchor Link

Return to your terminal. From the model list, select:

Copy Text

```
nvidia/nemotron-3-ultra:free
```

The `:free` tag is what keeps it on the no-cost tier, so make sure you pick that variant.

### [6\. Start chatting](#6-start-chatting)Copy Anchor Link

Setup finishes with a short list of next steps. Then run:

Copy Text

```
hermes
```

That's it — you're talking to Nemotron 3 Ultra, free.

## [Switching to it later](#switching-to-it-later)Copy Anchor Link

Already set up with another model?

-   **Desktop app:** open the model picker, search for **nemotron 3 ultra**, and select the **Free tier** variant.
-   **CLI / TUI:** switch any time from inside a session with `/model nvidia/nemotron-3-ultra:free`, or run `/model` to open the picker and choose it from the list.

## [Troubleshooting](#troubleshooting)Copy Anchor Link

-   **Don't see the model in the list?** Make sure you finished the Nous Portal connection and that you're on the **Free** plan. In the CLI, `hermes portal info` confirms you're logged in and routing through Nous.
-   **Picked the wrong variant?** Re-select `nvidia/nemotron-3-ultra:free` — the `:free` suffix is required to stay on the no-cost tier.
-   **Browser didn't open / you're on a remote host (CLI)?** See [OAuth over SSH / Remote Hosts](/docs/guides/oauth-over-ssh) for port-forwarding workarounds.

## [See also](#see-also)Copy Anchor Link

-   **[Desktop App](/docs/user-guide/desktop)** — The native one-click app (macOS, Windows, Linux)
-   **[Run Hermes Agent with Nous Portal](/docs/guides/run-hermes-with-nous-portal)** — Full Portal walkthrough: models, Tool Gateway, and verification
-   **[Nous Portal integration](/docs/integrations/nous-portal)** — What's in the subscription
-   **[Quickstart](/docs/getting-started/quickstart)** — Install-to-chat in under 5 minutes

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/guides/run-nemotron-3-ultra-free.md)

[

Credential Pools

Previous Page

](/docs/user-guide/features/credential-pools)[

Run Hermes Agent with Nous Portal

Next Page

](/docs/guides/run-hermes-with-nous-portal)
