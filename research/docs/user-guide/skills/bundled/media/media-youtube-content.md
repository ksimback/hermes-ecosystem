# Youtube ContentCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/bundled/media/media-youtube-content

FeaturesSkillsBundledmedia

YouTube transcripts to summaries, threads, blogs.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Bundled (installed by default)

Path

`skills/media/youtube-content`

Version

`1.0.0`

Author

Teknium (teknium1), Hermes Agent

License

MIT

Platforms

linux, macos, windows

Tags

`YouTube`, `Video`, `Transcripts`, `Media`

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [YouTube Content Tool](#youtube-content-tool)Copy Anchor Link

## [When to use](#when-to-use)Copy Anchor Link

Use when the user shares a YouTube URL or video link, asks to summarize a video, requests a transcript, or wants to extract and reformat content from any YouTube video. Transforms transcripts into structured content (chapters, summaries, threads, blog posts).

Extract transcripts from YouTube videos and convert them into useful formats.

## [Setup](#setup)Copy Anchor Link

Use `terminal` with the Python from a PM-prepared Hermes source checkout. The `youtube` extra declares the helper's dependency; do not install packages into Hermes with raw pip or project-discovering `uv run`.

From that checkout, first follow the isolated development-home setup in [Package Management](https://hermesagent.com/docs/reference/package-management#developer-workflow), then prepare the extra and reactivate before running the helper:

Copy Text

```
source ./activate
python -c "import pm; pm.sync_venv(['youtube'], explicit=True)"
source ./activate
python -c "import youtube_transcript_api; print(youtube_transcript_api.__file__)"
```

On Windows, use `. .\activate.ps1` instead of `source ./activate`. If the terminal runs on a different host or in a sandbox, use an explicitly isolated helper environment there, not the agent's production environment. Run every command below with the interpreter whose import check succeeded.

## [Helper Script](#helper-script)Copy Anchor Link

`SKILL_DIR` is the directory containing this SKILL.md file. The script accepts any standard YouTube URL format, short links (youtu.be), shorts, embeds, live links, or a raw 11-character video ID.

Copy Text

```
# JSON output with metadata
python SKILL_DIR/scripts/fetch_transcript.py "https://youtube.com/watch?v=VIDEO_ID"

# Plain text (good for piping into further processing)
python SKILL_DIR/scripts/fetch_transcript.py "URL" --text-only

# With timestamps
python SKILL_DIR/scripts/fetch_transcript.py "URL" --timestamps

# Specific language with fallback chain
python SKILL_DIR/scripts/fetch_transcript.py "URL" --language tr,en
```

## [Output Formats](#output-formats)Copy Anchor Link

After fetching the transcript, format it based on what the user asks for:

-   **Chapters**: Group by topic shifts, output timestamped chapter list
-   **Summary**: Concise 5-10 sentence overview of the entire video
-   **Chapter summaries**: Chapters with a short paragraph summary for each
-   **Thread**: Twitter/X thread format — numbered posts, each under 280 chars
-   **Blog post**: Full article with title, sections, and key takeaways
-   **Quotes**: Notable quotes with timestamps

### [Example — Chapters Output](#example--chapters-output)Copy Anchor Link

Copy Text

```
00:00 Introduction — host opens with the problem statement
03:45 Background — prior work and why existing solutions fall short
12:20 Core method — walkthrough of the proposed approach
24:10 Results — benchmark comparisons and key takeaways
31:55 Q&A — audience questions on scalability and next steps
```

## [Workflow](#workflow)Copy Anchor Link

1.  **Fetch** the transcript using `terminal` and the prepared Python with `--text-only --timestamps`.
2.  **Validate**: confirm the output is non-empty and in the expected language. If empty, retry without `--language` to get any available transcript. If still empty, tell the user the video likely has transcripts disabled.
3.  **Chunk if needed**: if the transcript exceeds ~50K characters, split into overlapping chunks (~40K with 2K overlap) and summarize each chunk before merging.
4.  **Transform** into the requested output format. If the user did not specify a format, default to a summary.
5.  **Verify**: re-read the transformed output to check for coherence, correct timestamps, and completeness before presenting.

## [Error Handling](#error-handling)Copy Anchor Link

-   **Transcript disabled**: tell the user; suggest they check if subtitles are available on the video page.
-   **Private/unavailable video**: relay the error and ask the user to verify the URL.
-   **No matching language**: retry without `--language` to fetch any available transcript, then note the actual language to the user.
-   **Dependency missing**: repeat PM preparation and reactivation above, then verify the helper uses that Python. Do not repair the selected generation with pip.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/bundled/media/media-youtube-content.md)

[

Himalaya

Previous Page

](/docs/user-guide/skills/bundled/email/email-himalaya)[

Obsidian

Next Page

](/docs/user-guide/skills/bundled/note-taking/note-taking-obsidian)
