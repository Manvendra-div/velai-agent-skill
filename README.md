# Velai Universal Agent Package

Velai is an offline-first Agentic Context Compiler & Multi-Repo Execution Console. This standalone package provides the universal agent documentation, the v1 OpenAPI contract, JSON step schemas, examples, and a production-ready stdio MCP bridge.

**Velai Desktop must be installed and running locally.** The MCP server is only a typed bridge to the local daemon at `http://127.0.0.1:4137`; it is not a database, does not duplicate business logic, and does not execute commands itself.

## Compatibility

| Contract | Version |
|---|---|
| Skill package | 1.0.0 |
| MCP package | 1.0.0 |
| Velai API contract | v1 |
| Minimum Node.js | 18 |
| Minimum Velai | 0.1.0 |

## MCP quick start

```bash
cd /path/to/velai-agent-skill/mcp-server
npm ci
npm test
npm start
```

Claude Desktop local configuration (replace the example with your own absolute path):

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

Published-package configuration uses `npx -y velai-mcp-server` after npm account/name confirmation:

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

Other clients can launch the same stdio command. See `HOW_TO_USE_CLAUDE.md` for Claude, Cursor, Cline, Windsurf, and OpenCode setup patterns.

## What is exposed

The 19 MCP tools cover workspace data, compiled task context, project/repository/todo/step CRUD, project passwords and unlock, execution reports, Velai-owned verification, and batch deletion. See `ROUTE_TOOL_PARITY.md`, `openapi.yaml`, and `mcp-server/src/schemas.js` for the synchronized contract.

Mutations send `X-Agent-Session` and wait for Velai's desktop approval. A 403 means: click **Allow access** in Velai, then retry with the same session ID. The bridge never retries mutations automatically. Deletions clearly warn about cascade and irreversibility. Verification is powerful and is executed only by Velai under its policy.

## Configuration

- `VELAI_API_URL` — default `http://127.0.0.1:4137`
- `VELAI_SESSION_ID` — default `mcp-server-session`
- `VELAI_REQUEST_TIMEOUT_MS` — default `10000`

No credentials or API keys are stored in this repository. Passwords are sent to the local unlock/password endpoint only and are not persisted by the bridge.

## Validation

With Velai stopped, run the package tests:

```bash
cd mcp-server
npm ci
node --check index.js
npm test
npm pack --dry-run
```

With Velai running, `bash tests/validation.sh` checks the live API and documentation. Desktop validation remains:

```bash
cd /path/to/velai
bunx tsc --noEmit
bun run test
cd src-tauri && cargo test
```

## Files

- `mcp-server/` — publishable stdio package
- `openapi.yaml` — actual Rust Axum API v1
- `ROUTE_TOOL_PARITY.md` — route/tool/auth audit
- `SKILL.md` — universal agent instructions
- `schemas/` — typed step-content schemas
- `examples/` — HTTP workflows
- `tests/validation.sh` — live/API and package validation
- `RELEASE_CHECKLIST.md` — release gates and manual npm steps
