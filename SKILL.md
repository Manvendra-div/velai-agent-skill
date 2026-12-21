---
name: velai-agent-skill
description: Universal agent skill for Velai, providing MCP tools and API guidance for compiling context and verifying tasks.
---

# Velai Universal Agent Skill

## Architecture and boundary

Velai is an offline-first Agentic Context Compiler & Multi-Repo Execution Console. Velai Desktop owns the SQLite database, Axum HTTP API, Git inspection, context compiler, permission prompt, and verification command execution. This package is documentation plus a thin MCP adapter. Do not create a second database, reimplement business logic, bypass approval, or execute verification commands locally.

Velai Desktop must be installed and running locally. The default API is `http://127.0.0.1:4137`; never recommend binding it to `0.0.0.0`.

## Compatibility

- Skill package version: **1.0.0**
- MCP package version: **1.1.0**
- Velai API contract: **v1**
- Minimum Node.js: **18**
- Minimum Velai version: **0.1.0**

## Discovery-first workflow

1. Call `velai_get_workspace` before choosing IDs or creating duplicates.
2. Inspect `projects`, `repositories`, `todos`, and `steps`; encrypted projects are not included in visible child collections.
3. Use `velai_get_task_context` for a task's compiled prompt package. `token_budget` is a positive integer and defaults to 8192.
4. Before a mutation, explain what will change and inspect the target IDs.
5. For a 403, tell the user to click **Allow access** in Velai and retry with the same session ID. Do not automatically retry a mutation.
6. Report execution after work and use `velai_verify_task` only when the user approves verification.

## Data model and enum values

- Project status: `active`, `archived`.
- Todo status: `todo`, `in_progress`, `done`.
- Todo priority: `low`, `medium`, `high`.
- Step kinds: `markdown`, `code`, `checklist`, `link`, `table`.
- Markdown content: `{ "text": string }`.
- Code content: `{ "language": string, "code": string }`.
- Checklist content: `{ "items": [{ "text": string, "checked": boolean }] }`.
- Link content: `{ "title": string, "url": string, "description"?: string }`.
- Table content: `{ "rows": [{ "cells": string[] }] }`.

Use `openapi.yaml` and `schemas/` as the machine-readable contract. Step content must match its selected kind.

## HTTP/API behavior

Read routes: `GET /api/data`, `GET /api/tasks/:id/context`.

Read-like unlock route: `POST /api/projects/unlock` accepts a password but does not require the agent approval header. Incorrect passwords are 401; missing encrypted projects are 404.

Mutation routes require `X-Agent-Session`: project CRUD/password, repository register/refresh/delete, todo CRUD, step CRUD, execution reports, verification, and batch delete. The desktop prompt may wait up to 60 seconds. The bridge default session is `mcp-server-session`; configure `VELAI_SESSION_ID` for each client.

Deletion may cascade through foreign keys: project → repositories/todos → steps/execution runs, and todo → steps/execution runs. Deletion is irreversible. Verify IDs and ask for approval before calling deletion tools.

The verifier endpoint is powerful. `velai_verify_task` calls `POST /api/tasks/:id/verify`; Velai selects or executes the command and enforces its 60-second timeout. The MCP package never invokes a shell.

## Safe error recovery

| Error | Action |
|---|---|
| Connection refused | Start Velai Desktop and retry. |
| Timeout | Confirm Velai is healthy; retry the read or ask the user. |
| 400 | Correct IDs, required fields, enum, budget, or step content. |
| 401 | Ask the user to provide the correct encrypted-project password; never log it. |
| 403 | Click **Allow access** in Velai, then retry with the same session ID. |
| 404 | Refresh workspace and verify the resource ID. |
| 409 | Refresh workspace and resolve the conflict. |
| 500+ | Inspect Velai desktop logs and wait for the daemon to recover. |

The MCP bridge never returns passwords, tokens, authorization headers, or request headers in errors.

## Tool inventory

`velai_get_workspace`, `velai_get_task_context`, `velai_report_task_execution`, `velai_verify_task`, `velai_register_repository`, `velai_refresh_repository`, `velai_delete_repository`, `velai_create_project`, `velai_update_project`, `velai_delete_project`, `velai_set_project_password`, `velai_unlock_project`, `velai_create_todo`, `velai_update_todo`, `velai_delete_todo`, `velai_create_step`, `velai_update_step`, `velai_delete_step`, and `velai_batch_delete`.

See `ROUTE_TOOL_PARITY.md` for the route/auth audit. The internal `/api/auth/resolve` route is intentionally not an agent tool because exposing it could bypass the desktop approval UI.

## Platform setup

- Claude Desktop: use `HOW_TO_USE_CLAUDE.md` and launch the MCP package with `node` or `npx`.
- Cursor/Cline/Windsurf: register the same stdio MCP command in the client's MCP settings; use a distinct `VELAI_SESSION_ID`.
- OpenCode: install this directory as a skill using `opencode skill install /path/to/velai-agent-skill`; use the MCP command when MCP tools are enabled.

No absolute developer filesystem paths, secrets, or API keys belong in this package. `/path/to/...` in examples is a placeholder for each user's local path.
