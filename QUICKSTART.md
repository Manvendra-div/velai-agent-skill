# 🚀 Velai Agent Skill — Get Started in 5 Minutes

**For people who just want to use Velai with Claude, OpenCode, or Cursor.**

---

## What This Does

You can now ask your AI agent (Claude, OpenCode, etc.):

- _"Create a Velai project for my website"_
- _"Add a todo with a checklist"_
- _"Show me all my projects"_

Your AI agent will control Velai directly. No copy-pasting commands needed.

---

## Prerequisites (Take 1 minute)

Check you have:

- ✅ **Velai desktop app** — [Download here](https://github.com/Manvendra-div/velai/releases)
- ✅ **Claude Desktop** OR **OpenCode** OR **Cursor** — Pick one
- ✅ **Node.js 18+** (for the stdio MCP bridge) — [Download here](https://nodejs.org)

---

## Installation

### Step 1: Install the universal skill

For compatible agents such as OpenCode, Cursor, Cline, Windsurf, Codex, and Claude Code:

```bash
npx skills add Manvendra-div/velai-agent-skill
```

The skill provides Velai usage instructions. It does not replace the MCP server.

### Step 2: Configure the MCP server

For Claude Desktop and other MCP clients, use the published package:

```text
npx --yes velai-mcp-server@1.0.1
```

### Claude Desktop configuration

Edit Claude's MCP configuration:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux:** `~/.config/Claude/claude_desktop_config.json`

Add this:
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

Restart Claude Desktop → Done! ✅

---

### Other platforms

**OpenCode:**
```bash
opencode skill install /path/to/velai-agent-skill
```

**Cursor / Windsurf:**
Add to `.cursorrules`:
```
Include context from: /path/to/velai-agent-skill/SKILL.md
```

**Aider:**
```bash
aider --read /path/to/velai-agent-skill/SKILL.md
```

---

## Test It Works (1 minute)

```bash
# Check Velai is running
curl http://127.0.0.1:4137/api/data

# Should show your projects, todos, steps
# If error: Launch Velai first
```

---

## Use It! 🎉

Open Claude (or your agent) and try:

```
"Create a Velai project called 'Website Redesign' with these todos:
- Design homepage
- Build contact form
- Write tests"
```

Your AI agent will do it! ✅

---

## Need Help?

| Problem | Solution |
|---------|----------|
| "Can't connect to Velai" | Launch Velai desktop app first |
| "Claude doesn't show Velai tools" | Restart Claude Desktop, check config file |
| "Session not approved" | Check Claude window for permission prompt, click "Allow" |
| "Step content invalid" | See SKILL.md section 2 for correct format |

More? See **SKILL.md** section 7 (Troubleshooting).

---

## What's Included

- 📖 **SKILL.md** — Current universal agent reference
- 🔌 **MCP Server** — 19-tool stdio bridge for Claude, Cursor, Cline, Windsurf, and OpenCode
- 📚 **Examples** — Copy-paste workflows
- 🧪 **Tests** — Validation scripts
- 🛠️ **OpenAPI spec** — Full API contract

---

## Next Steps

1. ✅ Install the skill
2. ✅ Configure the MCP server
3. ✅ Restart your AI platform
4. ✅ Ask your agent to create a Velai project

---

## Questions?

- **FAQ:** See SKILL.md
- **Examples:** Check `examples/` folder
- **Issues:** [GitHub Issues](https://github.com/Manvendra-div/velai/issues)

---

**That's it!** Your AI agent now controls Velai. 🚀
