# Gif SearchCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/media/media-gif-search

FeaturesSkillsOptionalmedia

Search/download GIFs from Tenor via curl + jq.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/media/gif-search`

Path

`optional-skills/media/gif-search`

Version

`1.1.0`

Author

Hermes Agent

License

MIT

Platforms

linux, macos, windows

Tags

`GIF`, `Media`, `Search`, `Tenor`, `API`

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [GIF Search (Tenor API)](#gif-search-tenor-api)Copy Anchor Link

Search and download GIFs directly via the Tenor API using curl. No extra tools needed.

## [When to use](#when-to-use)Copy Anchor Link

Useful for finding reaction GIFs, creating visual content, and sending GIFs in chat.

## [Setup](#setup)Copy Anchor Link

Set your Tenor API key in your environment (add to `${HERMES_HOME:-~/.hermes}/.env`):

Copy Text

```
TENOR_API_KEY=your_key_here
```

Get a free API key at [https://developers.google.com/tenor/guides/quickstart](https://developers.google.com/tenor/guides/quickstart) — the Google Cloud Console Tenor API key is free and has generous rate limits.

## [Prerequisites](#prerequisites)Copy Anchor Link

-   `curl` and `jq` (both standard on macOS/Linux)
-   `TENOR_API_KEY` environment variable

## [Search for GIFs](#search-for-gifs)Copy Anchor Link

Copy Text

```
# Search and get GIF URLs
curl -s "https://tenor.googleapis.com/v2/search?q=thumbs+up&limit=5&key=${TENOR_API_KEY}" | jq -r '.results[].media_formats.gif.url'

# Get smaller/preview versions
curl -s "https://tenor.googleapis.com/v2/search?q=nice+work&limit=3&key=${TENOR_API_KEY}" | jq -r '.results[].media_formats.tinygif.url'
```

## [Download a GIF](#download-a-gif)Copy Anchor Link

Copy Text

```
# Search and download the top result
URL=$(curl -s "https://tenor.googleapis.com/v2/search?q=celebration&limit=1&key=${TENOR_API_KEY}" | jq -r '.results[0].media_formats.gif.url')
curl -sL "$URL" -o celebration.gif
```

## [Get Full Metadata](#get-full-metadata)Copy Anchor Link

Copy Text

```
curl -s "https://tenor.googleapis.com/v2/search?q=cat&limit=3&key=${TENOR_API_KEY}" | jq '.results[] | {title: .title, url: .media_formats.gif.url, preview: .media_formats.tinygif.url, dimensions: .media_formats.gif.dims}'
```

## [API Parameters](#api-parameters)Copy Anchor Link

Parameter

Description

`q`

Search query (URL-encode spaces as `+`)

`limit`

Max results (1-50, default 20)

`key`

API key (from `$TENOR_API_KEY` env var)

`media_filter`

Filter formats: `gif`, `tinygif`, `mp4`, `tinymp4`, `webm`

`contentfilter`

Safety: `off`, `low`, `medium`, `high`

`locale`

Language: `en_US`, `es`, `fr`, etc.

## [Available Media Formats](#available-media-formats)Copy Anchor Link

Each result has multiple formats under `.media_formats`:

Format

Use case

`gif`

Full quality GIF

`tinygif`

Small preview GIF

`mp4`

Video version (smaller file size)

`tinymp4`

Small preview video

`webm`

WebM video

`nanogif`

Tiny thumbnail

## [Notes](#notes)Copy Anchor Link

-   URL-encode the query: spaces as `+`, special chars as `%XX`
-   For sending in chat, `tinygif` URLs are lighter weight
-   GIF URLs can be used directly in markdown: `![alt](https://github.com/NousResearch/hermes-agent/blob/main/optional-skills/media/gif-search/url)`

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/media/media-gif-search.md)

[

Mcporter

Previous Page

](/docs/user-guide/skills/optional/mcp/mcp-mcporter)[

Songsee

Next Page

](/docs/user-guide/skills/optional/media/media-songsee)
