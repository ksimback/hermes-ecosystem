# Check coverage across several public searches in Hermes Agent

**Sources:** [SuperSearch v0.13.0 agent integration guide](https://github.com/hermes-labs-ai/supersearch/blob/v0.13.0/docs/AGENT-INTEGRATION.md) and [Hermes Agent skills documentation](https://hermes-agent.nousresearch.com/docs/guides/work-with-skills).

A research brief may start with one query and miss a second interpretation or a source that timed out. This optional Hermes Agent skill uses the open-source SuperSearch CLI to try several public queries under one deadline. Its JSON receipt shows which queries ran, which providers returned results, and where the same URL appeared.

## Add the community skill

Review the [skill source](https://github.com/hermes-labs-ai/supersearch/blob/main/skills/supersearch/SKILL.md) and the scan shown by Hermes before confirming installation. The skill uses the SuperSearch CLI or its pinned fallback through [uv](https://docs.astral.sh/uv/getting-started/installation/).

```sh
hermes skills install hermes-labs-ai/supersearch/skills/supersearch
hermes skills list
```

Start a new session after `supersearch` appears in the list. Invoke `/supersearch` and ask for two explicit public queries, their provider outcomes, and primary sources to open. Use public search terms because the selected providers receive them.

## Check the receipt in a terminal

This command pins the tested 0.13.0 release and compares two search angles on Python plugin discovery.

```sh
uvx --from hermes-supersearch==0.13.0 supersearch batch \
  'Python packaging entry points' \
  'Python plugin discovery importlib metadata' \
  --sources github,hn --max-per-source 3 --deadline 12
```

The output is a `supersearch.batch.v1` receipt. Start with `queries` and each query’s provider statuses. A completed provider can return zero matches. A timed-out provider or unsent query leaves a gap in coverage. Then inspect the merged `results` and open the primary pages before writing the brief. A repeated URL records overlap among the searches, and the caller still decides whether the source supports the claim.
