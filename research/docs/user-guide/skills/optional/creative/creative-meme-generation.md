# Meme GenerationCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/creative/creative-meme-generation

FeaturesSkillsOptionalcreative

Create meme PNGs from templates with Pillow text overlay.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/creative/meme-generation`

Path

`optional-skills/creative/meme-generation`

Version

`2.0.0`

Author

adanaleycio

License

MIT

Platforms

linux, macos, windows

Tags

`creative`, `memes`, `humor`, `images`

Related skills

[`ascii-art`](/docs/user-guide/skills/optional/creative/creative-ascii-art)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [Meme Generation](#meme-generation-1)Copy Anchor Link

Generate actual meme images from a topic. Picks a template, writes captions, and renders a real .png file with text overlay.

## [When to Use](#when-to-use)Copy Anchor Link

-   User asks you to make or generate a meme
-   User wants a meme about a specific topic, situation, or frustration
-   User says "meme this" or similar

## [Available Templates](#available-templates)Copy Anchor Link

The script supports **any of the ~100 popular imgflip templates** by name or ID, plus 10 curated templates with hand-tuned text positioning.

### [Curated Templates (custom text placement)](#curated-templates-custom-text-placement)Copy Anchor Link

ID

Name

Fields

Best for

`this-is-fine`

This is Fine

top, bottom

chaos, denial

`drake`

Drake Hotline Bling

reject, approve

rejecting/preferring

`distracted-boyfriend`

Distracted Boyfriend

distraction, current, person

temptation, shifting priorities

`two-buttons`

Two Buttons

left, right, person

impossible choice

`expanding-brain`

Expanding Brain

4 levels

escalating irony

`change-my-mind`

Change My Mind

statement

hot takes

`woman-yelling-at-cat`

Woman Yelling at Cat

woman, cat

arguments

`one-does-not-simply`

One Does Not Simply

top, bottom

deceptively hard things

`grus-plan`

Gru's Plan

step1-3, realization

plans that backfire

`batman-slapping-robin`

Batman Slapping Robin

robin, batman

shutting down bad ideas

### [Dynamic Templates (from imgflip API)](#dynamic-templates-from-imgflip-api)Copy Anchor Link

Any template not in the curated list can be used by name or imgflip ID. These get smart default text positioning (top/bottom for 2-field, evenly spaced for 3+). Search with:

Copy Text

```
python "$SKILL_DIR/scripts/generate_meme.py" --search "disaster"
```

## [Procedure](#procedure)Copy Anchor Link

### [Mode 1: Classic Template (default)](#mode-1-classic-template-default)Copy Anchor Link

1.  Read the user's topic and identify the core dynamic (chaos, dilemma, preference, irony, etc.)
2.  Pick the template that best matches. Use the "Best for" column, or search with `--search`.
3.  Write short captions for each field (8-12 words max per field, shorter is better).
4.  Find the skill's script directory:
    
    Copy Text
    
    ```
    SKILL_DIR=$(dirname "$(find ~/.hermes/skills -path '*/meme-generation/SKILL.md' 2>/dev/null | head -1)")
    ```
    
5.  Run the generator:
    
    Copy Text
    
    ```
    python "$SKILL_DIR/scripts/generate_meme.py" <template_id> ~/.hermes/cache/scratch/meme.png "caption 1" "caption 2" ...
    ```
    
6.  Return the image with `MEDIA:~/.hermes/cache/scratch/meme.png`

### [Mode 2: Custom AI Image (when image\_generate is available)](#mode-2-custom-ai-image-when-image_generate-is-available)Copy Anchor Link

Use this when no classic template fits, or when the user wants something original.

1.  Write the captions first.
2.  Use `image_generate` to create a scene that matches the meme concept. Do NOT include any text in the image prompt — text will be added by the script. Describe only the visual scene.
3.  Find the generated image path from the image\_generate result URL. Download it to a local path if needed.
4.  Run the script with `--image` to overlay text, choosing a mode:
    
    -   **Overlay** (text directly on image, white with black outline):
        
        Copy Text
        
        ```
        python "$SKILL_DIR/scripts/generate_meme.py" --image /path/to/scene.png ~/.hermes/cache/scratch/meme.png "top text" "bottom text"
        ```
        
    -   **Bars** (black bars above/below with white text — cleaner, always readable):
        
        Copy Text
        
        ```
        python "$SKILL_DIR/scripts/generate_meme.py" --image /path/to/scene.png --bars ~/.hermes/cache/scratch/meme.png "top text" "bottom text"
        ```
        
    
    Use `--bars` when the image is busy/detailed and text would be hard to read on top of it.
5.  **Verify with vision** (if `vision_analyze` is available): Check the result looks good:
    
    Copy Text
    
    ```
    vision_analyze(image_url="~/.hermes/cache/scratch/meme.png", question="Is the text legible and well-positioned? Does the meme work visually?")
    ```
    
    If the vision model flags issues (text hard to read, bad placement, etc.), try the other mode (switch between overlay and bars) or regenerate the scene.
6.  Return the image with `MEDIA:~/.hermes/cache/scratch/meme.png`

## [Examples](#examples)Copy Anchor Link

**"debugging production at 2 AM":**

Copy Text

```
python generate_meme.py this-is-fine ~/.hermes/cache/scratch/meme.png "SERVERS ARE ON FIRE" "This is fine"
```

**"choosing between sleep and one more episode":**

Copy Text

```
python generate_meme.py drake ~/.hermes/cache/scratch/meme.png "Getting 8 hours of sleep" "One more episode at 3 AM"
```

**"the stages of a Monday morning":**

Copy Text

```
python generate_meme.py expanding-brain ~/.hermes/cache/scratch/meme.png "Setting an alarm" "Setting 5 alarms" "Sleeping through all alarms" "Working from bed"
```

## [Listing Templates](#listing-templates)Copy Anchor Link

To see all available templates:

Copy Text

```
python generate_meme.py --list
```

## [Pitfalls](#pitfalls)Copy Anchor Link

-   Keep captions SHORT. Memes with long text look terrible.
-   Match the number of text arguments to the template's field count.
-   Pick the template that fits the joke structure, not just the topic.
-   Do not generate hateful, abusive, or personally targeted content.
-   The script caches template images in `scripts/.cache/` after first download.

## [Verification](#verification)Copy Anchor Link

The output is correct if:

-   A .png file was created at the output path
-   Text is legible (white with black outline) on the template
-   The joke lands — caption matches the template's intended structure
-   File can be delivered via MEDIA: path

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/creative/creative-meme-generation.md)

[

Kanban Video Orchestrator

Previous Page

](/docs/user-guide/skills/optional/creative/creative-kanban-video-orchestrator)[

Mono Color

Next Page

](/docs/user-guide/skills/optional/creative/creative-mono-color)
