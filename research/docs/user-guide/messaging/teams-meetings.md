# Microsoft Teams MeetingsCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/messaging/teams-meetings

Messaging PlatformsMicrosoft 365

Use the Teams meeting pipeline when you want Hermes to ingest Microsoft Graph meeting events, fetch transcripts first, fall back to recordings plus STT when needed, and deliver a structured summary to downstream sinks.

Prerequisites: see [Microsoft Teams](/docs/user-guide/messaging/teams) for the underlying bot/credential setup.

> Run `hermes gateway setup` and pick **Teams Meetings** for a guided walk-through.

This page focuses on setup and enablement:

-   Graph credentials
-   webhook listener configuration
-   Teams delivery modes
-   pipeline config shape

For day-2 operations, go-live checks, and the operator worksheet, use the dedicated guide: [Operate the Teams Meeting Pipeline](/docs/guides/operate-teams-meeting-pipeline).

## [What This Feature Does](#what-this-feature-does)Copy Anchor Link

The pipeline:

1.  receives Microsoft Graph webhook events
2.  resolves the meeting and prefers transcript artifacts first
3.  falls back to recording download plus STT when no usable transcript is available
4.  stores durable job state and sink records locally
5.  sends the summary to Microsoft Teams

The `notion` and `linear` settings below are read but not delivered yet: the plugin has Notion and Linear writers, but its gateway runtime builds the pipeline with the Teams sender only. `hermes teams-pipeline run <job-id>` re-fetches and re-summarizes a stored job without any sink. The plugin's tests run against stand-ins (stubbed Graph responses, a stand-in summarizer and sender); no real Microsoft 365 tenant has been exercised. The plugin's README lists what each test covers.

The pipeline ships as the official [`teams-pipeline`](https://github.com/NousResearch/hermes-official-plugins/tree/main/teams-pipeline) catalog plugin (opt-in, not installed by default). Install it first; it registers the `teams-pipeline` CLI and binds itself to the core `msgraph_webhook` adapter:

Copy Text

```
hermes plugins install teams-pipeline --enable
```

Agents that already had the formerly bundled `teams_pipeline` plugin enabled get the catalog plugin installed and enabled automatically by `hermes update` (or on the next agent or gateway start); `teams_pipeline` keeps working as an alias in `plugins.enabled` / `plugins.disabled`.

The plugin binds to the webhook adapter in-process, so it needs `plugins.isolation: in_process` (the default). Under `plugins.isolation: host` it does not load: meeting notifications are acknowledged but not processed (an agent that enables the pipeline never turns them into agent turns), and `hermes teams-pipeline` is unavailable. The migration, every gateway start and the first dropped notification say so.

Operator actions stay in the CLI:

Copy Text

```
hermes teams-pipeline validate
hermes teams-pipeline list
hermes teams-pipeline maintain-subscriptions
```

## [Prerequisites](#prerequisites)Copy Anchor Link

Before enabling the meetings pipeline, make sure you have:

-   a working Hermes install
-   the existing [Microsoft Teams bot setup](/docs/user-guide/messaging/teams) if you want Teams outbound delivery
-   Microsoft Graph application credentials with the permissions required for the meeting resources you plan to subscribe to
-   a public HTTPS URL that Microsoft Graph can call for webhook delivery
-   `ffmpeg` installed if you want recording-plus-STT fallback

## [Step 1: Add Microsoft Graph Credentials](#step-1-add-microsoft-graph-credentials)Copy Anchor Link

Add Graph app-only credentials to `~/.hermes/.env`:

Copy Text

```
MSGRAPH_TENANT_ID=<tenant-id>
MSGRAPH_CLIENT_ID=<client-id>
MSGRAPH_CLIENT_SECRET=<client-secret>
```

These credentials are used by:

-   the Graph client foundation
-   subscription maintenance commands
-   meeting resolution and artifact fetches
-   Graph-based Teams outbound delivery when you do not provide a dedicated Teams access token

## [Step 2: Enable the Graph Webhook Listener](#step-2-enable-the-graph-webhook-listener)Copy Anchor Link

The webhook listener is a gateway platform named `msgraph_webhook`. At minimum, enable it and set a client state value:

Copy Text

```
MSGRAPH_WEBHOOK_ENABLED=true
MSGRAPH_WEBHOOK_PORT=8646
MSGRAPH_WEBHOOK_CLIENT_STATE=<random-shared-secret>
MSGRAPH_WEBHOOK_ACCEPTED_RESOURCES=communications/onlineMeetings
```

The bind host is read from the platform's `extra.host` in `config.yaml` (there is no `MSGRAPH_WEBHOOK_HOST` env var — see the [webhook listener reference](/docs/user-guide/messaging/msgraph-webhook)).

The listener exposes:

-   `/msgraph/webhook` for Graph notifications
-   `/health` for a simple health check

You need to route your public HTTPS endpoint to that listener. For example, if your public domain is `https://ops.example.com`, your Graph notification URL would typically be:

Copy Text

```
https://ops.example.com/msgraph/webhook
```

## [Step 3: Configure Teams Delivery and Pipeline Behavior](#step-3-configure-teams-delivery-and-pipeline-behavior)Copy Anchor Link

The meeting pipeline reads its runtime config from the existing `teams` platform entry. Pipeline-specific knobs live under `teams.extra.meeting_pipeline`. Teams outbound delivery stays on the normal Teams platform config surface.

Example `~/.hermes/config.yaml`:

Copy Text

```
platforms:
  msgraph_webhook:
    enabled: true
    extra:
      host: 127.0.0.1
      port: 8646
      client_state: "replace-me"
      accepted_resources:
        - "communications/onlineMeetings"

  teams:
    enabled: true
    extra:
      client_id: "your-teams-client-id"
      client_secret: "your-teams-client-secret"
      tenant_id: "your-teams-tenant-id"

      # outbound summary delivery
      delivery_mode: "graph" # or incoming_webhook
      team_id: "team-id"
      channel_id: "channel-id"
      # incoming_webhook_url: "https://..."

      meeting_pipeline:
        transcript_min_chars: 80
        transcript_required: false
        transcription_fallback: true
        ffmpeg_extract_audio: true
        notion:
          enabled: false
        linear:
          enabled: false
```

If you bind the listener to a non-loopback host such as `0.0.0.0`, you must also set `allowed_source_cidrs` to Microsoft's webhook egress ranges. Loopback binds (`127.0.0.1` / `::1`) are the intended dev-tunnel and local reverse-proxy setup.

## [Teams Delivery Modes](#teams-delivery-modes)Copy Anchor Link

The pipeline supports two Teams summary-delivery modes inside the existing Teams plugin.

### [`incoming_webhook`](#incoming_webhook)Copy Anchor Link

Use this when you want a simple webhook post into Teams without channel-message creation through Graph.

Required config:

Copy Text

```
platforms:
  teams:
    enabled: true
    extra:
      delivery_mode: "incoming_webhook"
      incoming_webhook_url: "https://..."
```

### [`graph`](#graph)Copy Anchor Link

Use this when you want Hermes to post the summary through Microsoft Graph into a Teams chat or channel.

Supported targets:

-   `chat_id`
-   `team_id` + `channel_id`
-   `team_id` + `home_channel` fallback for the existing Teams platform

Example:

Copy Text

```
platforms:
  teams:
    enabled: true
    extra:
      delivery_mode: "graph"
      team_id: "team-id"
      channel_id: "channel-id"
```

## [Step 4: Start the Gateway](#step-4-start-the-gateway)Copy Anchor Link

Start Hermes normally after updating config:

Copy Text

```
hermes gateway run
```

Or, if you run Hermes in Docker, start the gateway the same way you already do for your deployment.

Check the listener:

Copy Text

```
curl http://localhost:8646/health
```

## [Step 5: Create Graph Subscriptions](#step-5-create-graph-subscriptions)Copy Anchor Link

Use the plugin CLI to create and inspect subscriptions.

Examples:

Copy Text

```
hermes teams-pipeline subscribe \
  --resource communications/onlineMeetings/getAllTranscripts \
  --notification-url https://ops.example.com/msgraph/webhook \
  --client-state "$MSGRAPH_WEBHOOK_CLIENT_STATE"

hermes teams-pipeline subscribe \
  --resource communications/onlineMeetings/getAllRecordings \
  --notification-url https://ops.example.com/msgraph/webhook \
  --client-state "$MSGRAPH_WEBHOOK_CLIENT_STATE"
```

Graph subscriptions expire in 72 hours

Microsoft Graph caps webhook subscriptions at 72 hours and will not auto-renew them. You MUST schedule `hermes teams-pipeline maintain-subscriptions` before going live, or notifications will silently stop three days after any manual subscription creation. See [Automating subscription renewal](/docs/guides/operate-teams-meeting-pipeline#automating-subscription-renewal-required-for-production) in the operator runbook — three options (Hermes cron, systemd timer, plain crontab).

For subscription maintenance and day-2 operator flows, continue with the guide: [Operate the Teams Meeting Pipeline](/docs/guides/operate-teams-meeting-pipeline).

## [Validation](#validation)Copy Anchor Link

Run the built-in validation snapshot:

Copy Text

```
hermes teams-pipeline validate
```

Useful companion checks:

Copy Text

```
hermes teams-pipeline token-health
hermes teams-pipeline subscriptions
```

## [Troubleshooting](#troubleshooting)Copy Anchor Link

Problem

What to check

Graph webhook validation fails

Confirm the public URL is correct and reachable, and that Graph is calling the exact `/msgraph/webhook` path

Jobs do not appear in `hermes teams-pipeline list`

Confirm `msgraph_webhook` is enabled and that subscriptions point at the right notification URL

Transcript-first never succeeds

Check Graph permissions for transcript resources and whether the transcript artifact exists for that meeting

Recording fallback fails

Confirm `ffmpeg` is installed and the Graph app can access recording artifacts

Teams summary delivery fails

Re-check `delivery_mode`, target IDs, and Teams auth config

## [Related Docs](#related-docs)Copy Anchor Link

-   [Microsoft Teams bot setup](/docs/user-guide/messaging/teams)
-   [Operate the Teams Meeting Pipeline](/docs/guides/operate-teams-meeting-pipeline)

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/messaging/teams-meetings.md)

[

Microsoft Teams

Previous Page

](/docs/user-guide/messaging/teams)[

Microsoft Graph Webhook Listener

Next Page

](/docs/user-guide/messaging/msgraph-webhook)
