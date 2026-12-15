# Parallel CliCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/research/research-parallel-cli

Copy MarkdownOpen in AI

Agent-native web search, deep research, and enrichment.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/research/parallel-cli`

Path

`optional-skills/research/parallel-cli`

Version

`1.2.0`

Author

Hermes Agent

License

MIT

Platforms

linux, macos, windows

Tags

`Research`, `Web`, `Search`, `Deep-Research`, `Enrichment`, `CLI`

Related skills

[`mcporter`](/docs/user-guide/skills/optional/mcp/mcp-mcporter)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [Parallel CLI](#parallel-cli-1)Copy Anchor Link

Use `parallel-cli` when the user explicitly wants Parallel, or when a terminal-native workflow would benefit from Parallel's vendor-specific stack for web search, extraction, deep research, enrichment, entity discovery, or monitoring.

This is an optional third-party workflow, not a Hermes core capability.

Important expectations:

-   Parallel is a paid service with a free tier, not a fully free local tool.
-   It overlaps with Hermes native `web_search` / `web_extract`, so do not prefer it by default for ordinary lookups.
-   Prefer this skill when the user mentions Parallel specifically or needs capabilities like Parallel's enrichment, FindAll, or monitor workflows.

`parallel-cli` is designed for agents:

-   JSON output via `--json`
-   Non-interactive command execution
-   Async long-running jobs with `--no-wait`, `status`, and `poll`
-   Context chaining with `--previous-interaction-id`
-   Search, extract, research, enrichment, entity discovery, and monitoring in one CLI

## [When to use it](#when-to-use-it)Copy Anchor Link

Prefer this skill when:

-   The user explicitly mentions Parallel or `parallel-cli`
-   The task needs richer workflows than a simple one-shot search/extract pass
-   You need async deep research jobs that can be launched and polled later
-   You need structured enrichment, FindAll entity discovery, or monitoring

Prefer Hermes native `web_search` / `web_extract` for quick one-off lookups when Parallel is not specifically requested.

## [Installation](#installation)Copy Anchor Link

Try the least invasive install path available for the environment.

### [Homebrew](#homebrew)Copy Anchor Link

Copy Text

```
brew install parallel-web/tap/parallel-cli
```

### [npm](#npm)Copy Anchor Link

Copy Text

```
npm install -g parallel-web-cli
```

### [Python package](#python-package)Copy Anchor Link

Copy Text

```
pip install "parallel-web-tools[cli]"
```

### [Standalone installer](#standalone-installer)Copy Anchor Link

Copy Text

```
curl -fsSL https://parallel.ai/install.sh | bash
```

If you want an isolated Python install, `pipx` can also work:

Copy Text

```
pipx install "parallel-web-tools[cli]"
pipx ensurepath
```

## [Authentication](#authentication)Copy Anchor Link

Interactive login:

Copy Text

```
parallel-cli login
```

Headless / SSH / CI:

Copy Text

```
parallel-cli login --device
```

API key environment variable:

Copy Text

```
export PARALLEL_API_KEY="***"
```

Verify current auth status:

Copy Text

```
parallel-cli auth
```

If auth requires browser interaction, run with `pty=true`.

## [Core rule set](#core-rule-set)Copy Anchor Link

1.  Always prefer `--json` when you need machine-readable output.
2.  Prefer explicit arguments and non-interactive flows.
3.  For long-running jobs, use `--no-wait` and then `status` / `poll`.
4.  Cite only URLs returned by the CLI output.
5.  Save large JSON outputs to a temp file when follow-up questions are likely.
6.  Use background processes only for genuinely long-running workflows; otherwise run in foreground.
7.  Prefer Hermes native tools unless the user wants Parallel specifically or needs Parallel-only workflows.

## [Quick reference](#quick-reference)Copy Anchor Link

Copy Text

```
parallel-cli
├── auth
├── login
├── logout
├── search
├── extract / fetch
├── research run|status|poll|processors
├── enrich run|status|poll|plan|suggest|deploy
├── findall run|ingest|status|poll|result|enrich|extend|schema|cancel
└── monitor create|list|get|update|delete|events|event-group|simulate
```

## [Common flags and patterns](#common-flags-and-patterns)Copy Anchor Link

Commonly useful flags:

-   `--json` for structured output
-   `--no-wait` for async jobs
-   `--previous-interaction-id <id>` for follow-up tasks that reuse earlier context
-   `--max-results <n>` for search result count
-   `--mode one-shot|agentic` for search behavior
-   `--include-domains domain1.com,domain2.com`
-   `--exclude-domains domain1.com,domain2.com`
-   `--after-date YYYY-MM-DD`

Read from stdin when convenient:

Copy Text

```
echo "What is the latest funding for Anthropic?" | parallel-cli search - --json
echo "Research question" | parallel-cli research run - --json
```

## [Search](#search)Copy Anchor Link

Use for current web lookups with structured results.

Copy Text

```
parallel-cli search "What is Anthropic's latest AI model?" --json
parallel-cli search "SEC filings for Apple" --include-domains sec.gov --json
parallel-cli search "bitcoin price" --after-date 2026-01-01 --max-results 10 --json
parallel-cli search "latest browser benchmarks" --mode one-shot --json
parallel-cli search "AI coding agent enterprise reviews" --mode agentic --json
```

Useful constraints:

-   `--include-domains` to narrow trusted sources
-   `--exclude-domains` to strip noisy domains
-   `--after-date` for recency filtering
-   `--max-results` when you need broader coverage

If you expect follow-up questions, save output:

Copy Text

```
parallel-cli search "latest React 19 changes" --json -o ~/.hermes/cache/scratch/react-19-search.json
```

When summarizing results:

-   lead with the answer
-   include dates, names, and concrete facts
-   cite only returned sources
-   avoid inventing URLs or source titles

## [Extraction](#extraction)Copy Anchor Link

Use to pull clean content or markdown from a URL.

Copy Text

```
parallel-cli extract https://example.com --json
parallel-cli extract https://company.com --objective "Find pricing info" --json
parallel-cli extract https://example.com --full-content --json
parallel-cli fetch https://example.com --json
```

Use `--objective` when the page is broad and you only need one slice of information.

## [Deep research](#deep-research)Copy Anchor Link

Use for deeper multi-step research tasks that may take time.

Common processor tiers:

-   `lite` / `base` for faster, cheaper passes
-   `core` / `pro` for more thorough synthesis
-   `ultra` for the heaviest research jobs

### [Synchronous](#synchronous)Copy Anchor Link

Copy Text

```
parallel-cli research run \
  "Compare the leading AI coding agents by pricing, model support, and enterprise controls" \
  --processor core \
  --json
```

### [Async launch + poll](#async-launch--poll)Copy Anchor Link

Copy Text

```
parallel-cli research run \
  "Compare the leading AI coding agents by pricing, model support, and enterprise controls" \
  --processor ultra \
  --no-wait \
  --json

parallel-cli research status trun_xxx --json
parallel-cli research poll trun_xxx --json
parallel-cli research processors --json
```

### [Context chaining / follow-up](#context-chaining--follow-up)Copy Anchor Link

Copy Text

```
parallel-cli research run "What are the top AI coding agents?" --json
parallel-cli research run \
  "What enterprise controls does the top-ranked one offer?" \
  --previous-interaction-id trun_xxx \
  --json
```

Recommended Hermes workflow:

1.  launch with `--no-wait --json`
2.  capture the returned run/task ID
3.  if the user wants to continue other work, keep moving
4.  later call `status` or `poll`
5.  summarize the final report with citations from the returned sources

## [Enrichment](#enrichment)Copy Anchor Link

Use when the user has CSV/JSON/tabular inputs and wants additional columns inferred from web research.

### [Suggest columns](#suggest-columns)Copy Anchor Link

Copy Text

```
parallel-cli enrich suggest "Find the CEO and annual revenue" --json
```

### [Plan a config](#plan-a-config)Copy Anchor Link

Copy Text

```
parallel-cli enrich plan -o config.yaml
```

### [Inline data](#inline-data)Copy Anchor Link

Copy Text

```
parallel-cli enrich run \
  --data '[{"company": "Anthropic"}, {"company": "Mistral"}]' \
  --intent "Find headquarters and employee count" \
  --json
```

### [Non-interactive file run](#non-interactive-file-run)Copy Anchor Link

Copy Text

```
parallel-cli enrich run \
  --source-type csv \
  --source companies.csv \
  --target enriched.csv \
  --source-columns '[{"name": "company", "description": "Company name"}]' \
  --intent "Find the CEO and annual revenue"
```

### [YAML config run](#yaml-config-run)Copy Anchor Link

Copy Text

```
parallel-cli enrich run config.yaml
```

### [Status / polling](#status--polling)Copy Anchor Link

Copy Text

```
parallel-cli enrich status <task_group_id> --json
parallel-cli enrich poll <task_group_id> --json
```

Use explicit JSON arrays for column definitions when operating non-interactively. Validate the output file before reporting success.

## [FindAll](#findall)Copy Anchor Link

Use for web-scale entity discovery when the user wants a discovered dataset rather than a short answer.

Copy Text

```
parallel-cli findall run "Find AI coding agent startups with enterprise offerings" --json
parallel-cli findall run "AI startups in healthcare" -n 25 --json
parallel-cli findall status <run_id> --json
parallel-cli findall poll <run_id> --json
parallel-cli findall result <run_id> --json
parallel-cli findall schema <run_id> --json
```

This is a better fit than ordinary search when the user wants a discovered set of entities that can be reviewed, filtered, or enriched later.

## [Monitor](#monitor)Copy Anchor Link

Use for ongoing change detection over time.

Copy Text

```
parallel-cli monitor list --json
parallel-cli monitor get <monitor_id> --json
parallel-cli monitor events <monitor_id> --json
parallel-cli monitor delete <monitor_id> --json
```

Creation is usually the sensitive part because cadence and delivery matter:

Copy Text

```
parallel-cli monitor create --help
```

Use this when the user wants recurring tracking of a page or source rather than a one-time fetch.

## [Recommended Hermes usage patterns](#recommended-hermes-usage-patterns)Copy Anchor Link

### [Fast answer with citations](#fast-answer-with-citations)Copy Anchor Link

1.  Run `parallel-cli search ... --json`
2.  Parse titles, URLs, dates, excerpts
3.  Summarize with inline citations from the returned URLs only

### [URL investigation](#url-investigation)Copy Anchor Link

1.  Run `parallel-cli extract URL --json`
2.  If needed, rerun with `--objective` or `--full-content`
3.  Quote or summarize the extracted markdown

### [Long research workflow](#long-research-workflow)Copy Anchor Link

1.  Run `parallel-cli research run ... --no-wait --json`
2.  Store the returned ID
3.  Continue other work or periodically poll
4.  Summarize the final report with citations

### [Structured enrichment workflow](#structured-enrichment-workflow)Copy Anchor Link

1.  Inspect the input file and columns
2.  Use `enrich suggest` or provide explicit enriched columns
3.  Run `enrich run`
4.  Poll for completion if needed
5.  Validate the output file before reporting success

### [Wide study (same questions across a fixed cohort)](#wide-study-same-questions-across-a-fixed-cohort)Copy Anchor Link

Use this when the user names a list of entities (companies, products, papers) and wants the same facts for each, whether the work runs through `parallel-cli enrich`/`research`, `delegate_task` children, or native `web_search` passes. Never total worker outputs directly: aliases double-count, failed lookups vanish, and thin rows pass as answers.

1.  Write the cohort first with `write_file`: one record per entity with a stable `id`, display `name` and known `aliases`; the `required_fields`; an ordered `maturity_levels` rubric if the study rates maturity; and the `evidence_floor` (minimum distinct source URLs per row). Shape: `scripts/cohort_table.py` docstring.
2.  Fan out. For every worker result, failures included, append one JSONL record to a results file: `{"entity", "status": "ok"|"failed", "fields", "maturity", "sources", "error"}`. `sources` is a list of the http(s) URLs the worker actually returned; the script refuses anything else rather than counting it.
3.  Reconcile before writing any total:
    
    Copy Text
    
    ```
    python3 SKILL_DIR/scripts/cohort_table.py --cohort cohort.json --results results.jsonl --retry-out retry.json
    ```
    
    `SKILL_DIR` is the directory containing this SKILL.md; the script is stdlib-only Python. The table has one row per cohort entity, with aliases folded into the stable ID. A row is `complete` only with a successful result, every required field, a rubric maturity and enough sources. Blank text and empty lists count as missing (`0` and `false` are answers), padded URLs are trimmed before they are deduplicated, and a source without a valid host is refused. Otherwise it is flagged `not-run`, `failed`, `missing-data`, `below-evidence-floor` or `unrated`. Results that match no cohort entity are listed as off-cohort and not counted.
4.  If rows are unresolved, offer the user the targeted retry the script prints: it covers only the unresolved entities (`retry.json` carries each one's reason). After the retry, rerun step 3 with every results file (`--results first.jsonl --results retry-results.jsonl --retry-out retry.json`) so totals cover the whole cohort; a rubric-valid maturity from the retry replaces an off-rubric one, and `retry.json` is rewritten each run, so it is empty once every row is complete.
5.  Report the script's headline totals and table as-is, and name every row still unresolved. Never round an unresolved row up to an answer.

## [Error handling and exit codes](#error-handling-and-exit-codes)Copy Anchor Link

The CLI documents these exit codes:

-   `0` success
-   `2` bad input
-   `3` auth error
-   `4` API error
-   `5` timeout

If you hit auth errors:

1.  check `parallel-cli auth`
2.  confirm `PARALLEL_API_KEY` or run `parallel-cli login` / `parallel-cli login --device`
3.  verify `parallel-cli` is on `PATH`

## [Maintenance](#maintenance)Copy Anchor Link

Check current auth / install state:

Copy Text

```
parallel-cli auth
parallel-cli --help
```

Update commands:

Copy Text

```
parallel-cli update
pip install --upgrade parallel-web-tools
parallel-cli config auto-update-check off
```

## [Pitfalls](#pitfalls)Copy Anchor Link

-   Do not omit `--json` unless the user explicitly wants human-formatted output.
-   Do not cite sources not present in the CLI output.
-   `login` may require PTY/browser interaction.
-   Prefer foreground execution for short tasks; do not overuse background processes.
-   For large result sets, save JSON to `~/.hermes/cache/scratch/*.json` (the Hermes scratch dir) instead of stuffing everything into context.
-   Do not silently choose Parallel when Hermes native tools are already sufficient.
-   In a wide study, do not count worker outputs as entities: reconcile with `scripts/cohort_table.py` first, or aliases double-count and failed lookups drop out of the denominator.
-   Remember this is a vendor workflow that usually requires account auth and paid usage beyond the free tier.

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/research/research-parallel-cli.md)

Last updated on
