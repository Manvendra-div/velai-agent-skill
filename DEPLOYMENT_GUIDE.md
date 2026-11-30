# Velai deployment and distribution guide

This package is a local integration, not a hosted service. Each user must install and launch Velai Desktop. Keep Velai bound to `127.0.0.1`; do not expose it on a network interface.

## Prerequisites

- Velai Desktop 0.1.0 or newer, installed and running
- Node.js 18 or newer for the MCP bridge
- One MCP-capable client: Claude Desktop, Cursor, Cline, Windsurf, or OpenCode

## Local package deployment

```bash
git clone https://github.com/Manvendra-div/velai-agent-skill.git
cd velai-agent-skill/mcp-server
npm ci
node --check index.js
npm test
npm pack --dry-run
```

Configure the client with the absolute path to `mcp-server/index.js`; do not hard-code a maintainer's path. Use `VELAI_API_URL`, `VELAI_SESSION_ID`, and optionally `VELAI_REQUEST_TIMEOUT_MS` in client environment configuration.

## npm distribution

The current package metadata uses `velai-mcp-server`. Confirm npm ownership/name availability before publication; do not publish from CI automatically. A publication candidate must pass `npm pack --dry-run` and contain only `index.js`, `src/`, `README.md`, and `LICENSE` from the package files list.

Consumers launch it with:

```bash
npx -y velai-mcp-server
```

## Platform registration

- Claude Desktop: use `HOW_TO_USE_CLAUDE.md`.
- Cursor, Cline, and Windsurf: register the same stdio command in MCP settings.
- OpenCode: install the root skill and register the MCP server where external MCP servers are enabled.

## Release validation

```bash
cd mcp-server
npm ci
node --check index.js
npm test
npm pack --dry-run
cd ..
bash tests/validation.sh
```

When the desktop repository is available:

```bash
cd /path/to/velai
bunx tsc --noEmit
bun run test
cd src-tauri && cargo test
```

## Security and operations

The bridge sends `X-Agent-Session` only on mutations, maps errors without credentials, and never retries mutations. Velai owns permission approval, password hashing, repository inspection, and command execution. The internal `/api/auth/resolve` route is not exposed as an agent tool.
