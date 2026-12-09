# Apple NotesCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/bundled/apple/apple-apple-notes

FeaturesSkillsBundledapple

Manage Apple Notes via memo CLI: create, search, edit.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Bundled (installed by default)

Path

`skills/apple/apple-notes`

Version

`1.0.1`

Author

Hermes Agent

License

MIT

Platforms

macos

Tags

`Notes`, `Apple`, `macOS`, `note-taking`

Related skills

[`obsidian`](/docs/user-guide/skills/bundled/note-taking/note-taking-obsidian)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [Apple Notes](#apple-notes-1)Copy Anchor Link

Use `memo` to manage Apple Notes directly from the terminal. Notes sync across all Apple devices via iCloud.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   **macOS** with Notes.app
-   Install: `brew tap antoniorodr/memo && brew install antoniorodr/memo/memo`
-   Grant Automation access to Notes.app when prompted (System Settings → Privacy → Automation)

## [When to Use](#when-to-use)Copy Anchor Link

-   User asks to create, view, or search Apple Notes
-   Saving information to Notes.app for cross-device access
-   Organizing notes into folders
-   Exporting notes to Markdown/HTML

## [When NOT to Use](#when-not-to-use)Copy Anchor Link

-   Obsidian vault management → use the `obsidian` skill
-   Bear Notes → separate app (not supported here)
-   Quick agent-only notes → use the `memory` tool instead

## [Quick Reference](#quick-reference)Copy Anchor Link

### [View Notes](#view-notes)Copy Anchor Link

Copy Text

```
memo notes                        # List all notes
memo notes -f "Folder Name"       # Filter by folder
memo notes -s "query"             # Search notes (fuzzy)
```

### [Create Notes](#create-notes)Copy Anchor Link

Copy Text

```
memo notes -a                     # Add a note (opens your $EDITOR)
memo notes -a -f "Folder Name"    # Add a note into a specific folder
```

`-a`/`--add` is a bare flag — it opens your `$EDITOR` to compose the note; it does not take a title argument. Use `-f/--folder` to target a folder. Set `$EDITOR` first (e.g. `export EDITOR=vim`).

### [Edit Notes](#edit-notes)Copy Anchor Link

Copy Text

```
memo notes -e                     # Interactive selection to edit
```

### [Delete Notes](#delete-notes)Copy Anchor Link

Copy Text

```
memo notes -d                     # Interactive selection to delete
```

### [Move Notes](#move-notes)Copy Anchor Link

Copy Text

```
memo notes -m                     # Move note to folder (interactive)
```

### [Export Notes](#export-notes)Copy Anchor Link

Copy Text

```
memo notes -ex                    # Export to HTML/Markdown
```

## [Limitations](#limitations)Copy Anchor Link

-   Cannot edit notes containing images or attachments
-   Interactive prompts require terminal access (use pty=true if needed)
-   macOS only — requires Apple Notes.app

## [Rules](#rules)Copy Anchor Link

1.  Prefer Apple Notes when user wants cross-device sync (iPhone/iPad/Mac)
2.  Use the `memory` tool for agent-internal notes that don't need to sync
3.  Use the `obsidian` skill for Markdown-native knowledge management

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/bundled/apple/apple-apple-notes.md)

[

Optional Skills Catalog

Previous Page

](/docs/reference/optional-skills-catalog)[

Apple Reminders

Next Page

](/docs/user-guide/skills/bundled/apple/apple-apple-reminders)
