# Velai MCP Server

Production-ready stdio MCP bridge for the local [Velai](https://github.com/Manvendra-div/velai) desktop API.

**This package is only an adapter.** It has no database, does not implement Velai business logic, does not execute commands itself, and never sends data to a cloud service. Velai Desktop must be installed and running locally at `http://127.0.0.1:4137`.

## Compatibility

- Skill package version: **1.0.0**
- MCP package version: **1.0.1**
- Velai API contract: **v1**
- Minimum Node.js: **18**
- Minimum Velai version: **0.1.0**

## Install

### Local development

```bash
cd /path/to/velai-agent-skill/mcp-server
npm install
node --check index.js
npm test
```

Claude Desktop configuration (replace the path with the local absolute path):

```json
{
  "mcpServers": {
    "velai": {
      "command": "node",
      "args": ["/absolute/path/to/velai-agent-skill/mcp-server/index.js"],
      "env": {
        "VELAI_API_URL": "http://127.0.0.1:4137",
        "VELAI_SESSION_ID": "claude-desktop"
      }
    }
  }
}
```

### npm installation

The package name is currently `velai-mcp-server`. Confirm the final npm name and account before publishing; this repository does not publish automatically.

```bash
npx -y velai-mcp-server
```

Published-package Claude Desktop configuration:

```json
{
  "mcpServers": {
    "velai": {
      "command": "npx",
      "args": ["-y", "velai-mcp-server"],
      "env": {
        "VELAI_API_URL": "http://127.0.0.1:4137",
        "VELAI_SESSION_ID": "claude-desktop"
      }
    }
  }
}
```

No API key or password belongs in this configuration. A project password is accepted only for the unlock call and is not stored by this bridge.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `VELAI_API_URL` | `http://127.0.0.1:4137` | Local Velai HTTP API base URL |
| `VELAI_SESSION_ID` | `mcp-server-session` | Stable session ID used on mutation requests |
| `VELAI_REQUEST_TIMEOUT_MS` | `10000` | HTTP request timeout |

The bridge sends `X-Agent-Session` on every mutation. Velai displays its own desktop approval prompt; the bridge never bypasses it and never retries mutations automatically.

## Tools

The server exposes all v1 routes intended for agents: workspace and task context reads; project, repository, todo, and step CRUD; project unlock/password operations; execution reporting; verification; and batch deletion. Run `tools/list` through any MCP client to inspect the authoritative schemas.

Verification commands are powerful. Velai owns command execution and its 60-second timeout; this MCP process never executes them locally.

## Errors

Errors are actionable and credential-safe: connection refused, timeout, malformed JSON, invalid payload (400), encrypted-project failure (401), desktop approval (403), missing resource (404), conflict (409), and server errors (500+) are mapped without returning request headers, passwords, or tokens.

## Development

```bash
npm ci
node --check index.js
npm test
npm pack --dry-run
```

The release tarball contains only `index.js`, `src/`, `README.md`, and `LICENSE`.
