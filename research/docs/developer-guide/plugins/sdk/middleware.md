# Middleware

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/middleware

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

Synchronous request rewrites and execution wrappers, in registration order.

Request handlers receive (ctx, event). Execution handlers also receive a single-use next\_call. Return its exact Forward to preserve even a provider-owned stream.

Every event except `ModelOutput` also has `present` and `empty_ids`. See [`Event`](/docs/developer-guide/plugins/sdk/hook-types#event).

## BlockRequest

Refuse this model request before any provider attempt, including fallback.

`from hermes_sdk.middleware import BlockRequest`

```
BlockRequest(message: str)
```

## DownstreamFailed

Execution failed. Hermes retains the original exception, not its wire copy.

`from hermes_sdk.middleware import DownstreamFailed`

```
class DownstreamFailed(Exception): ...
```

## Effort

Reasoning levels a request can ask for.

`from hermes_sdk.middleware import Effort`

```
Effort = Literal['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']
```

## EffortCarrier

The request field that holds the reasoning level.

`from hermes_sdk.middleware import EffortCarrier`

```
EffortCarrier = Literal['reasoning_effort', 'reasoning', 'output_config', 'extra_body.reasoning_effort', 'extra_body.reasoning']
```

## EffortEdit

Set or remove effort in one reasoning carrier. None removes the effort key.

Omit the carrier to follow the current request. Only nested reasoning supports enabled.

`from hermes_sdk.middleware import EffortEdit`

```
EffortEdit(effort: Effort | None, carrier: EffortCarrier | None = None, enabled: bool | None = None)
```

See [`Effort`](/docs/developer-guide/plugins/sdk/middleware#effort), [`EffortCarrier`](/docs/developer-guide/plugins/sdk/middleware#effort-carrier).

## Forward

Detached result view. Return this instance to forward the original object.

`from hermes_sdk.middleware import Forward`

```
Forward(value: Json | Unavailable, lossy: bool = False)
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json), [`Unavailable`](/docs/developer-guide/plugins/sdk/middleware#unavailable).

## Middleware

A typed registration target for Plugin.middleware.

`from hermes_sdk.middleware import Middleware`

```
Middleware(name: str, event: type[ToolRequest | ModelRequest], execution: bool)
```

See [`ToolRequest`](/docs/developer-guide/plugins/sdk/middleware#tool-request), [`ModelRequest`](/docs/developer-guide/plugins/sdk/middleware#model-request).

## MiddlewareContext

The plugin receiving this call and the session making it.

`from hermes_sdk.middleware import MiddlewareContext`

```
MiddlewareContext(plugin_id: str, session: SessionService, services: Services)
```

See [`SessionService`](/docs/developer-guide/plugins/sdk/services#session-service), [`Services`](/docs/developer-guide/plugins/sdk/services#services).

## ModelExecution

One physical model attempt, including the request rewrite trace.

`from hermes_sdk.middleware import ModelExecution`

```
ModelExecution(
    *,
    request: Arguments,
    original_request: Arguments,
    has_private_fields: bool = False,
    route_locality: Literal['loopback', 'private', 'remote'] | None = None,
    effort_carrier: EffortCarrier | None = None,
    effort: str | None = None,
    reasoning_enabled: bool | None = None,
    base_url: str | None = None,
    task_id: TaskId | None = None,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    api_request_id: ApiRequestId | None = None,
    platform: str | None = None,
    model: str | None = None,
    provider: str | None = None,
    api_mode: str | None = None,
    api_call_count: int | None = None,
    middleware_trace: list[Arguments] | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`EffortCarrier`](/docs/developer-guide/plugins/sdk/middleware#effort-carrier), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id).

## ModelRequest

Editable model fields only. Transport options and clients stay in Hermes.

`base_url` identifies a local model route, without credentials, query or fragment. Remote routes have no visible URL.

`from hermes_sdk.middleware import ModelRequest`

```
ModelRequest(
    *,
    request: Arguments,
    original_request: Arguments,
    has_private_fields: bool = False,
    route_locality: Literal['loopback', 'private', 'remote'] | None = None,
    effort_carrier: EffortCarrier | None = None,
    effort: str | None = None,
    reasoning_enabled: bool | None = None,
    base_url: str | None = None,
    task_id: TaskId | None = None,
    session_id: SessionId | None = None,
    turn_id: TurnId | None = None,
    api_request_id: ApiRequestId | None = None,
    platform: str | None = None,
    model: str | None = None,
    provider: str | None = None,
    api_mode: str | None = None,
    api_call_count: int | None = None,
    middleware_trace: list[Arguments] | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`EffortCarrier`](/docs/developer-guide/plugins/sdk/middleware#effort-carrier), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id).

## Next

Run the rest of this invocation once, optionally replacing visible inputs.

`from hermes_sdk.middleware import Next`

```
class Next(Protocol): ...
```

### Next.**call**

Continue the call. `None` keeps the current input; a mapping replaces every visible field.

```
Next.__call__(replacement: Mapping[str, InputJson] | None = None, /) -> Forward
```

See [`InputJson`](/docs/developer-guide/plugins/sdk/hook-types#input-json), [`Forward`](/docs/developer-guide/plugins/sdk/middleware#forward).

## ReplaceArgs

Replace the complete tool argument object before validation and approval.

`from hermes_sdk.middleware import ReplaceArgs`

```
ReplaceArgs(
    args: Mapping[str, InputJson],
    *,
    source: str | None = None,
    reason: str | None = None,
    name: str | None = None,
)
```

See [`InputJson`](/docs/developer-guide/plugins/sdk/hook-types#input-json).

## ReplaceRequest

Replace the visible model fields while retaining private transport options.

On a local model route, `extra_headers` may add `x-initiator` (`user` or `agent`), `x-hermes-request-id` (this API request ID), `x-<router>-client` (`hermes`) or `x-<router>-session-id` (this session ID). The plugin's own `x-<namespace>-client`, `-session`, `-turn` and `-request-id` tags may replace stale values when the new values match Hermes's current attribution. Other existing headers take precedence.

`from hermes_sdk.middleware import ReplaceRequest`

```
ReplaceRequest(
    request: Mapping[str, InputJson],
    reasoning: EffortEdit | None = None,
    *,
    source: str | None = None,
    reason: str | None = None,
    name: str | None = None,
)
```

See [`InputJson`](/docs/developer-guide/plugins/sdk/hook-types#input-json), [`EffortEdit`](/docs/developer-guide/plugins/sdk/middleware#effort-edit).

## Return

Substitute a tool result, with or without running the tool first.

`from hermes_sdk.middleware import Return`

```
Return(value: InputJson)
```

See [`InputJson`](/docs/developer-guide/plugins/sdk/hook-types#input-json).

## ToolExecution

A dispatch through the tool's authorization and execution chain.

`from hermes_sdk.middleware import ToolExecution`

```
ToolExecution(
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
    original_args: Arguments,
    route: str | None = None,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id).

## ToolRequest

Effective arguments before checks, alongside the model's original arguments.

`from hermes_sdk.middleware import ToolRequest`

```
ToolRequest(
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
    original_args: Arguments,
)
```

See [`Arguments`](/docs/developer-guide/plugins/sdk/hook-types#arguments), [`TaskId`](/docs/developer-guide/plugins/sdk/hook-types#task-id), [`SessionId`](/docs/developer-guide/plugins/sdk/hook-types#session-id), [`ToolCallId`](/docs/developer-guide/plugins/sdk/hook-types#tool-call-id), [`TurnId`](/docs/developer-guide/plugins/sdk/hook-types#turn-id), [`ApiRequestId`](/docs/developer-guide/plugins/sdk/hook-types#api-request-id), [`ConversationId`](/docs/developer-guide/plugins/sdk/hook-types#conversation-id).

## Unavailable

An opaque result can be forwarded but not inspected.

`from hermes_sdk.middleware import Unavailable`

```
Unavailable()
```

## llm\_execution

Wrap a model attempt and forward the provider-owned reply unchanged.

`from hermes_sdk.middleware import llm_execution`

Register with `@plugin.middleware(llm_execution)`.

```
llm_execution: Middleware[Callable[[MiddlewareContext, ModelExecution, Next], Forward]] = Middleware('llm_execution', ModelExecution, True)
```

See [`Middleware`](/docs/developer-guide/plugins/sdk/middleware#middleware), [`MiddlewareContext`](/docs/developer-guide/plugins/sdk/middleware#middleware-context), [`ModelExecution`](/docs/developer-guide/plugins/sdk/middleware#model-execution), [`Next`](/docs/developer-guide/plugins/sdk/middleware#next), [`Forward`](/docs/developer-guide/plugins/sdk/middleware#forward).

## llm\_request

Rewrite visible model inputs, block the request, or return None to abstain.

`from hermes_sdk.middleware import llm_request`

Register with `@plugin.middleware(llm_request)`.

```
llm_request: Middleware[Callable[[MiddlewareContext, ModelRequest], BlockRequest | ReplaceRequest | None]] = Middleware('llm_request', ModelRequest, False)
```

See [`Middleware`](/docs/developer-guide/plugins/sdk/middleware#middleware), [`MiddlewareContext`](/docs/developer-guide/plugins/sdk/middleware#middleware-context), [`ModelRequest`](/docs/developer-guide/plugins/sdk/middleware#model-request), [`BlockRequest`](/docs/developer-guide/plugins/sdk/middleware#block-request), [`ReplaceRequest`](/docs/developer-guide/plugins/sdk/middleware#replace-request).

## tool\_execution

Wrap or substitute a tool dispatch.

`from hermes_sdk.middleware import tool_execution`

Register with `@plugin.middleware(tool_execution)`.

```
tool_execution: Middleware[Callable[[MiddlewareContext, ToolExecution, Next], Forward | Return]] = Middleware('tool_execution', ToolExecution, True)
```

See [`Middleware`](/docs/developer-guide/plugins/sdk/middleware#middleware), [`MiddlewareContext`](/docs/developer-guide/plugins/sdk/middleware#middleware-context), [`ToolExecution`](/docs/developer-guide/plugins/sdk/middleware#tool-execution), [`Next`](/docs/developer-guide/plugins/sdk/middleware#next), [`Forward`](/docs/developer-guide/plugins/sdk/middleware#forward), [`Return`](/docs/developer-guide/plugins/sdk/middleware#return).

## tool\_request

Rewrite arguments before policy checks, or return None to abstain.

`from hermes_sdk.middleware import tool_request`

Register with `@plugin.middleware(tool_request)`.

```
tool_request: Middleware[Callable[[MiddlewareContext, ToolRequest], ReplaceArgs | None]] = Middleware('tool_request', ToolRequest, False)
```

See [`Middleware`](/docs/developer-guide/plugins/sdk/middleware#middleware), [`MiddlewareContext`](/docs/developer-guide/plugins/sdk/middleware#middleware-context), [`ToolRequest`](/docs/developer-guide/plugins/sdk/middleware#tool-request), [`ReplaceArgs`](/docs/developer-guide/plugins/sdk/middleware#replace-args).
