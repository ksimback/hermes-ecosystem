# Session Heartbeats (now /loop)Copy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/features/heartbeat

FeaturesAutomation

`/heartbeat` (alias `/hb`) retired into [`/loop`](/docs/user-guide/features/loops). Typing it runs nothing and answers:

Copy Text

```
`/heartbeat` is now `/loop … --later --forever`.
```

A heartbeat is a loop whose first run waits one interval and that has no run limit:

Old

New

`/heartbeat every 10m Check the deployment`

`/loop 10m Check the deployment --later --forever`

`/heartbeat` or `/heartbeat status`

`/loop status`

`/heartbeat pause` / `/heartbeat resume`

`/loop pause` / `/loop resume`

`/heartbeat clear`

`/loop stop` (or `/loop off`)

The interval spellings `/heartbeat` accepted (`90s`, `10min`, `1.5h`, `2hours`, `1d`) work in `/loop` too. A fixed-interval `/loop` tick that comes due while a reply is running waits its turn behind that reply, as a heartbeat did.

## [Heartbeats you already set](#heartbeats-you-already-set)Copy Anchor Link

A heartbeat saved before the change keeps firing, uncapped, on its old schedule. `/loop status` shows it as a loop:

Copy Text

```
↻ Loop (active, every 10m, no limit, next in 4m): Check the deployment
```

`/loop pause`, `/loop resume` and `/loop stop` act on it while the session has no `/loop` of its own.

See [Recurring Loops](/docs/user-guide/features/loops) for everything `/loop` does, and [`hermes cron`](/docs/user-guide/features/cron) for durable schedules that run outside a conversation.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/features/heartbeat.md)

[

Persistent Goals

Previous Page

](/docs/user-guide/features/goals)[

Recurring Loops

Next Page

](/docs/user-guide/features/loops)
