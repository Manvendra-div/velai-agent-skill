# Claude Desktop and MCP clients

Velai Desktop must be installed and running locally. The MCP server only bridges stdio MCP messages to `http://127.0.0.1:4137`.

## Local development configuration

Install and test:

```bash
cd /path/to/velai-agent-skill/mcp-server
npm ci
npm test
```

Add this to Claude Desktop's `claude_desktop_config.json`, replacing the placeholder with an absolute path on the user's machine:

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

## Published configuration

After the package name and npm account are confirmed:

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

There is no API key. Do not put passwords in configuration. The unlock tool forwards a supplied password to local Velai and the bridge does not store it.

## Other clients

- **Cursor / Cline / Windsurf:** add an MCP server named `velai` with command `node`, the local absolute `index.js` path, and the same environment variables. If the client supports npx, use `npx -y velai-mcp-server` after publication.
- **OpenCode:** install the universal skill with `opencode skill install /path/to/velai-agent-skill`; configure the same stdio MCP server if your OpenCode setup supports external MCP servers.

## Recommended use

Ask the client to call `velai_get_workspace` first. For writes, it must inspect IDs, describe the change, and wait for the Velai desktop approval prompt. Deletion tools are irreversible and may cascade. Verification commands are powerful and require approval; only Velai executes them.

## Troubleshooting

- No tools: restart the client and run `node /absolute/path/to/mcp-server/index.js` directly to check startup diagnostics on stderr.
- Cannot connect: launch Velai Desktop and test `/api/data`.
- 403: click **Allow access** in Velai, then retry with the same `VELAI_SESSION_ID`; approval can expire after 60 seconds.
- 401: the encrypted project password is incorrect. Never paste it into logs or configuration.
- 404: call `velai_get_workspace` again and use current IDs.
