# After installation

1. Install and launch **Velai Desktop**. The MCP bridge cannot work without the local daemon at `http://127.0.0.1:4137`.
2. Confirm it responds: `curl http://127.0.0.1:4137/api/data`.
3. Configure your agent using `HOW_TO_USE_CLAUDE.md`.
4. Restart the agent client and check its MCP tools list.
5. Start with `velai_get_workspace`; inspect IDs before any write.
6. When Velai displays **Allow access**, click it. If approval expires, retry the same mutation with the same session ID.

The package is only a stdio bridge to Velai. It does not contain a database, store passwords, or execute shell commands. Use `velai_verify_task` when Velai should run a verification command under its own timeout and approval policy.

## First safe prompt

> Show my Velai workspace, then summarize the projects and todos without changing anything.

## First mutation

> Create a Velai project named “Integration Test”. Before creating it, check whether a project with that name already exists.

The complete tool list is in `SKILL.md`; route and OpenAPI parity is in `ROUTE_TOOL_PARITY.md` and `openapi.yaml`.
