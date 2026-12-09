# Manage Hermes Cloud with MCPCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/guides/manage-hermes-cloud-with-mcp

Guides & Tutorials

Python dependency commands on this page use a [PM-prepared source checkout](/docs/reference/package-management#developer-workflow). After a dependency change, reactivate the checkout and restart Hermes.

[Hermes Cloud](https://portal.nousresearch.com/cloud) runs hosted Hermes Agent instances for you. Normally you manage them from the `/agents` page in the [Nous Portal](/docs/integrations/nous-portal). This guide connects your **local** Hermes Agent to the Portal's MCP server so you can manage those cloud instances by just asking — "list my cloud agents", "restart the stopped one", "what's it costing me" — without leaving your terminal.

It's a standard [MCP](/docs/user-guide/features/mcp) server hosted by Nous Research, gated by the same OAuth login you already use for the Portal. Once connected, Hermes gets two tools it can call on your behalf.

## [What you can do with it](#what-you-can-do-with-it)Copy Anchor Link

Once connected, the model can call these on your Hermes Cloud org:

Ask for…

Under the hood

"List my cloud agents"

`agents` (list)

"What's the status of `<name>`?"

`agents` (get / status)

"Roughly what is this instance costing?"

`agents` (cost\_estimate)

"Start / stop / restart `<name>`"

`agent` (start / stop / restart)

"Spin up a new instance called `<name>`"

`agent` (create)

"Destroy `<name>`"

`agent` (destroy)

"Update the env / image on `<name>`"

`agent` (update\_env / update\_image)

Every call runs against **your** org with your Portal identity, and membership is re-checked on each call — the connection can only touch instances you already control from the web UI.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   A [Nous Portal](/docs/integrations/nous-portal) account with [Hermes Cloud](https://portal.nousresearch.com/cloud) access (at least one instance, or the ability to create one).
    
-   MCP support installed. If you used the standard install script it's already there; otherwise:
    
    Copy Text
    
    ```
    cd ~/.hermes/hermes-agent
    python -c "import pm; pm.sync_venv(['mcp'], explicit=True)"
    ```
    

You do **not** need a separate API key or client secret — the server uses OAuth with PKCE, and the login is a browser round-trip.

## [Step 1: add the server](#step-1-add-the-server)Copy Anchor Link

Copy Text

```
hermes mcp add --url https://portal.nousresearch.com/mcp --auth oauth hermes-cloud
```

`--auth oauth` tells Hermes this is an OAuth-protected HTTP server. On first connect Hermes:

1.  Discovers the server's OAuth endpoints automatically (RFC 9728 / 8414 metadata).
2.  Registers itself as a client (RFC 7591 Dynamic Client Registration) — no secret to copy.
3.  Opens your browser to the Portal to sign in and authorize.
4.  Stores the resulting token under `~/.hermes/mcp-tokens/` and reuses it (refresh is automatic).

### [Choosing an organization](#choosing-an-organization)Copy Anchor Link

If your Portal account belongs to **more than one organization**, the browser shows an **org picker** during authorization — pick which org this connection should manage. The choice is made once, in the browser; there's nothing to pass on the command line. Single-org accounts skip this step and bind automatically.

If you ever need to point the connection at a different org, remove and re-add the server (`hermes mcp remove hermes-cloud`, then the `add` command again) and pick the other org in the browser.

## [Step 2: verify it connected](#step-2-verify-it-connected)Copy Anchor Link

Copy Text

```
hermes mcp test hermes-cloud
```

Then start (or reload) a session:

Copy Text

```
hermes chat
```

Copy Text

```
/reload mcp
```

Ask a read-only question to confirm the tools are live:

Copy Text

```
List my Hermes Cloud agents and their current status.
```

You should get back the same instances you see on the Portal's `/agents` page.

## [Step 3: use it](#step-3-use-it)Copy Anchor Link

Read-only questions are always safe:

Copy Text

```
Which of my cloud agents is currently running, and roughly what is each one costing?
```

Lifecycle actions map to plain requests:

Copy Text

```
Restart the instance called research-bot.
```

Copy Text

```
Create a new Hermes Cloud instance named scratch, then tell me when it's ready.
```

Hermes reports what each tool returned — the instance list, the new status, the created instance's details — so you can confirm the action landed.

## [Configuration](#configuration)Copy Anchor Link

After `hermes mcp add`, the server lives in `~/.hermes/config.yaml`:

Copy Text

```
mcp_servers:
  hermes-cloud:
    url: "https://portal.nousresearch.com/mcp"
    auth: oauth
```

No credentials go in `config.yaml` — the OAuth token is kept separately under `~/.hermes/mcp-tokens/`, the same way the Portal refresh token stays out of your config.

### [Limiting the tool surface](#limiting-the-tool-surface)Copy Anchor Link

The server exposes both read (`agents`) and mutating (`agent`) tools. If you want the connection to be **read-only** — list and inspect, but never start/stop/create/destroy — restrict it to the `agents` tool:

Copy Text

```
mcp_servers:
  hermes-cloud:
    url: "https://portal.nousresearch.com/mcp"
    auth: oauth
    tools:
      include: [agents]
```

Run `/reload mcp` after changing the config. See [Use MCP with Hermes](/docs/guides/use-mcp-with-hermes) for the full filtering model (`include`/`exclude`, `prompts`, `resources`).

## [Troubleshooting](#troubleshooting)Copy Anchor Link

### [The browser shows an org picker and I'm not sure which to choose](#the-browser-shows-an-org-picker-and-im-not-sure-which-to-choose)Copy Anchor Link

You belong to multiple Portal organizations. Pick the org whose Hermes Cloud instances you want to manage from this connection. If you're unsure, it's the org that owns the instances you see on the Portal `/agents` page. You can re-choose later by removing and re-adding the server.

### ["invalid\_client" or "unknown client" on connect](#invalid_client-or-unknown-client-on-connect)Copy Anchor Link

The stored client registration no longer matches the server (for example, you connected to a different environment previously). Clear this server's cached OAuth state and re-add it:

Copy Text

```
hermes mcp remove hermes-cloud
rm -f ~/.hermes/mcp-tokens/hermes-cloud.*
hermes mcp add --url https://portal.nousresearch.com/mcp --auth oauth hermes-cloud
```

### [The tools aren't showing up after adding the server](#the-tools-arent-showing-up-after-adding-the-server)Copy Anchor Link

Reload MCP inside the session and re-check:

Copy Text

```
/reload mcp
```

Copy Text

```
Tell me which MCP-backed tools are available right now.
```

If they're still missing, run `hermes mcp test hermes-cloud` to see the connection error directly.

### [It asks me to log in again](#it-asks-me-to-log-in-again)Copy Anchor Link

OAuth tokens refresh automatically, but if the Portal invalidates your session (password change, revoke, expiry) the next call asks you to re-authorize. Re-run the `hermes mcp add` command — the browser flow re-mints a token.

### [Headless / SSH / remote host](#headless--ssh--remote-host)Copy Anchor Link

The OAuth browser callback runs on the machine where Hermes is running. On a remote host, forward the loopback port over SSH — the same pattern as any other OAuth login. See [OAuth over SSH / Remote Hosts](/docs/guides/oauth-over-ssh).

## [See also](#see-also)Copy Anchor Link

-   **[Nous Portal](/docs/integrations/nous-portal)** — the subscription, models, and Tool Gateway behind the same login
-   **[Use MCP with Hermes](/docs/guides/use-mcp-with-hermes)** — connecting and filtering MCP servers in general
-   **[MCP feature overview](/docs/user-guide/features/mcp)** — what MCP is and how Hermes uses it
-   **[MCP configuration reference](/docs/reference/mcp-config-reference)** — every `mcp_servers` field, including `auth: oauth`
-   **[OAuth over SSH](/docs/guides/oauth-over-ssh)** — logging in from remote or browser-only environments

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/guides/manage-hermes-cloud-with-mcp.md)

[

Use MCP with Hermes

Previous Page

](/docs/guides/use-mcp-with-hermes)[

Use SOUL.md with Hermes

Next Page

](/docs/guides/use-soul-with-hermes)
