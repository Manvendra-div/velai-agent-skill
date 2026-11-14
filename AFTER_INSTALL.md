# After Installation: Quick Visual Guide

## 🎯 Your Installation Checklist

```
✅ Ran: bash install-velai-skill.sh
✅ Selected: 1 (Claude Desktop)
✅ MCP server installed
✅ Claude config updated
```

---

## 📋 What Happens Next (Step by Step)

### Step 1: Restart Claude Desktop

```
Before:                          After:
┌─────────────────────────┐      ┌─────────────────────────┐
│  Claude Desktop         │      │  Claude Desktop         │
│  (Old version)          │  →   │  (With Velai tools)     │
│  ❌ No Velai tools      │      │  ✅ Velai tools added   │
└─────────────────────────┘      └─────────────────────────┘
```

**Action:** 
- Close Claude completely
- Open it again

---

### Step 2: Look for Tools Icon

When Claude opens, look at the **input area** (bottom of screen):

```
Claude Desktop Interface:

┌─────────────────────────────────────────────────────┐
│  Messages go here                                   │
│                                                     │
│                                                     │
├─────────────────────────────────────────────────────┤
│  Type your message here...          🔧 [ + ] [ ⋮ ] │
└─────────────────────────────────────────────────────┘
                                       ↑
                                    Tools icon
```

Click the **🔧 Tools** icon or **[ + ]** button.

---

### Step 3: See Velai Tools

When you click tools, you'll see available MCP servers:

```
Available Tools:
├─ 📦 velai (Our installation!)
│  ├─ velai_get_workspace
│  ├─ velai_create_project
│  ├─ velai_create_todo
│  ├─ velai_create_step
│  └─ ... (more tools)
└─ (Other MCP servers if installed)
```

**This means it's working!** ✅

---

## 💬 How to Actually Use It

### Method 1: Direct Request (Easiest)

Just **ask Claude naturally**:

```
Claude: Hello! How can I help you?

You: Create a Velai project called "Website Redesign" 
with todos for homepage, contact form, and analytics.

Claude: I'll create that project for you right now.
[Claude uses the Velai tools automatically]

Desktop Prompt: ┌─────────────────────┐
               │ Allow AI Control?   │
               │ [ Allow access ]    │
               └─────────────────────┘

You: [Click "Allow access"]

Claude: ✅ Project created! 
Details:
- ID: 550e8400-...
- Name: Website Redesign
- Todos: 3 created
```

**That's it!** Your project appears in Velai instantly.

---

### Method 2: Copy-Paste Examples

If you like copy-paste examples, use these:

**Example 1: Create Project with Todos**
```
Create a Velai project called "Q4 Goals" with:
- Todo: "Complete migration" (high priority, due Nov 30)
- Todo: "Write documentation" (medium priority)
- Todo: "Deploy to production" (high priority, due Dec 1)

For the first todo, add a checklist with steps to take.
```

**Example 2: Generate Report**
```
Show me all my Velai projects and:
- Count of todos in each
- Status breakdown (todo/in_progress/done)
- Any high-priority items
```

**Example 3: Code Example**
```
Add a code step to my "API Refactor" project's 
"Implement authentication" todo.
The code should be a TypeScript example of JWT tokens.
```

---

## 🔔 Permission Prompt Explained

### First Request

The **first time** you ask Claude to create/modify something:

```
╔═══════════════════════════════════════╗
║  Allow AI Agent Control?              ║
║                                       ║
║  Session: claude-code-session         ║
║  Action: POST /api/todos              ║
║  Timestamp: Now                       ║
║                                       ║
║  [ ✕ Deny ]  [ ✓ Allow access ]      ║
╚═══════════════════════════════════════╝
```

**What it means:**
- Claude wants to create a todo in Velai
- You must approve (security feature)
- This permission lasts 24 hours

**Action:** Click **"Allow access"** → Done!

### After First Approval

```
Time: Next 24 hours

Claude: "Create another todo"
You: "Yes"
Claude: ✅ Creates it immediately (no prompt)

[...]

Time: 24 hours later / App restarts

Claude: "Create a new project"
→ Permission prompt appears again
```

---

## ✅ Real-Time Sync

When Claude creates something, you see it **instantly** in Velai:

```
Timeline:
┌──────────────────────────────────────────┐
│ 13:05:00  You ask Claude                 │
│ 13:05:02  Claude uses velai_create_project tool
│ 13:05:03  MCP server calls Velai API     │
│ 13:05:04  Velai database updated        │
│ 13:05:05  ✅ Appears in Velai desktop app│
│           (You see it on screen!)       │
└──────────────────────────────────────────┘
        Total time: ~5 seconds
```

**No refresh needed** — Velai updates automatically!

---

## 📚 5 Common Things You'll Do

### 1. Create a Project

```
You: "Create a Velai project for my website redesign"

Claude does:
✅ Creates project
✅ Returns ID + name
✅ Shows in Velai instantly
```

---

### 2. Add Todos to a Project

```
You: "In my Website Redesign project, 
add a todo: Design homepage"

Claude does:
✅ Adds todo to that project
✅ Sets title
✅ Shows confirmation
✅ Visible in Velai
```

---

### 3. Add Step Details (Notes, Code, etc.)

```
You: "Add a markdown step to that todo 
with design considerations"

Claude does:
✅ Creates markdown step
✅ Adds your content
✅ Attached to the todo
✅ See it in Velai
```

---

### 4. Mark Work as Done

```
You: "Mark the Design homepage todo as done"

Claude does:
✅ Updates status → done
✅ Updates timestamp
✅ Shows in Velai (with checkmark)
```

---

### 5. Generate Reports

```
You: "Generate a report of what I completed this week"

Claude does:
✅ Queries Velai database
✅ Filters by "done" status + date
✅ Generates summary
✅ Shows on screen
```

---

## 🎯 If Something Doesn't Work

### "I don't see Velai tools"

```
Check list:
☐ Restarted Claude? (full close + reopen)
☐ Running this OS?
  - macOS: ~/Library/Application Support/Claude/claude_desktop_config.json
  - Windows: %APPDATA%\Claude\claude_desktop_config.json
  - Linux: ~/.config/Claude/claude_desktop_config.json
☐ File contains "velai"?
☐ Velai desktop app running?

If all yes: Run installer again
```

---

### "Claude says tool not found"

```
Checklist:
☐ Is Velai app running? (check your dock/taskbar)
☐ Can you reach it? Run: curl http://127.0.0.1:4137/api/data
☐ Restart Claude
☐ Try again
```

---

### "Permission prompt doesn't appear"

```
Why it happens:
- Claude window is hidden/minimized
- 60 second timeout expired
- Velai app wasn't running

Fix:
1. Make sure Claude window is visible
2. Act within 60 seconds
3. Make sure Velai is running
```

---

## 🚀 Start Now!

### Your First Command:

Open Claude Desktop and type:

```
Create a Velai project called "My First Velai Project"
with a todo "Test the integration"
```

Then:
1. ✅ Click "Allow access" on the desktop prompt
2. ✅ See Claude respond with confirmation
3. ✅ Open Velai app and see your project!

---

## 📖 Full Documentation

Need more details?

| Document | Contains |
|----------|----------|
| **HOW_TO_USE_CLAUDE.md** | Detailed usage examples |
| **SKILL.md** | Complete API reference |
| **README.md** | Installation guide |
| **QUICKSTART.md** | 5-minute quick start |
| **examples/** | Copy-paste workflows |

---

## 💡 Pro Tips

1. **Be descriptive:** Instead of "create a project", try "Create a project for Q4 planning with phases"

2. **Ask for templates:** "Create a project structure for a software release"

3. **Chain requests:** "Create project → add todos → add checklists" all in one message

4. **Use Claude's memory:** In the same conversation, ask follow-up questions about what you just created

5. **Combine with code:** Use Claude to write code AND track it in Velai

---

**You're ready to go!** 🎉

Open Claude Desktop and start using Velai. It just works.
