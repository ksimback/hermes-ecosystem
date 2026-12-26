# Memory providers

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/memory

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## MemoryMessage

One user or assistant message from the session.

`from hermes_sdk.memory import MemoryMessage`

```
MemoryMessage(role: str, text: str)
```

## MemoryStore

Read-only history of the session a memory provider is bound to.

`from hermes_sdk.memory import MemoryStore`

```
class MemoryStore(Protocol): ...
```

### MemoryStore.recent

Read recent user and assistant text from the current session, oldest first.

```
MemoryStore.recent(limit: int = 20) -> tuple[MemoryMessage, ...]
```

See [`MemoryMessage`](/docs/developer-guide/plugins/sdk/memory#memory-message).

## RecallStatus

What the last prefetch injected, for the deterministic recall indicator (`MemoryManager.describe_recall`). `count == 0` means content without a discrete count (e.g. a synthesized reflect answer) and renders generically.

`from hermes_sdk.memory import RecallStatus`

```
RecallStatus(provider_label: str, count: int, glyph: str = INDICATOR_GLYPH)
```

## is\_trivial\_prompt

True for empty input, slash commands and bare greetings/acknowledgements (skipping recall saves a round-trip and keeps stale context from derailing one-word replies).

`from hermes_sdk.memory import is_trivial_prompt`

```
is_trivial_prompt(text: Optional[str]) -> bool
```

## spawn\_context\_thread

Unstarted thread running _target_ under the spawner's contextvars (see `ctx_bound`). Every memory-provider background job (prefetch, sync, writer loops) must go through this.

`from hermes_sdk.memory import spawn_context_thread`

```
spawn_context_thread(target: Callable[..., Any], *, name: str, daemon: bool = True, args: tuple = (), kwargs: Optional[dict[str, Any]] = None) -> threading.Thread
```
