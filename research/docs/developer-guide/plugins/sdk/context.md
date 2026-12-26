# Context engines

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/context

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## MEMORY\_CONTEXT\_MAX\_CHARS

Longest memory context `sanitize_memory_context` returns whole. Longer text loses its middle.

`from hermes_sdk.context import MEMORY_CONTEXT_MAX_CHARS`

```
MEMORY_CONTEXT_MAX_CHARS = 6000
```

## CompactionEnded

Whether the host kept the rows `compress()` returned for `started` as `session_id`'s history.

`from hermes_sdk.context import CompactionEnded`

```
CompactionEnded(started: CompactionStarted, committed: bool, session_id: str)
```

See [`CompactionStarted`](/docs/developer-guide/plugins/sdk/context#compaction-started).

## CompactionProgressText

A status line its producer marks as compaction in progress (the lifecycle status kind stays).

`from hermes_sdk.context import CompactionProgressText`

```
class CompactionProgressText(str): ...
```

## CompactionStarted

The host is about to call `compress()` with `messages` for one compaction attempt.

`from hermes_sdk.context import CompactionStarted`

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

## ContextOwner

The agent an engine instance serves, as the host sees it at the moment of the read.

`from hermes_sdk.context import ContextOwner`

```
ContextOwner(
    session_id: str,
    parent_session_id: str | None,
    role: OwnerRole,
    delegate_depth: int,
)
```

See [`OwnerRole`](/docs/developer-guide/plugins/sdk/context#owner-role).

## EngineHost

The local factory and the isolated operations are mutually exclusive.

`from hermes_sdk.context import EngineHost`

```
@dataclass(frozen=True, slots=True)
class EngineHost: ...
```

### EngineHost.owner

Return the agent this engine serves now.

```
EngineHost.owner() -> ContextOwner
```

See [`ContextOwner`](/docs/developer-guide/plugins/sdk/context#context-owner).

### EngineHost.stock\_compressor

Return Hermes' built-in compressor to delegate to. Raises `RuntimeError` when none is bound.

```
EngineHost.stock_compressor() -> ContextEngine
```

See [`ContextEngine`](/docs/developer-guide/plugins/sdk/providers#context-engine).

## MessageView

A read-only copy of one message.

`from hermes_sdk.context import MessageView`

```
MessageView: TypeAlias = Mapping[str, SnapshotValue]
```

See [`SnapshotValue`](/docs/developer-guide/plugins/sdk/context#snapshot-value).

## OwnerRole

What the agent served by an engine instance is doing.

`from hermes_sdk.context import OwnerRole`

```
class OwnerRole(StrEnum):
    PRIMARY = 'primary'
    SUBAGENT = 'subagent'
    BACKGROUND_REVIEW = 'background_review'
```

## SnapshotValue

A read-only JSON value in a snapshot.

`from hermes_sdk.context import SnapshotValue`

```
SnapshotValue: TypeAlias = str | int | float | bool | None | tuple['SnapshotValue', ...] | Mapping[str, 'SnapshotValue']
```

## TurnSnapshot

A finalized turn: its messages, usage and how it ended.

`from hermes_sdk.context import TurnSnapshot`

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

## sanitize\_memory\_context

Prepare provider context for a context-engine/LLM egress boundary.

`from hermes_sdk.context import sanitize_memory_context`

```
sanitize_memory_context(memory_context: str) -> str
```
