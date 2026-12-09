# SpikeCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/bundled/software-development/software-development-spike

FeaturesSkillsBundledsoftware-development

Throwaway experiments to validate an idea before build.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Bundled (installed by default)

Path

`skills/software-development/spike`

Version

`1.0.0`

Author

Hermes Agent (adapted from gsd-build/get-shit-done)

License

MIT

Platforms

linux, macos, windows

Tags

`spike`, `prototype`, `experiment`, `feasibility`, `throwaway`, `exploration`, `research`, `planning`, `mvp`, `proof-of-concept`

Related skills

[`sketch`](/docs/user-guide/skills/optional/creative/creative-sketch), [`subagent-driven-development`](/docs/user-guide/skills/optional/software-development/software-development-subagent-driven-development)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [Spike](#spike-1)Copy Anchor Link

Use this skill when the user wants to **feel out an idea** before committing to a real build — validating feasibility, comparing approaches, or surfacing unknowns that no amount of research will answer. Spikes are disposable by design. Throw them away once they've paid their debt.

Load this when the user says things like "let me try this", "I want to see if X works", "spike this out", "before I commit to Y", "quick prototype of Z", "is this even possible?", or "compare A vs B".

## [When NOT to use this](#when-not-to-use-this)Copy Anchor Link

-   The answer is knowable from docs or reading code — just do research, don't build
-   The work is production path — use the `plan` skill instead
-   The idea is already validated — jump straight to implementation

## [If the user has the full GSD system installed](#if-the-user-has-the-full-gsd-system-installed)Copy Anchor Link

If `gsd-spike` shows up as a sibling skill (installed via `npx get-shit-done-cc --hermes`), prefer **`gsd-spike`** when the user wants the full GSD workflow: persistent `.planning/spikes/` state, MANIFEST tracking across sessions, Given/When/Then verdict format, and commit patterns that integrate with the rest of GSD. This skill is the lightweight standalone version for users who don't have (or don't want) the full system.

## [Core method](#core-method)Copy Anchor Link

Regardless of scale, every spike follows this loop:

Copy Text

```
decompose  →  research  →  build  →  verdict
   ↑__________________________________________↓
                  iterate on findings
```

### [1\. Decompose](#1-decompose)Copy Anchor Link

Break the user's idea into **2-5 independent feasibility questions**. Each question is one spike. Present them as a table with Given/When/Then framing:

#

Spike

Validates (Given/When/Then)

Risk

001

websocket-streaming

Given a WS connection, when LLM streams tokens, then client receives chunks < 100ms

High

002a

pdf-parse-pdfjs

Given a multi-page PDF, when parsed with pdfjs, then structured text is extractable

Medium

002b

pdf-parse-camelot

Given a multi-page PDF, when parsed with camelot, then structured text is extractable

Medium

**Spike types:**

-   **standard** — one approach answering one question
-   **comparison** — same question, different approaches (shared number, letter suffix `a`/`b`/`c`)

**Good spike questions:** specific feasibility with observable output. **Bad spike questions:** too broad, no observable output, or just "read the docs about X".

**Order by risk.** The spike most likely to kill the idea runs first. No point prototyping the easy parts if the hard part doesn't work.

**Skip decomposition** only if the user already knows exactly what they want to spike and says so. Then take their idea as a single spike.

### [2\. Align (for multi-spike ideas)](#2-align-for-multi-spike-ideas)Copy Anchor Link

Present the spike table. Ask: "Build all in this order, or adjust?" Let the user drop, reorder, or re-frame before you write any code.

### [3\. Research (per spike, before building)](#3-research-per-spike-before-building)Copy Anchor Link

Spikes are not research-free — you research enough to pick the right approach, then you build. Per spike:

1.  **Brief it.** 2-3 sentences: what this spike is, why it matters, key risk.
    
2.  **Surface competing approaches** if there's real choice:
    
    Approach
    
    Tool/Library
    
    Pros
    
    Cons
    
    Status
    
    ...
    
    ...
    
    ...
    
    ...
    
    maintained / abandoned / beta
    
3.  **Pick one.** State why. If 2+ are credible, build quick variants within the spike.
    
4.  **Skip research** for pure logic with no external dependencies.
    

Use Hermes tools for the research step:

-   `web_search("python websocket streaming libraries 2025")` — find candidates
-   `web_extract(urls=["https://websockets.readthedocs.io/..."])` — read the actual docs (returns markdown)
-   `terminal("pip show websockets | grep Version")` — check what's installed in the project's venv

For libraries without docs pages, clone and read their `README.md` / `examples/` via `read_file`. Context7 MCP (if the user has it configured) is also a good source — `mcp_*_resolve-library-id` then `mcp_*_query-docs`.

### [4\. Build](#4-build)Copy Anchor Link

One directory per spike. Keep it standalone.

Copy Text

```
spikes/
├── 001-websocket-streaming/
│   ├── README.md
│   └── main.py
├── 002a-pdf-parse-pdfjs/
│   ├── README.md
│   └── parse.js
└── 002b-pdf-parse-camelot/
    ├── README.md
    └── parse.py
```

**Bias toward something the user can interact with.** Spikes fail when the only output is a log line that says "it works." The user wants to _feel_ the spike working. Default choices, in order of preference:

1.  A runnable CLI that takes input and prints observable output
2.  A minimal HTML page that demonstrates the behavior
3.  A small web server with one endpoint
4.  A unit test that exercises the question with recognizable assertions

**Depth over speed.** Never declare "it works" after one happy-path run. Test edge cases. Follow surprising findings. The verdict is only trustworthy when the investigation was honest.

**Avoid** unless the spike specifically requires it: complex package management, build tools/bundlers, Docker, env files, config systems. Hardcode everything — it's a spike.

**Building one spike** — a typical tool sequence:

Copy Text

```
terminal("mkdir -p spikes/001-websocket-streaming")
write_file("spikes/001-websocket-streaming/README.md", "# 001: websocket-streaming\n\n...")
write_file("spikes/001-websocket-streaming/main.py", "...")
terminal("cd spikes/001-websocket-streaming && python main.py")
# Observe output, iterate.
```

**Parallel comparison spikes (002a / 002b) — delegate.** When two approaches can run in parallel and both need real engineering (not 10-line prototypes), fan out with `delegate_task`:

Copy Text

```
delegate_task(tasks=[
    {"goal": "Build 002a-pdf-parse-pdfjs: ...", "toolsets": ["terminal", "file", "web"]},
    {"goal": "Build 002b-pdf-parse-camelot: ...", "toolsets": ["terminal", "file", "web"]},
])
```

Each subagent returns its own verdict; you write the head-to-head.

### [5\. Verdict](#5-verdict)Copy Anchor Link

Each spike's `README.md` closes with:

Copy Text

```
## Verdict: VALIDATED | PARTIAL | INVALIDATED

### What worked
- ...

### What didn't
- ...

### Surprises
- ...

### Recommendation for the real build
- ...
```

**VALIDATED** = the core question was answered yes, with evidence. **PARTIAL** = it works under constraints X, Y, Z — document them. **INVALIDATED** = doesn't work, for this reason. This is a successful spike.

## [Comparison spikes](#comparison-spikes)Copy Anchor Link

When two approaches answer the same question (002a / 002b), build them **back to back**, then do a head-to-head comparison at the end:

Copy Text

```
## Head-to-head: pdfjs vs camelot

| Dimension | pdfjs (002a) | camelot (002b) |
|-----------|--------------|----------------|
| Extraction quality | 9/10 structured | 7/10 table-only |
| Setup complexity | npm install, 1 line | pip + ghostscript |
| Perf on 100-page PDF | 3s | 18s |
| Handles rotated text | no | yes |

**Winner:** pdfjs for our use case. Camelot if we need table-first extraction later.
```

## [Frontier mode (picking what to spike next)](#frontier-mode-picking-what-to-spike-next)Copy Anchor Link

If spikes already exist and the user says "what should I spike next?", walk the existing directories and look for:

-   **Integration risks** — two validated spikes that touch the same resource but were tested independently
-   **Data handoffs** — spike A's output was assumed compatible with spike B's input; never proven
-   **Gaps in the vision** — capabilities assumed but unproven
-   **Alternative approaches** — different angles for PARTIAL or INVALIDATED spikes

Propose 2-4 candidates as Given/When/Then. Let the user pick.

## [Output](#output)Copy Anchor Link

-   Create `spikes/` (or `.planning/spikes/` if the user is using GSD conventions) in the repo root
-   One dir per spike: `NNN-descriptive-name/`
-   `README.md` per spike captures question, approach, results, verdict
-   Keep the code throwaway — a spike that takes 2 days to "clean up for production" was a bad spike

## [Attribution](#attribution)Copy Anchor Link

Adapted from the GSD (Get Shit Done) project's `/gsd-spike` workflow — MIT © 2025 Lex Christopherson ([gsd-build/get-shit-done](https://github.com/gsd-build/get-shit-done)). The full GSD system offers persistent spike state, MANIFEST tracking, and integration with a broader spec-driven development pipeline; install with `npx get-shit-done-cc --hermes --global`.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/bundled/software-development/software-development-spike.md)

[

Simplify Code

Previous Page

](/docs/user-guide/skills/bundled/software-development/software-development-simplify-code)[

Systematic Debugging

Next Page

](/docs/user-guide/skills/bundled/software-development/software-development-systematic-debugging)
