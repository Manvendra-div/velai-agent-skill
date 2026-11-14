# Velai Agent Skill — Universal AI Agent Control

Control Velai's offline-first workspace from any AI agent platform. This skill provides complete architectural context and a local HTTP API (port 4137) for programmatic workspace management.

**Supported Platforms:**
- Claude Desktop (via MCP) ⭐ **Recommended**
- OpenCode
- Cursor / Windsurf
- Cline / Aider
- Custom MCP servers
- Any HTTP-capable agent framework

---

## ⚡ Quick Start (2 minutes)

### Step 1: Install
```bash
bash install-velai-skill.sh
```

The installer will:
- ✅ Check prerequisites
- ✅ Auto-find the skill folder
- ✅ Ask which platform you use
- ✅ Install MCP for Claude (or other platform)
- ✅ Done!

**On Windows?** Use: `install-velai-skill.bat`

### Step 2: Restart Your AI Platform
Close and reopen Claude Desktop (or your chosen platform).

### Step 3: Start Using!
In Claude, ask:
```
Create a Velai project called "My First Project" 
with a todo "Test the integration"
```

Claude does it instantly! ✅

---

## 📖 Documentation

**New to Velai with Claude?**
→ Start here: [AFTER_INSTALL.md](./AFTER_INSTALL.md) (5 min read)

**Want detailed usage examples?**
→ Read: [HOW_TO_USE_CLAUDE.md](./HOW_TO_USE_CLAUDE.md) (complete guide)

**Need quick setup?**
→ Check: [QUICKSTART.md](./QUICKSTART.md) (for all platforms)

**Full API reference?**
→ See: [SKILL.md](./SKILL.md) (18,000+ words)

**Deployment guide?**
→ Read: [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) (for teams)

---

## 🎯 What You Can Do

### In Claude Desktop (Easiest)

Ask Claude naturally:
```
"Create a Velai project for Q4 goals with todos 
for each quarter objective"
```

Claude handles everything via MCP tools! No configuration needed.

### In OpenCode
```bash
opencode skill install /path/to/velai-agent-skill
```

### In Cursor / Windsurf
Add to `.cursorrules`:
```
Include context from: /path/to/velai-agent-skill/SKILL.md
```

### Manual Setup (Advanced)
See [Installation by Platform](#installation-by-platform) below.

---

## What You Can Do

**Read:** Inspect projects, todos, steps without permission prompts
```bash
curl http://127.0.0.1:4137/api/data | jq '.projects'
```

**Create & Modify:** Add/edit todos with rich content (markdown, code, checklists, tables)
```bash
# Requires one-time user approval via desktop prompt
```

**Organize:** Reorder, archive, encrypt projects and todos

**Automate:** Batch operations, unlock encrypted projects, generate reports

---

## Architecture

```
Project (active | archived | encrypted)
 └── Todo (todo | in_progress | done · priority · due date · tags)
      └── Step (markdown | code | checklist | link | table)
```

- **Local-first:** All data stored in SQLite on your machine
- **Offline:** No cloud sync, accounts, or network calls
- **Private:** Projects can be password-protected (PBKDF2-SHA256)
- **Real-time:** Desktop UI updates instantly on mutations

---

## Files in This Package

| File | Purpose |
|------|---------|
| `SKILL.md` | Main agent instructions (start here) |
| `openapi.yaml` | Complete API specification (3.1 with all schemas) |
| `mcp-server/` | MCP protocol implementation for Claude Desktop & others |
| `opencode/` | OpenCode skill packaging |
| `schemas/` | JSON Schema validation for step content types |
| `examples/` | Copy-paste workflows in bash, Python, JavaScript |
| `tests/` | Validation suite & health checks |

---

## Documentation Map

1. **New to Velai?** → Read [SKILL.md](./SKILL.md) (complete skill reference)
2. **Need API details?** → See [openapi.yaml](./openapi.yaml) (machine-readable contract)
3. **Copy-paste a workflow?** → Check [examples/](./examples/) directory
4. **Want to validate locally?** → Run [tests/validation.sh](./tests/validation.sh)
5. **Building an integration?** → Use [openapi.yaml](./openapi.yaml) with your code generator

---

## Common Workflows

### Inspect Your Workspace
```bash
curl http://127.0.0.1:4137/api/data | jq '.projects[] | {id, name, is_encrypted}'
```

### Create a Project with Multi-Step Todo
See [examples/create-project-workflow.sh](./examples/create-project-workflow.sh)

### Automate Task Cleanup
See [examples/batch-operations.sh](./examples/batch-operations.sh)

### Access an Encrypted Project
See [examples/encrypted-project-unlock.sh](./examples/encrypted-project-unlock.sh)

---

## Error Handling

| Error | Solution |
|-------|----------|
| `ECONNREFUSED` | Launch Velai desktop app |
| `403 Forbidden` | Check desktop app for permission prompt, click "Allow access" |
| `401 Unauthorized` | Wrong encryption password for project |
| `400 Bad Request` | Step content doesn't match schema for its kind |

See [SKILL.md](./SKILL.md) for full error matrix.

---

## Security

- **Session-based:** First mutation prompts user for approval
- **Local-only:** API only accessible from `127.0.0.1` (no network exposure)
- **Encryption:** Projects can be password-protected
- **Audit:** All mutations timestamped in database

---

## API Response Time

- **Read operations:** < 50ms
- **Write operations:** < 100ms
- **Real-time UI sync:** < 100ms

---

## License

Velai is proprietary software. This skill package follows the same license.

---

## Support

- **Questions?** See [SKILL.md](./SKILL.md) troubleshooting section
- **Found a bug?** [Open an issue](https://github.com/Manvendra-div/velai/issues)
- **API changes?** Check [CHANGELOG.md](./CHANGELOG.md)

---

## Version

- **Skill version:** 1.0.0
- **API version:** 1.0.0 (Velai 0.1.0+)
- **Updated:** 2026-11-12

