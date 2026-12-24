# Middleware

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/middleware

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

Synchronous request rewrites and execution wrappers, in registration order.

Request handlers receive (ctx, event). Execution handlers also receive a single-use next\_call. Return its exact Forward to preserve even a provider-owned stream.

Every event except `ModelOutput` also has `present` and `empty_ids`. See [`Event`](/docs/developer-guide/plugins/sdk/hook-types#event).

## [BlockRequest](#block-request)Copy Anchor Link

Refuse this model request before any provider attempt, including fallback.

`from hermes_sdk.middleware import BlockRequest`

Copy Text

```
BlockRequest(message: str)
```

## [DownstreamFailed](#downstream-failed)Copy Anchor Link

Execution failed. Hermes retains the original exception, not its wire copy.

`from hermes_sdk.middleware import DownstreamFailed`

Copy Text

```
class DownstreamFailed(Exception): ...
```

## [Effort](#effort)Copy Anchor Link

Reasoning levels a request can ask for.

`from hermes_sdk.middleware import Effort`

Copy Text

```
Effort = Literal['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']
```

## [EffortCarrier](#effort-carrier)Copy Anchor Link

The request field that holds the reasoning level.

`from hermes_sdk.middleware import EffortCarrier`

Copy Text

```
EffortCarrier = Literal['reasoning_effort', 'reasoning', 'output_config', 'extra_body.reasoning_effort', 'extra_body.reasoning']
```

## [EffortEdit](#effort-edit)Copy Anchor Link

Set or remove effort in one reasoning carrier. None removes the effort key.

Omit the carrier to follow the current request. Only nested reasoning supports enabled.

`from hermes_sdk.middleware import EffortEdit`

Copy Text

```
EffortEdit(effort: Effort | None, carrier: EffortCarrier | None = None, enabled: bool | None = None)
```

See [`Effort`](/docs/developer-guide/plugins/sdk/middleware#effort), [`EffortCarrier`](/docs/developer-guide/plugins/sdk/middleware#effort-carrier).

## [Forward](#forward)Copy Anchor Link

Detached result view. Return this instance to forward the original object.

`from hermes_sdk.middleware import Forward`

Copy Text

```
Forward(value: Json | Unavailable, lossy: bool = False)
```

See [`Json`](/docs/developer-guide/plugins/sdk/hook-types#json), [`Unavailable`](/docs/developer-guide/plugins/sdk/middleware#unavailable).

## [Middleware](#middleware)Copy Anchor Link

A typed registration target for Plugin.middleware.

`from hermes_sdk.middleware import Middleware`

Copy Text

```
Middleware(name: str, event: type[ToolRequest | ModelRequest], execution: bool)
```

See [`ToolRequest`](/docs/developer-guide/plugins/sdk/middleware#tool-request), [`ModelRequest`](/docs/developer-guide/plugins/sdk/middleware#model-request).

## [MiddlewareContext](#middleware-context)Copy Anchor Link

The plugin receiving this call and the session making it.

`from hermes_sdk.middleware import MiddlewareContext`

Copy Text

```
MiddlewareContext(plugin_id: str, session: SessionService, services: Services)
```

See [`SessionService`](/docs/developer-guide/plugins/sdk/services#session-service), [`Services`](/docs/developer-guide/plugins/sdk/services#services).

## [ModelExecution](#model-execution)Copy Anchor Link

One physical model attempt, including the request rewrite trace.

`from hermes_sdk.middleware import ModelExecution`

Copy Text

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

## [ModelRequest](#model-request)Copy Anchor Link

Editable model fields only. Transport options and clients stay in Hermes.

`base_url` identifies a local model route, without credentials, query or fragment. Remote routes have no visible URL.

`from hermes_sdk.middleware import ModelRequest`

Copy Text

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

## [Next](#next)Copy Anchor Link

Run the rest of this invocation once, optionally replacing visible inputs.

`from hermes_sdk.middleware import Next`

Copy Text

```
class Next(Protocol): ...
```

### [Next.**call**](#next-call)Copy Anchor Link

Continue the call. `None` keeps the current input; a mapping replaces every visible field.

Copy Text

```
Next.__call__(replacement: Mapping[str, InputJson] | None = None, /) -> Forward
```

See [`InputJson`](/docs/developer-guide/plugins/sdk/hook-types#input-json), [`Forward`](/docs/developer-guide/plugins/sdk/middleware#forward).

## [ReplaceArgs](#replace-args)Copy Anchor Link

Replace the complete tool argument object before validation and approval.

`from hermes_sdk.middleware import ReplaceArgs`

Copy Text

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

## [ReplaceRequest](#replace-request)Copy Anchor Link

Replace the visible model fields while retaining private transport options.

On a local model route, `extra_headers` may add `x-initiator` (`user` or `agent`), `x-hermes-request-id` (this API request ID), `x-<router>-client` (`hermes`) or `x-<router>-session-id` (this session ID). The plugin's own `x-<namespace>-client`, `-session`, `-turn` and `-request-id` tags may replace stale values when the new values match Hermes's current attribution. Other existing headers take precedence.

`from hermes_sdk.middleware import ReplaceRequest`

Copy Text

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

## [Return](#return)Copy Anchor Link

Substitute a tool result, with or without running the tool first.

`from hermes_sdk.middleware import Return`

Copy Text

```
Return(value: InputJson)
```

See [`InputJson`](/docs/developer-guide/plugins/sdk/hook-types#input-json).

## [ToolExecution](#tool-execution)Copy Anchor Link

A dispatch through the tool's authorization and execution chain.

`from hermes_sdk.middleware import ToolExecution`

Copy Text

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

## [ToolRequest](#tool-request)Copy Anchor Link

Effective arguments before checks, alongside the model's original arguments.

`from hermes_sdk.middleware import ToolRequest`

Copy Text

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

## [Unavailable](#unavailable)Copy Anchor Link

An opaque result can be forwarded but not inspected.

`from hermes_sdk.middleware import Unavailable`

Copy Text

```
Unavailable()
```

## [llm\_execution](#llm_execution)Copy Anchor Link

Wrap a model attempt and forward the provider-owned reply unchanged.

`from hermes_sdk.middleware import llm_execution`

Register with `@plugin.middleware(llm_execution)`.

Copy Text

```
llm_execution: Middleware[Callable[[MiddlewareContext, ModelExecution, Next], Forward]] = Middleware('llm_execution', ModelExecution, True)
```

See [`Middleware`](/docs/developer-guide/plugins/sdk/middleware#middleware), [`MiddlewareContext`](/docs/developer-guide/plugins/sdk/middleware#middleware-context), [`ModelExecution`](/docs/developer-guide/plugins/sdk/middleware#model-execution), [`Next`](/docs/developer-guide/plugins/sdk/middleware#next), [`Forward`](/docs/developer-guide/plugins/sdk/middleware#forward).

## [llm\_request](#llm_request)Copy Anchor Link

Rewrite visible model inputs, block the request, or return None to abstain.

`from hermes_sdk.middleware import llm_request`

Register with `@plugin.middleware(llm_request)`.

Copy Text

```
llm_request: Middleware[Callable[[MiddlewareContext, ModelRequest], BlockRequest | ReplaceRequest | None]] = Middleware('llm_request', ModelRequest, False)
```

See [`Middleware`](/docs/developer-guide/plugins/sdk/middleware#middleware), [`MiddlewareContext`](/docs/developer-guide/plugins/sdk/middleware#middleware-context), [`ModelRequest`](/docs/developer-guide/plugins/sdk/middleware#model-request), [`BlockRequest`](/docs/developer-guide/plugins/sdk/middleware#block-request), [`ReplaceRequest`](/docs/developer-guide/plugins/sdk/middleware#replace-request).

## [tool\_execution](#tool_execution)Copy Anchor Link

Wrap or substitute a tool dispatch.

`from hermes_sdk.middleware import tool_execution`

Register with `@plugin.middleware(tool_execution)`.

Copy Text

```
tool_execution: Middleware[Callable[[MiddlewareContext, ToolExecution, Next], Forward | Return]] = Middleware('tool_execution', ToolExecution, True)
```

See [`Middleware`](/docs/developer-guide/plugins/sdk/middleware#middleware), [`MiddlewareContext`](/docs/developer-guide/plugins/sdk/middleware#middleware-context), [`ToolExecution`](/docs/developer-guide/plugins/sdk/middleware#tool-execution), [`Next`](/docs/developer-guide/plugins/sdk/middleware#next), [`Forward`](/docs/developer-guide/plugins/sdk/middleware#forward), [`Return`](/docs/developer-guide/plugins/sdk/middleware#return).

## [tool\_request](#tool_request)Copy Anchor Link

Rewrite arguments before policy checks, or return None to abstain.

`from hermes_sdk.middleware import tool_request`

Register with `@plugin.middleware(tool_request)`.

Copy Text

```
tool_request: Middleware[Callable[[MiddlewareContext, ToolRequest], ReplaceArgs | None]] = Middleware('tool_request', ToolRequest, False)
```

See [`Middleware`](/docs/developer-guide/plugins/sdk/middleware#middleware), [`MiddlewareContext`](/docs/developer-guide/plugins/sdk/middleware#middleware-context), [`ToolRequest`](/docs/developer-guide/plugins/sdk/middleware#tool-request), [`ReplaceArgs`](/docs/developer-guide/plugins/sdk/middleware#replace-args).

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/middleware.md)
