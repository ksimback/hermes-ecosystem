# ImessageCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/bundled/apple/apple-imessage

FeaturesSkillsBundledapple

Send and receive iMessages/SMS via the imsg CLI on macOS.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Bundled (installed by default)

Path

`skills/apple/imessage`

Version

`1.0.0`

Author

Hermes Agent

License

MIT

Platforms

macos

Tags

`iMessage`, `SMS`, `messaging`, `macOS`, `Apple`

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [iMessage](#imessage-1)Copy Anchor Link

Use `imsg` to read and send iMessage/SMS via macOS Messages.app.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   **macOS** with Messages.app signed in
-   Install: `brew install steipete/tap/imsg`
-   Grant Full Disk Access for terminal (System Settings → Privacy → Full Disk Access)
-   Grant Automation permission for Messages.app when prompted

## [When to Use](#when-to-use)Copy Anchor Link

-   User asks to send an iMessage or text message
-   Reading iMessage conversation history
-   Checking recent Messages.app chats
-   Sending to phone numbers or Apple IDs

## [When NOT to Use](#when-not-to-use)Copy Anchor Link

-   Telegram/Discord/Slack/WhatsApp messages → use the appropriate gateway channel
-   Group chat management (adding/removing members) → not supported
-   Bulk/mass messaging → always confirm with user first

## [Quick Reference](#quick-reference)Copy Anchor Link

### [List Chats](#list-chats)Copy Anchor Link

Copy Text

```
imsg chats --limit 10 --json
```

### [View History](#view-history)Copy Anchor Link

Copy Text

```
# By chat ID
imsg history --chat-id 1 --limit 20 --json

# With attachments info
imsg history --chat-id 1 --limit 20 --attachments --json
```

### [Send Messages](#send-messages)Copy Anchor Link

Copy Text

```
# Text only
imsg send --to "+14155551212" --text "Hello!"

# With attachment
imsg send --to "+14155551212" --text "Check this out" --file /path/to/image.jpg

# Force iMessage or SMS
imsg send --to "+14155551212" --text "Hi" --service imessage
imsg send --to "+14155551212" --text "Hi" --service sms
```

### [Watch for New Messages](#watch-for-new-messages)Copy Anchor Link

Copy Text

```
imsg watch --chat-id 1 --attachments
```

## [Service Options](#service-options)Copy Anchor Link

-   `--service imessage` — Force iMessage (requires recipient has iMessage)
-   `--service sms` — Force SMS (green bubble)
-   `--service auto` — Let Messages.app decide (default)

## [Rules](#rules)Copy Anchor Link

1.  **Always confirm recipient and message content** before sending
2.  **Never send to unknown numbers** without explicit user approval
3.  **Verify file paths** exist before attaching
4.  **Don't spam** — rate-limit yourself

## [Example Workflow](#example-workflow)Copy Anchor Link

User: "Text mom that I'll be late"

Copy Text

```
# 1. Find mom's chat
imsg chats --limit 20 --json | jq '.[] | select(.displayName | contains("Mom"))'

# 2. Confirm with user: "Found Mom at +1555123456. Send 'I'll be late' via iMessage?"

# 3. Send after confirmation
imsg send --to "+1555123456" --text "I'll be late"
```

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/bundled/apple/apple-imessage.md)

[

Findmy

Previous Page

](/docs/user-guide/skills/bundled/apple/apple-findmy)[

Claude Code

Next Page

](/docs/user-guide/skills/bundled/autonomous-ai-agents/autonomous-ai-agents-claude-code)
