# SongseeCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/media/media-songsee

FeaturesSkillsOptionalmedia

Audio spectrograms/features (mel, chroma, MFCC) via CLI.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/media/songsee`

Path

`optional-skills/media/songsee`

Version

`1.0.0`

Author

community

License

MIT

Platforms

linux, macos, windows

Tags

`Audio`, `Visualization`, `Spectrogram`, `Music`, `Analysis`

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [songsee](#songsee-1)Copy Anchor Link

Generate spectrograms and multi-panel audio feature visualizations from audio files.

## [Prerequisites](#prerequisites)Copy Anchor Link

Requires [Go](https://go.dev/doc/install):

Copy Text

```
go install github.com/steipete/songsee/cmd/songsee@latest
```

Optional: `ffmpeg` for formats beyond WAV/MP3.

## [Quick Start](#quick-start)Copy Anchor Link

Copy Text

```
# Basic spectrogram
songsee track.mp3

# Save to specific file
songsee track.mp3 -o spectrogram.png

# Multi-panel visualization grid
songsee track.mp3 --viz spectrogram,mel,chroma,hpss,selfsim,loudness,tempogram,mfcc,flux

# Time slice (start at 12.5s, 8s duration)
songsee track.mp3 --start 12.5 --duration 8 -o slice.jpg

# From stdin
cat track.mp3 | songsee - --format png -o out.png
```

## [Visualization Types](#visualization-types)Copy Anchor Link

Use `--viz` with comma-separated values:

Type

Description

`spectrogram`

Standard frequency spectrogram

`mel`

Mel-scaled spectrogram

`chroma`

Pitch class distribution

`hpss`

Harmonic/percussive separation

`selfsim`

Self-similarity matrix

`loudness`

Loudness over time

`tempogram`

Tempo estimation

`mfcc`

Mel-frequency cepstral coefficients

`flux`

Spectral flux (onset detection)

Multiple `--viz` types render as a grid in a single image.

## [Common Flags](#common-flags)Copy Anchor Link

Flag

Description

`--viz`

Visualization types (comma-separated)

`--style`

Color palette: `classic`, `magma`, `inferno`, `viridis`, `gray`

`--width` / `--height`

Output image dimensions

`--window` / `--hop`

FFT window and hop size

`--min-freq` / `--max-freq`

Frequency range filter

`--start` / `--duration`

Time slice of the audio

`--format`

Output format: `jpg` or `png`

`-o`

Output file path

## [Notes](#notes)Copy Anchor Link

-   WAV and MP3 are decoded natively; other formats require `ffmpeg`
-   Output images can be inspected with `vision_analyze` for automated audio analysis
-   Useful for comparing audio outputs, debugging synthesis, or documenting audio processing pipelines

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/media/media-songsee.md)

[

Gif Search

Previous Page

](/docs/user-guide/skills/optional/media/media-gif-search)[

Accelerate

Next Page

](/docs/user-guide/skills/optional/mlops/mlops-accelerate)
