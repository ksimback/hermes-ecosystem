# Ast GrepCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/software-development/software-development-ast-grep

FeaturesSkillsOptionalsoftware-development

AST-aware structural code search and rewrite via ast-grep.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/software-development/ast-grep`

Path

`optional-skills/software-development/ast-grep`

Version

`1.0.0`

Author

Yeongyu Kim (code-yeongyu), adapted by Hermes Agent

License

MIT

Platforms

linux, macos, windows

Tags

`ast`, `codemod`, `refactoring`, `structural-search`, `code-search`, `rewrite`, `tree-sitter`

Related skills

[`simplify-code`](/docs/user-guide/skills/bundled/software-development/software-development-simplify-code), [`systematic-debugging`](/docs/user-guide/skills/bundled/software-development/software-development-systematic-debugging)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [ast-grep](#ast-grep-1)Copy Anchor Link

`ast-grep` (binary also named `sg`) is an **AST-aware search and rewrite tool** across 25 languages. It treats your pattern as code, parses it the same way it parses your project, and matches structurally. It is the right tool whenever your question depends on **code shape** rather than text bytes.

This skill ships a Python wrapper at `scripts/ast_grep_helper.py` and platform install scripts at `install.sh` (POSIX) and `install.ps1` (Windows). The helper adds offline pattern validation, the two-pass write trick, and binary auto-resolution. Use it as your default entry point.

Upstream source: vendored from [code-yeongyu/ast-grep-skill](https://github.com/code-yeongyu/ast-grep-skill) (MIT), as shipped in oh-my-openagent's shared-skills bundle.

* * *

## [When to use this skill](#when-to-use-this-skill)Copy Anchor Link

Use it whenever the question is about **code structure**, not bytes:

-   "Find every function that takes a `Request` parameter."
-   "Rewrite every `console.log(x)` to `logger.info(x)`."
-   "Strip every `as any` cast."
-   "Replace `require(...)` with `import` across the repo."
-   "Find empty catch blocks."
-   "Migrate `Optional[X]` to `X | None`."
-   "Apply this codemod across these 200 files."
-   "Run our YAML lint rules and surface violations."

Switch to `search_files` when the question is text-shaped (string literal contents, comments, license headers, file names, cross-language regex). When in doubt, ask: "does the answer depend on the language's syntax tree, or just on the file's bytes?" If the former, ast-grep. If the latter, search\_files.

Hermes integration notes:

-   Run the helper and `sg` through the `terminal` tool. Single-quote every pattern so the shell never expands `$VAR`.
-   For find→read chains around matches, use `--json-out` and process with `execute_code` rather than piping through interpreters.
-   This complements (does not replace) Hermes's `patch` tool: `patch` is for targeted edits you author; ast-grep is for pattern-driven bulk rewrites across many sites.

* * *

## [Three things the agent must internalize](#three-things-the-agent-must-internalize)Copy Anchor Link

### [1\. ast-grep is NOT regex](#1-ast-grep-is-not-regex)Copy Anchor Link

The wildcards are `$VAR` (one AST node) and `$$$` (zero or more nodes). Regex syntax fails silently:

You wrote

What ast-grep saw

What you wanted

`foo|bar`

bitwise-or of `foo` and `bar`

run two separate searches

`.*foo`

not parseable

`$$$ foo` (if `$$$` is a list of nodes) or use rg

`\w+`

not parseable

`$VAR` to capture any identifier

`[a-z]`

character class, not parseable

switch to rg

The full anti-pattern table is in `references/pitfalls.md` §1. The helper's `validate` subcommand catches these mechanically — call it before debugging "no matches" by hand.

### [2\. Patterns must be valid code](#2-patterns-must-be-valid-code)Copy Anchor Link

The pattern itself must parse. `def $FN($$$):` fails because the trailing `:` makes it incomplete; use `def $FN($$$)`. `function $NAME` without params/body fails; use `function $NAME($$$) { $$$ }`. Full table per language in `references/pitfalls.md` §2.

### [3\. `--update-all` and `--json` are mutually exclusive (silently)](#3---update-all-and---json-are-mutually-exclusive-silently)Copy Anchor Link

This is the single biggest gotcha when scripting. `sg run -p P -r R --json --update-all` returns the JSON but **does not mutate files**. To both preview AND apply, run **two passes**:

Copy Text

```
sg run -p P -r R --json=compact .   # pass 1: see what would change
sg run -p P -r R --update-all .     # pass 2: actually apply
```

The helper does this automatically when you call `replace --apply`. Read `references/pitfalls.md` §9.

* * *

## [The helper script — `scripts/ast_grep_helper.py`](#the-helper-script--scriptsast_grep_helperpy)Copy Anchor Link

A single-file Python 3 stdlib wrapper. Same on every OS. The agent's default entry point.

### [`search` — find all matches of a pattern](#search--find-all-matches-of-a-pattern)Copy Anchor Link

Copy Text

```
python scripts/ast_grep_helper.py search 'console.log($MSG)' --lang ts src/
```

Validates the pattern offline first. If the pattern looks like regex (`\w`, `.*`, `|`, etc.) the helper exits with a hint and never calls `sg` — saves a round-trip. Pass `--force` to skip validation.

Flags:

-   `--lang ts` (or any of the 25 languages; aliases like `js`, `py`, `rs`, `kt` accepted)
-   `--globs '!**/*.test.ts'` (repeatable; prefix `!` to exclude)
-   `-C 3` (context lines)
-   `--json-out` (raw JSON instead of human format)

### [`replace` — rewrite by pattern, dry-run by default](#replace--rewrite-by-pattern-dry-run-by-default)Copy Anchor Link

Copy Text

```
# Dry-run preview (default — no files mutated)
python scripts/ast_grep_helper.py replace 'console.log($MSG)' 'logger.info($MSG)' --lang ts src/

# Actually apply
python scripts/ast_grep_helper.py replace 'console.log($MSG)' 'logger.info($MSG)' --lang ts src/ --apply
```

The helper:

1.  Validates both `pattern` and `rewrite` for hint-detectable mistakes.
2.  Runs pass 1 with `--json=compact` to collect matches and show a preview.
3.  If `--apply` is set, runs pass 2 with `--update-all` to mutate files.

### [`scan` — run YAML rules](#scan--run-yaml-rules)Copy Anchor Link

Copy Text

```
# Discover sgconfig.yml from cwd and run all rules
python scripts/ast_grep_helper.py scan src/

# Run a single rule file
python scripts/ast_grep_helper.py scan -r rules/no-console.yml src/

# Apply auto-fixes
python scripts/ast_grep_helper.py scan -U src/

# CI-friendly GitHub annotations
python scripts/ast_grep_helper.py scan --report-style short src/
```

### [`validate` — offline pattern check (no `sg` call)](#validate--offline-pattern-check-no-sg-call)Copy Anchor Link

Useful for CI lints, pre-commit hooks, and quick sanity checks:

Copy Text

```
python scripts/ast_grep_helper.py validate '\w+' --lang ts
# → exit 2: regex \w not supported. Use $VAR for identifiers.

python scripts/ast_grep_helper.py validate 'console.log($MSG)' --lang ts
# → exit 0: pattern looks plausible for ast-grep.
```

### [`langs` / `doctor` / `install`](#langs--doctor--install)Copy Anchor Link

Copy Text

```
python scripts/ast_grep_helper.py langs       # list 25 supported languages and aliases
python scripts/ast_grep_helper.py doctor      # check ast-grep binary availability
python scripts/ast_grep_helper.py install     # delegate to install.sh / install.ps1
```

`new` and `test` subcommands proxy directly to `sg new` and `sg test`.

* * *

## [Direct `sg` use (when the helper isn't enough)](#direct-sg-use-when-the-helper-isnt-enough)Copy Anchor Link

The helper is opinionated. For full control, drop to `sg`. The skill ships a CLI cheat sheet in `references/cli.md`. The minimal idioms:

Copy Text

```
# Search
sg run -p 'console.log($MSG)' --lang ts src/

# Search with JSON for scripting
sg run -p 'console.log($MSG)' --lang ts --json=compact src/

# Rewrite, dry-run
sg run -p 'console.log($MSG)' -r 'logger.info($MSG)' --lang ts --json=compact src/

# Rewrite, apply
sg run -p 'console.log($MSG)' -r 'logger.info($MSG)' --lang ts --update-all src/

# Pattern from stdin (great for ad-hoc experiments)
echo 'console.log("hi")' | sg run -p 'console.log($MSG)' --lang js --stdin

# Debug a pattern that returns 0 matches
sg run -p '<your pattern>' --lang <lang> --debug-query=ast --stdin <<< '<sample-code>'

# Run YAML rules
sg scan src/

# Inline YAML rule (one-off)
sg scan --inline-rules '
id: no-todo
language: TypeScript
severity: warning
rule: { pattern: TODO }' src/
```

When using `sg` directly in a shell, **always single-quote patterns** so `$VAR` is not expanded by the shell.

* * *

## [Decision tree — what to use, when](#decision-tree--what-to-use-when)Copy Anchor Link

Copy Text

```
USER asks for "find/rewrite/codemod"
│
├─ structural pattern (function shape, call, class, import, control flow)
│  └→ ast-grep (this skill)
│
├─ text pattern (regex, alternation, character classes, file names)
│  └→ search_files / rg
│
├─ semantic question (what variable does this refer to? does this throw?)
│  └→ LSP tools, TypeScript compiler, Pyright, Semgrep with type inference
│
└─ multiple repos / federated search
   └→ a search engine + then ast-grep / rg / LSP per-repo
```

If the user says "find all" or "every", default to ast-grep when the target is shaped (function, class, call, import, statement). Default to search\_files when the target is text (string content, comment, license header, file name, identifier substring).

* * *

## [Always run dry-run first when rewriting](#always-run-dry-run-first-when-rewriting)Copy Anchor Link

A bad pattern silently rewrites the wrong thing. The helper's `replace` defaults to dry-run for this reason. The flow is:

1.  Search to confirm matches: `helper search '<pattern>' --lang X .`
2.  Dry-run rewrite: `helper replace '<pattern>' '<rewrite>' --lang X .` (no `--apply`)
3.  Inspect the dry-run summary: number of matches, files affected, the per-location preview.
4.  If wrong: refine pattern, go back to step 1.
5.  If right: `helper replace '<pattern>' '<rewrite>' --lang X . --apply`.

Never apply a rewrite that you have not first dry-run. After an `--apply` in a git repo, review with `git diff --stat` before committing.

* * *

## [When `sg` returns 0 matches but you know the code is there](#when-sg-returns-0-matches-but-you-know-the-code-is-there)Copy Anchor Link

In priority order:

1.  **Run `helper validate '<pattern>' --lang <lang>`** — catches regex misuse, missing function bodies, Python trailing colons.
2.  **Check `--lang`** — `sg` infers from extension; if you pass a `.tsx` file with `--lang ts` (not `tsx`), JSX won't parse.
3.  **Inspect the parsed pattern**: `sg run -p '<pattern>' --lang <lang> --debug-query=ast --stdin <<< '<sample>'`. If it shows `ERROR` nodes, the pattern is malformed.
4.  **Check the AST of the target file**: `sg run -p '$_' --lang <lang> --debug-query=cst path/to/file | head -40` — find the `kind` you're trying to match.
5.  **Try the playground**: <[https://ast-grep.github.io/playground.html>](https://ast-grep.github.io/playground.html%3E) — paste code + pattern, see what's happening.

Do not blindly retry with variations. Each failure has a reason; surface it.

* * *

## [When to use YAML rules vs inline `-p` patterns](#when-to-use-yaml-rules-vs-inline--p-patterns)Copy Anchor Link

**Use inline `-p`** when:

-   One-off ad-hoc query.
-   The pattern is simple (no constraints, no fix template).
-   You're exploring.

**Use YAML rules** (file under `rules/`, run via `sg scan`) when:

-   The pattern is reused (lint rule, codemod that runs in CI).
-   You need `constraints`, `transform`, complex `inside`/`has`, or composite logic.
-   You want auto-fix (`fix:` field).
-   You want to test the rule (snapshot tests via `sg test`).

The full YAML rule schema is in `references/yaml-rules.md`. Project setup (`sgconfig.yml`, `ruleDirs`, `utilDirs`) is in `references/sgconfig.md`.

* * *

## [Output discipline](#output-discipline)Copy Anchor Link

-   `sg run --json=compact` produces an array of match objects: `{ file, range: {start, end}, text, replacement?, lines, language, ... }`.
-   Without `--json`, `sg` produces human-readable colored output suitable for terminals.
-   The helper's default output is human-readable (file:line:column + match preview). Pass `--json-out` for raw JSON.
-   The helper's `replace` always summarizes: number of matches, number of files, per-location preview.

When summarizing for the user, **always include the count of files affected**, not just the count of matches. Users care about blast radius.

* * *

## [Required reading (in order of priority)](#required-reading-in-order-of-priority)Copy Anchor Link

1.  `references/patterns.md` — meta-variables, naming rules, strictness levels. Read when you're unsure why a pattern doesn't match.
2.  `references/pitfalls.md` — the failure-mode field guide. Read when 0 matches surprises you.
3.  `references/recipes.md` — copy-paste patterns by language. Read first when you start a new task.
4.  `references/cli.md` — `sg run`, `sg scan`, `sg test`, `sg new`, `sg lsp`. Read when the helper isn't enough.
5.  `references/yaml-rules.md` — YAML rule schema. Read when you outgrow inline patterns.
6.  `references/sgconfig.md` — project-level configuration. Read when you set up `sg scan` for a real project.
7.  `references/install.md` — per-OS install methods. Read only if `install.sh` / `install.ps1` fail.

* * *

## [Invariants (do not break)](#invariants-do-not-break)Copy Anchor Link

-   **Validate before searching.** When emitting a pattern programmatically, call `helper validate` first. It catches the regex-misuse class of mistakes that account for ~70% of "0 matches" debug sessions.
-   **Dry-run before applying.** Never run `sg run -r ... --update-all` without first inspecting the matches. The helper's `replace` enforces this by default.
-   **Two-pass writes.** When using `sg` directly to both preview and apply, run two invocations — `--json` ignores `--update-all`.
-   **Single-quote patterns in shell.** `'$VAR'` not `"$VAR"`. The shell expands `$VAR` to the empty string in double quotes, breaking the pattern.
-   **Pattern is code, not regex.** When the pattern would need `|`, `.*`, `\w`, or `[a-z]`, switch to search\_files instead. Don't try to force ast-grep into a regex shape.
-   **`--lang` is required for stdin.** When piping with `--stdin`, set `--lang` explicitly; `sg` cannot infer from extension.
-   **Linux: prefer `ast-grep` over `sg`** because `sg` collides with `setgroups` from `util-linux`. The helper handles this; if you call `sg` directly, alias it: `alias sg=ast-grep`.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/software-development/software-development-ast-grep.md)

[

Reddit Reading

Previous Page

](/docs/user-guide/skills/optional/social-media/social-media-reddit-reading)[

Code Wiki

Next Page

](/docs/user-guide/skills/optional/software-development/software-development-code-wiki)
