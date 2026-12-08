---
name: message-kit
description: >-
  Use MessageKit to send Telegram messages from agents through the message-kit
  MCP tool or CLI fallback. Make sure to use this skill whenever a user asks to
  send a Telegram message, use MessageKit, interact with the MessageKit toolset,
  verify MessageKit manually, or choose between MessageKit MCP and CLI
  workflows, even if they do not name the exact tool or command.
---

# MessageKit

Send Telegram messages reliably from an agent using either the MessageKit MCP
server (`telegram` tool) or the `messagekit` CLI.

## Choosing Between MCP and CLI

Pick the workflow based on what is available in your environment and what the
user is trying to accomplish:

| Situation | Recommended Workflow | Why |
| :--- | :--- | :--- |
| `message-kit` MCP server is connected | **MCP (`telegram` tool)** | Direct structured tool call (`chatId`, `message`), no shell overhead, and credentials stay in the MCP server environment. |
| No MCP server configured / tool unavailable | **CLI (`messagekit`)** | Works directly from any terminal where `@safeer99dev/message-kit` is installed. |
| User wants to test or verify MessageKit manually | **CLI (`messagekit`)** | Gives immediate stdout/stderr feedback and lets you verify local config and credentials end-to-end. |

Prefer the **MCP tool** for normal agentic messaging whenever it is available,
and fall back to the **CLI** when MCP is absent or when manual terminal
verification is requested.

---

## 1. MCP Workflow (Preferred)

MessageKit's local (`@safeer99dev/message-kit-mcp`) and remote MCP servers both
expose a single `telegram` tool.

### Tool Input

Provide both required non-empty string arguments:

- `chatId`: Target Telegram chat ID (string, e.g. `"123456789"`).
- `message`: Message text to send (string).

### Expected Result

On success, the tool returns:
- Text content: `Sent Telegram message <messageId> to chat <chatId>`
- Structured content: `{ "ok": true, "chatId": "<chatId>", "messageId": <number> }`

### Requirements & Troubleshooting

- **Local MCP (`message-kit-local`)**: Requires `TELEGRAM_BOT_TOKEN` in the MCP
  server's `env` configuration. If missing, the tool throws:
  `TELEGRAM_BOT_TOKEN is required. Configure it in your MCP client environment.`
- **Remote MCP (`message-kit-remote`)**: Uses Streamable HTTP at `/:botToken/mcp`
  with OAuth bearer authentication.

---

## 2. CLI Workflow (Fallback & Manual Verification)

Use the `messagekit` CLI (`@safeer99dev/message-kit`) when MCP is unavailable or
when verifying MessageKit manually in a shell.

### Step 1: Initialize the Bot Token (One-Time Setup)

Store the Telegram bot token in `~/.config/.message-kit/config.json`:

```bash
messagekit init --telegram-bot-token <botToken>
```

If `init` has not been run yet, `messagekit telegram` fails with:
`Telegram bot token is required. Run \`messagekit init\`.`

### Step 2: Send a Message

```bash
messagekit telegram <chatId> "<message>"
```

**Example:**

```bash
messagekit telegram 123456789 "Deployment finished."
```

On success, the CLI prints JSON to stdout:

```json
{"ok":true,"chatId":"123456789","messageId":42}
```

On failure, it prints the error message to stderr and sets exit code `1`.

### Manual Verification Checklist

When a user asks to verify MessageKit manually:
1. Check CLI availability with `messagekit --help`.
2. Ensure `~/.config/.message-kit/config.json` is configured via `messagekit init --telegram-bot-token <botToken>` (do not echo or log secret tokens back to the user).
3. Send a test message with `messagekit telegram <chatId> "<message>"` and confirm stdout returns `"ok":true` with a numeric `messageId`.
4. If verifying the MCP server as well, confirm the `telegram` tool is listed in the connected MCP tools and succeeds with the same `chatId` and a test `message`.
