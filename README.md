<p align="center">
  <img src="./assets/banner.svg" alt="MessageKit Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Runtime-Bun-fbf0df?style=for-the-badge&logo=bun&logoColor=black" alt="Bun" />
  <img src="https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Protocol-MCP-6366f1?style=for-the-badge" alt="Model Context Protocol" />
  <img src="https://img.shields.io/badge/Channel-Telegram-26A5E4?style=for-the-badge&logo=telegram&logoColor=white" alt="Telegram" />
</p>

---

**MessageKit** is a TypeScript monorepo for sending Telegram messages from AI agents and terminals. It provides a shared core library, a standalone CLI, a local stdio MCP server, a Clerk-authenticated remote Streamable HTTP MCP server, and an agent skill that teaches AI assistants when to use each workflow.

## ✨ Highlights

- 🔌 **Local & Remote MCP Servers** — Expose the `telegram` tool over `stdio` (`@safeer99dev/message-kit-mcp`) or Streamable HTTP with Clerk OAuth (`apps/remote-mcp`).
- 💻 **CLI Fallback** — Send messages or verify setup manually from any terminal using `messagekit` (`@safeer99dev/message-kit`).
- 🛡️ **Schema-Validated Core** — All inputs, API requests, and responses are validated with Zod in `@safeer99dev/message-kit-core`.
- 🧠 **Agent Skill Included** — [`skills/message-kit/SKILL.md`](./skills/message-kit/SKILL.md) guides agents to prefer MCP and fall back to the CLI when needed.

---

## 🗺️ Project Flow

```mermaid
flowchart TD
    U["User or AI Agent"] --> S{"MessageKit Skill / Workflow"}
    S -->|"MCP server connected"| M{"Transport Type?"}
    S -->|"No MCP or manual test"| CLI["CLI: messagekit telegram"]

    M -->|"Local stdio"| LMCP["Local MCP (@safeer99dev/message-kit-mcp)"]
    M -->|"Remote HTTP"| RMCP["Remote MCP (apps/remote-mcp)"]

    RMCP -->|"Bearer Token"| AUTH["Clerk OAuth Verification"]
    AUTH -->|"Authorized"| CORE

    LMCP -->|"TELEGRAM_BOT_TOKEN env"| CORE["Core (@safeer99dev/message-kit-core)"]
    CLI -->|"~/.config/.message-kit/config.json"| CORE

    CORE -->|"Zod validation + POST"| TG["Telegram Bot API (sendMessage)"]
    TG -->|"ok, chatId, messageId"| U
```

---

## 📦 Workspace Structure

| Package / App | Name | Description |
| :--- | :--- | :--- |
| [`packages/core`](./packages/core) | `@safeer99dev/message-kit-core` | Shared Zod schemas and `sendTelegramMessage` helper calling the Telegram Bot API. |
| [`packages/cli`](./packages/cli) | `@safeer99dev/message-kit` | CLI binary (`messagekit`) with `init` and `telegram` commands. |
| [`packages/local-mcp`](./packages/local-mcp) | `@safeer99dev/message-kit-mcp` | Local `stdio` MCP server (`messagekit-mcp`) exposing the `telegram` tool. |
| [`apps/remote-mcp`](./apps/remote-mcp) | `message-kit-remote-mcp` | Hono + Clerk OAuth Streamable HTTP MCP server (`/:botToken/mcp`). |
| [`skills/message-kit`](./skills/message-kit) | `message-kit` | Agent skill documenting MCP and CLI usage. |

---

## 🚀 Quick Start

### 1. 💻 Using the CLI

Install the CLI globally:

```bash
npm install -g @safeer99dev/message-kit
```

Save your Telegram bot token (stored in `~/.config/.message-kit/config.json`):

```bash
messagekit init --telegram-bot-token <your-bot-token>
```

Send a message:

```bash
messagekit telegram <chatId> "Hello from MessageKit!"
```

Example JSON output:

```json
{"ok":true,"chatId":"123456789","messageId":42}
```

---

### 2. 🔌 Using the Local MCP Server

Configure your MCP client (for example, `~/.gemini/config/mcp_config.json` in Antigravity) to run `@safeer99dev/message-kit-mcp` via `stdio`:

```json
{
  "mcpServers": {
    "message-kit": {
      "command": "npx",
      "args": ["-y", "@safeer99dev/message-kit-mcp"],
      "env": {
        "TELEGRAM_BOT_TOKEN": "<your-bot-token>"
      }
    }
  }
}
```

Once connected, agents can call the `telegram` tool with:
- `chatId` *(string)* — Target Telegram chat ID
- `message` *(string)* — Message text to send

---

### 3. 🌐 Running the Remote MCP Server

Copy `.env.example` to `.env` and fill in your Clerk credentials:

```env
TELEGRAM_BOT_TOKEN=
CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
```

Start the remote server from the workspace:

```bash
bun run dev:remote-mcp
```

It exposes:
- `GET /.well-known/oauth-protected-resource/:botToken/mcp` — OAuth protected resource metadata
- `POST /:botToken/mcp` — Authenticated Streamable HTTP MCP endpoint

---

## 🛠️ Development

Install workspace dependencies with Bun:

```bash
bun install
```

Useful scripts from [`package.json`](./package.json):

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `dev:cli` | `bun run dev:cli` | Run the CLI directly from TypeScript source |
| `dev:local-mcp` | `bun run dev:local-mcp` | Run the local MCP server from source |
| `dev:remote-mcp` | `bun run dev:remote-mcp` | Run the remote MCP server from source |
| `build:core` | `bun run build:core` | Bundle `@safeer99dev/message-kit-core` with `tsdown` |
| `build:cli` | `bun run build:cli` | Bundle `@safeer99dev/message-kit` with `tsdown` |
| `build:local-mcp` | `bun run build:local-mcp` | Bundle `@safeer99dev/message-kit-mcp` with `tsdown` |
| `typecheck` | `bun run typecheck` | Run `tsc --noEmit` across the workspace |
| `lint` | `bun run lint` | Lint with `oxlint` |
| `format:check` | `bun run format:check` | Check formatting with `oxfmt` |
