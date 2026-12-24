# Approvals, prompts and session settings

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/surface

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [ApprovalChoice](#approval-choice)Copy Anchor Link

The host may offer fewer choices on an individual request.

`from hermes_sdk.surface import ApprovalChoice`

Copy Text

```
ApprovalChoice: TypeAlias = Literal['once', 'session', 'always', 'deny']
```

## [ApprovalDecision](#approval-decision)Copy Anchor Link

One answer bound to the request the human saw. Use `request.respond` to construct it.

`from hermes_sdk.surface import ApprovalDecision`

Copy Text

```
ApprovalDecision(request_id: str, request_digest: str, choice: ApprovalChoice)
```

See [`ApprovalChoice`](/docs/developer-guide/plugins/sdk/surface#approval-choice).

## [ApprovalRequest](#approval-request)Copy Anchor Link

Redacted display text and the scopes Hermes permits for this request.

`from hermes_sdk.surface import ApprovalRequest`

Copy Text

```
ApprovalRequest(
    schema_version: int,
    request_id: str,
    digest: str,
    command: str,
    description: str,
    pattern_key: str,
    pattern_keys: tuple[str, ...],
    surface: str,
    timeout_seconds: float,
    allowed_choices: tuple[ApprovalChoice, ...],
)
```

See [`ApprovalChoice`](/docs/developer-guide/plugins/sdk/surface#approval-choice).

### [ApprovalRequest.respond](#approval-request-respond)Copy Anchor Link

Return the human's choice. Hermes checks scope, deadline and correlation.

Copy Text

```
ApprovalRequest.respond(choice: ApprovalChoice) -> ApprovalDecision
```

See [`ApprovalChoice`](/docs/developer-guide/plugins/sdk/surface#approval-choice), [`ApprovalDecision`](/docs/developer-guide/plugins/sdk/surface#approval-decision).

## [ApprovalTransport](#approval-transport)Copy Anchor Link

An opt-in human approval presenter, selected by name in security.approval.transport.

`from hermes_sdk.surface import ApprovalTransport`

Copy Text

```
ApprovalTransport(name: str, present: Presenter)
```

See [`Presenter`](/docs/developer-guide/plugins/sdk/surface#presenter).

## [Presenter](#presenter)Copy Anchor Link

Show a human the redacted request and return the answer, optionally asynchronously.

`from hermes_sdk.surface import Presenter`

Copy Text

```
Presenter: TypeAlias = Callable[[ApprovalRequest], ApprovalDecision | Awaitable[ApprovalDecision]]
```

See [`ApprovalRequest`](/docs/developer-guide/plugins/sdk/surface#approval-request), [`ApprovalDecision`](/docs/developer-guide/plugins/sdk/surface#approval-decision).

## [PromptContent](#prompt-content)Copy Anchor Link

Static text or a synchronous renderer of session-specific text, optionally taking `services` too.

`from hermes_sdk.surface import PromptContent`

Copy Text

```
PromptContent: TypeAlias = str | Callable[[PromptSession], str] | Callable[[PromptSession, Services], str]
```

See [`PromptSession`](/docs/developer-guide/plugins/sdk/surface#prompt-session), [`Services`](/docs/developer-guide/plugins/sdk/services#services).

## [PromptSession](#prompt-session)Copy Anchor Link

Session facts at prompt creation. An unavailable fact is the empty string.

`from hermes_sdk.surface import PromptSession`

Copy Text

```
PromptSession(
    session_id: str = '',
    conversation_id: str = '',
    model: str = '',
    provider: str = '',
    platform: str = '',
    profile_name: str = '',
    cwd: str = '',
    client: str = '',
    client_version: str = '',
)
```

## [RedactionPatterns](#redaction-patterns)Copy Anchor Link

Additional token expressions. Built-in redaction stays in effect.

`from hermes_sdk.surface import RedactionPatterns`

Copy Text

```
RedactionPatterns(patterns: tuple[str, ...])
```

## [Resolver](#resolver)Copy Anchor Link

A synchronous lookup for one session ID. Return None to contribute no variables.

`from hermes_sdk.surface import Resolver`

Copy Text

```
Resolver: TypeAlias = Callable[[str], Mapping[str, str | None] | None]
```

## [SessionEnv](#session-env)Copy Anchor Link

Resolve declared subprocess variables by session ID. A null value unsets a variable.

`from hermes_sdk.surface import SessionEnv`

Copy Text

```
SessionEnv(names: tuple[str, ...], resolver: Resolver)
```

See [`Resolver`](/docs/developer-guide/plugins/sdk/surface#resolver).

## [Surface](#surface)Copy Anchor Link

A local declaration copied in order by Plugin.include.

`from hermes_sdk.surface import Surface`

Copy Text

```
Surface: TypeAlias = ApprovalTransport | SystemPromptSection | RedactionPatterns | SessionEnv
```

See [`ApprovalTransport`](/docs/developer-guide/plugins/sdk/surface#approval-transport), [`SystemPromptSection`](/docs/developer-guide/plugins/sdk/surface#system-prompt-section), [`RedactionPatterns`](/docs/developer-guide/plugins/sdk/surface#redaction-patterns), [`SessionEnv`](/docs/developer-guide/plugins/sdk/surface#session-env).

## [SystemPromptSection](#system-prompt-section)Copy Anchor Link

Bounded text rendered once for a new session, after memory.

`from hermes_sdk.surface import SystemPromptSection`

Copy Text

```
SystemPromptSection(id: str, content: PromptContent, max_chars: int | None)
```

See [`PromptContent`](/docs/developer-guide/plugins/sdk/surface#prompt-content).

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/surface.md)
