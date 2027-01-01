# Hook events and results

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/hook-types

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

Every event except `ModelOutput` also has `present` and `empty_ids`. See [`Event`](/docs/developer-guide/plugins/sdk/hook-types#event).

## ModelOutput

The assistant reply before Hermes stores it for the turn.

`from hermes_sdk import ModelOutput` or `from hermes_sdk.hooks import ModelOutput`

```
ModelOutput(
    response_text: str,
    session_id: str,
    model: str,
    platform: str,
    turn_id: str | None,
)
```

## AddContext

Append `text` to this turn's user message. The system prompt stays unchanged.

`from hermes_sdk.hooks import AddContext`

```
AddContext(text: str)
```

## Admitted

An authorized message about to start an agent turn.

`from hermes_sdk.hooks import Admitted`

```
Admitted(
    *,
    session_key: SessionKey,
    platform: str,
    source_view: Arguments,
    message_id: str | int | None = None,
    text: str,
)
```

See [`SessionKey`](/docs/developer-guide/plugins/sdk/hook-types#session-key), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## Allow

Let the incoming message through to the normal authorization checks.

`from hermes_sdk.hooks import Allow`

```
Allow()
```

## ApiFailed

A failed model attempt with its error and retry state.

`from hermes_sdk.hooks import ApiFailed`

```
ApiFailed(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    base_url: str | None = None,
    api_request_id: ApiRequestId | None = None,
    provider: str,
    api_mode: str | None = None,
    api_call_count: int,
    started_at: int | float,
    ended_at: int | float,
    api_duration: int | float,
    status_code: int | None = None,
    retry_count: int | None = None,
    max_retries: int | None = None,
    retryable: bool | None = None,
    reason: str | None = None,
    error: Arguments,
    request_preview: Arguments | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## ApiReceived

A model response with timing, usage and cost.

`from hermes_sdk.hooks import ApiReceived`

```
ApiReceived(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    base_url: str | None = None,
    api_request_id: ApiRequestId | None = None,
    provider: str,
    api_mode: str | None = None,
    api_call_count: int,
    started_at: int | float,
    ended_at: int | float,
    first_chunk_at: int | float | None = None,
    api_duration: int | float,
    finish_reason: str | None = None,
    message_count: int,
    response_model: str | None = None,
    response_preview: Arguments | None = None,
    usage: Arguments | None = None,
    cost: UsageCost | None = None,
    context_length: int | None = None,
    assistant_message: Arguments,
    assistant_content_chars: int,
    assistant_tool_call_count: int,
    moa_references: Json = None,
    moa_aggregator: Arguments | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`UsageCost`](/docs/developer-guide/plugins/sdk/models#usage-cost), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## ApiRequestId

Identifies one model request within a turn.

`from hermes_sdk.hooks import ApiRequestId`

```
ApiRequestId = NewType('ApiRequestId', str)
```

## ApiSending

A model request about to be sent. Prefer `request_preview`, which is sanitized, to the raw messages.

`from hermes_sdk.hooks import ApiSending`

```
ApiSending(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    base_url: str | None = None,
    api_request_id: ApiRequestId | None = None,
    provider: str,
    api_mode: str | None = None,
    api_call_count: int,
    started_at: int | float,
    user_message: Json,
    conversation_history: list[Json],
    retry_count: int,
    request_messages: list[Json],
    system_prompt: Json = None,
    message_count: int,
    tool_count: int,
    approx_input_tokens: int,
    request_char_count: int,
    max_tokens: int | None = None,
    middleware_trace: list[Arguments] | None = None,
    request_preview: Arguments | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## Approval

Fields shared by approval events.

`from hermes_sdk.hooks import Approval`

```
Approval(
    *,
    session_key: SessionKey | None = None,
    surface: str,
    command: str,
    description: str | None = None,
    pattern_key: str | None = None,
    pattern_keys: list[str] | None = None,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    tool_call_id: ToolCallId | None = None,
    tool_name: str | None = None,
    coalesced: bool | None = None,
    request_id: RequestId | None = None,
)
```

See [`SessionKey`](/docs/developer-guide/plugins/sdk/hook-types#session-key), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`RequestId`](/docs/developer-guide/plugins/sdk/hook-types#request-id).

## ApprovalReported

How an approval ended. `choice` holds the decision or a failure such as `timeout`.

`from hermes_sdk.hooks import ApprovalReported`

```
ApprovalReported(
    *,
    session_key: SessionKey | None = None,
    surface: str,
    command: str,
    description: str | None = None,
    pattern_key: str | None = None,
    pattern_keys: list[str] | None = None,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    tool_call_id: ToolCallId | None = None,
    tool_name: str | None = None,
    coalesced: bool | None = None,
    request_id: RequestId | None = None,
    choice: str,
    decided_by: str | None = None,
    cancelled: Json = None,
)
```

See [`SessionKey`](/docs/developer-guide/plugins/sdk/hook-types#session-key), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`RequestId`](/docs/developer-guide/plugins/sdk/hook-types#request-id), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## ApprovalRequested

An approval Hermes is about to request.

`from hermes_sdk.hooks import ApprovalRequested`

```
ApprovalRequested(
    *,
    session_key: SessionKey | None = None,
    surface: str,
    command: str,
    description: str | None = None,
    pattern_key: str | None = None,
    pattern_keys: list[str] | None = None,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    tool_call_id: ToolCallId | None = None,
    tool_name: str | None = None,
    coalesced: bool | None = None,
    request_id: RequestId | None = None,
)
```

See [`SessionKey`](/docs/developer-guide/plugins/sdk/hook-types#session-key), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`RequestId`](/docs/developer-guide/plugins/sdk/hook-types#request-id).

## Arguments

A JSON object, such as a tool's arguments.

`from hermes_sdk.hooks import Arguments`

```
Arguments: TypeAlias = dict[str, Json]
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## Attempt

A model attempt. Only local model routes expose a base URL, without query or fragment.

A value JSON has no form for is replaced, so one image never costs the event: bytes by their size (`"<1024 bytes>"`), a decimal by a float, NaN and infinity by None, any other object by its type (`"<Path>"`).

`from hermes_sdk.hooks import Attempt`

```
Attempt(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    base_url: str | None = None,
    api_request_id: ApiRequestId | None = None,
    provider: str,
    api_mode: str | None = None,
    api_call_count: int,
    started_at: int | float,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id).

## Aux

Fields shared by auxiliary model events. `aux_task` names the side task.

`from hermes_sdk.hooks import Aux`

```
Aux(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    base_url: str | None = None,
    api_request_id: ApiRequestId | None = None,
    provider: str,
    api_mode: str | None = None,
    api_call_count: int,
    started_at: int | float,
    aux_task: str,
    retry_count: int,
    streaming: bool,
    message_count: int,
    plugin_id: PluginId | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`PluginId`](/docs/developer-guide/plugins/sdk/hook-types#plugin-id).

## AuxFinished

An auxiliary model attempt that returned or raised.

`from hermes_sdk.hooks import AuxFinished`

```
AuxFinished(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    base_url: str | None = None,
    api_request_id: ApiRequestId | None = None,
    provider: str,
    api_mode: str | None = None,
    api_call_count: int,
    started_at: int | float,
    aux_task: str,
    retry_count: int,
    streaming: bool,
    message_count: int,
    plugin_id: PluginId | None = None,
    ended_at: int | float,
    api_duration: int | float,
    error: str | None = None,
    error_type: str | None = None,
    finish_reason: str | None = None,
    response_model: str | None = None,
    usage: Arguments | None = None,
    cost: UsageCost | None = None,
    response_preview: Arguments | None = None,
    assistant_content_chars: int,
    assistant_tool_call_count: int,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`PluginId`](/docs/developer-guide/plugins/sdk/hook-types#plugin-id), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`UsageCost`](/docs/developer-guide/plugins/sdk/models#usage-cost).

## AuxSending

An auxiliary model request about to be sent.

`from hermes_sdk.hooks import AuxSending`

```
AuxSending(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    base_url: str | None = None,
    api_request_id: ApiRequestId | None = None,
    provider: str,
    api_mode: str | None = None,
    api_call_count: int,
    started_at: int | float,
    aux_task: str,
    retry_count: int,
    streaming: bool,
    message_count: int,
    plugin_id: PluginId | None = None,
    request_messages: list[Json],
    system_prompt: Json = None,
    tool_count: int,
    approx_input_tokens: int,
    request_char_count: int,
    max_tokens: int | None = None,
    request_preview: Arguments | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`PluginId`](/docs/developer-guide/plugins/sdk/hook-types#plugin-id), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## BackgroundReview

An automatic review about to run, with its own model and the parent's.

`from hermes_sdk.hooks import BackgroundReview`

```
BackgroundReview(
    *,
    model: str | None,
    provider: str | None,
    routed: bool,
    parent_model: str | None,
    parent_provider: str | None,
    review_memory: bool,
    session_id: SessionId | None = None,
    platform: str | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## BlockTurn

End the turn before any model request and show `message` as the reply.

`from hermes_sdk.hooks import BlockTurn`

```
BlockTurn(message: str)
```

## Call

Fields shared by tool call events.

`from hermes_sdk.hooks import Call`

```
Call(
    *,
    tool_name: str,
    args: Arguments,
    task_id: TaskId | None = None,
    session_id: SessionId | None = None,
    tool_call_id: ToolCallId | None = None,
    turn_id: TurnId | None = None,
    api_request_id: ApiRequestId | None = None,
    conversation_id: ConversationId | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id).

## Child

Fields shared by subagent events.

`from hermes_sdk.hooks import Child`

```
Child(
    *,
    parent_session_id: SessionId | None = None,
    parent_turn_id: TurnId | None = None,
    child_session_id: SessionId | None = None,
    child_role: str | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id).

## ChildFinished

A finished child agent's summary, status and tool calls.

`from hermes_sdk.hooks import ChildFinished`

```
ChildFinished(
    *,
    parent_session_id: SessionId | None = None,
    parent_turn_id: TurnId | None = None,
    child_session_id: SessionId | None = None,
    child_role: str | None = None,
    child_summary: Json = None,
    child_status: str | None = None,
    tool_call_history: list[Arguments],
    duration_ms: int | float,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## ChildRequested

A child agent about to run its goal.

`from hermes_sdk.hooks import ChildRequested`

```
ChildRequested(
    *,
    parent_session_id: SessionId | None = None,
    parent_turn_id: TurnId | None = None,
    child_session_id: SessionId | None = None,
    child_role: str | None = None,
    parent_subagent_id: SubagentId | None = None,
    child_subagent_id: SubagentId,
    child_goal: str,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`SubagentId`](/docs/developer-guide/plugins/sdk/hook-types#subagent-id).

## ClarifyQuestion

One question of a clarify prompt as the person sees it, secrets redacted.

`from hermes_sdk.hooks import ClarifyQuestion`

```
class ClarifyQuestion(TypedDict):
    id: str
    question: str
    choices: list[str]
    multi_select: bool
```

## Classification

Claim a failed model call and override how Hermes recovers. `None` keeps the default for a field.

`from hermes_sdk.hooks import Classification`

```
Classification(
    reason: FailoverReason,
    retryable: bool | None = None,
    should_compress: bool | None = None,
    should_rotate_credential: bool | None = None,
    should_fallback: bool | None = None,
    message: str | None = None,
    error_context: Mapping[str, InputJson] | None = None,
)
```

See [`FailoverReason`](/docs/developer-guide/plugins/sdk/hook-types#failover-reason), [`InputJson`](/docs/developer-guide/plugins/sdk/hook-types#input-json).

## ClassifyFailure

The parsed error of a failed model call. The message and body can contain unredacted provider data.

`from hermes_sdk.hooks import ClassifyFailure`

```
ClassifyFailure(
    *,
    provider: str,
    model: str,
    status_code: int | None = None,
    error_type: str,
    error_code: str,
    message: str,
    body_preview: Arguments,
    approx_tokens: int,
    context_length: int,
    num_messages: int,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## CloseReason

Why a session closed: the host process is exiting, the user started a new session, the host reclaimed an idle session, or the session closed for any other reason (a viewer closed it, a transport dropped, a resume replaced it).

`from hermes_sdk.hooks import CloseReason`

```
CloseReason: TypeAlias = Literal['shutdown', 'new_session', 'expired', 'closed']
```

## CommandSeen

A recognized slash command and its raw arguments.

`from hermes_sdk.hooks import CommandSeen`

```
CommandSeen(
    *,
    surface: str,
    command: str,
    alias_used: str,
    args_raw: str,
    session_key: SessionKey | None = None,
    platform: str | None = None,
)
```

See [`SessionKey`](/docs/developer-guide/plugins/sdk/hook-types#session-key).

## Compacted

A committed compaction with its token counts, where known.

`from hermes_sdk.hooks import Compacted`

```
Compacted(
    *,
    session_id: SessionId,
    old_session_id: SessionId | None = None,
    kind: str | None = None,
    reason: str | None = None,
    before_tokens: int | None = None,
    after_tokens: int | None = None,
    messages_removed: int | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## ContinueTurn

Keep the turn going with `message` as its next instruction.

`from hermes_sdk.hooks import ContinueTurn`

```
ContinueTurn(message: str)
```

## ConversationId

The conversation's first session ID. It survives compaction and is shared with delegated children.

`from hermes_sdk.hooks import ConversationId`

```
ConversationId = NewType('ConversationId', str)
```

## CuratorFinished

A finished curator pass.

`from hermes_sdk.hooks import CuratorFinished`

```
CuratorFinished(*, dry_run: bool)
```

## DispatchTick

One dispatcher pass. `outcome` is `ok`, `idle` or `skipped_locked`.

`from hermes_sdk.hooks import DispatchTick`

```
DispatchTick(
    *,
    profile_name: str,
    board: str | None = None,
    dry_run: bool,
    outcome: str,
    result: Arguments,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## Event

Base of hook events other than `ModelOutput`.

`present` names the fields the host supplied, so an omitted field differs from a null one. `empty_ids` names the ID fields that arrived as empty strings and read as `None`.

`from hermes_sdk.hooks import Event`

```
Event(*, present: frozenset[str] = frozenset(), empty_ids: frozenset[str] = frozenset())
```

## FailoverReason

Why a model call failed. Hermes uses it to choose retry, compression, rotation or fallback.

`from hermes_sdk.hooks import FailoverReason`

```
class FailoverReason(StrEnum):
    auth = 'auth'
    auth_permanent = 'auth_permanent'
    billing = 'billing'
    rate_limit = 'rate_limit'
    upstream_rate_limit = 'upstream_rate_limit'
    upstream_blocked = 'upstream_blocked'
    region_blocked = 'region_blocked'
    overloaded = 'overloaded'
    server_error = 'server_error'
    timeout = 'timeout'
    ssl_cert_verification = 'ssl_cert_verification'
    context_overflow = 'context_overflow'
    payload_too_large = 'payload_too_large'
    image_too_large = 'image_too_large'
    image_corrupt = 'image_corrupt'
    too_many_images = 'too_many_images'
    model_not_found = 'model_not_found'
    provider_policy_blocked = 'provider_policy_blocked'
    data_policy_denied = 'data_policy_denied'
    content_policy_blocked = 'content_policy_blocked'
    guardrail_blocked = 'guardrail_blocked'
    model_entitlement = 'model_entitlement'
    incomplete_response = 'incomplete_response'
    format_error = 'format_error'
    role_alternation = 'role_alternation'
    invalid_encrypted_content = 'invalid_encrypted_content'
    multimodal_tool_content_unsupported = 'multimodal_tool_content_unsupported'
    reasoning_mandatory = 'reasoning_mandatory'
    reasoning_configuration = 'reasoning_configuration'
    thinking_signature = 'thinking_signature'
    long_context_tier = 'long_context_tier'
    oauth_long_context_beta_forbidden = 'oauth_long_context_beta_forbidden'
    llama_cpp_grammar_pattern = 'llama_cpp_grammar_pattern'
    unknown = 'unknown'
```

## GatewayAction

Answers accepted by `gateway.before_dispatch`.

`from hermes_sdk.hooks import GatewayAction`

```
GatewayAction: TypeAlias = Skip | RewriteText | Allow
```

See [`Skip`](/docs/developer-guide/plugins/sdk/hook-types#skip), [`RewriteText`](/docs/developer-guide/plugins/sdk/hook-types#rewrite-text), [`Allow`](/docs/developer-guide/plugins/sdk/hook-types#allow).

## Handled

Consume the message without an agent turn. `reply` is sent when it is not empty.

`from hermes_sdk.hooks import Handled`

```
Handled(reply: str | None = None)
```

## Hook

A typed subscription target. The native hook name belongs in the published manifest.

`from hermes_sdk.hooks import Hook`

```
Hook(
    name: str,
    event: type[_E_co],
    actions: tuple[type, ...] = (),
    phase: Literal['observe', 'transform', 'edit', 'decide'] = 'observe',
)
```

### Hook.snapshot

Build the typed event from the host's native hook payload.

```
Hook.snapshot(payload: dict[str, object]) -> _E_co
```

### Hook.restore

Rebuild a detached event after transport, preserving absence and empty IDs.

```
Hook.restore(data: dict[str, object]) -> _E_co
```

## HumanWaitEnded

A finished wait and its `outcome`. Never carries what the person typed.

`from hermes_sdk.hooks import HumanWaitEnded`

```
HumanWaitEnded(
    *,
    request_id: RequestId,
    kind: str,
    session_id: SessionId | None = None,
    session_key: SessionKey | None = None,
    platform: str | None = None,
    prompt: str,
    questions: list[ClarifyQuestion] | None = None,
    outcome: str,
)
```

See [`RequestId`](/docs/developer-guide/plugins/sdk/hook-types#request-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`SessionKey`](/docs/developer-guide/plugins/sdk/hook-types#session-key), [`ClarifyQuestion`](/docs/developer-guide/plugins/sdk/hook-types#clarify-question).

## HumanWaitStarted

A wait for a person that is about to begin.

`from hermes_sdk.hooks import HumanWaitStarted`

```
HumanWaitStarted(
    *,
    request_id: RequestId,
    kind: str,
    session_id: SessionId | None = None,
    session_key: SessionKey | None = None,
    platform: str | None = None,
    prompt: str,
    questions: list[ClarifyQuestion] | None = None,
)
```

See [`RequestId`](/docs/developer-guide/plugins/sdk/hook-types#request-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`SessionKey`](/docs/developer-guide/plugins/sdk/hook-types#session-key), [`ClarifyQuestion`](/docs/developer-guide/plugins/sdk/hook-types#clarify-question).

## Inbound

A message arriving at the gateway, before admission.

`from hermes_sdk.hooks import Inbound`

```
Inbound(
    *,
    ingress_variant: Literal['messaging', 'producer', 'unknown'],
    source_view: Arguments,
    message_id: str | int | None = None,
    text: str,
    kind: str | None = None,
    media_descriptors: list[str] | None = None,
    reply_ref: str | int | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## InputJson

A JSON value a plugin may return. Also accepts tuples and read-only mappings.

`from hermes_sdk.hooks import InputJson`

```
InputJson: TypeAlias = bool | int | float | str | None | list['InputJson'] | tuple['InputJson', ...] | Mapping[str, 'InputJson']
```

## InterimMessage

Assistant text shown before the final reply.

`from hermes_sdk.hooks import InterimMessage`

```
InterimMessage(
    *,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    iteration: int,
    model: str | None = None,
    provider: str | None = None,
    surface: str | None = None,
    text: str,
    already_streamed: bool,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id).

## InterruptedCleanup

A `TurnEnded` from an interrupted exit that supplied no turn ID or exit reason.

`from hermes_sdk.hooks import InterruptedCleanup`

```
InterruptedCleanup(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    completed: bool | None = None,
    failed: bool | None = None,
    interrupted: bool | None = None,
    turn_exit_reason: str | None = None,
    reason: str | None = None,
    failure_class: str | None = None,
    failure_retryable: bool | None = None,
    failure_resets_at: int | float | None = None,
    failure_attempts: int | None = None,
    conversation_id: ConversationId | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id).

## InvalidResult

Invalid SDK result; never include the supplied value in diagnostics.

`from hermes_sdk.hooks import InvalidResult`

```
class InvalidResult(TypeError): ...
```

## Job

Fields shared by Kanban task events.

`from hermes_sdk.hooks import Job`

```
Job(
    *,
    profile_name: str,
    board: str | None = None,
    task_id: TaskId,
    assignee: str | None = None,
    run_id: int | None = None,
)
```

See [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id).

## Json

A JSON value in plain Python containers.

`from hermes_sdk.hooks import Json`

```
Json: TypeAlias = bool | int | float | str | None | list['Json'] | dict[str, 'Json']
```

## LoopStopped

A running turn that was interrupted.

`from hermes_sdk.hooks import LoopStopped`

```
LoopStopped(
    *,
    session_key: SessionKey,
    platform: str,
    reason: str,
    invalidation_reason: str,
)
```

See [`SessionKey`](/docs/developer-guide/plugins/sdk/hook-types#session-key).

## MemberId

Identifies one member of a Group Chat room.

`from hermes_sdk.hooks import MemberId`

```
MemberId = NewType('MemberId', str)
```

## ModifyArgs

Merge `patch` into the tool's arguments.

`from hermes_sdk.hooks import ModifyArgs`

```
ModifyArgs(patch: Mapping[str, InputJson])
```

See [`InputJson`](/docs/developer-guide/plugins/sdk/hook-types#input-json).

## Notice

Show `text` to the user when the session closes. It never becomes a model turn.

`from hermes_sdk.hooks import Notice`

```
Notice(text: str)
```

## OutputHook

A nonempty reply replaces the text seen by the next subscriber.

`from hermes_sdk.hooks import OutputHook`

```
OutputHook(
    name: str,
    event: type[_E_co],
    actions: tuple[type, ...] = (),
    phase: Literal['observe', 'transform', 'edit', 'decide'] = 'observe',
)
```

### OutputHook.snapshot

Build the typed event from the host's native hook payload.

```
OutputHook.snapshot(payload: dict[str, object]) -> _E_co
```

### OutputHook.restore

Rebuild a detached event after transport, preserving absence and empty IDs.

```
OutputHook.restore(data: dict[str, object]) -> _E_co
```

## PlatformEvent

A platform event other than a message, in a normalized form.

`from hermes_sdk.hooks import PlatformEvent`

```
PlatformEvent(
    *,
    platform: str,
    event_type: str,
    payload_view: Arguments,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## PluginId

Identifies an installed plugin.

`from hermes_sdk.hooks import PluginId`

```
PluginId = NewType('PluginId', str)
```

## Prompt

Fields shared by session prompt events. `prompt_id` is the ID that answers the prompt.

`from hermes_sdk.hooks import Prompt`

```
Prompt(
    *,
    session_id: SessionId,
    kind: str,
    prompt_id: str | int,
    execution_generation: str | int | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## PromptOpened

A prompt shown to a session's viewers, with secrets redacted.

`from hermes_sdk.hooks import PromptOpened`

```
PromptOpened(
    *,
    session_id: SessionId,
    kind: str,
    prompt_id: str | int,
    execution_generation: str | int | None = None,
    redacted_params: Arguments,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## PromptSettled

A prompt that is no longer open, and why.

`from hermes_sdk.hooks import PromptSettled`

```
PromptSettled(
    *,
    session_id: SessionId,
    kind: str,
    prompt_id: str | int,
    execution_generation: str | int | None = None,
    reason: str,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## ReplaceOutput

Replace the captured terminal output.

`from hermes_sdk.hooks import ReplaceOutput`

```
ReplaceOutput(text: str)
```

## ReplaceResult

Replace the tool result the model receives.

`from hermes_sdk.hooks import ReplaceResult`

```
ReplaceResult(text: str)
```

## RequestApproval

Ask the user to approve the tool call. `rule_key` sets what an "always" answer covers.

`from hermes_sdk.hooks import RequestApproval`

```
RequestApproval(message: str | None = None, rule_key: str | None = None)
```

## RequestId

Pairs an approval or input request with its outcome.

`from hermes_sdk.hooks import RequestId`

```
RequestId = NewType('RequestId', str)
```

## RewriteText

Replace the incoming message's text and continue.

`from hermes_sdk.hooks import RewriteText`

```
RewriteText(text: str)
```

## RoomActivity

One runtime event from a Group Chat member's turn.

`from hermes_sdk.hooks import RoomActivity`

```
RoomActivity(
    *,
    room_id: RoomId,
    thread_id: ThreadId,
    member_id: MemberId,
    turn_id: TurnId | None = None,
    task_id: TaskId | None = None,
    execution_generation: str | int | None = None,
    kind: str,
    seq: int | None = None,
    payload_view: Arguments,
)
```

See [`RoomId`](/docs/developer-guide/plugins/sdk/hook-types#room-id), [`ThreadId`](/docs/developer-guide/plugins/sdk/hook-types#thread-id), [`MemberId`](/docs/developer-guide/plugins/sdk/hook-types#member-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## RoomId

Identifies a Group Chat room.

`from hermes_sdk.hooks import RoomId`

```
RoomId = NewType('RoomId', str)
```

## SenderId

Identifies the user who sent the message, as the platform reports it.

`from hermes_sdk.hooks import SenderId`

```
SenderId = NewType('SenderId', str)
```

## SessionClosing

The conversation being torn down and why.

`from hermes_sdk.hooks import SessionClosing`

```
SessionClosing(
    *,
    session_id: SessionId | None = None,
    platform: str = '',
    reason: CloseReason | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`CloseReason`](/docs/developer-guide/plugins/sdk/hook-types#close-reason).

## SessionId

Identifies one stored session. Compaction can replace it.

`from hermes_sdk.hooks import SessionId`

```
SessionId = NewType('SessionId', str)
```

## SessionKey

Identifies the chat or client a session is routed to.

`from hermes_sdk.hooks import SessionKey`

```
SessionKey = NewType('SessionKey', str)
```

## SessionOpened

A session a client created or resumed.

`from hermes_sdk.hooks import SessionOpened`

```
SessionOpened(
    *,
    session_id: SessionId,
    platform: str,
    reason: Literal['create', 'resume'],
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## SessionReset

The old and new session IDs of a reset chat.

`from hermes_sdk.hooks import SessionReset`

```
SessionReset(
    *,
    session_id: SessionId | None = None,
    platform: str = '',
    reason: CloseReason | None = None,
    old_session_id: SessionId | None = None,
    new_session_id: SessionId | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`CloseReason`](/docs/developer-guide/plugins/sdk/hook-types#close-reason).

## SessionStarted

A new session's first turn.

`from hermes_sdk.hooks import SessionStarted`

```
SessionStarted(
    *,
    session_id: SessionId | None = None,
    model: str,
    platform: str,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## SessionsDeleted

The deleted or archived session and the IDs removed with it.

`from hermes_sdk.hooks import SessionsDeleted`

```
SessionsDeleted(
    *,
    session_id: SessionId,
    reason: str,
    profile: str | None = None,
    deleted_ids: list[str] | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## SkillChanged

A recorded change in one skill's usage.

`from hermes_sdk.hooks import SkillChanged`

```
SkillChanged(
    *,
    action: str,
    skill_name: str,
    provenance: Json,
    task_id: TaskId | None = None,
    session_id: SessionId | None = None,
    use_count: int | None = None,
    reused: bool | None = None,
    reuse_after_patch: bool | None = None,
)
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## Skip

Drop the incoming message without a reply or a turn.

`from hermes_sdk.hooks import Skip`

```
Skip(reason: str | None = None)
```

## SkipSkills

Skip automatic skill review without suppressing memory review.

`from hermes_sdk.hooks import SkipSkills`

```
SkipSkills()
```

## StaleClaim

A task reclaimed after its claim expired.

`from hermes_sdk.hooks import StaleClaim`

```
StaleClaim(
    *,
    profile_name: str,
    board: str | None = None,
    task_id: TaskId,
    assignee: str | None = None,
    run_id: int | None = None,
    worker_pid: int | None = None,
    heartbeat_stale: bool,
    retry_status: str | None = None,
)
```

See [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id).

## SteerDrained

Steer text the running turn just took in as a user row, before its next model request (`before_request`) or right after a tool batch (`after_tools`).

`from hermes_sdk.hooks import SteerDrained`

```
SteerDrained(
    *,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    platform: str | None = None,
    text: str,
    stage: Literal['before_request', 'after_tools'],
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id).

## Stream

Fields shared by streaming events.

`from hermes_sdk.hooks import Stream`

```
Stream(
    *,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    iteration: int,
    model: str | None = None,
    provider: str | None = None,
    surface: str | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id).

## StreamDelta

One piece of streamed text or reasoning.

`from hermes_sdk.hooks import StreamDelta`

```
StreamDelta(
    *,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    iteration: int,
    model: str | None = None,
    provider: str | None = None,
    surface: str | None = None,
    kind: Literal['text', 'reasoning'],
    delta: str,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id).

## StreamEnded

The full text of a streamed response, or the error that ended it.

`from hermes_sdk.hooks import StreamEnded`

```
StreamEnded(
    *,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    iteration: int,
    model: str | None = None,
    provider: str | None = None,
    surface: str | None = None,
    final_text: str,
    finished: bool,
    error: str | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id).

## StreamStarted

A streamed model response began.

`from hermes_sdk.hooks import StreamStarted`

```
StreamStarted(
    *,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    iteration: int,
    model: str | None = None,
    provider: str | None = None,
    surface: str | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id).

## SubagentId

Identifies one delegated child agent.

`from hermes_sdk.hooks import SubagentId`

```
SubagentId = NewType('SubagentId', str)
```

## TaskBlocked

A blocked task and the reason.

`from hermes_sdk.hooks import TaskBlocked`

```
TaskBlocked(
    *,
    profile_name: str,
    board: str | None = None,
    task_id: TaskId,
    assignee: str | None = None,
    run_id: int | None = None,
    reason: str | None = None,
)
```

See [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id).

## TaskClaimed

A task claimed by the dispatcher.

`from hermes_sdk.hooks import TaskClaimed`

```
TaskClaimed(
    *,
    profile_name: str,
    board: str | None = None,
    task_id: TaskId,
    assignee: str | None = None,
    run_id: int | None = None,
)
```

See [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id).

## TaskCompleted

A completed task and its summary.

`from hermes_sdk.hooks import TaskCompleted`

```
TaskCompleted(
    *,
    profile_name: str,
    board: str | None = None,
    task_id: TaskId,
    assignee: str | None = None,
    run_id: int | None = None,
    summary: str | None = None,
)
```

See [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id).

## TaskId

Identifies a unit of work: a tool's task, a room task or a Kanban task.

`from hermes_sdk.hooks import TaskId`

```
TaskId = NewType('TaskId', str)
```

## TaskUpdated

A changed task. `changed_fields` lists names only.

`from hermes_sdk.hooks import TaskUpdated`

```
TaskUpdated(
    *,
    profile_name: str,
    board: str | None = None,
    task_id: TaskId,
    assignee: str | None = None,
    run_id: int | None = None,
    changed_fields: list[str],
)
```

See [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id).

## TerminalOutput

Captured command output. `returncode` is `None` while a background process still runs.

`from hermes_sdk.hooks import TerminalOutput`

```
TerminalOutput(
    *,
    command: str,
    output: str,
    returncode: int | None = None,
    env_type: str | None = None,
    task_id: TaskId | None = None,
    tool_call_id: ToolCallId | None = None,
)
```

See [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id).

## ThreadId

Identifies a thread within a Group Chat room.

`from hermes_sdk.hooks import ThreadId`

```
ThreadId = NewType('ThreadId', str)
```

## ToolBlock

Refuse the tool call. The model receives `message`.

`from hermes_sdk.hooks import ToolBlock`

```
ToolBlock(message: str)
```

## ToolCallId

Identifies one tool call from the model.

`from hermes_sdk.hooks import ToolCallId`

```
ToolCallId = NewType('ToolCallId', str)
```

## ToolDecision

Answers accepted by `tool.before_call`.

`from hermes_sdk.hooks import ToolDecision`

```
ToolDecision: TypeAlias = ToolBlock | RequestApproval
```

See [`ToolBlock`](/docs/developer-guide/plugins/sdk/hook-types#tool-block), [`RequestApproval`](/docs/developer-guide/plugins/sdk/hook-types#request-approval).

## ToolFinished

A completed, failed or blocked tool call with its result.

`from hermes_sdk.hooks import ToolFinished`

```
ToolFinished(
    *,
    tool_name: str,
    args: Arguments,
    task_id: TaskId | None = None,
    session_id: SessionId | None = None,
    tool_call_id: ToolCallId | None = None,
    turn_id: TurnId | None = None,
    api_request_id: ApiRequestId | None = None,
    conversation_id: ConversationId | None = None,
    middleware_trace: list[Arguments] | None = None,
    result: Json,
    duration_ms: int | float | None = None,
    status: str | None = None,
    error_type: str | None = None,
    error_message: str | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## ToolProposed

A tool call the model asked for, before it runs.

`from hermes_sdk.hooks import ToolProposed`

```
ToolProposed(
    *,
    tool_name: str,
    args: Arguments,
    task_id: TaskId | None = None,
    session_id: SessionId | None = None,
    tool_call_id: ToolCallId | None = None,
    turn_id: TurnId | None = None,
    api_request_id: ApiRequestId | None = None,
    conversation_id: ConversationId | None = None,
    middleware_trace: list[Arguments] | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id).

## ToolResultReady

A tool result before it joins the conversation.

`from hermes_sdk.hooks import ToolResultReady`

```
ToolResultReady(
    *,
    tool_name: str,
    args: Arguments,
    task_id: TaskId | None = None,
    session_id: SessionId | None = None,
    tool_call_id: ToolCallId | None = None,
    turn_id: TurnId | None = None,
    api_request_id: ApiRequestId | None = None,
    conversation_id: ConversationId | None = None,
    result: Json,
    duration_ms: int | float | None = None,
    status: str | None = None,
    error_type: str | None = None,
    error_message: str | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## ToolStarted

A tool call that passed its checks and is about to run.

`from hermes_sdk.hooks import ToolStarted`

```
ToolStarted(
    *,
    tool_name: str,
    args: Arguments,
    task_id: TaskId | None = None,
    session_id: SessionId | None = None,
    tool_call_id: ToolCallId | None = None,
    turn_id: TurnId | None = None,
    api_request_id: ApiRequestId | None = None,
    conversation_id: ConversationId | None = None,
    middleware_trace: list[Arguments] | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id).

## TracedCall

A tool call with the middleware edits applied to it.

`from hermes_sdk.hooks import TracedCall`

```
TracedCall(
    *,
    tool_name: str,
    args: Arguments,
    task_id: TaskId | None = None,
    session_id: SessionId | None = None,
    tool_call_id: ToolCallId | None = None,
    turn_id: TurnId | None = None,
    api_request_id: ApiRequestId | None = None,
    conversation_id: ConversationId | None = None,
    middleware_trace: list[Arguments] | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id).

## Transcribing

A speech-to-text request about to run.

`from hermes_sdk.hooks import Transcribing`

```
Transcribing(
    *,
    provider: str,
    model: str | None = None,
    language: str | None = None,
    prompt: str | None = None,
    source: str | None = None,
)
```

## TranscriptionOverrides

Change the model, language or prompt of one transcription. `None` keeps the current value.

`from hermes_sdk.hooks import TranscriptionOverrides`

```
TranscriptionOverrides(model: str | None = None, language: str | None = None, prompt: str | None = None)
```

## Turn

Fields shared by turn events.

`from hermes_sdk.hooks import Turn`

```
Turn(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id).

## TurnAction

Answers accepted by `turn.before_start`.

`from hermes_sdk.hooks import TurnAction`

```
TurnAction: TypeAlias = BlockTurn | AddContext
```

See [`BlockTurn`](/docs/developer-guide/plugins/sdk/hook-types#block-turn), [`AddContext`](/docs/developer-guide/plugins/sdk/hook-types#add-context).

## TurnEnded

How a turn ended: completed, failed or interrupted.

`from hermes_sdk.hooks import TurnEnded`

```
TurnEnded(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    completed: bool | None = None,
    failed: bool | None = None,
    interrupted: bool | None = None,
    turn_exit_reason: str | None = None,
    reason: str | None = None,
    failure_class: str | None = None,
    failure_retryable: bool | None = None,
    failure_resets_at: int | float | None = None,
    failure_attempts: int | None = None,
    conversation_id: ConversationId | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id).

## TurnId

Identifies one turn within a session.

`from hermes_sdk.hooks import TurnId`

```
TurnId = NewType('TurnId', str)
```

## TurnInput

The user's message and history at the start of a turn.

`from hermes_sdk.hooks import TurnInput`

```
TurnInput(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    user_message: Json,
    conversation_history: list[Json],
    is_first_turn: bool,
    parent_session_id: SessionId | None = None,
    sender_id: SenderId | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json), [`SenderId`](/docs/developer-guide/plugins/sdk/hook-types#sender-id).

## TurnReply

The user's message and the assistant's final reply.

`from hermes_sdk.hooks import TurnReply`

```
TurnReply(
    *,
    session_id: SessionId | None = None,
    task_id: TaskId | None = None,
    turn_id: TurnId | None = None,
    model: str | None = None,
    platform: str | None = None,
    user_message: Json,
    assistant_response: str,
    conversation_history: list[Json],
    review_signals: Arguments | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## VerifyStop

A turn that edited files and is about to finish. `attempt` counts earlier continuations.

`from hermes_sdk.hooks import VerifyStop`

```
VerifyStop(
    *,
    session_id: SessionId | None = None,
    platform: str | None = None,
    model: str | None = None,
    coding: bool,
    attempt: int,
    final_response: str,
    changed_paths: list[str],
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## Wait

Fields shared by human input events. `kind` is `sudo`, `clarify` or `approval`; ignore kinds you do not handle.

`from hermes_sdk.hooks import Wait`

```
Wait(
    *,
    request_id: RequestId,
    kind: str,
    session_id: SessionId | None = None,
    session_key: SessionKey | None = None,
    platform: str | None = None,
    prompt: str,
    questions: list[ClarifyQuestion] | None = None,
)
```

See [`RequestId`](/docs/developer-guide/plugins/sdk/hook-types#request-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`SessionKey`](/docs/developer-guide/plugins/sdk/hook-types#session-key), [`ClarifyQuestion`](/docs/developer-guide/plugins/sdk/hook-types#clarify-question).

## WorkerExited

A worker whose process is gone, and what happens to its task.

`from hermes_sdk.hooks import WorkerExited`

```
WorkerExited(
    *,
    profile_name: str,
    board: str | None = None,
    task_id: TaskId,
    assignee: str | None = None,
    run_id: int | None = None,
    worker_pid: int | None = None,
    exit_kind: str,
    exit_code: int | None = None,
    outcome: str,
    retry_status: str | None = None,
)
```

See [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id).

## WorkerSpawned

A worker that started on a task.

`from hermes_sdk.hooks import WorkerSpawned`

```
WorkerSpawned(
    *,
    profile_name: str,
    board: str | None = None,
    task_id: TaskId,
    assignee: str | None = None,
    run_id: int | None = None,
    worker_pid: int | None = None,
)
```

See [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id).
