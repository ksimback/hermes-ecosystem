# Context engines

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/context

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [MEMORY\_CONTEXT\_MAX\_CHARS](#memory-context-max-chars)Copy Anchor Link

Longest memory context `sanitize_memory_context` returns whole. Longer text loses its middle.

`from hermes_sdk.context import MEMORY_CONTEXT_MAX_CHARS`

Copy Text

```
MEMORY_CONTEXT_MAX_CHARS = 6000
```

## [CompactionEnded](#compaction-ended)Copy Anchor Link

Whether the host kept the rows `compress()` returned for `started` as `session_id`'s history.

`from hermes_sdk.context import CompactionEnded`

Copy Text

```
CompactionEnded(started: CompactionStarted, committed: bool, session_id: str)
```

See [`CompactionStarted`](/docs/developer-guide/plugins/sdk/context#compaction-started).

## [CompactionProgressText](#compaction-progress-text)Copy Anchor Link

A status line its producer marks as compaction in progress (the lifecycle status kind stays).

`from hermes_sdk.context import CompactionProgressText`

Copy Text

```
class CompactionProgressText(str): ...
```

## [CompactionStarted](#compaction-started)Copy Anchor Link

The host is about to call `compress()` with `messages` for one compaction attempt.

`from hermes_sdk.context import CompactionStarted`

Copy Text

```
CompactionStarted(
    attempt_id: str,
    owner: ContextOwner,
    trigger: str,
    messages: tuple[MessageView, ...],
    approx_tokens: int | None,
    focus_topic: str | None,
)
```

See [`ContextOwner`](/docs/developer-guide/plugins/sdk/context#context-owner), [`MessageView`](/docs/developer-guide/plugins/sdk/context#message-view).

## [ContextOwner](#context-owner)Copy Anchor Link

The agent an engine instance serves, as the host sees it at the moment of the read.

`from hermes_sdk.context import ContextOwner`

Copy Text

```
ContextOwner(
    session_id: str,
    parent_session_id: str | None,
    role: OwnerRole,
    delegate_depth: int,
)
```

See [`OwnerRole`](/docs/developer-guide/plugins/sdk/context#owner-role).

## [EngineHost](#engine-host)Copy Anchor Link

The local factory and the isolated operations are mutually exclusive.

`from hermes_sdk.context import EngineHost`

Copy Text

```
@dataclass(frozen=True, slots=True)
class EngineHost: ...
```

### [EngineHost.owner](#engine-host-owner)Copy Anchor Link

Return the agent this engine serves now.

Copy Text

```
EngineHost.owner() -> ContextOwner
```

See [`ContextOwner`](/docs/developer-guide/plugins/sdk/context#context-owner).

### [EngineHost.stock\_compressor](#engine-host-stock-compressor)Copy Anchor Link

Return Hermes' built-in compressor to delegate to. Raises `RuntimeError` when none is bound.

Copy Text

```
EngineHost.stock_compressor() -> ContextEngine
```

See [`ContextEngine`](/docs/developer-guide/plugins/sdk/providers#context-engine).

## [MessageView](#message-view)Copy Anchor Link

A read-only copy of one message.

`from hermes_sdk.context import MessageView`

Copy Text

```
MessageView: TypeAlias = Mapping[str, SnapshotValue]
```

See [`SnapshotValue`](/docs/developer-guide/plugins/sdk/context#snapshot-value).

## [OwnerRole](#owner-role)Copy Anchor Link

What the agent served by an engine instance is doing.

`from hermes_sdk.context import OwnerRole`

Copy Text

```
class OwnerRole(StrEnum):
    PRIMARY = 'primary'
    SUBAGENT = 'subagent'
    BACKGROUND_REVIEW = 'background_review'
```

## [SnapshotValue](#snapshot-value)Copy Anchor Link

A read-only JSON value in a snapshot.

`from hermes_sdk.context import SnapshotValue`

Copy Text

```
SnapshotValue: TypeAlias = str | int | float | bool | None | tuple['SnapshotValue', ...] | Mapping[str, 'SnapshotValue']
```

## [TurnSnapshot](#turn-snapshot)Copy Anchor Link

A finalized turn: its messages, usage and how it ended.

`from hermes_sdk.context import TurnSnapshot`

Copy Text

```
TurnSnapshot(
    messages: tuple[MessageView, ...],
    usage: MessageView | None,
    turn_id: str | None = None,
    task_id: str | None = None,
    api_call_count: int = 0,
    interrupted: bool = False,
    failed: bool = False,
    turn_exit_reason: str | None = None,
)
```

See [`MessageView`](/docs/developer-guide/plugins/sdk/context#message-view).

## [sanitize\_memory\_context](#sanitize_memory_context)Copy Anchor Link

Prepare provider context for a context-engine/LLM egress boundary.

`from hermes_sdk.context import sanitize_memory_context`

Copy Text

```
sanitize_memory_context(memory_context: str) -> str
```

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/context.md)
