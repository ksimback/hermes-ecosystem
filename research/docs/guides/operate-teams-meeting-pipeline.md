# Operate the Teams Meeting PipelineCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/guides/operate-teams-meeting-pipeline

Guides & Tutorials

Use this guide after you have already installed the `teams-pipeline` catalog plugin (`hermes plugins install teams-pipeline --enable`) and enabled the feature from [Teams Meetings](/docs/user-guide/messaging/teams-meetings).

This page covers:

-   operator CLI flows
-   routine subscription maintenance
-   failure triage
-   go-live checks
-   rollout worksheet

## [Core Operator Commands](#core-operator-commands)Copy Anchor Link

### [Validate the config snapshot](#validate-the-config-snapshot)Copy Anchor Link

Copy Text

```
hermes teams-pipeline validate
```

Use this first after any config change.

### [Inspect token health](#inspect-token-health)Copy Anchor Link

Copy Text

```
hermes teams-pipeline token-health
hermes teams-pipeline token-health --force-refresh
```

Use `--force-refresh` when you suspect stale auth state.

### [Inspect subscriptions](#inspect-subscriptions)Copy Anchor Link

Copy Text

```
hermes teams-pipeline subscriptions
```

### [Renew near-expiry subscriptions](#renew-near-expiry-subscriptions)Copy Anchor Link

Copy Text

```
hermes teams-pipeline maintain-subscriptions
hermes teams-pipeline maintain-subscriptions --dry-run
```

### [Automating subscription renewal (REQUIRED for production)](#automating-subscription-renewal-required-for-production)Copy Anchor Link

**Microsoft Graph subscriptions expire in at most 72 hours.** If nothing renews them, meeting notifications silently stop after 3 days and the pipeline looks "broken." This is the #1 operational failure mode for any Graph-backed integration.

You MUST run `maintain-subscriptions` on a schedule. Pick one of these three options:

#### [Option 1: Hermes cron (recommended if you already run the Hermes gateway)](#option-1-hermes-cron-recommended-if-you-already-run-the-hermes-gateway)Copy Anchor Link

Hermes ships a built-in cron scheduler. The `--no-agent` mode runs a script as the job (rather than using an LLM), and `--script` must point at a file under `~/.hermes/scripts/`. First create the script:

Copy Text

```
mkdir -p ~/.hermes/scripts
cat > ~/.hermes/scripts/maintain-teams-subscriptions.sh <<'EOF'
#!/usr/bin/env bash
exec hermes teams-pipeline maintain-subscriptions
EOF
chmod +x ~/.hermes/scripts/maintain-teams-subscriptions.sh
```

Then register a script-only cron job that runs every 12 hours (gives 6x headroom against the 72h expiry window):

Copy Text

```
hermes cron create "0 */12 * * *" \
  --name "teams-pipeline-maintain-subscriptions" \
  --no-agent \
  --script maintain-teams-subscriptions.sh \
  --deliver local
```

Verify it was registered and inspect the next run time:

Copy Text

```
hermes cron list
hermes cron status        # scheduler status
```

#### [Option 2: systemd timer (recommended for Linux production deployments)](#option-2-systemd-timer-recommended-for-linux-production-deployments)Copy Anchor Link

Create `/etc/systemd/system/hermes-teams-pipeline-maintain.service`:

Copy Text

```
[Unit]
Description=Hermes Teams pipeline subscription maintenance
After=network-online.target

[Service]
Type=oneshot
User=hermes
EnvironmentFile=/etc/hermes/env
ExecStart=/usr/local/bin/hermes teams-pipeline maintain-subscriptions
```

And `/etc/systemd/system/hermes-teams-pipeline-maintain.timer`:

Copy Text

```
[Unit]
Description=Run Hermes Teams pipeline subscription maintenance every 12 hours

[Timer]
OnBootSec=5min
OnUnitActiveSec=12h
Persistent=true

[Install]
WantedBy=timers.target
```

Enable:

Copy Text

```
sudo systemctl daemon-reload
sudo systemctl enable --now hermes-teams-pipeline-maintain.timer
systemctl list-timers hermes-teams-pipeline-maintain.timer
```

#### [Option 3: Plain crontab](#option-3-plain-crontab)Copy Anchor Link

Copy Text

```
0 */12 * * * /usr/local/bin/hermes teams-pipeline maintain-subscriptions >> /var/log/hermes/teams-pipeline-maintain.log 2>&1
```

Make sure the cron environment has the `MSGRAPH_*` credentials. Simplest fix: source `~/.hermes/.env` at the top of a wrapper script that crontab calls.

#### [Verifying renewal is working](#verifying-renewal-is-working)Copy Anchor Link

After you've set up the schedule, check renewal activity after the first scheduled run:

Copy Text

```
hermes teams-pipeline subscriptions   # should show expirationDateTime advanced
hermes teams-pipeline maintain-subscriptions --dry-run   # should show "0 expiring soon" most of the time
```

If you ever see your Graph webhook mysteriously "stop working" after exactly ~72 hours, this is the first thing to check: did the renewal job actually run?

### [Inspect recent jobs](#inspect-recent-jobs)Copy Anchor Link

Copy Text

```
hermes teams-pipeline list
hermes teams-pipeline list --status failed
hermes teams-pipeline show <job-id>
```

### [Replay a stored job](#replay-a-stored-job)Copy Anchor Link

Copy Text

```
hermes teams-pipeline run <job-id>
```

`run` re-fetches the meeting artifacts and re-summarizes the stored job into the job store, with an empty pipeline config and no sinks: it does not deliver the summary anywhere. It has no automated test and has not been run against a real tenant.

### [Dry-run meeting artifact fetches](#dry-run-meeting-artifact-fetches)Copy Anchor Link

Copy Text

```
hermes teams-pipeline fetch --meeting-id <meeting-id>
hermes teams-pipeline fetch --join-web-url "<join-url>"
hermes teams-pipeline fetch --join-web-url "<join-url>" --organizer-user-id <entra-user-id>
```

Pass `--organizer-user-id` (the organizer's Microsoft Entra user ID) to resolve through the organizer-scoped `/users/{id}/onlineMeetings` Graph path. This is required for Teams `/meet/` short URLs, which Graph rejects on the `/communications/onlineMeetings` endpoint. Webhook-driven jobs derive the organizer automatically from the notification's `@odata.id`.

## [Routine Runbook](#routine-runbook)Copy Anchor Link

### [After first setup](#after-first-setup)Copy Anchor Link

Run these in order:

Copy Text

```
hermes teams-pipeline validate
hermes teams-pipeline token-health --force-refresh
hermes teams-pipeline subscriptions
```

Then trigger or wait for a real meeting event and confirm:

Copy Text

```
hermes teams-pipeline list
hermes teams-pipeline show <job-id>
```

### [Daily or periodic checks](#daily-or-periodic-checks)Copy Anchor Link

-   run `hermes teams-pipeline maintain-subscriptions --dry-run`
-   inspect `hermes teams-pipeline list --status failed`
-   verify the Teams delivery target is still the correct chat or channel

### [Before changing webhook URLs or delivery targets](#before-changing-webhook-urls-or-delivery-targets)Copy Anchor Link

-   update the public notification URL or Teams target config
-   run `hermes teams-pipeline validate`
-   renew or recreate affected subscriptions
-   confirm new events land in the expected sink

## [Failure Triage](#failure-triage)Copy Anchor Link

### [No jobs are being created](#no-jobs-are-being-created)Copy Anchor Link

Check:

-   `msgraph_webhook` is enabled
-   the public notification URL points to `/msgraph/webhook`
-   the client state in the subscription matches `MSGRAPH_WEBHOOK_CLIENT_STATE`
-   subscriptions still exist remotely and are not expired

### [Jobs stay in retry or fail before summarization](#jobs-stay-in-retry-or-fail-before-summarization)Copy Anchor Link

Check:

-   transcript permissions and availability
-   recording permissions and artifact availability
-   `ffmpeg` availability if recording fallback is enabled
-   Graph token health

### [Summaries are produced but not delivered to Teams](#summaries-are-produced-but-not-delivered-to-teams)Copy Anchor Link

Check:

-   `platforms.teams.enabled: true`
-   `delivery_mode`
-   `incoming_webhook_url` for webhook mode
-   `chat_id` or `team_id` plus `channel_id` for Graph mode
-   Teams auth config if Graph posting is used

### [Duplicate or unexpected replays](#duplicate-or-unexpected-replays)Copy Anchor Link

Check:

-   whether you manually replayed a job with `hermes teams-pipeline run`
-   whether the sink record already exists for that meeting
-   whether you intentionally enabled a resend path in your local config

## [Go-Live Checklist](#go-live-checklist)Copy Anchor Link

-    Graph credentials are present and correct
-    `msgraph_webhook` is enabled and reachable from the public internet
-    `MSGRAPH_WEBHOOK_CLIENT_STATE` is set and matches subscriptions
-    transcript subscription is created
-    recording subscription is created if STT fallback is required
-    `ffmpeg` is installed if recording fallback is enabled
-    Teams outbound delivery target is configured and verified
-    Notion and Linear sinks are configured only if actually needed
-    `hermes teams-pipeline validate` returns an OK snapshot
-    `hermes teams-pipeline token-health --force-refresh` succeeds
-    **`maintain-subscriptions` is scheduled** (Hermes cron, systemd timer, or crontab — see [Automating subscription renewal](#automating-subscription-renewal-required-for-production)). Without this, Graph subscriptions silently expire within 72 hours.
-    a real end-to-end meeting event has produced a stored job
-    at least one summary has reached the intended delivery sink

## [Delivery-Mode Decision Guide](#delivery-mode-decision-guide)Copy Anchor Link

Mode

Use when

Tradeoff

`incoming_webhook`

you only need simple posting into Teams

simplest setup, less control

`graph`

you need channel or chat posting through Graph

more control, more auth and target config

## [Operator Worksheet](#operator-worksheet)Copy Anchor Link

Fill this out before rollout:

Item

Value

Public notification URL

Graph tenant ID

Graph client ID

Webhook client state

Transcript resource subscription

Recording resource subscription

Teams delivery mode

Teams chat ID or team/channel

Notion database ID

Linear team ID

Store path override, if any

Owner for daily checks

## [Change Review Worksheet](#change-review-worksheet)Copy Anchor Link

Use this before changing the deployment:

Question

Answer

Are we changing the public webhook URL?

Are we rotating Graph credentials?

Are we changing Teams delivery mode?

Are we moving to a new Teams chat or channel?

Do subscriptions need to be recreated or renewed?

Do we need a fresh end-to-end verification run?

## [Related Docs](#related-docs)Copy Anchor Link

-   [Teams Meetings setup](/docs/user-guide/messaging/teams-meetings)
-   [Microsoft Teams bot setup](/docs/user-guide/messaging/teams)

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/guides/operate-teams-meeting-pipeline.md)

[

Register a Microsoft Graph Application

Previous Page

](/docs/guides/microsoft-graph-app-registration)[

Contributing

Next Page

](/docs/developer-guide/contributing)
