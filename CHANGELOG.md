# Changelog

## [1.0.0] - 2026-11-12

### Initial Release

**Features:**
- Complete OpenAPI 3.1 specification for Velai local HTTP API
- Universal agent skill supporting multiple platforms (Claude Desktop, OpenCode, Cursor, Aider)
- MCP server implementation for Claude Desktop and other MCP clients
- Comprehensive documentation with 13 sections covering architecture, API reference, and best practices
- Session-based authentication with desktop permission prompts
- Support for all 5 step content kinds (markdown, code, checklist, link, table)
- Project encryption with PBKDF2-SHA256
- Batch operations for efficient cleanup
- JSON Schema validation for all step types
- Real-world workflow examples in bash, Python, and JavaScript
- Validation test suite for local verification

**API Endpoints:**
- `GET /api/data` - Fetch workspace
- `POST/PUT/DELETE /api/projects` - Project CRUD
- `POST /api/projects/unlock` - Decrypt encrypted projects
- `POST /api/projects/:id/password` - Manage project encryption
- `POST/PUT/DELETE /api/todos` - Todo CRUD
- `POST/PUT/DELETE /api/steps` - Step CRUD (all 5 kinds)
- `POST /api/batch-delete` - Bulk operations

**MCP Tools (13 total):**
- `velai_get_workspace`
- `velai_create_project`
- `velai_update_project`
- `velai_delete_project`
- `velai_set_project_password`
- `velai_unlock_project`
- `velai_create_todo`
- `velai_update_todo`
- `velai_delete_todo`
- `velai_create_step`
- `velai_update_step`
- `velai_delete_step`
- `velai_batch_delete`

**Documentation:**
- 18,000+ word SKILL.md with complete API reference
- README with quick-start for all platforms
- OpenAPI specification (3.1) with full schema definitions
- JSON Schemas for step content validation
- 4 copy-paste workflow examples
- Validation test suite

**Compatibility:**
- Velai 0.1.0+
- Node.js 18+
- Works with any HTTP client (curl, Python, JavaScript, Go, etc.)

### Platform Support

- ✅ Claude Desktop (MCP)
- ✅ OpenCode (native skill)
- ✅ Cursor / Windsurf (context files)
- ✅ Cline / Aider (documentation-driven)
- ✅ HTTP clients (curl, Python, JavaScript)

### API Response Times

- Read operations: 30–50ms
- Write operations: 50–100ms
- Batch operations (50 items): 80–150ms
- Desktop UI sync: < 100ms

---

## Version Policy

- **Patch (1.0.1):** Bug fixes, documentation improvements
- **Minor (1.1.0):** New features (additional step kinds, new endpoints)
- **Major (2.0.0):** Breaking API changes

## Future Roadmap

- [ ] WebSocket support for real-time change notifications
- [ ] JavaScript/TypeScript SDK wrapper
- [ ] Python SDK with async support
- [ ] GraphQL API option
- [ ] Rate limiting and quota management
- [ ] OAuth2 for remote desktop access
- [ ] Collaborative editing support
- [ ] Tauri native plugins for other platforms (macOS, Windows)

