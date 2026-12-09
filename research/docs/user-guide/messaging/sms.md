# SMS Setup (Twilio)Copy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/messaging/sms

Messaging PlatformsPopular

Python dependency commands on this page use a [PM-prepared source checkout](/docs/reference/package-management#developer-workflow). After a dependency change, reactivate the checkout and restart Hermes.

Hermes connects to SMS through the [Twilio](https://www.twilio.com/) API. People text your Twilio phone number and get AI responses back — same conversational experience as Telegram or Discord, but over standard text messages.

Shared Credentials

The SMS gateway shares credentials with the optional [telephony skill](/docs/reference/skills-catalog). If you've already set up Twilio for voice calls or one-off SMS, the gateway works with the same `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_PHONE_NUMBER`.

* * *

## [Prerequisites](#prerequisites)Copy Anchor Link

-   **Twilio account** — [Sign up at twilio.com](https://www.twilio.com/try-twilio) (free trial available)
-   **A Twilio phone number** with SMS capability
-   **A publicly accessible server** — Twilio sends webhooks to your server when SMS arrives
-   **aiohttp** — `cd ~/.hermes/hermes-agent && python -c "import pm; pm.sync_venv(['sms'], explicit=True)"`

* * *

## [Step 1: Get Your Twilio Credentials](#step-1-get-your-twilio-credentials)Copy Anchor Link

1.  Go to the [Twilio Console](https://console.twilio.com/)
2.  Copy your **Account SID** and **Auth Token** from the dashboard
3.  Go to **Phone Numbers → Manage → Active Numbers** — note your phone number in E.164 format (e.g., `+15551234567`)

* * *

## [Step 2: Configure Hermes](#step-2-configure-hermes)Copy Anchor Link

### [Interactive setup (recommended)](#interactive-setup-recommended)Copy Anchor Link

Copy Text

```
hermes gateway setup
```

Select **SMS (Twilio)** from the platform list. The wizard will prompt for your credentials.

### [Manual setup](#manual-setup)Copy Anchor Link

Add to `~/.hermes/.env`:

Copy Text

```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+15551234567

# Security: restrict to specific phone numbers (recommended)
SMS_ALLOWED_USERS=+15559876543,+15551112222

# Optional: set a home channel for cron job delivery
SMS_HOME_CHANNEL=+15559876543
```

* * *

## [Step 3: Configure Twilio Webhook](#step-3-configure-twilio-webhook)Copy Anchor Link

Twilio needs to know where to send incoming messages. In the [Twilio Console](https://console.twilio.com/):

1.  Go to **Phone Numbers → Manage → Active Numbers**
2.  Click your phone number
3.  Under **Messaging → A MESSAGE COMES IN**, set:
    -   **Webhook**: `https://your-server:8080/webhooks/twilio`
    -   **HTTP Method**: `POST`

Exposing Your Webhook

If you're running Hermes locally, use a tunnel to expose the webhook:

Copy Text

```
# Using cloudflared
cloudflared tunnel --url http://localhost:8080

# Using ngrok
ngrok http 8080
```

Set the resulting public URL as your Twilio webhook.

**Set `SMS_WEBHOOK_URL` to the same URL you configured in Twilio.** This is required for Twilio signature validation — the adapter will refuse to start without it:

Copy Text

```
# Must match the webhook URL in your Twilio Console
SMS_WEBHOOK_URL=https://your-server:8080/webhooks/twilio
```

The webhook port defaults to `8080`. Override with:

Copy Text

```
SMS_WEBHOOK_PORT=3000
```

* * *

## [Step 4: Start the Gateway](#step-4-start-the-gateway)Copy Anchor Link

Copy Text

```
hermes gateway
```

You should see:

Copy Text

```
[sms] Twilio webhook server listening on 127.0.0.1:8080, from: +1555***4567
```

If you see `Refusing to start: SMS_WEBHOOK_URL is required`, set `SMS_WEBHOOK_URL` to the public URL configured in your Twilio Console (see Step 3).

Text your Twilio number — Hermes will respond via SMS.

* * *

## [Environment Variables](#environment-variables)Copy Anchor Link

Variable

Required

Description

`TWILIO_ACCOUNT_SID`

Yes

Twilio Account SID (starts with `AC`)

`TWILIO_AUTH_TOKEN`

Yes

Twilio Auth Token (also used for webhook signature validation)

`TWILIO_PHONE_NUMBER`

Yes

Your Twilio phone number (E.164 format)

`SMS_WEBHOOK_URL`

Yes

Public URL for Twilio signature validation — must match the webhook URL in your Twilio Console

`SMS_WEBHOOK_PORT`

No

Webhook listener port (default: `8080`)

`SMS_WEBHOOK_HOST`

No

Webhook bind address (default: `127.0.0.1`)

`SMS_INSECURE_NO_SIGNATURE`

No

Set to `true` to disable signature validation (local dev only — **not for production**)

`SMS_ALLOWED_USERS`

No

Comma-separated E.164 phone numbers allowed to chat

`SMS_ALLOW_ALL_USERS`

No

Set to `true` to allow anyone (not recommended)

`SMS_HOME_CHANNEL`

No

Phone number for cron job / notification delivery

`SMS_HOME_CHANNEL_NAME`

No

Display name for the home channel (default: `Home`)

* * *

## [SMS-Specific Behavior](#sms-specific-behavior)Copy Anchor Link

-   **Plain text only** — Markdown is automatically stripped since SMS renders it as literal characters
-   **1600 character limit** — Longer responses are split across multiple messages at natural boundaries (newlines, then spaces)
-   **Echo prevention** — Messages from your own Twilio number are ignored to prevent loops
-   **Phone number redaction** — Phone numbers are redacted in logs for privacy

* * *

## [Security](#security)Copy Anchor Link

### [Webhook signature validation](#webhook-signature-validation)Copy Anchor Link

Hermes validates that inbound webhooks genuinely originate from Twilio by verifying the `X-Twilio-Signature` header (HMAC-SHA1). This prevents attackers from injecting forged messages.

**`SMS_WEBHOOK_URL` is required.** Set it to the public URL configured in your Twilio Console. The adapter will refuse to start without it.

For local development without a public URL, you can disable validation:

Copy Text

```
# Local dev only — NOT for production
SMS_INSECURE_NO_SIGNATURE=true
```

### [User allowlists](#user-allowlists)Copy Anchor Link

**The gateway denies all users by default.** Configure an allowlist:

Copy Text

```
# Recommended: restrict to specific phone numbers
SMS_ALLOWED_USERS=+15559876543,+15551112222

# Or allow all (NOT recommended for bots with terminal access)
SMS_ALLOW_ALL_USERS=true
```

warning

SMS has no built-in encryption. Don't use SMS for sensitive operations unless you understand the security implications. For sensitive use cases, prefer Signal or Telegram.

* * *

## [Troubleshooting](#troubleshooting)Copy Anchor Link

### [Messages not arriving](#messages-not-arriving)Copy Anchor Link

1.  Check your Twilio webhook URL is correct and publicly accessible
2.  Verify `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` are correct
3.  Check the Twilio Console → **Monitor → Logs → Messaging** for delivery errors
4.  Ensure your phone number is in `SMS_ALLOWED_USERS` (or `SMS_ALLOW_ALL_USERS=true`)

### [Replies not sending](#replies-not-sending)Copy Anchor Link

1.  Check `TWILIO_PHONE_NUMBER` is set correctly (E.164 format with `+`)
2.  Verify your Twilio account has SMS-capable numbers
3.  Check Hermes gateway logs for Twilio API errors

### [Webhook port conflicts](#webhook-port-conflicts)Copy Anchor Link

If port 8080 is already in use, change it:

Copy Text

```
SMS_WEBHOOK_PORT=3001
```

Update the webhook URL in Twilio Console to match.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/messaging/sms.md)

[

Email

Previous Page

](/docs/user-guide/messaging/email)[

Microsoft Teams

Next Page

](/docs/user-guide/messaging/teams)
