# Changelog

## [1.1.0] - 2026-12-18

### New features and OpenAPI endpoints

- Added `velai_get_repository_diff` MCP tool and `/api/repositories/{id}/diff` OpenAPI endpoint for inspecting unified git diffs and file changes.
- Added `velai_get_task_diff` MCP tool and `/api/tasks/{id}/diff` OpenAPI endpoint for inspecting unified git diff reports across repositories connected to a task's project.
- Updated compatibility definitions for MCP package version 1.1.0.

## [1.0.0] - 2026-12-01

### Production MCP release

- Rebuilt the MCP server as consistent ESM for Node.js 18+.
- Added native-fetch API client with configurable URL, session, timeout, safe JSON parsing, and actionable credential-safe errors.
- Added all 19 current agent tools, including task context, execution reports, verification, repository operations, and batch deletion.
- Added strict JSON schemas, typed step-content validation, cascade/deletion warnings, and approval guidance.
- Added offline HTTP-client, tool, validation, and stdio protocol tests.
- Corrected OpenAPI to match the Rust Axum routes, response shapes, query budget, and `repository_ids` batch deletion.
- Added npm package metadata, LICENSE, clean release files, and Node 18/20/22 CI.
- Redacted project password hashes from serialized desktop API project responses.
- Added approval to repository refresh, which persists Git state like other mutations.

### Compatibility

- Skill package: 1.0.0
- MCP package: 1.0.0
- Velai API contract: v1
- Minimum Node.js: 18
- Minimum Velai: 0.1.0

## [1.0.1] - 2026-12-01

### MCP executable fix

- Fixed the npm/npx executable entrypoint so the stdio server starts through package-manager shims.
- Kept the package CLI behavior independent of the caller's `process.argv[1]` path.
