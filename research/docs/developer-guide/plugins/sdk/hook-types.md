# Hook events and results

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/hook-types

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

Every event except `ModelOutput` also has `present` and `empty_ids`. See [`Event`](/docs/developer-guide/plugins/sdk/hook-types#event).

## [ModelOutput](#model-output)Copy Anchor Link

The assistant reply before Hermes stores it for the turn.

`from hermes_sdk import ModelOutput` or `from hermes_sdk.hooks import ModelOutput`

Copy Text

```
ModelOutput(
    response_text: str,
    session_id: str,
    model: str,
    platform: str,
    turn_id: str | None,
)
```

## [AddContext](#add-context)Copy Anchor Link

Append `text` to this turn's user message. The system prompt stays unchanged.

`from hermes_sdk.hooks import AddContext`

Copy Text

```
AddContext(text: str)
```

## [Admitted](#admitted)Copy Anchor Link

An authorized message about to start an agent turn.

`from hermes_sdk.hooks import Admitted`

Copy Text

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

## [Allow](#allow)Copy Anchor Link

Let the incoming message through to the normal authorization checks.

`from hermes_sdk.hooks import Allow`

Copy Text

```
Allow()
```

## [ApiFailed](#api-failed)Copy Anchor Link

A failed model attempt with its error and retry state.

`from hermes_sdk.hooks import ApiFailed`

Copy Text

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

## [ApiReceived](#api-received)Copy Anchor Link

A model response with timing, usage and cost.

`from hermes_sdk.hooks import ApiReceived`

Copy Text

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
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`UsageCost`](/docs/developer-guide/plugins/sdk/models#usage-cost), [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## [ApiRequestId](#api-request-id)Copy Anchor Link

Identifies one model request within a turn.

`from hermes_sdk.hooks import ApiRequestId`

Copy Text

```
ApiRequestId = NewType('ApiRequestId', str)
```

## [ApiSending](#api-sending)Copy Anchor Link

A model request about to be sent. Prefer `request_preview`, which is sanitized, to the raw messages.

`from hermes_sdk.hooks import ApiSending`

Copy Text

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

## [Approval](#approval)Copy Anchor Link

Fields shared by approval events.

`from hermes_sdk.hooks import Approval`

Copy Text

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

## [ApprovalReported](#approval-reported)Copy Anchor Link

How an approval ended. `choice` holds the decision or a failure such as `timeout`.

`from hermes_sdk.hooks import ApprovalReported`

Copy Text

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

## [ApprovalRequested](#approval-requested)Copy Anchor Link

An approval Hermes is about to request.

`from hermes_sdk.hooks import ApprovalRequested`

Copy Text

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

## [Arguments](#arguments)Copy Anchor Link

A JSON object, such as a tool's arguments.

`from hermes_sdk.hooks import Arguments`

Copy Text

```
Arguments: TypeAlias = dict[str, Json]
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json).

## [Attempt](#attempt)Copy Anchor Link

A model attempt. Only local model routes expose a base URL, without query or fragment.

`from hermes_sdk.hooks import Attempt`

Copy Text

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

## [Aux](#aux)Copy Anchor Link

Fields shared by auxiliary model events. `aux_task` names the side task.

`from hermes_sdk.hooks import Aux`

Copy Text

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

## [AuxFinished](#aux-finished)Copy Anchor Link

An auxiliary model attempt that returned or raised.

`from hermes_sdk.hooks import AuxFinished`

Copy Text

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

## [AuxSending](#aux-sending)Copy Anchor Link

An auxiliary model request about to be sent.

`from hermes_sdk.hooks import AuxSending`

Copy Text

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

## [BackgroundReview](#background-review)Copy Anchor Link

An automatic review about to run, with its own model and the parent's.

`from hermes_sdk.hooks import BackgroundReview`

Copy Text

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

## [BlockTurn](#block-turn)Copy Anchor Link

End the turn before any model request and show `message` as the reply.

`from hermes_sdk.hooks import BlockTurn`

Copy Text

```
BlockTurn(message: str)
```

## [Call](#call)Copy Anchor Link

Fields shared by tool call events.

`from hermes_sdk.hooks import Call`

Copy Text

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

## [Child](#child)Copy Anchor Link

Fields shared by subagent events.

`from hermes_sdk.hooks import Child`

Copy Text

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

## [ChildFinished](#child-finished)Copy Anchor Link

A finished child agent's summary, status and tool calls.

`from hermes_sdk.hooks import ChildFinished`

Copy Text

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

## [ChildRequested](#child-requested)Copy Anchor Link

A child agent about to run its goal.

`from hermes_sdk.hooks import ChildRequested`

Copy Text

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

## [ClarifyQuestion](#clarify-question)Copy Anchor Link

One question of a clarify prompt as the person sees it, secrets redacted.

`from hermes_sdk.hooks import ClarifyQuestion`

Copy Text

```
class ClarifyQuestion(TypedDict):
    id: str
    question: str
    choices: list[str]
    multi_select: bool
```

## [Classification](#classification)Copy Anchor Link

Claim a failed model call and override how Hermes recovers. `None` keeps the default for a field.

`from hermes_sdk.hooks import Classification`

Copy Text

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

## [ClassifyFailure](#classify-failure)Copy Anchor Link

The parsed error of a failed model call. The message and body can contain unredacted provider data.

`from hermes_sdk.hooks import ClassifyFailure`

Copy Text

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

## [CloseReason](#close-reason)Copy Anchor Link

Why a session closed: the host process is exiting, the user started a new session, the host reclaimed an idle session, or the session closed for any other reason (a viewer closed it, a transport dropped, a resume replaced it).

`from hermes_sdk.hooks import CloseReason`

Copy Text

```
CloseReason: TypeAlias = Literal['shutdown', 'new_session', 'expired', 'closed']
```

## [CommandSeen](#command-seen)Copy Anchor Link

A recognized slash command and its raw arguments.

`from hermes_sdk.hooks import CommandSeen`

Copy Text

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

## [Compacted](#compacted)Copy Anchor Link

A committed compaction with its token counts, where known.

`from hermes_sdk.hooks import Compacted`

Copy Text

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

## [ContinueTurn](#continue-turn)Copy Anchor Link

Keep the turn going with `message` as its next instruction.

`from hermes_sdk.hooks import ContinueTurn`

Copy Text

```
ContinueTurn(message: str)
```

## [ConversationId](#conversation-id)Copy Anchor Link

The conversation's first session ID. It survives compaction and is shared with delegated children.

`from hermes_sdk.hooks import ConversationId`

Copy Text

```
ConversationId = NewType('ConversationId', str)
```

## [CuratorFinished](#curator-finished)Copy Anchor Link

A finished curator pass.

`from hermes_sdk.hooks import CuratorFinished`

Copy Text

```
CuratorFinished(*, dry_run: bool)
```

## [DispatchTick](#dispatch-tick)Copy Anchor Link

One dispatcher pass. `outcome` is `ok`, `idle` or `skipped_locked`.

`from hermes_sdk.hooks import DispatchTick`

Copy Text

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

## [Event](#event)Copy Anchor Link

Base of hook events other than `ModelOutput`.

`present` names the fields the host supplied, so an omitted field differs from a null one. `empty_ids` names the ID fields that arrived as empty strings and read as `None`.

`from hermes_sdk.hooks import Event`

Copy Text

```
Event(*, present: frozenset[str] = frozenset(), empty_ids: frozenset[str] = frozenset())
```

## [FailoverReason](#failover-reason)Copy Anchor Link

Why a model call failed. Hermes uses it to choose retry, compression, rotation or fallback.

`from hermes_sdk.hooks import FailoverReason`

Copy Text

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

## [GatewayAction](#gateway-action)Copy Anchor Link

Answers accepted by `gateway.before_dispatch`.

`from hermes_sdk.hooks import GatewayAction`

Copy Text

```
GatewayAction: TypeAlias = Skip | RewriteText | Allow
```

See [`Skip`](/docs/developer-guide/plugins/sdk/hook-types#skip), [`RewriteText`](/docs/developer-guide/plugins/sdk/hook-types#rewrite-text), [`Allow`](/docs/developer-guide/plugins/sdk/hook-types#allow).

## [Handled](#handled)Copy Anchor Link

Consume the message without an agent turn. `reply` is sent when it is not empty.

`from hermes_sdk.hooks import Handled`

Copy Text

```
Handled(reply: str | None = None)
```

## [Hook](#hook)Copy Anchor Link

A typed subscription target. The native hook name belongs in the published manifest.

`from hermes_sdk.hooks import Hook`

Copy Text

```
Hook(
    name: str,
    event: type[_E_co],
    actions: tuple[type, ...] = (),
    phase: Literal['observe', 'transform', 'edit', 'decide'] = 'observe',
)
```

### [Hook.snapshot](#hook-snapshot)Copy Anchor Link

Build the typed event from the host's native hook payload.

Copy Text

```
Hook.snapshot(payload: dict[str, object]) -> _E_co
```

### [Hook.restore](#hook-restore)Copy Anchor Link

Rebuild a detached event after transport, preserving absence and empty IDs.

Copy Text

```
Hook.restore(data: dict[str, object]) -> _E_co
```

## [HumanWaitEnded](#human-wait-ended)Copy Anchor Link

A finished wait and its `outcome`. Never carries what the person typed.

`from hermes_sdk.hooks import HumanWaitEnded`

Copy Text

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

## [HumanWaitStarted](#human-wait-started)Copy Anchor Link

A wait for a person that is about to begin.

`from hermes_sdk.hooks import HumanWaitStarted`

Copy Text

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

## [Inbound](#inbound)Copy Anchor Link

A message arriving at the gateway, before admission.

`from hermes_sdk.hooks import Inbound`

Copy Text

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

## [InputJson](#input-json)Copy Anchor Link

A JSON value a plugin may return. Also accepts tuples and read-only mappings.

`from hermes_sdk.hooks import InputJson`

Copy Text

```
InputJson: TypeAlias = bool | int | float | str | None | list['InputJson'] | tuple['InputJson', ...] | Mapping[str, 'InputJson']
```

## [InterimMessage](#interim-message)Copy Anchor Link

Assistant text shown before the final reply.

`from hermes_sdk.hooks import InterimMessage`

Copy Text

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

## [InterruptedCleanup](#interrupted-cleanup)Copy Anchor Link

A `TurnEnded` from an interrupted exit that supplied no turn ID or exit reason.

`from hermes_sdk.hooks import InterruptedCleanup`

Copy Text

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

## [InvalidResult](#invalid-result)Copy Anchor Link

Invalid SDK result; never include the supplied value in diagnostics.

`from hermes_sdk.hooks import InvalidResult`

Copy Text

```
class InvalidResult(TypeError): ...
```

## [Job](#job)Copy Anchor Link

Fields shared by Kanban task events.

`from hermes_sdk.hooks import Job`

Copy Text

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

## [Json](#json)Copy Anchor Link

A JSON value in plain Python containers.

`from hermes_sdk.hooks import Json`

Copy Text

```
Json: TypeAlias = bool | int | float | str | None | list['Json'] | dict[str, 'Json']
```

## [LoopStopped](#loop-stopped)Copy Anchor Link

A running turn that was interrupted.

`from hermes_sdk.hooks import LoopStopped`

Copy Text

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

## [MemberId](#member-id)Copy Anchor Link

Identifies one member of a Group Chat room.

`from hermes_sdk.hooks import MemberId`

Copy Text

```
MemberId = NewType('MemberId', str)
```

## [ModifyArgs](#modify-args)Copy Anchor Link

Merge `patch` into the tool's arguments.

`from hermes_sdk.hooks import ModifyArgs`

Copy Text

```
ModifyArgs(patch: Mapping[str, InputJson])
```

See [`InputJson`](/docs/developer-guide/plugins/sdk/hook-types#input-json).

## [Notice](#notice)Copy Anchor Link

Show `text` to the user when the session closes. It never becomes a model turn.

`from hermes_sdk.hooks import Notice`

Copy Text

```
Notice(text: str)
```

## [OutputHook](#output-hook)Copy Anchor Link

A nonempty reply replaces the text seen by the next subscriber.

`from hermes_sdk.hooks import OutputHook`

Copy Text

```
OutputHook(
    name: str,
    event: type[_E_co],
    actions: tuple[type, ...] = (),
    phase: Literal['observe', 'transform', 'edit', 'decide'] = 'observe',
)
```

### [OutputHook.snapshot](#output-hook-snapshot)Copy Anchor Link

Build the typed event from the host's native hook payload.

Copy Text

```
OutputHook.snapshot(payload: dict[str, object]) -> _E_co
```

### [OutputHook.restore](#output-hook-restore)Copy Anchor Link

Rebuild a detached event after transport, preserving absence and empty IDs.

Copy Text

```
OutputHook.restore(data: dict[str, object]) -> _E_co
```

## [PlatformEvent](#platform-event)Copy Anchor Link

A platform event other than a message, in a normalized form.

`from hermes_sdk.hooks import PlatformEvent`

Copy Text

```
PlatformEvent(
    *,
    platform: str,
    event_type: str,
    payload_view: Arguments,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments).

## [PluginId](#plugin-id)Copy Anchor Link

Identifies an installed plugin.

`from hermes_sdk.hooks import PluginId`

Copy Text

```
PluginId = NewType('PluginId', str)
```

## [Prompt](#prompt)Copy Anchor Link

Fields shared by session prompt events. `prompt_id` is the ID that answers the prompt.

`from hermes_sdk.hooks import Prompt`

Copy Text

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

## [PromptOpened](#prompt-opened)Copy Anchor Link

A prompt shown to a session's viewers, with secrets redacted.

`from hermes_sdk.hooks import PromptOpened`

Copy Text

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

## [PromptSettled](#prompt-settled)Copy Anchor Link

A prompt that is no longer open, and why.

`from hermes_sdk.hooks import PromptSettled`

Copy Text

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

## [ReplaceOutput](#replace-output)Copy Anchor Link

Replace the captured terminal output.

`from hermes_sdk.hooks import ReplaceOutput`

Copy Text

```
ReplaceOutput(text: str)
```

## [ReplaceResult](#replace-result)Copy Anchor Link

Replace the tool result the model receives.

`from hermes_sdk.hooks import ReplaceResult`

Copy Text

```
ReplaceResult(text: str)
```

## [RequestApproval](#request-approval)Copy Anchor Link

Ask the user to approve the tool call. `rule_key` sets what an "always" answer covers.

`from hermes_sdk.hooks import RequestApproval`

Copy Text

```
RequestApproval(message: str | None = None, rule_key: str | None = None)
```

## [RequestId](#request-id)Copy Anchor Link

Pairs an approval or input request with its outcome.

`from hermes_sdk.hooks import RequestId`

Copy Text

```
RequestId = NewType('RequestId', str)
```

## [RewriteText](#rewrite-text)Copy Anchor Link

Replace the incoming message's text and continue.

`from hermes_sdk.hooks import RewriteText`

Copy Text

```
RewriteText(text: str)
```

## [RoomActivity](#room-activity)Copy Anchor Link

One runtime event from a Group Chat member's turn.

`from hermes_sdk.hooks import RoomActivity`

Copy Text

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

## [RoomId](#room-id)Copy Anchor Link

Identifies a Group Chat room.

`from hermes_sdk.hooks import RoomId`

Copy Text

```
RoomId = NewType('RoomId', str)
```

## [SenderId](#sender-id)Copy Anchor Link

Identifies the user who sent the message, as the platform reports it.

`from hermes_sdk.hooks import SenderId`

Copy Text

```
SenderId = NewType('SenderId', str)
```

## [SessionClosing](#session-closing)Copy Anchor Link

The conversation being torn down and why.

`from hermes_sdk.hooks import SessionClosing`

Copy Text

```
SessionClosing(
    *,
    session_id: SessionId | None = None,
    platform: str = '',
    reason: CloseReason | None = None,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`CloseReason`](/docs/developer-guide/plugins/sdk/hook-types#close-reason).

## [SessionId](#session-id)Copy Anchor Link

Identifies one stored session. Compaction can replace it.

`from hermes_sdk.hooks import SessionId`

Copy Text

```
SessionId = NewType('SessionId', str)
```

## [SessionKey](#session-key)Copy Anchor Link

Identifies the chat or client a session is routed to.

`from hermes_sdk.hooks import SessionKey`

Copy Text

```
SessionKey = NewType('SessionKey', str)
```

## [SessionOpened](#session-opened)Copy Anchor Link

A session a client created or resumed.

`from hermes_sdk.hooks import SessionOpened`

Copy Text

```
SessionOpened(
    *,
    session_id: SessionId,
    platform: str,
    reason: Literal['create', 'resume'],
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## [SessionReset](#session-reset)Copy Anchor Link

The old and new session IDs of a reset chat.

`from hermes_sdk.hooks import SessionReset`

Copy Text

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

## [SessionStarted](#session-started)Copy Anchor Link

A new session's first turn.

`from hermes_sdk.hooks import SessionStarted`

Copy Text

```
SessionStarted(
    *,
    session_id: SessionId | None = None,
    model: str,
    platform: str,
)
```

See [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id).

## [SessionsDeleted](#sessions-deleted)Copy Anchor Link

The deleted or archived session and the IDs removed with it.

`from hermes_sdk.hooks import SessionsDeleted`

Copy Text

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

## [SkillChanged](#skill-changed)Copy Anchor Link

A recorded change in one skill's usage.

`from hermes_sdk.hooks import SkillChanged`

Copy Text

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

## [Skip](#skip)Copy Anchor Link

Drop the incoming message without a reply or a turn.

`from hermes_sdk.hooks import Skip`

Copy Text

```
Skip(reason: str | None = None)
```

## [SkipSkills](#skip-skills)Copy Anchor Link

Skip automatic skill review without suppressing memory review.

`from hermes_sdk.hooks import SkipSkills`

Copy Text

```
SkipSkills()
```

## [StaleClaim](#stale-claim)Copy Anchor Link

A task reclaimed after its claim expired.

`from hermes_sdk.hooks import StaleClaim`

Copy Text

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

## [SteerDrained](#steer-drained)Copy Anchor Link

Steer text the running turn just took in as a user row, before its next model request (`before_request`) or right after a tool batch (`after_tools`).

`from hermes_sdk.hooks import SteerDrained`

Copy Text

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

## [Stream](#stream)Copy Anchor Link

Fields shared by streaming events.

`from hermes_sdk.hooks import Stream`

Copy Text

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

## [StreamDelta](#stream-delta)Copy Anchor Link

One piece of streamed text or reasoning.

`from hermes_sdk.hooks import StreamDelta`

Copy Text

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

## [StreamEnded](#stream-ended)Copy Anchor Link

The full text of a streamed response, or the error that ended it.

`from hermes_sdk.hooks import StreamEnded`

Copy Text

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

## [StreamStarted](#stream-started)Copy Anchor Link

A streamed model response began.

`from hermes_sdk.hooks import StreamStarted`

Copy Text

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

## [SubagentId](#subagent-id)Copy Anchor Link

Identifies one delegated child agent.

`from hermes_sdk.hooks import SubagentId`

Copy Text

```
SubagentId = NewType('SubagentId', str)
```

## [TaskBlocked](#task-blocked)Copy Anchor Link

A blocked task and the reason.

`from hermes_sdk.hooks import TaskBlocked`

Copy Text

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

## [TaskClaimed](#task-claimed)Copy Anchor Link

A task claimed by the dispatcher.

`from hermes_sdk.hooks import TaskClaimed`

Copy Text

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

## [TaskCompleted](#task-completed)Copy Anchor Link

A completed task and its summary.

`from hermes_sdk.hooks import TaskCompleted`

Copy Text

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

## [TaskId](#task-id)Copy Anchor Link

Identifies a unit of work: a tool's task, a room task or a Kanban task.

`from hermes_sdk.hooks import TaskId`

Copy Text

```
TaskId = NewType('TaskId', str)
```

## [TaskUpdated](#task-updated)Copy Anchor Link

A changed task. `changed_fields` lists names only.

`from hermes_sdk.hooks import TaskUpdated`

Copy Text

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

## [TerminalOutput](#terminal-output)Copy Anchor Link

Captured command output. `returncode` is `None` while a background process still runs.

`from hermes_sdk.hooks import TerminalOutput`

Copy Text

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

## [ThreadId](#thread-id)Copy Anchor Link

Identifies a thread within a Group Chat room.

`from hermes_sdk.hooks import ThreadId`

Copy Text

```
ThreadId = NewType('ThreadId', str)
```

## [ToolBlock](#tool-block)Copy Anchor Link

Refuse the tool call. The model receives `message`.

`from hermes_sdk.hooks import ToolBlock`

Copy Text

```
ToolBlock(message: str)
```

## [ToolCallId](#tool-call-id)Copy Anchor Link

Identifies one tool call from the model.

`from hermes_sdk.hooks import ToolCallId`

Copy Text

```
ToolCallId = NewType('ToolCallId', str)
```

## [ToolDecision](#tool-decision)Copy Anchor Link

Answers accepted by `tool.before_call`.

`from hermes_sdk.hooks import ToolDecision`

Copy Text

```
ToolDecision: TypeAlias = ToolBlock | RequestApproval
```

See [`ToolBlock`](/docs/developer-guide/plugins/sdk/hook-types#tool-block), [`RequestApproval`](/docs/developer-guide/plugins/sdk/hook-types#request-approval).

## [ToolFinished](#tool-finished)Copy Anchor Link

A completed, failed or blocked tool call with its result.

`from hermes_sdk.hooks import ToolFinished`

Copy Text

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

## [ToolProposed](#tool-proposed)Copy Anchor Link

A tool call the model asked for, before it runs.

`from hermes_sdk.hooks import ToolProposed`

Copy Text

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

## [ToolResultReady](#tool-result-ready)Copy Anchor Link

A tool result before it joins the conversation.

`from hermes_sdk.hooks import ToolResultReady`

Copy Text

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

## [ToolStarted](#tool-started)Copy Anchor Link

A tool call that passed its checks and is about to run.

`from hermes_sdk.hooks import ToolStarted`

Copy Text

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

## [TracedCall](#traced-call)Copy Anchor Link

A tool call with the middleware edits applied to it.

`from hermes_sdk.hooks import TracedCall`

Copy Text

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

## [Transcribing](#transcribing)Copy Anchor Link

A speech-to-text request about to run.

`from hermes_sdk.hooks import Transcribing`

Copy Text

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

## [TranscriptionOverrides](#transcription-overrides)Copy Anchor Link

Change the model, language or prompt of one transcription. `None` keeps the current value.

`from hermes_sdk.hooks import TranscriptionOverrides`

Copy Text

```
TranscriptionOverrides(model: str | None = None, language: str | None = None, prompt: str | None = None)
```

## [Turn](#turn)Copy Anchor Link

Fields shared by turn events.

`from hermes_sdk.hooks import Turn`

Copy Text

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

## [TurnAction](#turn-action)Copy Anchor Link

Answers accepted by `turn.before_start`.

`from hermes_sdk.hooks import TurnAction`

Copy Text

```
TurnAction: TypeAlias = BlockTurn | AddContext
```

See [`BlockTurn`](/docs/developer-guide/plugins/sdk/hook-types#block-turn), [`AddContext`](/docs/developer-guide/plugins/sdk/hook-types#add-context).

## [TurnEnded](#turn-ended)Copy Anchor Link

How a turn ended: completed, failed or interrupted.

`from hermes_sdk.hooks import TurnEnded`

Copy Text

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

## [TurnId](#turn-id)Copy Anchor Link

Identifies one turn within a session.

`from hermes_sdk.hooks import TurnId`

Copy Text

```
TurnId = NewType('TurnId', str)
```

## [TurnInput](#turn-input)Copy Anchor Link

The user's message and history at the start of a turn.

`from hermes_sdk.hooks import TurnInput`

Copy Text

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

## [TurnReply](#turn-reply)Copy Anchor Link

The user's message and the assistant's final reply.

`from hermes_sdk.hooks import TurnReply`

Copy Text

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

## [VerifyStop](#verify-stop)Copy Anchor Link

A turn that edited files and is about to finish. `attempt` counts earlier continuations.

`from hermes_sdk.hooks import VerifyStop`

Copy Text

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

## [Wait](#wait)Copy Anchor Link

Fields shared by human input events. `kind` is `sudo`, `clarify` or `approval`; ignore kinds you do not handle.

`from hermes_sdk.hooks import Wait`

Copy Text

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

## [WorkerExited](#worker-exited)Copy Anchor Link

A worker whose process is gone, and what happens to its task.

`from hermes_sdk.hooks import WorkerExited`

Copy Text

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

## [WorkerSpawned](#worker-spawned)Copy Anchor Link

A worker that started on a task.

`from hermes_sdk.hooks import WorkerSpawned`

Copy Text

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

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/hook-types.md)
