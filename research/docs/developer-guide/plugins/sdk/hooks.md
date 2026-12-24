# Hook targets

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/hooks

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

The first argument to `Hook` or `OutputHook` is the name in `provides_hooks`. The handler signature shows the event and the allowed results. `None` means no change.

## [approval](#approval)Copy Anchor Link

Approval prompts and their outcomes.

`from hermes_sdk import approval` or `from hermes_sdk.hooks import approval`

### [approval.requested](#approval-requested)Copy Anchor Link

Fires before Hermes asks for an approval decision, including smart decisions made without a person.

Subscribe with `@plugin.on(approval.requested)`.

Copy Text

```
approval.requested: Hook[ApprovalRequested, None] = Hook('pre_approval_request', ApprovalRequested)
handler(ctx: HookContext, event: ApprovalRequested) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ApprovalRequested`](/docs/developer-guide/plugins/sdk/hook-types#approval-requested), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [approval.resolved](#approval-resolved)Copy Anchor Link

Fires after an approval is decided, times out, is withdrawn or cannot be delivered.

Subscribe with `@plugin.on(approval.resolved)`.

Copy Text

```
approval.resolved: Hook[ApprovalReported, None] = Hook('post_approval_response', ApprovalReported)
handler(ctx: HookContext, event: ApprovalReported) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ApprovalReported`](/docs/developer-guide/plugins/sdk/hook-types#approval-reported), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [command](#command)Copy Anchor Link

Slash commands.

`from hermes_sdk import command` or `from hermes_sdk.hooks import command`

### [command.before\_dispatch](#command-before_dispatch)Copy Anchor Link

Fires before the handler of a recognized slash command runs. Commands that act on a running gateway turn, such as `/stop`, are not reported.

Subscribe with `@plugin.on(command.before_dispatch)`.

Copy Text

```
command.before_dispatch: Hook[CommandSeen, None] = Hook('pre_command', CommandSeen)
handler(ctx: HookContext, event: CommandSeen) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`CommandSeen`](/docs/developer-guide/plugins/sdk/hook-types#command-seen), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [curator](#curator)Copy Anchor Link

Skill curator runs.

`from hermes_sdk import curator` or `from hermes_sdk.hooks import curator`

### [curator.finished](#curator-finished)Copy Anchor Link

Fires after a curator pass writes its report.

Subscribe with `@plugin.on(curator.finished)`.

Copy Text

```
curator.finished: Hook[CuratorFinished, None] = Hook('post_curator_run', CuratorFinished)
handler(ctx: HookContext, event: CuratorFinished) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`CuratorFinished`](/docs/developer-guide/plugins/sdk/hook-types#curator-finished), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [gateway](#gateway)Copy Anchor Link

Messages and events from messaging platforms.

`from hermes_sdk import gateway` or `from hermes_sdk.hooks import gateway`

### [gateway.admitted](#gateway-admitted)Copy Anchor Link

Fires once per authorized message before its agent turn. Return `Handled` to skip the turn.

Subscribe with `@plugin.on(gateway.admitted)`.

Copy Text

```
gateway.admitted: Hook[Admitted, Handled | None] = Hook('post_gateway_admission', Admitted, (Handled,))
handler(ctx: HookContext, event: Admitted) -> Handled | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`Admitted`](/docs/developer-guide/plugins/sdk/hook-types#admitted), [`Handled`](/docs/developer-guide/plugins/sdk/hook-types#handled), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [gateway.before\_dispatch](#gateway-before_dispatch)Copy Anchor Link

Fires once per incoming message before it is admitted. Return `Skip`, `RewriteText` or `Allow`.

Subscribe with `@plugin.on(gateway.before_dispatch)`.

Copy Text

```
gateway.before_dispatch: Hook[Inbound, GatewayAction | None] = Hook('pre_gateway_dispatch', Inbound, (Skip, RewriteText, Allow))
handler(ctx: HookContext, event: Inbound) -> Skip | RewriteText | Allow | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`Inbound`](/docs/developer-guide/plugins/sdk/hook-types#inbound), [`GatewayAction`](/docs/developer-guide/plugins/sdk/hook-types#gateway-action), [`Skip`](/docs/developer-guide/plugins/sdk/hook-types#skip), [`RewriteText`](/docs/developer-guide/plugins/sdk/hook-types#rewrite-text), [`Allow`](/docs/developer-guide/plugins/sdk/hook-types#allow), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [gateway.platform\_event](#gateway-platform_event)Copy Anchor Link

Fires for an authorized platform event other than a message, such as a reaction or an edit.

Subscribe with `@plugin.on(gateway.platform_event)`.

Copy Text

```
gateway.platform_event: Hook[PlatformEvent, None] = Hook('gateway_platform_event', PlatformEvent)
handler(ctx: HookContext, event: PlatformEvent) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`PlatformEvent`](/docs/developer-guide/plugins/sdk/hook-types#platform-event), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [gateway.room.member\_activity](#gateway-room-member_activity)Copy Anchor Link

Fires for tool, approval, text and error activity while a Group Chat member's turn runs.

Subscribe with `@plugin.on(gateway.room.member_activity)`.

Copy Text

```
gateway.room.member_activity: Hook[RoomActivity, None] = Hook('on_room_member_activity', RoomActivity)
handler(ctx: HookContext, event: RoomActivity) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`RoomActivity`](/docs/developer-guide/plugins/sdk/hook-types#room-activity), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [input](#input)Copy Anchor Link

Waits for a person to type or choose something.

`from hermes_sdk import input` or `from hermes_sdk.hooks import input`

### [input.requested](#input-requested)Copy Anchor Link

Fires before Hermes blocks on a person: a sudo password, a clarify question or an approval.

Subscribe with `@plugin.on(input.requested)`.

Copy Text

```
input.requested: Hook[HumanWaitStarted, None] = Hook('on_human_input_request', HumanWaitStarted)
handler(ctx: HookContext, event: HumanWaitStarted) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`HumanWaitStarted`](/docs/developer-guide/plugins/sdk/hook-types#human-wait-started), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [input.resolved](#input-resolved)Copy Anchor Link

Fires once when that wait ends, with the same `request_id` and its `outcome`.

Subscribe with `@plugin.on(input.resolved)`.

Copy Text

```
input.resolved: Hook[HumanWaitEnded, None] = Hook('on_human_input_resolved', HumanWaitEnded)
handler(ctx: HookContext, event: HumanWaitEnded) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`HumanWaitEnded`](/docs/developer-guide/plugins/sdk/hook-types#human-wait-ended), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [kanban](#kanban)Copy Anchor Link

Kanban dispatch, tasks and workers.

`from hermes_sdk import kanban` or `from hermes_sdk.hooks import kanban`

### [kanban.dispatch.tick](#kanban-dispatch-tick)Copy Anchor Link

Fires once per dispatcher tick after the dispatch lock is released, including idle ticks.

Subscribe with `@plugin.on(kanban.dispatch.tick)`.

Copy Text

```
kanban.dispatch.tick: Hook[DispatchTick, None] = Hook('on_kanban_dispatch_tick', DispatchTick)
handler(ctx: HookContext, event: DispatchTick) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`DispatchTick`](/docs/developer-guide/plugins/sdk/hook-types#dispatch-tick), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [kanban.task.blocked](#kanban-task-blocked)Copy Anchor Link

Fires after a task is committed as blocked.

Subscribe with `@plugin.on(kanban.task.blocked)`.

Copy Text

```
kanban.task.blocked: Hook[TaskBlocked, None] = Hook('kanban_task_blocked', TaskBlocked)
handler(ctx: HookContext, event: TaskBlocked) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`TaskBlocked`](/docs/developer-guide/plugins/sdk/hook-types#task-blocked), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [kanban.task.claimed](#kanban-task-claimed)Copy Anchor Link

Fires in the dispatcher after a claim commits and before the worker starts.

Subscribe with `@plugin.on(kanban.task.claimed)`.

Copy Text

```
kanban.task.claimed: Hook[TaskClaimed, None] = Hook('kanban_task_claimed', TaskClaimed)
handler(ctx: HookContext, event: TaskClaimed) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`TaskClaimed`](/docs/developer-guide/plugins/sdk/hook-types#task-claimed), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [kanban.task.completed](#kanban-task-completed)Copy Anchor Link

Fires after a task completes, usually in the worker process.

Subscribe with `@plugin.on(kanban.task.completed)`.

Copy Text

```
kanban.task.completed: Hook[TaskCompleted, None] = Hook('kanban_task_completed', TaskCompleted)
handler(ctx: HookContext, event: TaskCompleted) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`TaskCompleted`](/docs/developer-guide/plugins/sdk/hook-types#task-completed), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [kanban.task.updated](#kanban-task-updated)Copy Anchor Link

Fires after a task field changes outside claim, complete and block. Carries field names, not values.

Subscribe with `@plugin.on(kanban.task.updated)`.

Copy Text

```
kanban.task.updated: Hook[TaskUpdated, None] = Hook('on_kanban_task_updated', TaskUpdated)
handler(ctx: HookContext, event: TaskUpdated) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`TaskUpdated`](/docs/developer-guide/plugins/sdk/hook-types#task-updated), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [kanban.worker.claim\_reclaimed](#kanban-worker-claim_reclaimed)Copy Anchor Link

Fires after the dispatcher reclaims a task whose claim expired.

Subscribe with `@plugin.on(kanban.worker.claim_reclaimed)`.

Copy Text

```
kanban.worker.claim_reclaimed: Hook[StaleClaim, None] = Hook('on_kanban_worker_stale_claim', StaleClaim)
handler(ctx: HookContext, event: StaleClaim) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`StaleClaim`](/docs/developer-guide/plugins/sdk/hook-types#stale-claim), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [kanban.worker.exited](#kanban-worker-exited)Copy Anchor Link

Fires after the dispatcher reclaims a task whose worker process is gone.

Subscribe with `@plugin.on(kanban.worker.exited)`.

Copy Text

```
kanban.worker.exited: Hook[WorkerExited, None] = Hook('on_kanban_worker_exited', WorkerExited)
handler(ctx: HookContext, event: WorkerExited) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`WorkerExited`](/docs/developer-guide/plugins/sdk/hook-types#worker-exited), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [kanban.worker.spawned](#kanban-worker-spawned)Copy Anchor Link

Fires after a worker starts and its process ID is saved. Keep the handler fast: it runs under the dispatch lock.

Subscribe with `@plugin.on(kanban.worker.spawned)`.

Copy Text

```
kanban.worker.spawned: Hook[WorkerSpawned, None] = Hook('on_kanban_worker_spawned', WorkerSpawned)
handler(ctx: HookContext, event: WorkerSpawned) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`WorkerSpawned`](/docs/developer-guide/plugins/sdk/hook-types#worker-spawned), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [model](#model)Copy Anchor Link

Model requests, errors and replies.

`from hermes_sdk import model` or `from hermes_sdk.hooks import model`

### [model.classify\_error](#model-classify_error)Copy Anchor Link

Fires once per failed model call before Hermes classifies it. The first valid `Classification` wins.

Subscribe with `@plugin.on(model.classify_error)`.

Copy Text

```
model.classify_error: Hook[ClassifyFailure, Classification | None] = Hook('transform_api_error_classification', ClassifyFailure, (Classification,))
handler(ctx: HookContext, event: ClassifyFailure) -> Classification | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ClassifyFailure`](/docs/developer-guide/plugins/sdk/hook-types#classify-failure), [`Classification`](/docs/developer-guide/plugins/sdk/hook-types#classification), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [model.output](#model-output)Copy Anchor Link

Fires once per turn with the final reply, before Hermes stores it. Return text to replace it; pass `hold_stream=True` to rewrite before delivery.

Subscribe with `@plugin.on(model.output)`.

Copy Text

```
model.output = OutputHook('transform_llm_output', ModelOutput, (str,), 'transform')
handler(ctx: HookContext, event: ModelOutput) -> str | None
```

See [`OutputHook`](/docs/developer-guide/plugins/sdk/hook-types#output-hook), [`ModelOutput`](/docs/developer-guide/plugins/sdk/hook-types#model-output), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [model.auxiliary.finished](#model-auxiliary-finished)Copy Anchor Link

Fires when an auxiliary model attempt returns or raises.

Subscribe with `@plugin.on(model.auxiliary.finished)`.

Copy Text

```
model.auxiliary.finished: Hook[AuxFinished, None] = Hook('post_auxiliary_call', AuxFinished)
handler(ctx: HookContext, event: AuxFinished) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`AuxFinished`](/docs/developer-guide/plugins/sdk/hook-types#aux-finished), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [model.auxiliary.started](#model-auxiliary-started)Copy Anchor Link

Fires before each attempt of a side-task model call, such as titling, compression or vision.

Subscribe with `@plugin.on(model.auxiliary.started)`.

Copy Text

```
model.auxiliary.started: Hook[AuxSending, None] = Hook('pre_auxiliary_call', AuxSending)
handler(ctx: HookContext, event: AuxSending) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`AuxSending`](/docs/developer-guide/plugins/sdk/hook-types#aux-sending), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [model.request.failed](#model-request-failed)Copy Anchor Link

Fires when a provider attempt in the main turn fails.

Subscribe with `@plugin.on(model.request.failed)`.

Copy Text

```
model.request.failed: Hook[ApiFailed, None] = Hook('api_request_error', ApiFailed)
handler(ctx: HookContext, event: ApiFailed) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ApiFailed`](/docs/developer-guide/plugins/sdk/hook-types#api-failed), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [model.request.finished](#model-request-finished)Copy Anchor Link

Fires after a provider response in the main turn is received and normalized.

Subscribe with `@plugin.on(model.request.finished)`.

Copy Text

```
model.request.finished: Hook[ApiReceived, None] = Hook('post_api_request', ApiReceived)
handler(ctx: HookContext, event: ApiReceived) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ApiReceived`](/docs/developer-guide/plugins/sdk/hook-types#api-received), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [model.request.started](#model-request-started)Copy Anchor Link

Fires before each provider attempt in the main turn. A turn that calls tools makes several.

Subscribe with `@plugin.on(model.request.started)`.

Copy Text

```
model.request.started: Hook[ApiSending, None] = Hook('pre_api_request', ApiSending)
handler(ctx: HookContext, event: ApiSending) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ApiSending`](/docs/developer-guide/plugins/sdk/hook-types#api-sending), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [review](#review)Copy Anchor Link

Automatic memory and skill reviews.

`from hermes_sdk import review` or `from hermes_sdk.hooks import review`

### [review.before\_start](#review-before_start)Copy Anchor Link

Fires before an automatic background review sends its first request. Return `SkipSkills` to drop its skill work.

Subscribe with `@plugin.on(review.before_start)`.

Copy Text

```
review.before_start: Hook[BackgroundReview, SkipSkills | None] = Hook('pre_background_review', BackgroundReview, (SkipSkills,))
handler(ctx: HookContext, event: BackgroundReview) -> SkipSkills | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`BackgroundReview`](/docs/developer-guide/plugins/sdk/hook-types#background-review), [`SkipSkills`](/docs/developer-guide/plugins/sdk/hook-types#skip-skills), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [session](#session)Copy Anchor Link

Conversation lifecycle.

`from hermes_sdk import session` or `from hermes_sdk.hooks import session`

### [session.close](#session-close)Copy Anchor Link

Fires when Hermes tears down a whole conversation. Return `Notice` to show the user a message.

Subscribe with `@plugin.on(session.close)`.

Copy Text

```
session.close: Hook[SessionClosing, Notice | None] = Hook('on_session_finalize', SessionClosing, (Notice,))
handler(ctx: HookContext, event: SessionClosing) -> Notice | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`SessionClosing`](/docs/developer-guide/plugins/sdk/hook-types#session-closing), [`Notice`](/docs/developer-guide/plugins/sdk/hook-types#notice), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [session.compacted](#session-compacted)Copy Anchor Link

Fires once after each committed compaction.

Subscribe with `@plugin.on(session.compacted)`.

Copy Text

```
session.compacted: Hook[Compacted, None] = Hook('post_compaction', Compacted)
handler(ctx: HookContext, event: Compacted) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`Compacted`](/docs/developer-guide/plugins/sdk/hook-types#compacted), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [session.deleted](#session-deleted)Copy Anchor Link

Fires after a session is deleted or deliberately archived.

Subscribe with `@plugin.on(session.deleted)`.

Copy Text

```
session.deleted: Hook[SessionsDeleted, None] = Hook('on_session_delete', SessionsDeleted)
handler(ctx: HookContext, event: SessionsDeleted) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`SessionsDeleted`](/docs/developer-guide/plugins/sdk/hook-types#sessions-deleted), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [session.opened](#session-opened)Copy Anchor Link

Fires when a client creates a local session or reopens a stored one, before any turn.

Subscribe with `@plugin.on(session.opened)`.

Copy Text

```
session.opened: Hook[SessionOpened, None] = Hook('on_session_open', SessionOpened)
handler(ctx: HookContext, event: SessionOpened) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`SessionOpened`](/docs/developer-guide/plugins/sdk/hook-types#session-opened), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [session.reset](#session-reset)Copy Anchor Link

Fires when a chat switches to a new session, such as after `/new`.

Subscribe with `@plugin.on(session.reset)`.

Copy Text

```
session.reset: Hook[SessionReset, None] = Hook('on_session_reset', SessionReset)
handler(ctx: HookContext, event: SessionReset) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`SessionReset`](/docs/developer-guide/plugins/sdk/hook-types#session-reset), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [session.started](#session-started)Copy Anchor Link

Fires during the first turn of a new session, never when one is reopened.

Subscribe with `@plugin.on(session.started)`.

Copy Text

```
session.started: Hook[SessionStarted, None] = Hook('on_session_start', SessionStarted)
handler(ctx: HookContext, event: SessionStarted) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`SessionStarted`](/docs/developer-guide/plugins/sdk/hook-types#session-started), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [session.prompt.opened](#session-prompt-opened)Copy Anchor Link

Fires when a session opens a prompt for its viewers, with the ID that answers it.

Subscribe with `@plugin.on(session.prompt.opened)`.

Copy Text

```
session.prompt.opened: Hook[PromptOpened, None] = Hook('on_session_prompt', PromptOpened)
handler(ctx: HookContext, event: PromptOpened) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`PromptOpened`](/docs/developer-guide/plugins/sdk/hook-types#prompt-opened), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [session.prompt.settled](#session-prompt-settled)Copy Anchor Link

Fires once when that prompt is answered, times out or is withdrawn. Never carries the answer.

Subscribe with `@plugin.on(session.prompt.settled)`.

Copy Text

```
session.prompt.settled: Hook[PromptSettled, None] = Hook('on_session_prompt_settled', PromptSettled)
handler(ctx: HookContext, event: PromptSettled) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`PromptSettled`](/docs/developer-guide/plugins/sdk/hook-types#prompt-settled), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [skill](#skill)Copy Anchor Link

Skill usage.

`from hermes_sdk import skill` or `from hermes_sdk.hooks import skill`

### [skill.lifecycle](#skill-lifecycle)Copy Anchor Link

Fires after Hermes records a change in a skill's usage state.

Subscribe with `@plugin.on(skill.lifecycle)`.

Copy Text

```
skill.lifecycle: Hook[SkillChanged, None] = Hook('on_skill_lifecycle', SkillChanged)
handler(ctx: HookContext, event: SkillChanged) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`SkillChanged`](/docs/developer-guide/plugins/sdk/hook-types#skill-changed), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [stream](#stream)Copy Anchor Link

Streaming model output. Slow handlers lose their oldest events instead of delaying the stream.

`from hermes_sdk import stream` or `from hermes_sdk.hooks import stream`

### [stream.delta](#stream-delta)Copy Anchor Link

Fires for each streamed piece of text. Reasoning pieces need `plugins.stream_reasoning_deltas`.

Subscribe with `@plugin.on(stream.delta)`.

Copy Text

```
stream.delta: Hook[StreamDelta, None] = Hook('on_stream_delta', StreamDelta)
handler(ctx: HookContext, event: StreamDelta) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`StreamDelta`](/docs/developer-guide/plugins/sdk/hook-types#stream-delta), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [stream.ended](#stream-ended)Copy Anchor Link

Fires when a streamed response finishes or fails, with its full text.

Subscribe with `@plugin.on(stream.ended)`.

Copy Text

```
stream.ended: Hook[StreamEnded, None] = Hook('on_stream_end', StreamEnded)
handler(ctx: HookContext, event: StreamEnded) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`StreamEnded`](/docs/developer-guide/plugins/sdk/hook-types#stream-ended), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [stream.started](#stream-started)Copy Anchor Link

Fires when a streamed response begins.

Subscribe with `@plugin.on(stream.started)`.

Copy Text

```
stream.started: Hook[StreamStarted, None] = Hook('on_stream_start', StreamStarted)
handler(ctx: HookContext, event: StreamStarted) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`StreamStarted`](/docs/developer-guide/plugins/sdk/hook-types#stream-started), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [subagent](#subagent)Copy Anchor Link

Delegated child agents.

`from hermes_sdk import subagent` or `from hermes_sdk.hooks import subagent`

### [subagent.started](#subagent-started)Copy Anchor Link

Fires once per child after it is built and before it runs.

Subscribe with `@plugin.on(subagent.started)`.

Copy Text

```
subagent.started: Hook[ChildRequested, None] = Hook('subagent_start', ChildRequested)
handler(ctx: HookContext, event: ChildRequested) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ChildRequested`](/docs/developer-guide/plugins/sdk/hook-types#child-requested), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [subagent.stopped](#subagent-stopped)Copy Anchor Link

Fires once per child after it finishes, with its summary and status.

Subscribe with `@plugin.on(subagent.stopped)`.

Copy Text

```
subagent.stopped: Hook[ChildFinished, None] = Hook('subagent_stop', ChildFinished)
handler(ctx: HookContext, event: ChildFinished) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ChildFinished`](/docs/developer-guide/plugins/sdk/hook-types#child-finished), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [tool](#tool)Copy Anchor Link

Tool calls, from proposal to result.

`from hermes_sdk import tool` or `from hermes_sdk.hooks import tool`

### [tool.observe\_call](#tool-observe_call)Copy Anchor Link

Fires for each proposed tool call. Observes only and never vetoes the call.

Subscribe with `@plugin.on(tool.observe_call)`.

Copy Text

```
tool.observe_call: Hook[ToolProposed, None] = Hook('pre_tool_call', ToolProposed)
handler(ctx: HookContext, event: ToolProposed) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ToolProposed`](/docs/developer-guide/plugins/sdk/hook-types#tool-proposed), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [tool.before\_call](#tool-before_call)Copy Anchor Link

Fires after argument edits and validation. Return `ToolBlock` or `RequestApproval` to stop or gate the call.

Subscribe with `@plugin.on(tool.before_call)`.

Copy Text

```
tool.before_call: Hook[ToolProposed, ToolDecision | None] = Hook('pre_tool_call', ToolProposed, (ToolBlock, RequestApproval), 'decide')
handler(ctx: HookContext, event: ToolProposed) -> ToolBlock | RequestApproval | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ToolProposed`](/docs/developer-guide/plugins/sdk/hook-types#tool-proposed), [`ToolDecision`](/docs/developer-guide/plugins/sdk/hook-types#tool-decision), [`ToolBlock`](/docs/developer-guide/plugins/sdk/hook-types#tool-block), [`RequestApproval`](/docs/developer-guide/plugins/sdk/hook-types#request-approval), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [tool.edit\_args](#tool-edit_args)Copy Anchor Link

Fires before validation. Return `ModifyArgs` to patch individual arguments.

Subscribe with `@plugin.on(tool.edit_args)`.

Copy Text

```
tool.edit_args: Hook[ToolProposed, ModifyArgs | None] = Hook('pre_tool_call', ToolProposed, (ModifyArgs,), 'edit')
handler(ctx: HookContext, event: ToolProposed) -> ModifyArgs | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ToolProposed`](/docs/developer-guide/plugins/sdk/hook-types#tool-proposed), [`ModifyArgs`](/docs/developer-guide/plugins/sdk/hook-types#modify-args), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [tool.finished](#tool-finished)Copy Anchor Link

Fires after a tool call returns, fails or is blocked.

Subscribe with `@plugin.on(tool.finished)`.

Copy Text

```
tool.finished: Hook[ToolFinished, None] = Hook('post_tool_call', ToolFinished)
handler(ctx: HookContext, event: ToolFinished) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ToolFinished`](/docs/developer-guide/plugins/sdk/hook-types#tool-finished), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [tool.started](#tool-started)Copy Anchor Link

Fires after checks and approvals pass, immediately before the tool runs.

Subscribe with `@plugin.on(tool.started)`.

Copy Text

```
tool.started: Hook[ToolStarted, None] = Hook('on_tool_start', ToolStarted)
handler(ctx: HookContext, event: ToolStarted) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ToolStarted`](/docs/developer-guide/plugins/sdk/hook-types#tool-started), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [tool.transform\_result](#tool-transform_result)Copy Anchor Link

Fires before a tool result joins the conversation. Return `ReplaceResult` to change it.

Subscribe with `@plugin.on(tool.transform_result)`.

Copy Text

```
tool.transform_result: Hook[ToolResultReady, ReplaceResult | None] = Hook('transform_tool_result', ToolResultReady, (ReplaceResult,), 'transform')
handler(ctx: HookContext, event: ToolResultReady) -> ReplaceResult | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`ToolResultReady`](/docs/developer-guide/plugins/sdk/hook-types#tool-result-ready), [`ReplaceResult`](/docs/developer-guide/plugins/sdk/hook-types#replace-result), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [transcription](#transcription)Copy Anchor Link

Speech-to-text requests.

`from hermes_sdk import transcription` or `from hermes_sdk.hooks import transcription`

### [transcription.before\_start](#transcription-before_start)Copy Anchor Link

Fires after the speech provider is chosen and before it runs. Return `TranscriptionOverrides` to adjust the request.

Subscribe with `@plugin.on(transcription.before_start)`.

Copy Text

```
transcription.before_start: Hook[Transcribing, TranscriptionOverrides | None] = Hook('pre_transcription', Transcribing, (TranscriptionOverrides,))
handler(ctx: HookContext, event: Transcribing) -> TranscriptionOverrides | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`Transcribing`](/docs/developer-guide/plugins/sdk/hook-types#transcribing), [`TranscriptionOverrides`](/docs/developer-guide/plugins/sdk/hook-types#transcription-overrides), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [turn](#turn)Copy Anchor Link

One user message and the agent's work on it.

`from hermes_sdk import turn` or `from hermes_sdk.hooks import turn`

### [turn.before\_start](#turn-before_start)Copy Anchor Link

Fires once per turn before the first model request. Return `AddContext` or `BlockTurn`.

Subscribe with `@plugin.on(turn.before_start)`.

Copy Text

```
turn.before_start: Hook[TurnInput, TurnAction | None] = Hook('pre_llm_call', TurnInput, (BlockTurn, AddContext))
handler(ctx: HookContext, event: TurnInput) -> BlockTurn | AddContext | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`TurnInput`](/docs/developer-guide/plugins/sdk/hook-types#turn-input), [`TurnAction`](/docs/developer-guide/plugins/sdk/hook-types#turn-action), [`BlockTurn`](/docs/developer-guide/plugins/sdk/hook-types#block-turn), [`AddContext`](/docs/developer-guide/plugins/sdk/hook-types#add-context), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [turn.before\_verify](#turn-before_verify)Copy Anchor Link

Fires when a turn that edited code is about to finish. Return `ContinueTurn` to keep it working.

Subscribe with `@plugin.on(turn.before_verify)`.

Copy Text

```
turn.before_verify: Hook[VerifyStop, ContinueTurn | None] = Hook('pre_verify', VerifyStop, (ContinueTurn,))
handler(ctx: HookContext, event: VerifyStop) -> ContinueTurn | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`VerifyStop`](/docs/developer-guide/plugins/sdk/hook-types#verify-stop), [`ContinueTurn`](/docs/developer-guide/plugins/sdk/hook-types#continue-turn), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [turn.end](#turn-end)Copy Anchor Link

Fires when a turn ends, whatever the outcome. Use it for per-turn cleanup.

Subscribe with `@plugin.on(turn.end)`.

Copy Text

```
turn.end: Hook[TurnEnded, None] = Hook('on_session_end', TurnEnded)
handler(ctx: HookContext, event: TurnEnded) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`TurnEnded`](/docs/developer-guide/plugins/sdk/hook-types#turn-ended), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [turn.interim\_message](#turn-interim_message)Copy Anchor Link

Fires when the assistant shows text mid-turn, before the final reply.

Subscribe with `@plugin.on(turn.interim_message)`.

Copy Text

```
turn.interim_message: Hook[InterimMessage, None] = Hook('on_interim_message', InterimMessage)
handler(ctx: HookContext, event: InterimMessage) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`InterimMessage`](/docs/developer-guide/plugins/sdk/hook-types#interim-message), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [turn.interrupted](#turn-interrupted)Copy Anchor Link

Fires when a running turn is interrupted by `/stop`, `/new` or a client's stop button.

Subscribe with `@plugin.on(turn.interrupted)`.

Copy Text

```
turn.interrupted: Hook[LoopStopped, None] = Hook('agent_loop_stopped', LoopStopped)
handler(ctx: HookContext, event: LoopStopped) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`LoopStopped`](/docs/developer-guide/plugins/sdk/hook-types#loop-stopped), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [turn.reply\_ready](#turn-reply_ready)Copy Anchor Link

Fires after a successful turn has its final reply.

Subscribe with `@plugin.on(turn.reply_ready)`.

Copy Text

```
turn.reply_ready: Hook[TurnReply, None] = Hook('post_llm_call', TurnReply)
handler(ctx: HookContext, event: TurnReply) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`TurnReply`](/docs/developer-guide/plugins/sdk/hook-types#turn-reply), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

### [turn.steer\_drained](#turn-steer_drained)Copy Anchor Link

Fires when the running turn takes in queued `/steer` text.

Subscribe with `@plugin.on(turn.steer_drained)`.

Copy Text

```
turn.steer_drained: Hook[SteerDrained, None] = Hook('on_steer_drained', SteerDrained)
handler(ctx: HookContext, event: SteerDrained) -> None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`SteerDrained`](/docs/developer-guide/plugins/sdk/hook-types#steer-drained), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

## [terminal](#terminal)Copy Anchor Link

Terminal output.

`from hermes_sdk.hooks import terminal`

### [terminal.transform\_output](#terminal-transform_output)Copy Anchor Link

Fires on captured command output before secret redaction and the final size limit. Return `ReplaceOutput` to change it.

Subscribe with `@plugin.on(terminal.transform_output)`.

Copy Text

```
terminal.transform_output: Hook[TerminalOutput, ReplaceOutput | None] = Hook('transform_terminal_output', TerminalOutput, (ReplaceOutput,), 'transform')
handler(ctx: HookContext, event: TerminalOutput) -> ReplaceOutput | None
```

See [`Hook`](/docs/developer-guide/plugins/sdk/hook-types#hook), [`TerminalOutput`](/docs/developer-guide/plugins/sdk/hook-types#terminal-output), [`ReplaceOutput`](/docs/developer-guide/plugins/sdk/hook-types#replace-output), [`HookContext`](/docs/developer-guide/plugins/sdk/plugin#hook-context).

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/hooks.md)
