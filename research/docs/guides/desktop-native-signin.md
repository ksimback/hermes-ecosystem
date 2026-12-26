# Desktop Native Sign-In (RFC 8252)Copy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/guides/desktop-native-signin

Copy MarkdownOpen in AI

When the Hermes Desktop app connects to a **gated machine** (a hosted or self-hosted dashboard that sits behind an OAuth provider), it can sign in two ways:

1.  **Native sign-in (RFC 8252)** — the app opens your **real system browser**, you approve in the browser you already trust, and the app receives tokens it stores as owner-only files in its user-data directory (optionally encrypted with your OS keychain — Settings → Machines). **No embedded webview, no browser session cookies.** This is the default whenever the machine supports it.
2.  **Embedded sign-in (legacy fallback)** — the app opens a small in-app browser window and captures the machine's session cookie. Used automatically when the machine is an older build that doesn't advertise native sign-in.

You don't choose between these — the app detects what the machine supports and picks the best one. This page explains what happens and why.

## [Why native sign-in](#why-native-sign-in)Copy Anchor Link

Embedding a browser inside a native app for OAuth has well-known downsides: the login page can't see your existing browser session (so you re-type credentials and re-do MFA), password managers and passkeys often don't work, and the app relies on reading a session cookie out of a private webview. RFC 8252 ("OAuth 2.0 for Native Apps") is the industry best practice that avoids all of that: **do the authorization in the system browser and hand the app its own tokens.**

For Hermes specifically, native sign-in means:

-   **No embedded webview.** The authorization happens in Safari / Chrome / Firefox / Edge — whatever you use — with your logins, extensions, and passkeys intact.
-   **No session cookies.** The app holds an OAuth **access token** (short-lived) and **refresh token**, stored as owner-only files — encrypted at rest via your OS keychain (Electron `safeStorage`) when the opt-in keychain toggle in Settings → Machines is on. REST calls and WebSocket tickets are authenticated with an `Authorization: Bearer` header, not a cookie jar.

## [How it works](#how-it-works)Copy Anchor Link

Copy Text

```
Desktop app                Gateway (/auth/native/*)          Nous Portal (IDP)
   │ 1. open loopback 127.0.0.1:<random port>
   │ 2. system browser ─►  /auth/native/authorize
   │    (PKCE challenge)    (starts the normal PKCE login) ─► /oauth/authorize
   │                        ◄──── code ──── /auth/callback ◄──┘
   │                        3. mint one-time gateway code
   │ ◄─ 302 127.0.0.1/cb?code=… ─┘
   │ 4. POST /auth/native/token (code + PKCE verifier)
   │ ◄─ 5. { access_token, refresh_token, expires_at } ───────┘
   │ 6. store in local token store; use Bearer for REST + WS tickets
```

The machine **brokers** the flow: it is the authorization server _to the desktop app_ and an OAuth client _to the upstream identity provider_ (Nous Portal). This is required because the upstream `client_id` and permitted redirect URIs are bound to the machine's own origin — a desktop app can't be a direct client of the Portal. The desktop still gets the full RFC 8252 experience: its own PKCE pair, its own loopback redirect, and tokens it owns.

**PKCE (RFC 7636)** protects the loopback hop: the one-time gateway code is useless without the code verifier, which never leaves the app. The code is single-use and short-lived.

## [Capability detection & fallback](#capability-detection--fallback)Copy Anchor Link

The desktop reads the machine's public `/api/status` endpoint, which advertises an `auth_flows` array:

`auth_flows` value

Meaning

`["cookie", "native_pkce"]`

Machine supports native sign-in → the app uses it when at least one advertised provider is not password-only

`["cookie"]`

Machine supports only the legacy flow → the app uses the embedded webview

_(field absent)_

Older machine → the app uses the embedded webview

If native sign-in is advertised but fails for a local reason — e.g. a security tool blocks the loopback listener, or you close the browser tab — the app reports the error instead of opening a second, embedded sign-in window; one sign-in click opens at most one window.

## [Token lifecycle](#token-lifecycle)Copy Anchor Link

-   **Access token**: short-lived (minutes). Sent as `Authorization: Bearer` on every REST call and when minting a WebSocket ticket.
-   **Refresh token**: longer-lived, rotating. When the access token is near expiry the app calls `/auth/native/refresh` to rotate both tokens, then updates its token store.
-   **Terminal expiry**: if the refresh token is dead (expired / revoked / reuse-detected), the app clears its stored tokens and prompts a fresh sign-in.
-   **Sign out** closes the selected login’s chats in this Desktop window and prevents reconnects until you sign in again here. It removes the saved native login only if it still matches, or clears the session cookie for a cookie-only login. Desktop does not close chats in other windows. The updated gateway ends the named native login, including renewed tokens and open connections. Other logins stay active. If the gateway is offline, older, or lacks a login record from before the update, Desktop reports that it could not confirm remote sign-out. You don't need to sign in again just to upgrade.

## [Hermes Cloud](#hermes-cloud)Copy Anchor Link

Hermes Cloud machines live on **Settings → Machines → Hermes Cloud**. That page looks and works the same in the Desktop app and in the [Webapp](/docs/user-guide/desktop#use-the-desktop-workspace-from-a-browser) (the same app served by a Hermes gateway to a browser on another computer), because the Nous account is held by **Hermes itself**, not by the app window:

-   In the Desktop app, it is the Nous sign-in of this computer's Hermes (the local machine), which must already be running: the page never starts one and never asks another connection's Hermes. When it does not answer, the page says so.
-   In the Webapp, it is the Nous sign-in of the Hermes serving the page.

### [Your account](#your-account)Copy Anchor Link

-   **This Hermes's own Nous sign-in.** When Hermes is signed in to Nous in any way (`hermes auth add nous`, the setup wizard, or the Providers page), every machine on that account is listed without any extra step. Signing out is `hermes auth logout nous`. To open and start machines, that login needs the `cloud_agents:manage` permission, which Hermes asks for when you sign in (the Nous Connect screen names it). A login made before that permission existed shows **Sign in again** on its account: sign in to Nous again (the Providers page, or `hermes auth add nous`). Hermes running **on** a Hermes Cloud machine never asks for it, so a Cloud machine does not reach its teammates' machines by default.
-   Signing this Hermes out of Nous, or into another account, removes the connections Hermes saved automatically for the previous account; connections you saved by hand stay, and a machine the next account can see is linked to it again.

### [Machines](#machines)Copy Anchor Link

-   **Saved automatically.** Every machine on the account that has a dashboard is saved as a connection, so its agents appear in the sidebar. A machine that is no longer listed is shown as missing, never deleted for you. Hovering a Hermes Cloud machine's name in the sidebar shows **Hermes Cloud Machine**, including a connection you saved by hand that the account linked to a Cloud machine.
-   **Sleeping machines** look and work like any connection: they show as available in the sidebar, and opening one, sending it a message or choosing **Use machine** wakes it (the first answer can take a little longer). Only background contact is held back: Hermes does not poll a sleeping machine's agents, and shows the last agents it knew. The Machines page labels it **Sleeping** for information. A **stopped** machine is started from the Portal.
-   **Signing in to Nous lists the machines straight away,** without opening the Machines page.
-   **This device.** When the Webapp is served by a Hermes Cloud machine, that machine is shown as **This device** and is never saved as a second connection to itself.
-   **Connecting needs no second sign-in.** Hermes trades the account's sign-in for a short-lived pass scoped to that one machine and renews it as needed, so the machine never shows its own login page.

## [For machine operators](#for-gateway-operators)Copy Anchor Link

Native sign-in is available automatically on any gated machine with an interactive session provider registered. No configuration is required — the `/auth/native/*` routes and the `auth_flows` advertisement are part of the dashboard-auth subsystem. OAuth providers (e.g. the bundled **Nous** provider) broker the upstream IDP redirect; password providers (e.g. the bundled **basic-auth** plugin) can land a native client's system browser on the machine's `/login` credential form instead, where OS password managers (macOS Passwords, etc.) can autofill it. Hermes Desktop itself currently chooses its embedded login window when every advertised provider is password-only (see below). Token-only credentials (e.g. drain) are not interactive sign-ins and do not advertise `native_pkce`.

From the desktop app, the sign-in button on a Remote machine form (**Sign in with `<provider>`**, or the generic **Sign in** on a password-only machine) picks the flow by capability probe: a machine that advertises `native_pkce` **and** offers a non-password provider runs this system-browser PKCE flow, while for a password-only backend Desktop chooses its embedded login window rendering the same `/login` form. See [Connecting to a remote backend](/docs/user-guide/desktop#connecting-to-a-remote-backend).

The relevant endpoints (all public, pre-auth bootstrap, same as the existing `/auth/*` OAuth routes):

-   `GET /auth/native/authorize` — starts the brokered PKCE login
-   `POST /auth/native/token` — exchanges the loopback code + verifier for tokens
-   `POST /auth/native/refresh` — rotates tokens from the app's refresh token

## [See also](#see-also)Copy Anchor Link

-   [OAuth over SSH / Remote Hosts](/docs/guides/oauth-over-ssh) — the loopback-callback pattern for provider/MCP OAuth on remote machines.
-   [Run Hermes with Nous Portal](/docs/guides/run-hermes-with-nous-portal)
-   [Hermes Desktop](/docs/user-guide/desktop) — connection modes, including Hermes Cloud.
-   [Webapp Authentication](/docs/user-guide/features/webapp-auth) — remote sign-in setup for the gateway Webapp.

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/guides/desktop-native-signin.md)
