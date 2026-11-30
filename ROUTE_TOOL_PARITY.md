# Velai API / MCP parity

Verified against `velai/src-tauri/src/server.rs` on 2026-12-01. `X-Agent-Session` is sent on every route whose handler calls `check_auth`; read routes and project unlock intentionally do not send it.

| Desktop API route | MCP tool | Auth | Implemented? |
|---|---|---|---|
| GET `/api/data` | `velai_get_workspace` | none | yes |
| GET `/api/tasks/:id/context` | `velai_get_task_context` | none | yes |
| POST `/api/projects/unlock` | `velai_unlock_project` | none; password | yes |
| POST `/api/projects` | `velai_create_project` | approval/session | yes |
| PUT `/api/projects/:id` | `velai_update_project` | approval/session | yes |
| DELETE `/api/projects/:id` | `velai_delete_project` | approval/session | yes |
| POST `/api/projects/:id/password` | `velai_set_project_password` | approval/session | yes |
| POST `/api/repositories` | `velai_register_repository` | approval/session | yes |
| POST `/api/repositories/:id/refresh` | `velai_refresh_repository` | approval/session | yes |
| DELETE `/api/repositories/:id` | `velai_delete_repository` | approval/session | yes |
| POST `/api/todos` | `velai_create_todo` | approval/session | yes |
| PUT `/api/todos/:id` | `velai_update_todo` | approval/session | yes |
| DELETE `/api/todos/:id` | `velai_delete_todo` | approval/session | yes |
| POST `/api/steps` | `velai_create_step` | approval/session | yes |
| PUT `/api/steps/:id` | `velai_update_step` | approval/session | yes |
| DELETE `/api/steps/:id` | `velai_delete_step` | approval/session | yes |
| POST `/api/tasks/:id/execution` | `velai_report_task_execution` | approval/session | yes |
| POST `/api/tasks/:id/verify` | `velai_verify_task` | approval/session | yes |
| POST `/api/batch-delete` | `velai_batch_delete` | approval/session | yes |
| POST `/api/auth/resolve` | none | desktop UI internal | intentionally not exposed |

The MCP server does not expose `/api/auth/resolve`: calling it would bypass the desktop's user-facing approval workflow rather than act as a safe agent operation.
