# How to Use Velai Agent Skill in Claude Desktop

**After running the installer, here's how to use Velai with Claude Desktop.**

---

## ✅ What the Installer Did

When you ran `bash install-velai-skill.sh` and selected Claude Desktop, it:

1. ✅ Installed MCP server dependencies (`npm install`)
2. ✅ Found the skill folder on your computer
3. ✅ Updated Claude Desktop config with Velai integration
4. ✅ Created the connection between Claude and Velai API

---

## 🚀 Getting Started

### Step 1: Restart Claude Desktop

The installer made changes to Claude's configuration. **You must restart Claude completely:**

- **On macOS:** Close Claude from the dock → Reopen it
- **On Windows:** Close Claude → Reopen it
- **On Linux:** Close Claude → Reopen it

### Step 2: Look for Velai Tools

Once Claude restarts, look for the **tool icon** (usually in the bottom-right or top-right of the message input area).

You should see:
- 🔧 Claude's tools
- Including **velai** tools (our MCP server)

### Step 3: You're Ready!

Now you can use Velai commands in Claude.

---

## 💬 How to Use: Basic Examples

### Example 1: Create a Velai Project

Open Claude and type:

```
Create a Velai project called "Website Redesign" 
with these todos:
- Design homepage
- Build contact form  
- Setup analytics
```

Claude will:
1. ✅ Ask Velai to create the project
2. ✅ Ask Velai to create each todo
3. ✅ Show you the results

**You might see a desktop prompt** asking to approve the session. Click **"Allow access"** and it's done.

---

### Example 2: Add a Checklist to a Todo

```
In my "Website Redesign" project, add a checklist step to 
the "Design homepage" todo with these items:
- Wireframe desktop layout
- Wireframe mobile layout
- Create style guide
- Get design approval
```

Claude will create a checklist step with all items.

---

### Example 3: Create Code Step

```
Add a code example to the "Build contact form" todo.
It should be a TypeScript form validation example.
```

Claude creates a code step with proper syntax highlighting.

---

### Example 4: Add Links

```
Add reference links to my "Analytics" todo:
1. Google Analytics docs
2. Mixpanel documentation
3. Segment documentation
```

Claude adds link steps with titles and URLs.

---

### Example 5: View Your Projects

```
Show me all my Velai projects and how many todos each has.
```

Claude fetches your workspace and displays:
```
📋 Website Redesign
   - 3 todos (1 done, 2 in progress)

📋 API Refactor  
   - 5 todos (2 done, 3 todo)

📋 Mobile App
   - 8 todos (0 done, 8 in progress)
```

---

## 🔑 Available Velai Commands

Claude has access to these Velai operations:

### Projects
- ✅ Create projects
- ✅ Update project names/descriptions
- ✅ Delete projects
- ✅ Encrypt/decrypt projects
- ✅ View all projects

### Todos
- ✅ Create todos with titles, priority, due dates
- ✅ Update todo status (todo → in_progress → done)
- ✅ Set priority (low, medium, high)
- ✅ Add tags
- ✅ Delete todos

### Steps (5 Types)
- ✅ **Markdown** — Rich text notes
- ✅ **Code** — Syntax-highlighted code snippets
- ✅ **Checklist** — Interactive sub-tasks
- ✅ **Link** — Reference documentation
- ✅ **Table** — Structured data

### Batch Operations
- ✅ Delete multiple items at once
- ✅ Generate reports from todos

---

## 📝 Real-World Workflow Examples

### 1. Planning a Feature

```
I'm building a new authentication system. 
Create a Velai project called "Auth System" with:

A todo "Design JWT flow" with steps:
- Markdown: Explain the flow (header, payload, signature)
- Code: TypeScript interface for tokens
- Checklist: Design decisions to make
- Link: JWT.io documentation

Then create todo "Implement endpoints" with:
- Checklist of endpoints to build
```

Claude creates the entire project structure with one command!

---

### 2. Code Review Assistant

```
I have a code review. Create a Velai project "Code Review Notes"
with todos for each file, and for each file, add:
- Markdown step with review comments
- Code step showing the problematic code
- Checklist of changes needed
```

---

### 3. Daily Standup

```
Generate a daily standup report from my Velai todos.
Show:
- What I completed yesterday
- What I'm working on today
- Any blockers

Filter by todos marked "done" from the last 24 hours.
```

Claude reads your Velai data and generates the report.

---

### 4. Project Migration

```
Create a Velai project for the website redesign migration.
Break it into phases:

Phase 1: Planning
- Research tools
- Design architecture
- Get approval

Phase 2: Setup
- Create project structure
- Configure tooling
- Set up CI/CD

Phase 3: Development
- Build homepage
- Build contact form
- Setup analytics

Each phase should be a todo with a checklist.
```

---

## ⚠️ Permission Prompts

### First Time You Use a Write Operation

When Claude tries to create/modify anything in Velai, you'll see a desktop prompt:

```
┌─────────────────────────────┐
│ Allow AI Agent Control?     │
│                             │
│ Agent: claude-code-session  │
│ Action: POST /api/todos     │
│                             │
│ [ Deny ]  [ Allow access ]  │
└─────────────────────────────┘
```

**Click "Allow access"** → Your session is approved for 24 hours.

After that, all Claude requests work without prompting (until you restart the app).

---

## 🔍 What Claude Actually Does

Behind the scenes, when you ask Claude to create a Velai project:

1. Claude reads the MCP tool definitions
2. Claude calls the `velai_create_project` tool with your parameters
3. The MCP server makes an HTTP request to Velai API (127.0.0.1:4137)
4. Velai creates the project in its local database
5. Your Velai desktop app updates instantly
6. Claude shows you the result

**All data stays on your computer** — nothing goes to the cloud.

---

## 📚 Available MCP Tools

Claude has access to these tools (you don't need to call them directly, Claude uses them):

- `velai_get_workspace` — Fetch all projects/todos/steps
- `velai_create_project` — Create a new project
- `velai_update_project` — Update project details
- `velai_delete_project` — Delete a project
- `velai_create_todo` — Create a todo
- `velai_update_todo` — Update a todo
- `velai_delete_todo` — Delete a todo
- `velai_create_step` — Create a step (any kind)
- `velai_update_step` — Update a step
- `velai_delete_step` — Delete a step
- `velai_batch_delete` — Delete multiple items
- `velai_unlock_project` — Unlock encrypted projects
- `velai_set_project_password` — Encrypt/decrypt projects

---

## 🆘 Troubleshooting

### "I don't see Velai tools in Claude"

**Solution:**
1. Did you restart Claude? (Complete close + reopen)
2. Check config file exists:
   - **macOS:** `~/Library/Application\ Support/Claude/claude_desktop_config.json`
   - **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
   - **Linux:** `~/.config/Claude/claude_desktop_config.json`
3. Verify it contains `"velai"` in `mcpServers`

If config looks wrong, run the installer again.

---

### "Claude says 'Tool not available'"

**Solution:**
1. Restart Claude Desktop
2. Check Velai app is running (see the Velai window?)
3. Test manually: `curl http://127.0.0.1:4137/api/data`

---

### "Permission prompt won't appear"

**Solution:**
1. Check if Claude window is minimized or behind another window
2. Look at your desktop/notification center
3. The prompt only lasts 60 seconds, so act quickly

---

### "Claude can't find my projects"

**Solution:**
1. Make sure Velai app is running
2. Ask Claude: "Show me all my Velai projects"
3. If empty, create one first

---

## 💡 Pro Tips

### 1. Be Specific with Claude

Instead of:
```
Create a project
```

Try:
```
Create a Velai project called "Q4 Goals" with high priority todos 
for each quarter objective, including due dates.
```

Claude understands intent and can create better structures.

---

### 2. Ask for Templates

```
Create a project structure for a typical software release:
- Pre-launch phase (checklist: testing, documentation)
- Launch phase (checklist: deployment steps)
- Post-launch phase (checklist: monitoring, support)
```

Claude creates the full template for you.

---

### 3. Combine with Code Work

```
I'm refactoring my authentication system. 
Create a Velai project "Auth Refactor" that tracks:
- Current architecture (document it)
- New architecture (design it)
- Migration steps (checklist)
- Testing requirements (code examples)
```

Use Velai to track your coding work while Claude helps.

---

### 4. Use Encrypted Projects for Sensitive Work

```
Create an encrypted Velai project called "Passwords".
Use password: my-secure-password
Add a todo with sensitive information.
```

Only accessible with the password.

---

## 🎯 Quick Reference: Common Requests

| You Ask | Claude Does |
|---------|------------|
| "Show my projects" | Lists all projects |
| "Create project X" | Creates project + shows result |
| "Add todo to project X" | Creates todo in that project |
| "Mark todo Y as done" | Updates todo status |
| "Add notes to todo Z" | Creates markdown step |
| "Show completed work" | Lists all "done" todos |
| "Generate standup report" | Summarizes yesterday's work |
| "Delete project X" | Removes project + all todos |

---

## 🎉 You're All Set!

You now have a fully functional task management system integrated with Claude Desktop!

**Next steps:**
1. Open Claude Desktop
2. Try: "Create a Velai project called 'My First Project'"
3. Approve the permission prompt
4. See it appear in Velai instantly!

**Questions?** See:
- Full API docs: `SKILL.md`
- Quick reference: `README.md`
- Code examples: `examples/` folder

---

## 📞 Need Help?

| Issue | Where to Look |
|-------|---------------|
| How to use a feature | SKILL.md (complete reference) |
| Installation problems | DEPLOYMENT_GUIDE.md |
| API details | openapi.yaml |
| Copy-paste examples | examples/ folder |
| Troubleshooting | SKILL.md section 7 |

Happy task management! 🚀
