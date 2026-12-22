# Gateway platforms

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/platform

Copy MarkdownOpen in AI

Unreleased

No minimum Hermes Agent version has been announced.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [ApprovalCard](#approval-card)Copy Anchor Link

Approval buttons to render. Each action is `(label, choice, style)`.

`from hermes_sdk.platform import ApprovalCard`

Copy Text

```
ApprovalCard(session_key: str, request_id: str | None, actions: tuple[tuple[str, str, str], ...])
```

## [Attachment](#attachment)Copy Anchor Link

A received file saved on this machine.

`from hermes_sdk.platform import Attachment`

Copy Text

```
Attachment(path: str, mime_type: str, text_inlined: bool | None = None)
```

## [ButtonHandler](#button-handler)Copy Anchor Link

Handles an authorized button tap. Returned text answers the tap.

`from hermes_sdk.platform import ButtonHandler`

Copy Text

```
ButtonHandler = Callable[[Services, 'ButtonPress'], str | None | Awaitable[str | None]]
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services), [`ButtonPress`](/docs/developer-guide/plugins/sdk/platform#button-press).

## [ButtonPress](#button-press)Copy Anchor Link

A tap the gateway authorized on a button whose data starts with the declared prefix.

`from hermes_sdk.platform import ButtonPress`

Copy Text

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

## [CardAdapter](#card-adapter)Copy Anchor Link

A `PluginAdapter` for transports that render approval and clarify buttons.

`from hermes_sdk.platform import CardAdapter`

Copy Text

```
class CardAdapter(PluginAdapter): ...
```

See [`PluginAdapter`](/docs/developer-guide/plugins/sdk/platform#plugin-adapter).

### [CardAdapter.connect](#card-adapter-connect)Copy Anchor Link

Connect the transport and mark the platform connected.

Copy Text

```
CardAdapter.connect(*, is_reconnect: bool = False) -> bool
```

### [CardAdapter.disconnect](#card-adapter-disconnect)Copy Anchor Link

Disconnect the transport and stop accepting its messages.

Copy Text

```
CardAdapter.disconnect() -> None
```

### [CardAdapter.send](#card-adapter-send)Copy Anchor Link

Send text through the transport.

Copy Text

```
CardAdapter.send(chat_id: str, content: str, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### [CardAdapter.send\_image](#card-adapter-send-image)Copy Anchor Link

Send an image by URL.

Copy Text

```
CardAdapter.send_image(chat_id: str, image_url: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### [CardAdapter.send\_animation](#card-adapter-send-animation)Copy Anchor Link

Send an animation by URL.

Copy Text

```
CardAdapter.send_animation(chat_id: str, animation_url: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### [CardAdapter.send\_voice](#card-adapter-send-voice)Copy Anchor Link

Send a local audio file as a voice message.

Copy Text

```
CardAdapter.send_voice(chat_id: str, audio_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### [CardAdapter.send\_video](#card-adapter-send-video)Copy Anchor Link

Send a local video.

Copy Text

```
CardAdapter.send_video(chat_id: str, video_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### [CardAdapter.send\_document](#card-adapter-send-document)Copy Anchor Link

Send a local file.

Copy Text

```
CardAdapter.send_document(chat_id: str, file_path: str, caption: str | None = None, file_name: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### [CardAdapter.send\_image\_file](#card-adapter-send-image-file)Copy Anchor Link

Send a local image.

Copy Text

```
CardAdapter.send_image_file(chat_id: str, image_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### [CardAdapter.get\_chat\_info](#card-adapter-get-chat-info)Copy Anchor Link

Look up a chat through the transport.

Copy Text

```
CardAdapter.get_chat_info(chat_id: str) -> dict[str, str]
```

### [CardAdapter.receive](#card-adapter-receive)Copy Anchor Link

Route one inbound message into the gateway.

Copy Text

```
CardAdapter.receive(message: Inbound) -> None
```

See [`Inbound`](/docs/developer-guide/plugins/sdk/platform#inbound).

### [CardAdapter.send\_clarify](#card-adapter-send-clarify)Copy Anchor Link

Send a clarify question as a card, or as text when it has no choices.

Copy Text

```
CardAdapter.send_clarify(chat_id: str, question: str, choices: list[str] | None, clarify_id: str, session_key: str, metadata: dict[str, object] | None = None) -> SendResult
```

## [ChatInfo](#chat-info)Copy Anchor Link

A chat's display name and kind.

`from hermes_sdk.platform import ChatInfo`

Copy Text

```
ChatInfo(name: str, kind: Literal['dm', 'group', 'channel'])
```

## [ClarifyCard](#clarify-card)Copy Anchor Link

A clarify question's choices to render as buttons.

`from hermes_sdk.platform import ClarifyCard`

Copy Text

```
ClarifyCard(
    session_key: str,
    clarify_id: str,
    choices: tuple[str, ...],
    multi_select: bool,
)
```

## [Dispatch](#dispatch)Copy Anchor Link

Passes one inbound message to the gateway. Raises `RuntimeError` after its connection closes.

`from hermes_sdk.platform import Dispatch`

Copy Text

```
Dispatch = Callable[[Inbound], Awaitable[None]]
```

See [`Inbound`](/docs/developer-guide/plugins/sdk/platform#inbound).

## [HttpMethod](#http-method)Copy Anchor Link

HTTP methods a plugin route can serve.

`from hermes_sdk.platform import HttpMethod`

Copy Text

```
HttpMethod = Literal['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
```

## [Inbound](#inbound)Copy Anchor Link

A message the transport received.

`from hermes_sdk.platform import Inbound`

Copy Text

```
Inbound(
    chat_id: str,
    user_id: str,
    text: str,
    message_id: str | None = None,
    thread_id: str | None = None,
    chat_type: Literal['dm', 'group', 'channel'] = 'dm',
    chat_name: str | None = None,
    user_name: str | None = None,
    is_bot: bool = False,
    reply_to: str | None = None,
    media: tuple[Attachment, ...] = (),
    kind: Literal['text', 'command', 'photo', 'video', 'voice', 'audio', 'document', 'sticker', 'location'] = 'text',
)
```

See [`Attachment`](/docs/developer-guide/plugins/sdk/platform#attachment).

## [Media](#media)Copy Anchor Link

A file or URL to send. `source` is a path unless `kind` ends in `_url`.

`from hermes_sdk.platform import Media`

Copy Text

```
Media(kind: Literal['image', 'image_url', 'voice', 'video', 'document', 'animation_url'], source: str, filename: str | None = None)
```

## [Outbound](#outbound)Copy Anchor Link

A message for the transport to send.

`from hermes_sdk.platform import Outbound`

Copy Text

```
Outbound(
    chat_id: str,
    text: str,
    reply_to: str | None = None,
    thread_id: str | None = None,
    payload: Media | ApprovalCard | ClarifyCard | None = None,
)
```

See [`Media`](/docs/developer-guide/plugins/sdk/platform#media), [`ApprovalCard`](/docs/developer-guide/plugins/sdk/platform#approval-card), [`ClarifyCard`](/docs/developer-guide/plugins/sdk/platform#clarify-card).

## [Platform](#platform)Copy Anchor Link

Declare a gateway transport for one profile.

`available` checks dependencies with zero arguments or the plugin's services. `create` builds a new `PlatformAdapter` for each gateway adapter. Hermes passes it `dispatch` and `report_failure` on every connect; both stop working once that connection ends. Set `cards` when `send` renders approval and clarification buttons.

`access_policy` drops inbound messages that the platform's `dm_policy`, `group_policy`, `allow_from` and `group_allow_from` settings refuse, before the gateway's own allowlists run. A missing policy means `pairing`. An `open` policy needs `GATEWAY_ALLOW_ALL_USERS` or `<NAME>_ALLOW_ALL_USERS`, or the gateway refuses to start. `streaming_voice` plays spoken replies while they are generated; `create` must then return a `VoiceTransport`.

`from hermes_sdk.platform import Platform`

Copy Text

```
@dataclass(frozen=True, slots=True, kw_only=True, config=ConfigDict(strict=True, extra='forbid'))
class Platform:
    name: str
    label: str
    available: Callable[[], bool] | Callable[[Services], bool]
    create: Callable[[Services], PlatformAdapter]
    cards: bool = False
    access_policy: bool = False
    streaming_voice: bool = False
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services), [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

## [PlatformAdapter](#platform-adapter)Copy Anchor Link

The transport a messaging platform plugin implements.

`from hermes_sdk.platform import PlatformAdapter`

Copy Text

```
class PlatformAdapter(Protocol): ...
```

### [PlatformAdapter.connect](#platform-adapter-connect)Copy Anchor Link

Open the connection and start listening. Return whether it succeeded.

Copy Text

```
PlatformAdapter.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### [PlatformAdapter.disconnect](#platform-adapter-disconnect)Copy Anchor Link

Stop listening and close the connection.

Copy Text

```
PlatformAdapter.disconnect() -> None
```

### [PlatformAdapter.send](#platform-adapter-send)Copy Anchor Link

Deliver one message and return its receipt.

Copy Text

```
PlatformAdapter.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### [PlatformAdapter.get\_chat\_info](#platform-adapter-get-chat-info)Copy Anchor Link

Look up a chat's name and kind.

Copy Text

```
PlatformAdapter.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

## [PluginAdapter](#plugin-adapter)Copy Anchor Link

The gateway's side of a plugin transport. Hermes builds it; plugins implement `PlatformAdapter`.

`from hermes_sdk.platform import PluginAdapter`

Copy Text

```
PluginAdapter(config: PlatformConfig, platform: Platform, transport: PlatformAdapter)
```

See [`Platform`](/docs/developer-guide/plugins/sdk/platform#platform), [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### [PluginAdapter.connect](#plugin-adapter-connect)Copy Anchor Link

Connect the transport and mark the platform connected.

Copy Text

```
PluginAdapter.connect(*, is_reconnect: bool = False) -> bool
```

### [PluginAdapter.disconnect](#plugin-adapter-disconnect)Copy Anchor Link

Disconnect the transport and stop accepting its messages.

Copy Text

```
PluginAdapter.disconnect() -> None
```

### [PluginAdapter.receive](#plugin-adapter-receive)Copy Anchor Link

Route one inbound message into the gateway.

Copy Text

```
PluginAdapter.receive(message: Inbound) -> None
```

See [`Inbound`](/docs/developer-guide/plugins/sdk/platform#inbound).

### [PluginAdapter.get\_chat\_info](#plugin-adapter-get-chat-info)Copy Anchor Link

Look up a chat through the transport.

Copy Text

```
PluginAdapter.get_chat_info(chat_id: str) -> dict[str, str]
```

### [PluginAdapter.send](#plugin-adapter-send)Copy Anchor Link

Send text through the transport.

Copy Text

```
PluginAdapter.send(chat_id: str, content: str, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### [PluginAdapter.send\_image](#plugin-adapter-send-image)Copy Anchor Link

Send an image by URL.

Copy Text

```
PluginAdapter.send_image(chat_id: str, image_url: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### [PluginAdapter.send\_animation](#plugin-adapter-send-animation)Copy Anchor Link

Send an animation by URL.

Copy Text

```
PluginAdapter.send_animation(chat_id: str, animation_url: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None) -> SendResult
```

### [PluginAdapter.send\_document](#plugin-adapter-send-document)Copy Anchor Link

Send a local file.

Copy Text

```
PluginAdapter.send_document(chat_id: str, file_path: str, caption: str | None = None, file_name: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### [PluginAdapter.send\_image\_file](#plugin-adapter-send-image-file)Copy Anchor Link

Send a local image.

Copy Text

```
PluginAdapter.send_image_file(chat_id: str, image_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### [PluginAdapter.send\_video](#plugin-adapter-send-video)Copy Anchor Link

Send a local video.

Copy Text

```
PluginAdapter.send_video(chat_id: str, video_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

### [PluginAdapter.send\_voice](#plugin-adapter-send-voice)Copy Anchor Link

Send a local audio file as a voice message.

Copy Text

```
PluginAdapter.send_voice(chat_id: str, audio_path: str, caption: str | None = None, reply_to: str | None = None, metadata: Mapping[str, object] | None = None, **kwargs: object) -> SendResult
```

## [Receipt](#receipt)Copy Anchor Link

Success means the entire message was delivered, including attachments or buttons.

`from hermes_sdk.platform import Receipt`

Copy Text

```
Receipt(
    success: bool,
    message_id: str | None = None,
    error: str | None = None,
    retry_after: float | None = None,
)
```

## [ReportFailure](#report-failure)Copy Anchor Link

Tells the gateway that the listener stopped.

`from hermes_sdk.platform import ReportFailure`

Copy Text

```
class ReportFailure(Protocol): ...
```

### [ReportFailure.**call**](#report-failure-call)Copy Anchor Link

Report why the listener stopped. `retryable` lets the gateway reconnect.

Copy Text

```
ReportFailure.__call__(reason: str, *, retryable: bool) -> None
```

## [RouteHandler](#route-handler)Copy Anchor Link

Handles an authorized API route request, synchronously or not.

`from hermes_sdk.platform import RouteHandler`

Copy Text

```
RouteHandler = Callable[[Services, 'RouteRequest'], 'RouteResponse | Awaitable[RouteResponse]']
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services), [`RouteRequest`](/docs/developer-guide/plugins/sdk/platform#route-request), [`RouteResponse`](/docs/developer-guide/plugins/sdk/platform#route-response).

## [RouteRequest](#route-request)Copy Anchor Link

An API server request that already passed the server's key check.

`from hermes_sdk.platform import RouteRequest`

Copy Text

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

## [RouteResponse](#route-response)Copy Anchor Link

A plugin route's reply.

`from hermes_sdk.platform import RouteResponse`

Copy Text

```
RouteResponse(status: int = 200, body: str | bytes = '', content_type: str = 'text/plain')
```

## [VoiceTransport](#voice-transport)Copy Anchor Link

Plays a reply while it is generated. Chunks are signed 16-bit little-endian PCM.

`from hermes_sdk.platform import VoiceTransport`

Copy Text

```
class VoiceTransport(PlatformAdapter, Protocol): ...
```

See [`PlatformAdapter`](/docs/developer-guide/plugins/sdk/platform#platform-adapter).

### [VoiceTransport.connect](#voice-transport-connect)Copy Anchor Link

Open the connection and start listening. Return whether it succeeded.

Copy Text

```
VoiceTransport.connect(dispatch: Dispatch, *, report_failure: ReportFailure, is_reconnect: bool) -> bool
```

See [`Dispatch`](/docs/developer-guide/plugins/sdk/platform#dispatch), [`ReportFailure`](/docs/developer-guide/plugins/sdk/platform#report-failure).

### [VoiceTransport.disconnect](#voice-transport-disconnect)Copy Anchor Link

Stop listening and close the connection.

Copy Text

```
VoiceTransport.disconnect() -> None
```

### [VoiceTransport.send](#voice-transport-send)Copy Anchor Link

Deliver one message and return its receipt.

Copy Text

```
VoiceTransport.send(message: Outbound) -> Receipt
```

See [`Outbound`](/docs/developer-guide/plugins/sdk/platform#outbound), [`Receipt`](/docs/developer-guide/plugins/sdk/platform#receipt).

### [VoiceTransport.get\_chat\_info](#voice-transport-get-chat-info)Copy Anchor Link

Look up a chat's name and kind.

Copy Text

```
VoiceTransport.get_chat_info(chat_id: str) -> ChatInfo
```

See [`ChatInfo`](/docs/developer-guide/plugins/sdk/platform#chat-info).

### [VoiceTransport.begin\_voice](#voice-transport-begin-voice)Copy Anchor Link

Open a voice stream and return its ID, or `None` to receive an audio file instead.

Copy Text

```
VoiceTransport.begin_voice(chat_id: str, sample_rate: int, channels: int) -> str | None
```

### [VoiceTransport.write\_voice](#voice-transport-write-voice)Copy Anchor Link

Play one chunk of PCM audio.

Copy Text

```
VoiceTransport.write_voice(stream_id: str, chunk: bytes) -> None
```

### [VoiceTransport.end\_voice](#voice-transport-end-voice)Copy Anchor Link

Close the stream. `error` is set when synthesis failed.

Copy Text

```
VoiceTransport.end_voice(stream_id: str, *, interrupted: bool, error: str | None) -> None
```

## [button\_data](#button_data)Copy Anchor Link

The callback data of a Telegram inline button that `plugin.button(prefix)` receives.

Raises `ValueError` when the data exceeds Telegram's 64-byte limit.

`from hermes_sdk.platform import button_data`

Copy Text

```
button_data(prefix: str, payload: str) -> str
```

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/platform.md)
