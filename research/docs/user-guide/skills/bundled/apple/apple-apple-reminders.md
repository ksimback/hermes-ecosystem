# Apple RemindersCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/bundled/apple/apple-apple-reminders

FeaturesSkillsBundledapple

Apple Reminders via remindctl: add, list, complete.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Bundled (installed by default)

Path

`skills/apple/apple-reminders`

Version

`1.0.0`

Author

Hermes Agent

License

MIT

Platforms

macos

Tags

`Reminders`, `tasks`, `todo`, `macOS`, `Apple`

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [Apple Reminders](#apple-reminders-1)Copy Anchor Link

Use `remindctl` to manage Apple Reminders directly from the terminal. Tasks sync across all Apple devices via iCloud.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   **macOS** with Reminders.app
-   Install: `brew install steipete/tap/remindctl`
-   Grant Reminders permission when prompted
-   Check: `remindctl status` / Request: `remindctl authorize`

## [When to Use](#when-to-use)Copy Anchor Link

-   User mentions "reminder" or "Reminders app"
-   Creating personal to-dos with due dates that sync to iOS
-   Managing Apple Reminders lists
-   User wants tasks to appear on their iPhone/iPad

## [When NOT to Use](#when-not-to-use)Copy Anchor Link

-   Scheduling agent alerts → use the cronjob tool instead
-   Calendar events → use Apple Calendar or Google Calendar
-   Project task management → use GitHub Issues, Notion, etc.
-   If user says "remind me" but means an agent alert → clarify first

## [Quick Reference](#quick-reference)Copy Anchor Link

### [View Reminders](#view-reminders)Copy Anchor Link

Copy Text

```
remindctl                    # Today's reminders
remindctl today              # Today
remindctl tomorrow           # Tomorrow
remindctl week               # This week
remindctl overdue            # Past due
remindctl all                # Everything
remindctl 2026-01-04         # Specific date
```

### [Manage Lists](#manage-lists)Copy Anchor Link

Copy Text

```
remindctl list               # List all lists
remindctl list Work          # Show specific list
remindctl list Projects --create    # Create list
remindctl list Work --delete        # Delete list
```

### [Create Reminders](#create-reminders)Copy Anchor Link

Copy Text

```
remindctl add "Buy milk"
remindctl add --title "Call mom" --list Personal --due tomorrow
remindctl add --title "Meeting prep" --due "2026-02-15 09:00"
```

### [Due Time vs Alarm / Early Nudge](#due-time-vs-alarm--early-nudge)Copy Anchor Link

`--due` and `--alarm` are different fields:

-   `--due` sets the reminder's due date/time.
-   `--alarm` sets the EventKit alarm/notification trigger. Timed due reminders may default to an alarm at the due time, but pass `--alarm` explicitly when the user asks for an earlier nudge.

For a reminder due at 2:00 PM with a notification 30 minutes earlier:

Copy Text

```
remindctl add --title "Hairdresser" --due "2026-05-15 14:00" --alarm "2026-05-15 13:30"
```

To edit an existing reminder:

Copy Text

```
remindctl edit 87354 --due "2026-05-15 14:00" --alarm "2026-05-15 13:30"
```

The Reminders UI may show or group the item by the alarm time because that is when the notification fires. Verify with JSON instead of assuming the due time moved:

Copy Text

```
remindctl today --json
```

Expected shape:

-   `dueDate`: actual due time
-   `alarmDate`: notification / early nudge time

Apple's public `EKReminder` docs list only reminder-specific properties. Alarm support comes from inherited `EKCalendarItem` behavior exposed by remindctl's `--alarm` flag.

### [Complete / Delete](#complete--delete)Copy Anchor Link

Copy Text

```
remindctl complete 1 2 3          # Complete by ID
remindctl delete 4A83 --force     # Delete by ID
```

### [Output Formats](#output-formats)Copy Anchor Link

Copy Text

```
remindctl today --json       # JSON for scripting
remindctl today --plain      # TSV format
remindctl today --quiet      # Counts only
```

## [Date Formats](#date-formats)Copy Anchor Link

Accepted by `--due` and date filters:

-   `today`, `tomorrow`, `yesterday`
-   `YYYY-MM-DD`
-   `YYYY-MM-DD HH:mm`
-   ISO 8601 (`2026-01-04T12:34:56Z`)

## [Rules](#rules)Copy Anchor Link

1.  When user says "remind me", clarify: Apple Reminders (syncs to phone) vs agent cronjob alert
2.  Always confirm reminder content and due date before creating
3.  Use `--json` for programmatic parsing

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/bundled/apple/apple-apple-reminders.md)

[

Apple Notes

Previous Page

](/docs/user-guide/skills/bundled/apple/apple-apple-notes)[

Findmy

Next Page

](/docs/user-guide/skills/bundled/apple/apple-findmy)
