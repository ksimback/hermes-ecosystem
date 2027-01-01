# Gateway platforms

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/platform

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## ApprovalCard

Approval buttons to render. Each action is `(label, choice, style)`.

`from hermes_sdk.platform import ApprovalCard`

```
ApprovalCard(session_key: str, request_id: str | None, actions: tuple[tuple[str, str, str], ...])
```

## Attachment

A received file saved on this machine.

`from hermes_sdk.platform import Attachment`

```
Attachment(path: str, mime_type: str, text_inlined: bool | None = None)
```

## Authorized

Asks whether the gateway's allowlists and pairings admit a sender of this platform.

`from hermes_sdk.platform import Authorized`

```
class Authorized(Protocol): ...
```

### Authorized.**call**

`False` also when Hermes cannot tell or the connection has closed.

```
Authorized.__call__(user_id: str, chat_type: str = 'dm', chat_id: str | None = None) -> bool
```

## ButtonHandler

Handles an authorized button tap. Returned text answers the tap.

`from hermes_sdk.platform import ButtonHandler`

```
ButtonHandler = Callable[[Services, 'ButtonPress'], str | None | Awaitable[str | None]]
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services), [`ButtonPress`](/docs/developer-guide/plugins/sdk/platform#button-press).

## ButtonPress

A tap the gateway authorized on a button whose data starts with the declared prefix.

`from hermes_sdk.platform import ButtonPress`

```
ButtonPress(
    platform: str,
    chat_id: str,
    user_id: str,
    payload: str,
    message_id: str | None = None,
    thread_id: str | None = None,
)
```

## CardAdapter

A `PluginAdapter` for transports that render approval and clarify buttons.

`from hermes_sdk.platform import CardAdapter`

```
class CardAdapter(PluginAdapter):
    opus_voice = False
    webhook_endpoint: Callable[[], WebhookEndpoint | None] | None = None
```

See [`PluginAdapter`](/docs/developer-guide/plugins/sdk/platform#plugin-adapter).

### CardAdapter.group\_access\_grant

What the user's settings list by name: `"sender"` (this person in this group), `"chat"` (this group) or None. Answer from the live settings; an `open` policy, a wildcard or a blocklist names no one. The gateway admits `"sender"`, and `"chat"` while no user allowlist is set.

```
CardAdapter.group_access_grant(source: Any) -> Optional[str]
```

### CardAdapter.connect

Connect the transport and mark the platform connected.

```
CardAdapter.connect(*, is_reconnect: bool = False) -> bool
```

### CardAdapter.disconnect

Disconnect the transport and stop accepting its messages.

```
CardAdapter.disconnect() -> None
```

### CardAdapter.send

Send text through the transport.

```
CardAdapter.send(chat_id: str, content: str, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### CardAdapter.send\_image

Send an image by URL.

```
CardAdapter.send_image(chat_id: str, image_url: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### CardAdapter.send\_animation

Send an animation by URL.

```
CardAdapter.send_animation(chat_id: str, animation_url: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### CardAdapter.send\_voice

Send a local audio file as a voice message.

```
CardAdapter.send_voice(chat_id: str, audio_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, is_voice: bool | None = None, **kwargs: object) -> SendResult
```

### CardAdapter.play\_tts

Send a spoken reply, which is always a voice note.

```
CardAdapter.play_tts(chat_id: str, audio_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### CardAdapter.send\_video

Send a local video.

```
CardAdapter.send_video(chat_id: str, video_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### CardAdapter.send\_document

Send a local file.

```
CardAdapter.send_document(chat_id: str, file_path: str, caption: str | None = None, file_name: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### CardAdapter.send\_image\_file

Send a local image.

```
CardAdapter.send_image_file(chat_id: str, image_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### CardAdapter.get\_chat\_info

Look up a chat through the transport.

```
CardAdapter.get_chat_info(chat_id: str) -> dict[str, str]
```

### CardAdapter.receive

Route one inbound message into the gateway.

```
CardAdapter.receive(message: Inbound) -> None
```

See [`Inbound`](/docs/developer-guide/plugins/sdk/platform#inbound).

### CardAdapter.send\_clarify

Send a clarify question as a card, or as text when it has no choices.

```
CardAdapter.send_clarify(chat_id: str, question: str, choices: list[str] | None, clarify_id: str, session_key: str, metadata: dict[str, object] | None = None) -> SendResult
```

## ChatInfo

A chat's display name and kind.

`from hermes_sdk.platform import ChatInfo`

```
ChatInfo(name: str, kind: Literal['dm', 'group', 'channel', 'forum'])
```

## ClarifyCard

A clarify question's choices to render as buttons.

`from hermes_sdk.platform import ClarifyCard`

```
ClarifyCard(
    session_key: str,
    clarify_id: str,
    choices: tuple[str, ...],
    multi_select: bool,
)
```

## DeleteTransport

Removes messages it sent, with or without `EditTransport`. Hermes finds this method on the transport.

`from hermes_sdk.platform import DeleteTransport`

```
class DeleteTransport(PlatformAdapter, Protocol): ...
```

See [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### DeleteTransport.connect

Open the connection and start listening. Return whether it succeeded.

```
DeleteTransport.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### DeleteTransport.disconnect

Stop listening and close the connection.

```
DeleteTransport.disconnect() -> None
```

### DeleteTransport.send

Deliver one message and return its receipt.

```
DeleteTransport.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### DeleteTransport.get\_chat\_info

Look up a chat's name and kind.

```
DeleteTransport.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

### DeleteTransport.delete

Remove a message. Return whether it is gone.

```
DeleteTransport.delete(chat_id: str, message_id: str) -> bool
```

## Dispatch

Passes one inbound message to the gateway. Raises `RuntimeError` after its connection closes.

`from hermes_sdk.platform import Dispatch`

```
Dispatch = Callable[[Inbound], Awaitable[None]]
```

See [`Inbound`](/docs/developer-guide/plugins/sdk/platform#inbound).

## EditTransport

Changes messages it sent. Hermes finds this method on the transport.

`from hermes_sdk.platform import EditTransport`

```
class EditTransport(PlatformAdapter, Protocol): ...
```

See [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### EditTransport.connect

Open the connection and start listening. Return whether it succeeded.

```
EditTransport.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### EditTransport.disconnect

Stop listening and close the connection.

```
EditTransport.disconnect() -> None
```

### EditTransport.send

Deliver one message and return its receipt.

```
EditTransport.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### EditTransport.get\_chat\_info

Look up a chat's name and kind.

```
EditTransport.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

### EditTransport.edit

Replace a message's text. `final` marks the last edit of a streamed reply.

```
EditTransport.edit(chat_id: str, message_id: str, text: str, *, final: bool) -> Receipt
```

See [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

## HomeChat

The chat where Hermes sends proactive messages for a platform.

`from hermes_sdk.platform import HomeChat`

```
HomeChat(chat_id: str, name: str = 'Home', thread_id: str | None = None)
```

## HttpMethod

HTTP methods a plugin route can serve.

`from hermes_sdk.platform import HttpMethod`

```
HttpMethod = Literal['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
```

## Inbound

A message the transport received.

`from hermes_sdk.platform import Inbound`

```
Inbound(
    chat_id: str,
    user_id: str,
    text: str,
    message_id: str | None = None,
    thread_id: str | None = None,
    chat_type: Literal['dm', 'group', 'channel', 'forum'] = 'dm',
    chat_name: str | None = None,
    user_name: str | None = None,
    is_bot: bool = False,
    reply_to: str | None = None,
    media: tuple[Attachment, ...] = (),
    kind: Literal['text', 'command', 'photo', 'video', 'voice', 'audio', 'document', 'sticker', 'location'] = 'text',
    user_id_alt: str | None = None,
    allow_gateway_control: bool | None = None,
    reply_expected: bool | None = None,
    channel_prompt: str | None = None,
    reply_to_text: str | None = None,
    reply_to_author_id: str | None = None,
    is_own_message: bool = False,
    acl_chat_id: str | None = None,
)
```

See [`Attachment`](/docs/developer-guide/plugins/sdk/platform#attachment).

## IntakeAllowed

Asks whether `access_policy` lets a message in, before the transport downloads its files.

`from hermes_sdk.platform import IntakeAllowed`

```
class IntakeAllowed(Protocol): ...
```

### IntakeAllowed.**call**

`chat_id` is what the message would carry as `acl_chat_id`, else its `chat_id`. `True` without an `access_policy`, and `False` once the connection has closed.

```
IntakeAllowed.__call__(user_id: str, chat_type: str = 'dm', chat_id: str | None = None) -> bool
```

## Media

A file or URL to send. `source` is a path unless `kind` ends in `_url`.

`from hermes_sdk.platform import Media`

```
Media(
    kind: Literal['image', 'image_url', 'voice', 'video', 'document', 'animation_url'],
    source: str,
    filename: str | None = None,
    is_voice: bool = False,
)
```

## Outbound

A message for the transport to send.

`from hermes_sdk.platform import Outbound`

```
Outbound(
    chat_id: str,
    text: str,
    reply_to: str | None = None,
    thread_id: str | None = None,
    payload: Media | ApprovalCard | ClarifyCard | None = None,
    metadata: Mapping[str, object] | None = None,
    origin: str | None = None,
    interim: bool = False,
    plain_text: bool = False,
    origin_session_id: str | None = None,
    delegated: bool = False,
)
```

See [`Media`](/docs/developer-guide/plugins/sdk/platform#media), [`ApprovalCard`](/docs/developer-guide/plugins/sdk/platform#approval-card), [`ClarifyCard`](/docs/developer-guide/plugins/sdk/platform#clarify-card).

## Platform

Declare a gateway transport for one profile.

`available` checks dependencies with zero arguments or the plugin's services. `create` builds a new `PlatformAdapter` for each gateway adapter. Hermes passes it `dispatch` and `report_failure` on every connect; both stop working once that connection ends. Set `cards` when `send` renders approval and clarification buttons.

`available`, `create`, `configured`, `credential` and `standalone_send` also receive the platform's `PlatformSettings` when they declare one more required parameter or annotate it as `PlatformSettings`.

`configured` says whether the user has set the platform up. `seed` returns `extra` settings read from the environment; they win over `config.yaml`. `home_channel_env` names the variable with the chat for proactive messages; `<NAME>_NAME` and `<NAME>_THREAD_ID` add to it. `setup` runs in `hermes gateway setup` in place of the standard questions.

`allowed_users_env`, `allow_all_env`, `allow_bots_env` and `group_allowed_chats_env` name the variables of the gateway's own allowlists, which refuse everyone when empty. `allowlist_suppresses_pairing` gives unknown senders no pairing code once an allowlist is set.

`access_policy` drops inbound messages that the platform's `dm_policy`, `group_policy`, `allow_from` and `group_allow_from` settings refuse, before the gateway's own allowlists run. A setting the user left out comes from `dm_policy_env`, `group_policy_env`, `allowed_users_env` or `group_allowed_chats_env`. A missing policy means `pairing`. An `open` policy needs `GATEWAY_ALLOW_ALL_USERS` or `allow_all_env`, which defaults to `<NAME>_ALLOW_ALL_USERS`, or the gateway refuses to start. `access_policy_case_insensitive` ignores case when it looks up an ID in those lists, and `access_policy_wildcard` lets the entry `*` match every ID. `streaming_voice` plays spoken replies while they are generated; `create` must then return a `VoiceTransport`.

`standalone_send` delivers one message without a connected transport, for example from a scheduled job in another process; `send_policy` widens when it is used. `parse_target` turns a target the user typed into a chat ID and thread ID, or returns `None`. It has the last word on a target. `target_ref_syntax` does the same as a hint: after `None`, Hermes still tries common ID formats, and scheduled jobs pass the target on as written.

`credential` returns the account the transport signs in with. Hermes keeps only a hash of it and refuses to connect a second profile to the same account.

`required_env` names the variables the platform needs, all declared in `plugin.yaml`. Setup asks for them, and Hermes keeps secret ones from the commands an agent runs. Hermes does not copy the manifest's `requires_env`, which may also list keys for the plugin's tools. `env_enable_credentials` names those that turn the platform on. `env_value_rules` maps a variable to a check and the message the dashboard shows when the check refuses a value. `shared_env_prefixes` lists prefixes of variables that the plugin's tools also use, so cloning a profile keeps them unless the platform is on. `install_hint` tells the user how to install what `available` misses, and `dashboard` fills the platform's dashboard card.

`config_connected` decides from the settings alone whether the gateway counts the platform as connected, even with a saved token. `binds_port` says whether these settings open a port, when only some do. Hermes fills only `extra` in the `PlatformSettings` it passes to `binds_port`.

`from hermes_sdk.platform import Platform`

```
@dataclass(frozen=True, slots=True, kw_only=True, config=ConfigDict(strict=True, extra='forbid'))
class Platform:
    name: str
    label: str
    available: Callable[[], bool] | Callable[[Services], bool] | Callable[[Services, PlatformSettings], bool]
    create: Callable[[Services], PlatformAdapter] | Callable[[Services, PlatformSettings], PlatformAdapter]
    cards: bool = False
    access_policy: bool = False
    access_policy_case_insensitive: bool = False
    access_policy_wildcard: bool = False
    streaming_voice: bool = False
    configured: Callable[[], bool] | Callable[[Services], bool] | Callable[[Services, PlatformSettings], bool] | None = None
    seed: Callable[[Services], Mapping[str, object]] | None = None
    home_channel_env: str = ''
    allowed_users_env: str = ''
    allow_all_env: str = ''
    allow_bots_env: str = ''
    group_allowed_chats_env: str = ''
    dm_policy_env: str = ''
    group_policy_env: str = ''
    allowlist_suppresses_pairing: bool = False
    credential: Callable[[Services], str | None] | Callable[[Services, PlatformSettings], str | None] | None = None
    standalone_send: Callable[[Services, Outbound], Receipt | Awaitable[Receipt]] | Callable[[Services, Outbound, PlatformSettings], Receipt | Awaitable[Receipt]] | None = None
    send_policy: SendPolicy | None = None
    parse_target: Callable[[str], tuple[str, str | None] | None] | None = None
    target_ref_syntax: Callable[[str], tuple[str, str | None] | None] | None = None
    config_connected: Callable[[Services], bool] | Callable[[Services, PlatformSettings], bool] | None = None
    binds_port: Callable[[PlatformSettings], bool] | None = None
    required_env: tuple[str, ...] = ()
    env_enable_credentials: tuple[str, ...] = ()
    env_value_rules: Mapping[str, tuple[Callable[[str], bool], str]] = field(default_factory=dict, hash=False)
    shared_env_prefixes: tuple[str, ...] = ()
    install_hint: str = ''
    dashboard: PlatformDashboard | None = None
    setup: Callable[[CliContext], None] | None = None
    traits: PlatformTraits = PlatformTraits()
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services), [`PlatformSettings`](/docs/developer-guide/plugins/sdk/platform#platform-settings), [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter), [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt), [`SendPolicy`](/docs/developer-guide/plugins/sdk/platform#send-policy), [`PlatformDashboard`](/docs/developer-guide/plugins/sdk/platform#platform-dashboard), [`CliContext`](/docs/developer-guide/plugins/sdk/commands#cli-context), [`PlatformTraits`](/docs/developer-guide/plugins/sdk/platform#platform-traits).

## PlatformAdapter

The transport a messaging platform plugin implements.

`from hermes_sdk.platform import PlatformAdapter`

```
class PlatformAdapter(Protocol): ...
```

### PlatformAdapter.connect

Open the connection and start listening. Return whether it succeeded.

```
PlatformAdapter.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### PlatformAdapter.disconnect

Stop listening and close the connection.

```
PlatformAdapter.disconnect() -> None
```

### PlatformAdapter.send

Deliver one message and return its receipt.

```
PlatformAdapter.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### PlatformAdapter.get\_chat\_info

Look up a chat's name and kind.

```
PlatformAdapter.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

## PlatformDashboard

The platform's card on the dashboard's Channels page.

`from hermes_sdk.platform import PlatformDashboard`

```
PlatformDashboard(
    *,
    label: str = '',
    description: str = '',
    docs_url: str = '',
    env_vars: tuple[str, ...] = (),
)
```

## PlatformSettings

One platform's own `platforms.<name>` section with its environment values applied. Read-only.

`from hermes_sdk.platform import PlatformSettings`

```
PlatformSettings(
    enabled: bool = False,
    token: str | None = None,
    api_key: str | None = None,
    home_channel: HomeChat | None = None,
    reply_to_mode: str = 'first',
    typing_indicator: bool = True,
    typing_status_text: str | None = None,
    extra: Mapping[str, object] = _empty(),
)
```

See [`HomeChat`](/docs/developer-guide/plugins/sdk/platform#home-chat).

## PlatformTraits

Facts about the platform that change how Hermes formats and paces messages.

`from hermes_sdk.platform import PlatformTraits`

```
PlatformTraits(
    *,
    max_message_length: int = 0,
    splits_long_messages: bool = False,
    supports_message_editing: bool = True,
    display_tier: Literal['', 'high', 'medium', 'low', 'minimal'] = '',
    platform_hint: str = '',
    emoji: str = '',
    command_prefix: str = '/',
    pii_safe: bool = False,
    thread_reply_anchor: bool = False,
    opus_voice: bool = False,
    listen_port: tuple[str, int] | None = None,
    webhook: WebhookSpec | None = None,
    supports_code_blocks: bool = False,
    serial_receive_loop: bool = False,
    serves_profile_prefix: bool = False,
)
```

See [`WebhookSpec`](/docs/developer-guide/plugins/sdk/platform#webhook-spec).

## PluginAdapter

The gateway's side of a plugin transport. Hermes builds it; plugins implement `PlatformAdapter`.

`from hermes_sdk.platform import PluginAdapter`

```
PluginAdapter(config: PlatformConfig, platform: Platform, transport: PlatformAdapter, policy_env: PolicyEnv = PolicyEnv())
```

See [`Platform`](/docs/developer-guide/plugins/sdk/platform#platform), [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### PluginAdapter.group\_access\_grant

What the user's settings list by name: `"sender"` (this person in this group), `"chat"` (this group) or None. Answer from the live settings; an `open` policy, a wildcard or a blocklist names no one. The gateway admits `"sender"`, and `"chat"` while no user allowlist is set.

```
PluginAdapter.group_access_grant(source: Any) -> Optional[str]
```

### PluginAdapter.opus\_voice

```
PluginAdapter.opus_voice = False
```

### PluginAdapter.webhook\_endpoint

```
PluginAdapter.webhook_endpoint: Callable[[], WebhookEndpoint | None] | None = None
```

### PluginAdapter.connect

Connect the transport and mark the platform connected.

```
PluginAdapter.connect(*, is_reconnect: bool = False) -> bool
```

### PluginAdapter.disconnect

Disconnect the transport and stop accepting its messages.

```
PluginAdapter.disconnect() -> None
```

### PluginAdapter.receive

Route one inbound message into the gateway.

```
PluginAdapter.receive(message: Inbound) -> None
```

See [`Inbound`](/docs/developer-guide/plugins/sdk/platform#inbound).

### PluginAdapter.get\_chat\_info

Look up a chat through the transport.

```
PluginAdapter.get_chat_info(chat_id: str) -> dict[str, str]
```

### PluginAdapter.send

Send text through the transport.

```
PluginAdapter.send(chat_id: str, content: str, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### PluginAdapter.send\_image

Send an image by URL.

```
PluginAdapter.send_image(chat_id: str, image_url: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### PluginAdapter.send\_animation

Send an animation by URL.

```
PluginAdapter.send_animation(chat_id: str, animation_url: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### PluginAdapter.send\_document

Send a local file.

```
PluginAdapter.send_document(chat_id: str, file_path: str, caption: str | None = None, file_name: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### PluginAdapter.send\_image\_file

Send a local image.

```
PluginAdapter.send_image_file(chat_id: str, image_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### PluginAdapter.send\_video

Send a local video.

```
PluginAdapter.send_video(chat_id: str, video_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### PluginAdapter.send\_voice

Send a local audio file as a voice message.

```
PluginAdapter.send_voice(chat_id: str, audio_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, is_voice: bool | None = None, **kwargs: object) -> SendResult
```

### PluginAdapter.play\_tts

Send a spoken reply, which is always a voice note.

```
PluginAdapter.play_tts(chat_id: str, audio_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

## ProcessingTransport

Marks the message Hermes is working on, for example with a reaction.

`from hermes_sdk.platform import ProcessingTransport`

```
class ProcessingTransport(PlatformAdapter, Protocol): ...
```

See [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### ProcessingTransport.connect

Open the connection and start listening. Return whether it succeeded.

```
ProcessingTransport.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### ProcessingTransport.disconnect

Stop listening and close the connection.

```
ProcessingTransport.disconnect() -> None
```

### ProcessingTransport.send

Deliver one message and return its receipt.

```
ProcessingTransport.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### ProcessingTransport.get\_chat\_info

Look up a chat's name and kind.

```
ProcessingTransport.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

### ProcessingTransport.processing\_started

A turn began for this message.

```
ProcessingTransport.processing_started(chat_id: str, message_id: str | None) -> None
```

### ProcessingTransport.processing\_finished

The turn ended.

```
ProcessingTransport.processing_finished(chat_id: str, message_id: str | None, outcome: Literal['success', 'failure', 'cancelled']) -> None
```

## Receipt

Success means the entire message was delivered, including attachments or buttons.

`from hermes_sdk.platform import Receipt`

```
Receipt(
    success: bool,
    message_id: str | None = None,
    error: str | None = None,
    retry_after: float | None = None,
    delivered_ids: tuple[str, ...] = (),
    final: bool = True,
    uncertain: bool = False,
    never_sent: bool = False,
    link_fallback: bool = False,
    delivered_text: str | None = None,
    permanent: bool = False,
    resume_token: str | None = None,
)
```

## ReportFailure

Tells the gateway that the listener stopped.

`from hermes_sdk.platform import ReportFailure`

```
class ReportFailure(Protocol): ...
```

### ReportFailure.**call**

Report why the listener stopped. `retryable` lets the gateway reconnect.

```
ReportFailure.__call__(reason: str, *, retryable: bool) -> None
```

## ReportStatus

Shows the connection's state in `hermes gateway status` without ending the connection.

`from hermes_sdk.platform import ReportStatus`

```
class ReportStatus(Protocol): ...
```

### ReportStatus.**call**

Report `retrying` while the transport reconnects by itself, then `connected`.

```
ReportStatus.__call__(status: Literal['connected', 'retrying'], reason: str | None = None) -> None
```

## ResumeTransport

Finishes a message that was only partly sent. Hermes finds this method on the transport.

`from hermes_sdk.platform import ResumeTransport`

```
class ResumeTransport(PlatformAdapter, Protocol): ...
```

See [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### ResumeTransport.connect

Open the connection and start listening. Return whether it succeeded.

```
ResumeTransport.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### ResumeTransport.disconnect

Stop listening and close the connection.

```
ResumeTransport.disconnect() -> None
```

### ResumeTransport.send

Deliver one message and return its receipt.

```
ResumeTransport.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### ResumeTransport.get\_chat\_info

Look up a chat's name and kind.

```
ResumeTransport.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

### ResumeTransport.resume

Send what the failed `Receipt` with this `resume_token` left out.

```
ResumeTransport.resume(chat_id: str, token: str, *, reply_to: str | None) -> Receipt | None
```

See [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

## RouteHandler

Handles an authorized API route request, synchronously or not.

`from hermes_sdk.platform import RouteHandler`

```
RouteHandler = Callable[[Services, 'RouteRequest'], 'RouteResponse | Awaitable[RouteResponse]']
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services), [`RouteRequest`](/docs/developer-guide/plugins/sdk/platform#route-request), [`RouteResponse`](/docs/developer-guide/plugins/sdk/platform#route-response).

## RouteRequest

An API server request that already passed the server's key check.

`from hermes_sdk.platform import RouteRequest`

```
RouteRequest(
    method: str,
    path: str,
    params: dict[str, str],
    query: dict[str, str],
    body: bytes,
    content_type: str,
)
```

## RouteResponse

A plugin route's reply.

`from hermes_sdk.platform import RouteResponse`

```
RouteResponse(status: int = 200, body: str | bytes = '', content_type: str = 'text/plain')
```

## SendPolicy

When Hermes sends through `Platform.standalone_send` although the gateway is running.

Without a policy it does so only when no gateway in the process has the platform connected.

`from hermes_sdk.platform import SendPolicy`

```
SendPolicy(
    *,
    media: bool = False,
    captionable: bool = False,
    all_sends: bool = False,
    while_disabled: bool = False,
    max_length: int = 0,
    text_direct: bool = False,
)
```

## TypingTransport

Shows that Hermes is working. Hermes finds this method on the transport.

`from hermes_sdk.platform import TypingTransport`

```
class TypingTransport(PlatformAdapter, Protocol): ...
```

See [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### TypingTransport.connect

Open the connection and start listening. Return whether it succeeded.

```
TypingTransport.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### TypingTransport.disconnect

Stop listening and close the connection.

```
TypingTransport.disconnect() -> None
```

### TypingTransport.send

Deliver one message and return its receipt.

```
TypingTransport.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### TypingTransport.get\_chat\_info

Look up a chat's name and kind.

```
TypingTransport.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

### TypingTransport.typing

Show or clear the indicator. Hermes repeats `active=True` every few seconds.

```
TypingTransport.typing(chat_id: str, active: bool, *, thread_id: str | None) -> None
```

## VoiceTransport

Plays a reply while it is generated. Chunks are signed 16-bit little-endian PCM.

`from hermes_sdk.platform import VoiceTransport`

```
class VoiceTransport(PlatformAdapter, Protocol): ...
```

See [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### VoiceTransport.connect

Open the connection and start listening. Return whether it succeeded.

```
VoiceTransport.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### VoiceTransport.disconnect

Stop listening and close the connection.

```
VoiceTransport.disconnect() -> None
```

### VoiceTransport.send

Deliver one message and return its receipt.

```
VoiceTransport.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### VoiceTransport.get\_chat\_info

Look up a chat's name and kind.

```
VoiceTransport.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

### VoiceTransport.begin\_voice

Open a voice stream and return its ID, or `None` to receive an audio file instead.

```
VoiceTransport.begin_voice(chat_id: str, sample_rate: int, channels: int) -> str | None
```

### VoiceTransport.write\_voice

Play one chunk of PCM audio.

```
VoiceTransport.write_voice(stream_id: str, chunk: bytes) -> None
```

### VoiceTransport.end\_voice

Close the stream. `error` is set when synthesis failed.

```
VoiceTransport.end_voice(stream_id: str, *, interrupted: bool, error: str | None) -> None
```

## WebhookRequest

One POST to the platform's webhook. Nobody has checked who sent it.

`from hermes_sdk.platform import WebhookRequest`

```
WebhookRequest(
    path: str,
    headers: Mapping[str, str],
    body: bytes,
    remote: str | None = None,
)
```

## WebhookSpec

An HTTP endpoint that Hermes opens for the transport, which must implement `WebhookTransport`.

Hermes accepts POST requests on one path and passes them on unchecked: the transport verifies each one. The host and path come from the platform's `extra` settings under `host_key` and `path_key`, the port from `PlatformTraits.listen_port`. `Platform.seed` can fill all three from the environment. An unset or empty setting uses its default.

When one gateway serves several profiles, only the default profile opens the port. The others receive their webhooks at `/p/<profile><path>` on the default profile's API server or webhook listener, and `connect` fails when another platform of that profile already uses the path. Paths that listener serves itself, such as `/v1/...` and `/webhooks/...`, stay with it.

Only plugins bundled with Hermes and official or verified catalog plugins installed at the reviewed version may declare one. Any other plugin that does fails to load.

`from hermes_sdk.platform import WebhookSpec`

```
WebhookSpec(
    *,
    host_key: str,
    path_key: str,
    default_path: str,
    default_host: str = '127.0.0.1',
    max_body_bytes: int = 1024 * 1024,
)
```

## WebhookTransport

Receives its messages as webhooks on an endpoint that Hermes opens. Needs `PlatformTraits.webhook`.

`from hermes_sdk.platform import WebhookTransport`

```
class WebhookTransport(PlatformAdapter, Protocol): ...
```

See [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### WebhookTransport.connect

Open the connection and start listening. Return whether it succeeded.

```
WebhookTransport.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### WebhookTransport.disconnect

Stop listening and close the connection.

```
WebhookTransport.disconnect() -> None
```

### WebhookTransport.send

Deliver one message and return its receipt.

```
WebhookTransport.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### WebhookTransport.get\_chat\_info

Look up a chat's name and kind.

```
WebhookTransport.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

### WebhookTransport.webhook

Answer one request. Check its signature or token first: Hermes does not.

```
WebhookTransport.webhook(request: WebhookRequest) -> RouteResponse
```

See [`WebhookRequest`](/docs/developer-guide/plugins/sdk/platform#webhook-request), [`RouteResponse`](/docs/developer-guide/plugins/sdk/platform#route-response).

## button\_data

The callback data of a Telegram inline button that `plugin.button(prefix)` receives.

Raises `ValueError` when the data exceeds Telegram's 64-byte limit.

`from hermes_sdk.platform import button_data`

```
button_data(prefix: str, payload: str) -> str
```

## is\_silent

Whether a reply says only that the agent has nothing to send, such as `NO_REPLY`.

`autonomous` also accepts a marker with a short note, as scheduled jobs and webhooks write it.

`from hermes_sdk.platform import is_silent`

```
is_silent(text: str, *, autonomous: bool = False) -> bool
```

## strip\_silence\_marker

Drop a silence marker on the last line of a real reply. A bare marker stays as it is.

`from hermes_sdk.platform import strip_silence_marker`

```
strip_silence_marker(text: str) -> str
```
