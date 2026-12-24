# Commands and RPC

**Source:** https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/sdk/commands

Copy MarkdownOpen in AI

Beta

Requires Hermes Agent v1.1.0 or later. The API can still change while it is in beta.

Part of the [Python plugin SDK reference](/docs/developer-guide/plugins/sdk).

## [CliArgument](#cli-argument)Copy Anchor Link

One declared positional, long option or one-letter option.

`--long-name` and `-y` are options; any other name is a positional. The handler reads the value under the name without its dashes. Hermes reads `-h`, `-p`, `-c` and `-r` itself. A flag is `False` unless supplied. A `negatable` flag also accepts `--no-<name>` and is `None` unless supplied. `kind` converts each value. `choices` and `default` use converted values. `optional` applies only to a positional. `repeat` collects every option occurrence into a tuple. Omitting a repeated option with no default gives `None`; a tuple default is extended by supplied values (`argparse` `append` semantics). `aliases` are other spellings of an option, such as `("-y",)` for `--yes`; the handler still reads the value under `name`. An alias cannot be one of the four letters above, `--help`, `--profile`, `--continue` or `--resume`. `hidden` leaves an option out of `--help`.

`from hermes_sdk import CliArgument` or `from hermes_sdk.commands import CliArgument`

Copy Text

```
CliArgument(
    name: str,
    help: str = '',
    flag: bool = False,
    kind: type[str] | type[int] | type[float] = str,
    choices: tuple[CliScalar, ...] = (),
    default: CliValue = None,
    optional: bool = False,
    repeat: bool = False,
    negatable: bool = False,
    aliases: tuple[str, ...] = (),
    hidden: bool = False,
)
```

See [`CliValue`](/docs/developer-guide/plugins/sdk/commands#cli-value).

### [CliArgument.is\_option](#cli-argument-is-option)Copy Anchor Link

Whether the name declares an option rather than a positional.

Copy Text

```
CliArgument.is_option: bool
```

### [CliArgument.dest](#cli-argument-dest)Copy Anchor Link

The key the handler reads this value under.

Copy Text

```
CliArgument.dest: str
```

## [CliContext](#cli-context)Copy Anchor Link

A CLI invocation has a profile but no active chat.

Call `echo` and `wait` from the handler's own thread. The first Ctrl-C makes `wait` return `True`. A second Ctrl-C ends the command with status 130 while the handler is still running.

`from hermes_sdk import CliContext` or `from hermes_sdk.commands import CliContext`

Copy Text

```
@dataclass(frozen=True, slots=True)
class CliContext:
    plugin_id: str
    services: Services
    ui: CliUI | None = field(default=None, kw_only=True)
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services), [`CliUI`](/docs/developer-guide/plugins/sdk/commands#cli-ui).

### [CliContext.interactive](#cli-context-interactive)Copy Anchor Link

Whether a person can answer at this terminal; the same fact as `ui.interactive`.

Copy Text

```
CliContext.interactive: bool
```

### [CliContext.echo](#cli-context-echo)Copy Anchor Link

Show one line in the user's terminal now, before the handler returns.

`style` shows it as Hermes' own `info`, `success`, `warning`, `error` or `header` line. `TestHost` and a `Platform`'s `setup` show a styled line as plain text.

Copy Text

```
CliContext.echo(text: str, *, style: CliStyle | None = None) -> None
```

See [`CliStyle`](/docs/developer-guide/plugins/sdk/commands#cli-style).

### [CliContext.wait](#cli-context-wait)Copy Anchor Link

Sleep up to `seconds`, or until Ctrl-C with `None`. Returns whether the user interrupted.

Copy Text

```
CliContext.wait(seconds: float | None = None) -> bool
```

## [CliResult](#cli-result)Copy Anchor Link

Text to print and the process status for the CLI action.

`from hermes_sdk import CliResult` or `from hermes_sdk.commands import CliResult`

Copy Text

```
CliResult(text: str = '', status: int = 0)
```

## [CliUI](#cli-ui)Copy Anchor Link

The user's terminal while the command runs. A cancelled picker returns None.

`interactive` is `True` when a person can answer: Hermes' own standard input and output are both a terminal. Read it instead of `sys.stdin.isatty()`, which is always `False` in the plugin host. The `setup` of a `Platform` does not get this fact yet and reads `False`.

`from hermes_sdk import CliUI` or `from hermes_sdk.commands import CliUI`

Copy Text

```
@dataclass(frozen=True, slots=True)
class CliUI:
    interactive: bool = field(default=False, kw_only=True)
```

### [CliUI.choose](#cli-ui-choose)Copy Anchor Link

Pick one choice and return its value. `None` when canceled or when there are no choices.

`description` stays on screen above the list. `searchable` lets `/` filter it.

Copy Text

```
CliUI.choose(title: str, choices: Sequence[Choice], *, selected: str = '', description: str = '', searchable: bool = False) -> str | None
```

See [`Choice`](/docs/developer-guide/plugins/sdk/services#choice).

### [CliUI.checklist](#cli-ui-checklist)Copy Anchor Link

Pick any number of choices and return their values. `None` when canceled.

Copy Text

```
CliUI.checklist(title: str, choices: Sequence[Choice], *, selected: Sequence[str] = ()) -> tuple[str, ...] | None
```

See [`Choice`](/docs/developer-guide/plugins/sdk/services#choice).

### [CliUI.ask](#cli-ui-ask)Copy Anchor Link

Prompt for text. `secret=True` hides the input.

Copy Text

```
CliUI.ask(prompt: str, *, default: str = '', secret: bool = False) -> str | None
```

### [CliUI.confirm](#cli-ui-confirm)Copy Anchor Link

Ask a yes or no question.

Copy Text

```
CliUI.confirm(prompt: str, *, default: bool = False) -> bool
```

### [CliUI.prompt\_model](#cli-ui-prompt-model)Copy Anchor Link

Pick one model from the supplied identifiers.

With `provider`, the provider ID that serves them, the list shows Hermes' prices and an expensive choice asks for confirmation.

Copy Text

```
CliUI.prompt_model(models: Sequence[str], *, current: str = '', title: str = 'Select model:', provider: str | None = None) -> str | None
```

### [CliUI.read\_input](#cli-ui-read-input)Copy Anchor Link

Read piped or typed input to its end: end of file, or Ctrl-D at a terminal.

`raw=True` accepts a long paste at a POSIX terminal, which otherwise cuts each line at about 4 KB (1 KB on macOS). The paste is not shown. It changes nothing for piped input or on Windows, where Ctrl-Z then Enter ends the input. Input over `max_bytes` of UTF-8 raises `ValueError` and is never returned in part. The largest `max_bytes` is the default, 1 MiB. Ctrl-C gives an empty string; on Windows, piped input must end first.

Copy Text

```
CliUI.read_input(*, raw: bool = False, max_bytes: int = 1048576) -> str
```

### [CliUI.open\_browser](#cli-ui-open-browser)Copy Anchor Link

Open an `http` or `https` page in the user's graphical browser. Returns whether it opened.

`False`, never an error, for any other address and where no local browser can open: a script, an SSH or cloud IDE session, or a machine without a display. Print the address as well.

Copy Text

```
CliUI.open_browser(url: str) -> bool
```

## [CommandContext](#command-context)Copy Anchor Link

The surface and session that submitted a slash command.

`from hermes_sdk import CommandContext` or `from hermes_sdk.commands import CommandContext`

Copy Text

```
@dataclass(frozen=True, slots=True)
class CommandContext:
    session_id: str
    session_key: str
    platform: str
    source: str
```

### [CommandContext.services](#command-context-services)Copy Anchor Link

The serving profile's services. Raises `RuntimeError` when none are bound.

Copy Text

```
CommandContext.services: Services
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

### [CommandContext.session](#command-context-session)Copy Anchor Link

The chat behind this call. Raises `RuntimeError` when there is none.

Copy Text

```
CommandContext.session: SessionService
```

See [`SessionService`](/docs/developer-guide/plugins/sdk/services#session-service).

### [CommandContext.ask\_choice](#command-context-ask-choice)Copy Anchor Link

Ask the person who typed the command to pick one choice and return its value.

Returns `None` when they cancel or this surface cannot ask; then reply with how to choose by typing the command's arguments. Call it from a synchronous handler.

Copy Text

```
CommandContext.ask_choice(title: str, choices: Sequence[Choice]) -> str | None
```

See [`Choice`](/docs/developer-guide/plugins/sdk/services#choice).

## [CliStyle](#cli-style)Copy Anchor Link

How `CliContext.echo` shows a line: Hermes' own indent or symbol, and its color where the terminal has one.

`from hermes_sdk.commands import CliStyle`

Copy Text

```
CliStyle = Literal['info', 'success', 'warning', 'error', 'header']
```

## [CliValue](#cli-value)Copy Anchor Link

A parsed CLI value: a scalar, a tuple for a repeated option, or `None` when omitted.

`from hermes_sdk.commands import CliValue`

Copy Text

```
CliValue = CliScalar | tuple[CliScalar, ...] | None
```

## [RpcContext](#rpc-context)Copy Anchor Link

The session selected by the client and the plugin's profile services.

`from hermes_sdk.commands import RpcContext`

Copy Text

```
RpcContext(session_id: str, services: Services)
```

See [`Services`](/docs/developer-guide/plugins/sdk/services#services).

[Edit on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/developer-guide/plugins/sdk/commands.md)
