# Velai Agent Control Skill

**Complete architectural context and API reference for AI agents controlling Velai.**

This skill activates when you mention Velai, local task management, or want to control `http://127.0.0.1:4137`. Use it to inspect, create, modify, and organize projects, todos, and richly formatted steps.

---

## 1. Overview & Architecture

### What is Velai?

Velai is an **offline-first Agentic Context Compiler & Multi-Repo Execution Console**:
- **Projects** group commercial software work (active, archived, or encrypted)
- **Repositories** connect local Git codebases and expose branch, commit, and dirty state
- **Todos** are task contracts with priority, due dates, tags, and acceptance steps
- **Compiled contexts** combine criteria, diffs, and targeted file slices within token budgets
- **Execution runs** record agent sessions, commits, statuses, verification output, and logs

```
Project (active | archived | encrypted)
 ├── Repository (path · branch · HEAD · clean/dirty)
 └── Task / Todo (status: todo | in_progress | done)
      ├── Step (markdown | code | checklist | link | table)
      ├── Compiled context (token budget · diffs · file slices)
      └── Execution runs (session · commit · verification logs)
```

**Key properties:**
- **Local-first:** SQLite database on the user's machine, no cloud sync
- **Offline:** Fully functional without network access
- **Private:** Projects can be password-protected with PBKDF2-SHA256 encryption
- **Real-time:** Desktop UI updates instantly when agents mutate data, refresh Git state, or report execution

---

## 2. Information Model & Step Kinds

### Projects

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "API Refactor",
  "description": "Modernize REST endpoints",
  "status": "active",
  "is_encrypted": false,
  "created_at": 1694524800000,
  "updated_at": 1694611200000,
  "order_index": 0
}
```

**Fields:**
- `id` — UUID (read-only after creation)
- `name` — Required, 1–200 characters
- `description` — Optional, markdown-aware
- `status` — `"active"` or `"archived"`
- `is_encrypted` — Boolean; locked projects hide todos/steps until authenticated
- `created_at`, `updated_at` — Unix timestamp in milliseconds
- `order_index` — For manual ordering (no drag-drop UI yet)

### Todos

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "project_id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Implement rate limiting",
  "status": "in_progress",
  "priority": "high",
  "due_date": 1694697600000,
  "tags": ["backend", "security"],
  "created_at": 1694524800000,
  "updated_at": 1694611200000,
  "order_index": 2
}
```

**Fields:**
- `id` — UUID (read-only)
- `project_id` — Parent project UUID (immutable)
- `title` — Required, task description
- `status` — `"todo"` | `"in_progress"` | `"done"`
- `priority` — `"low"` | `"medium"` | `"high"`
- `due_date` — Unix timestamp (ms) or null
- `tags` — Array of strings
- `order_index` — Explicit ordering

### Steps (5 Kinds)

Every step has `id`, `todo_id`, `kind`, `content`, `done`, `created_at`, `updated_at`, `order_index`.

The `content` field's schema depends on `kind`:

#### 1. Markdown
Rich formatted text with headers, lists, and code blocks.

```json
{
  "kind": "markdown",
  "content": {
    "text": "## Implementation Plan\n\n1. Review architecture\n2. Add OpenAPI spec\n3. Test endpoints\n\n### Code Style\n- Use TypeScript\n- Strict types"
  }
}
```

**Content schema:**
```json
{
  "type": "object",
  "required": ["text"],
  "properties": {
    "text": { "type": "string" }
  }
}
```

#### 2. Code
Syntax-highlighted code snippets.

```json
{
  "kind": "code",
  "content": {
    "language": "typescript",
    "code": "export async function createTodo(\n  projectId: string,\n  title: string\n): Promise<Todo> {\n  return await db.newTodo({ projectId, title });\n}"
  }
}
```

**Content schema:**
```json
{
  "type": "object",
  "required": ["language", "code"],
  "properties": {
    "language": {
      "type": "string",
      "examples": ["typescript", "python", "rust", "javascript", "sql"]
    },
    "code": { "type": "string" }
  }
}
```

#### 3. Checklist
Interactive sub-task lists.

```json
{
  "kind": "checklist",
  "content": {
    "items": [
      { "text": "Design schema", "checked": true },
      { "text": "Implement CRUD endpoints", "checked": true },
      { "text": "Write tests", "checked": false },
      { "text": "Deploy to production", "checked": false }
    ]
  }
}
```

**Content schema:**
```json
{
  "type": "object",
  "required": ["items"],
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["text", "checked"],
        "properties": {
          "text": { "type": "string" },
          "checked": { "type": "boolean" }
        }
      }
    }
  }
}
```

#### 4. Link
Reference links with metadata.

```json
{
  "kind": "link",
  "content": {
    "title": "Tauri Documentation",
    "url": "https://v2.tauri.app",
    "description": "Official guide for Tauri 2 desktop apps"
  }
}
```

**Content schema:**
```json
{
  "type": "object",
  "required": ["title", "url"],
  "properties": {
    "title": { "type": "string" },
    "url": { "type": "string", "format": "uri" },
    "description": { "type": "string" }
  }
}
```

#### 5. Table
Structured tabular data.

```json
{
  "kind": "table",
  "content": {
    "rows": [
      { "cells": ["Component", "Owner", "Status"] },
      { "cells": ["Auth API", "Alice", "Done"] },
      { "cells": ["UI Sheet", "Bob", "In Progress"] },
      { "cells": ["Tests", "Charlie", "Blocked"] }
    ]
  }
}
```

**Content schema:**
```json
{
  "type": "object",
  "required": ["rows"],
  "properties": {
    "rows": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["cells"],
        "properties": {
          "cells": {
            "type": "array",
            "items": { "type": "string" }
          }
        }
      }
    }
  }
}
```

---

## 3. Session Authentication & Permissions

### How It Works

1. **Read operations** (GET `/api/data`, GET endpoints) require **no permission**.
2. **First mutation** (POST/PUT/DELETE to create/modify/delete) triggers a desktop prompt:
   ```
   ╔═══════════════════════════════════════╗
   ║   Allow AI Agent Control?             ║
   ║                                       ║
   ║   Agent: "claude-code-session"        ║
   ║   Action: POST /api/todos             ║
   ║                                       ║
   ║   [ Deny ]  [ Allow access ]          ║
   ╚═══════════════════════════════════════╝
   ```

3. **User clicks "Allow access"** → Session becomes trusted for 24 hours (or until app restart).

4. **Subsequent requests** in the same session bypass the prompt.

### Session Header

Include this header in **all mutation requests**:
```
X-Agent-Session: <your-session-id>
```

**Examples:**
- `X-Agent-Session: claude-code-session` (for Claude Code)
- `X-Agent-Session: cursor-agent` (for Cursor)
- `X-Agent-Session: my-custom-agent` (for custom scripts)

If omitted, defaults to `"default-agent-session"`.

### Permission Timeout

- **Desktop prompt timeout:** 60 seconds
- **Session duration:** Until app restart or 24 hours
- **User can revoke:** Via desktop app settings (future feature)

### Error Responses

| Status | Meaning | Recovery |
|--------|---------|----------|
| `403 Forbidden` | Session denied or expired | Check desktop app for prompt; click "Allow access" |
| `401 Unauthorized` | Encrypted project, wrong password | Use `/api/projects/unlock` with correct password |

---

## 4. API Reference

### Base URL
```
http://127.0.0.1:4137
```

### Authentication Headers
```
X-Agent-Session: <session-id>
Content-Type: application/json
```

### Quick Reference Table

| Operation | Method | Endpoint | Auth | Status |
|-----------|--------|----------|------|--------|
| Get workspace | GET | `/api/data` | — | ✅ |
| Get task context | GET | `/api/tasks/:id/context` | — | ✅ |
| Report execution | POST | `/api/tasks/:id/execution` | ✓ | ✅ |
| Connect repository | POST | `/api/repositories` | ✓ | ✅ |
| Refresh repository | POST | `/api/repositories/:id/refresh` | — | ✅ |
| Disconnect repository | DELETE | `/api/repositories/:id` | ✓ | ✅ |
| Unlock project | POST | `/api/projects/unlock` | — | ✅ |
| Create project | POST | `/api/projects` | ✓ | ✅ |
| Update project | PUT | `/api/projects/:id` | ✓ | ✅ |
| Delete project | DELETE | `/api/projects/:id` | ✓ | ✅ |
| Set project password | POST | `/api/projects/:id/password` | ✓ | ✅ |
| Create todo | POST | `/api/todos` | ✓ | ✅ |
| Update todo | PUT | `/api/todos/:id` | ✓ | ✅ |
| Delete todo | DELETE | `/api/todos/:id` | ✓ | ✅ |
| Create step | POST | `/api/steps` | ✓ | ✅ |
| Update step | PUT | `/api/steps/:id` | ✓ | ✅ |
| Delete step | DELETE | `/api/steps/:id` | ✓ | ✅ |
| Batch delete | POST | `/api/batch-delete` | ✓ | ✅ |

---

## 5. Endpoint Details

### GET /api/data

Fetch all projects, todos, and steps. **Encrypted projects are excluded** (use `/api/projects/unlock` first).

**Request:**
```bash
curl http://127.0.0.1:4137/api/data
```

**Response (200 OK):**
```json
{
  "projects": [
    {
      "id": "uuid",
      "name": "Active Project",
      "status": "active",
      "is_encrypted": false,
      "created_at": 1694524800000,
      "updated_at": 1694611200000,
      "order_index": 0
    }
  ],
  "todos": [
    {
      "id": "uuid",
      "project_id": "uuid",
      "title": "Task title",
      "status": "todo",
      "priority": "high",
      "due_date": null,
      "tags": ["tag1"],
      "created_at": 1694524800000,
      "updated_at": 1694611200000,
      "order_index": 0
    }
  ],
  "repositories": [
    {
      "id": "uuid",
      "project_id": "uuid",
      "name": "velai",
      "path": "/home/user/projects/velai",
      "active_branch": "main",
      "head_commit": "a1b2c3d",
      "is_dirty": false,
      "created_at": 1694524800000,
      "updated_at": 1694611200000
    }
  ],
  "steps": [
    {
      "id": "uuid",
      "todo_id": "uuid",
      "kind": "markdown",
      "content": { "text": "..." },
      "done": false,
      "created_at": 1694524800000,
      "updated_at": 1694611200000,
      "order_index": 0
    }
  ]
}
```

---

### GET /api/tasks/:id/context

Compile and retrieve a token-budgeted, hallucination-resistant context package for a specific task. Gathers task specifications, acceptance criteria steps, multi-repo workspace states, active Git diffs, and targeted file slices.

**Request:**
```bash
curl http://127.0.0.1:4137/api/tasks/TODO_ID/context
```

**Response (200 OK):**
```json
{
  "todo_id": "TODO_ID",
  "project_name": "Velai Core",
  "task_title": "Implement rate limiting",
  "token_budget": 8192,
  "estimated_tokens": 3420,
  "estimated_savings_pct": 58.2,
  "prompt_package": "# Task Specification: Implement rate limiting\n...",
  "sections": {
    "task_contract": "# Task Specification...",
    "repository_states": "## Multi-Repository Workspace Environment...",
    "git_diffs": "### Working Tree Diff: velai...",
    "file_slices": [...],
    "guardrails": "## Anti-Hallucination & Execution Guardrails..."
  }
}
```

---

### POST /api/tasks/:id/execution

Record an agent execution run outcome against a task (e.g. success, failure, commit hash, logs).

**Request:**
```bash
curl -X POST http://127.0.0.1:4137/api/tasks/TODO_ID/execution \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "session_id": "claude-code",
    "commit_hash": "a1b2c3d",
    "status": "success",
    "logs": "All unit tests passed cleanly."
  }'
```

---

### POST /api/repositories

Connect an existing local Git repository to a project. Inspects active branch, commit hash, and dirty status.

**Request:**
```bash
curl -X POST http://127.0.0.1:4137/api/repositories \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "project_id": "PROJECT_ID",
    "path": "/absolute/path/to/git-repo",
    "name": "backend-api"
  }'
```

---

### POST /api/repositories/:id/refresh

Re-inspect active Git branch, HEAD commit, and dirty state.

**Request:**
```bash
curl -X POST http://127.0.0.1:4137/api/repositories/REPO_ID/refresh
```

---

### DELETE /api/repositories/:id

Disconnect and remove a registered Git repository from Velai.

**Request:**
```bash
curl -X DELETE http://127.0.0.1:4137/api/repositories/REPO_ID \
  -H "X-Agent-Session: my-session"
```

---

### POST /api/projects

Create a new project.

**Request:**
```bash
curl -X POST http://127.0.0.1:4137/api/projects \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "name": "API Refactor",
    "description": "Modernize REST endpoints"
  }'
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "API Refactor",
  "description": "Modernize REST endpoints",
  "status": "active",
  "is_encrypted": false,
  "created_at": 1694524800000,
  "updated_at": 1694524800000,
  "order_index": 0
}
```

---

### PUT /api/projects/:id

Update an existing project.

**Request:**
```bash
curl -X PUT http://127.0.0.1:4137/api/projects/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "name": "API Modernization",
    "description": "Updated description",
    "status": "active",
    "order_index": 1
  }'
```

**Response (200 OK):** Updated project object.

---

### DELETE /api/projects/:id

Delete a project and all its todos and steps (cascade).

**Request:**
```bash
curl -X DELETE http://127.0.0.1:4137/api/projects/550e8400-e29b-41d4-a716-446655440000 \
  -H "X-Agent-Session: my-session"
```

**Response (204 No Content)**

---

### POST /api/projects/unlock

Unlock an encrypted project with its password.

**Request:**
```bash
curl -X POST http://127.0.0.1:4137/api/projects/unlock \
  -H "Content-Type: application/json" \
  -d '{
    "project_id": "550e8400-e29b-41d4-a716-446655440000",
    "password": "my-secret-password"
  }'
```

**Response (200 OK):**
```json
{
  "project": { "id": "...", "name": "...", "is_encrypted": true },
  "todos": [ { "id": "...", "title": "..." } ],
  "steps": [ { "id": "...", "kind": "markdown", "content": {...} } ]
}
```

**Response (401 Unauthorized):** Wrong password.

---

### POST /api/projects/:id/password

Set or remove project encryption.

**Set password:**
```bash
curl -X POST http://127.0.0.1:4137/api/projects/550e8400-e29b-41d4-a716-446655440000/password \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{ "password": "new-secret-password" }'
```

**Remove password (decrypt):**
```bash
curl -X POST http://127.0.0.1:4137/api/projects/550e8400-e29b-41d4-a716-446655440000/password \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{ "password": null }'
```

**Response (200 OK):** Updated project object.

---

### POST /api/todos

Create a new todo.

**Request:**
```bash
curl -X POST http://127.0.0.1:4137/api/todos \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "project_id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Implement rate limiting",
    "priority": "high",
    "status": "todo",
    "tags": ["backend", "security"]
  }'
```

**Response (200 OK):** Created todo object.

---

### PUT /api/todos/:id

Update an existing todo.

**Request:**
```bash
curl -X PUT http://127.0.0.1:4137/api/todos/550e8400-e29b-41d4-a716-446655440001 \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "project_id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Implement rate limiting (updated)",
    "status": "in_progress",
    "priority": "high",
    "due_date": 1694697600000,
    "tags": ["backend", "security"],
    "order_index": 1
  }'
```

**Response (200 OK):** Updated todo object.

---

### DELETE /api/todos/:id

Delete a todo and all its steps.

**Request:**
```bash
curl -X DELETE http://127.0.0.1:4137/api/todos/550e8400-e29b-41d4-a716-446655440001 \
  -H "X-Agent-Session: my-session"
```

**Response (204 No Content)**

---

### POST /api/steps

Create a new step. Content schema depends on `kind`.

**Markdown step:**
```bash
curl -X POST http://127.0.0.1:4137/api/steps \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "todo_id": "550e8400-e29b-41d4-a716-446655440001",
    "kind": "markdown",
    "content": {
      "text": "## Overview\n\nImplement rate limiting using token bucket algorithm"
    }
  }'
```

**Code step:**
```bash
curl -X POST http://127.0.0.1:4137/api/steps \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "todo_id": "550e8400-e29b-41d4-a716-446655440001",
    "kind": "code",
    "content": {
      "language": "typescript",
      "code": "export function rateLimiter(limit: number, window: number) {\n  // implementation\n}"
    }
  }'
```

**Checklist step:**
```bash
curl -X POST http://127.0.0.1:4137/api/steps \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "todo_id": "550e8400-e29b-41d4-a716-446655440001",
    "kind": "checklist",
    "content": {
      "items": [
        { "text": "Design algorithm", "checked": false },
        { "text": "Implement", "checked": false },
        { "text": "Test edge cases", "checked": false }
      ]
    }
  }'
```

**Link step:**
```bash
curl -X POST http://127.0.0.1:4137/api/steps \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "todo_id": "550e8400-e29b-41d4-a716-446655440001",
    "kind": "link",
    "content": {
      "title": "Token Bucket Algorithm",
      "url": "https://en.wikipedia.org/wiki/Token_bucket",
      "description": "Reference implementation and explanation"
    }
  }'
```

**Table step:**
```bash
curl -X POST http://127.0.0.1:4137/api/steps \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "todo_id": "550e8400-e29b-41d4-a716-446655440001",
    "kind": "table",
    "content": {
      "rows": [
        { "cells": ["Limit Type", "Value", "Window"] },
        { "cells": ["API calls", "1000", "1 minute"] },
        { "cells": ["Connections", "100", "10 seconds"] }
      ]
    }
  }'
```

**Response (200 OK):** Created step object.

---

### PUT /api/steps/:id

Update an existing step.

**Request:**
```bash
curl -X PUT http://127.0.0.1:4137/api/steps/550e8400-e29b-41d4-a716-446655440002 \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "todo_id": "550e8400-e29b-41d4-a716-446655440001",
    "kind": "markdown",
    "content": {
      "text": "## Updated Overview\n\nUse leaky bucket instead"
    },
    "done": false,
    "order_index": 0
  }'
```

**Response (200 OK):** Updated step object.

---

### DELETE /api/steps/:id

Delete a step.

**Request:**
```bash
curl -X DELETE http://127.0.0.1:4137/api/steps/550e8400-e29b-41d4-a716-446655440002 \
  -H "X-Agent-Session: my-session"
```

**Response (204 No Content)**

---

### POST /api/batch-delete

Delete multiple projects, todos, or steps in a single request.

**Request:**
```bash
curl -X POST http://127.0.0.1:4137/api/batch-delete \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: my-session" \
  -d '{
    "project_ids": ["uuid-1", "uuid-2"],
    "todo_ids": ["uuid-3", "uuid-4"],
    "step_ids": []
  }'
```

**Response (204 No Content)**

---

## 6. Agent Best Practices & Patterns

### Pattern 1: Workspace Discovery
Always start by fetching the current state:

```bash
WORKSPACE=$(curl -s http://127.0.0.1:4137/api/data)
echo "$WORKSPACE" | jq '.projects[] | {id, name, is_encrypted}'
```

### Pattern 2: Safe Project Creation (Idempotent)
Check if project exists before creating:

```bash
PROJECT_NAME="API Refactor"
EXISTING=$(echo "$WORKSPACE" | jq -r ".projects[] | select(.name == \"$PROJECT_NAME\") | .id")

if [ -z "$EXISTING" ]; then
  NEW_PROJECT=$(curl -s -X POST http://127.0.0.1:4137/api/projects \
    -H "Content-Type: application/json" \
    -H "X-Agent-Session: agent-session" \
    -d "{\"name\": \"$PROJECT_NAME\"}")
  PROJECT_ID=$(echo "$NEW_PROJECT" | jq -r '.id')
else
  PROJECT_ID="$EXISTING"
fi

echo "Using project: $PROJECT_ID"
```

### Pattern 3: Multi-Step Todo Creation

Create a todo with all 5 step kinds in one workflow:

```python
import requests
import json

API_BASE = "http://127.0.0.1:4137"
HEADERS = {
    "Content-Type": "application/json",
    "X-Agent-Session": "python-agent"
}

# Fetch workspace
workspace = requests.get(f"{API_BASE}/api/data").json()
project_id = workspace["projects"][0]["id"]

# Create todo
todo = requests.post(
    f"{API_BASE}/api/todos",
    headers=HEADERS,
    json={
        "project_id": project_id,
        "title": "Implement authentication system",
        "priority": "high",
        "status": "todo",
        "tags": ["backend", "security"]
    }
).json()

todo_id = todo["id"]

# Add 5 different step kinds
steps_data = [
    {
        "kind": "markdown",
        "content": {"text": "## Auth Strategy\n\nUse JWT with refresh tokens"}
    },
    {
        "kind": "code",
        "content": {
            "language": "typescript",
            "code": "interface Token {\n  userId: string;\n  expiresAt: number;\n}"
        }
    },
    {
        "kind": "checklist",
        "content": {
            "items": [
                {"text": "Design JWT schema", "checked": True},
                {"text": "Implement sign/verify", "checked": False},
                {"text": "Add refresh endpoint", "checked": False}
            ]
        }
    },
    {
        "kind": "link",
        "content": {
            "title": "JWT.io",
            "url": "https://jwt.io",
            "description": "JWT debugger and implementation guide"
        }
    },
    {
        "kind": "table",
        "content": {
            "rows": [
                {"cells": ["Token Type", "TTL", "Refresh"]},
                {"cells": ["Access", "1 hour", "No"]},
                {"cells": ["Refresh", "30 days", "Yes"]}
            ]
        }
    }
]

for step_data in steps_data:
    requests.post(
        f"{API_BASE}/api/steps",
        headers=HEADERS,
        json={
            "todo_id": todo_id,
            "kind": step_data["kind"],
            "content": step_data["content"]
        }
    )

print(f"✓ Created todo with 5 step kinds: {todo_id}")
```

### Pattern 4: Handling Encrypted Projects

```javascript
const axios = require('axios');

const API = 'http://127.0.0.1:4137';
const SESSION = 'js-agent-session';

async function accessEncryptedProject(projectId, password) {
  try {
    // Check if encrypted
    const workspace = await axios.get(`${API}/api/data`);
    const project = workspace.data.projects.find(p => p.id === projectId);
    
    if (!project.is_encrypted) {
      console.log('Project is not encrypted');
      return workspace.data;
    }
    
    // Unlock with password
    const unlocked = await axios.post(`${API}/api/projects/unlock`, {
      project_id: projectId,
      password: password
    });
    
    return {
      project: unlocked.data.project,
      todos: unlocked.data.todos,
      steps: unlocked.data.steps
    };
    
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error('Invalid password for encrypted project');
    }
    if (error.response?.status === 403) {
      throw new Error('Session not approved - check desktop app');
    }
    throw error;
  }
}

// Usage
accessEncryptedProject('project-uuid', 'password123')
  .then(data => console.log(data))
  .catch(err => console.error(err));
```

### Pattern 5: Batch Cleanup of Completed Todos

```bash
# Fetch workspace
WORKSPACE=$(curl -s http://127.0.0.1:4137/api/data)

# Extract done todo IDs
DONE_IDS=$(echo "$WORKSPACE" | jq -r '.todos[] | select(.status == "done") | .id' | jq -R . | jq -s .)

# Batch delete
curl -X POST http://127.0.0.1:4137/api/batch-delete \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: cleanup-agent" \
  -d "{\"todo_ids\": $DONE_IDS}"

echo "✓ Deleted all completed todos"
```

### Pattern 6: Automated Daily Report

Generate a summary of yesterday's completed work:

```python
import requests
from datetime import datetime, timedelta

API_BASE = "http://127.0.0.1:4137"

workspace = requests.get(f"{API_BASE}/api/data").json()

yesterday_start = int((datetime.now() - timedelta(days=1)).timestamp() * 1000)
completed_yesterday = [
    todo for todo in workspace["todos"]
    if todo["status"] == "done" and todo["updated_at"] > yesterday_start
]

print("## Yesterday's Completed Work\n")
for todo in completed_yesterday:
    print(f"✓ **{todo['title']}**")
    
    steps = [s for s in workspace["steps"] if s["todo_id"] == todo["id"]]
    if steps:
        for step in steps[:2]:  # Show first 2 steps
            if step["kind"] == "markdown":
                preview = step["content"]["text"][:60]
                print(f"  - {preview}...")

print(f"\n**Total: {len(completed_yesterday)} todos completed**")
```

---

## 7. Error Handling & Troubleshooting

### Connection Errors

**Error:** `ECONNREFUSED` or `Connection refused`

**Cause:** Velai desktop app is not running.

**Solution:**
```bash
# Check if Velai is running
ps aux | grep velai

# If not running, launch the desktop app
# Then verify API accessibility
curl http://127.0.0.1:4137/api/data
```

---

### Permission Denied (403 Forbidden)

**Error:** 
```json
{
  "error": "Session not approved",
  "status": 403
}
```

**Cause:** 
- First mutation from this session ID, user hasn't clicked "Allow access" yet
- OR session timeout/revoked

**Solution:**
1. Check the desktop app for the permission prompt
2. Click **"Allow access"** within 60 seconds
3. Retry the request with the same `X-Agent-Session` header

---

### Invalid Password (401 Unauthorized)

**Error:**
```json
{
  "error": "Invalid password",
  "status": 401
}
```

**Cause:** Wrong password for encrypted project

**Solution:**
```bash
# Verify password with user
curl -X POST http://127.0.0.1:4137/api/projects/unlock \
  -H "Content-Type: application/json" \
  -d '{"project_id": "uuid", "password": "correct-password"}'
```

---

### Bad Request (400)

**Error:**
```json
{
  "error": "Invalid step content",
  "status": 400
}
```

**Cause:** Step content doesn't match schema for its `kind`

**Solution:**
Validate content structure before submitting. Examples:

```bash
# ✓ Valid markdown step
{
  "kind": "markdown",
  "content": { "text": "some text" }
}

# ✗ Invalid markdown step (missing 'text' field)
{
  "kind": "markdown",
  "content": { "text": 123 }  # must be string
}

# ✓ Valid checklist step
{
  "kind": "checklist",
  "content": {
    "items": [
      { "text": "item", "checked": true }
    ]
  }
}

# ✗ Invalid checklist (missing 'checked' boolean)
{
  "kind": "checklist",
  "content": {
    "items": [
      { "text": "item" }  # missing 'checked'
    ]
  }
}
```

---

### Not Found (404)

**Error:**
```json
{
  "error": "Project not found",
  "status": 404
}
```

**Cause:** Invalid UUID or resource was deleted

**Solution:**
- Fetch latest workspace data: `curl http://127.0.0.1:4137/api/data`
- Verify UUID is correct
- Check if resource still exists

---

## 8. Platform-Specific Integration Notes

### Claude Desktop (MCP)

The MCP server exposes all Velai operations as tools:

```json
{
  "name": "velai_get_workspace",
  "description": "Fetch all projects, todos, and steps",
  "inputSchema": { "type": "object", "properties": {} }
}
```

Configuration in `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "velai": {
      "command": "node",
      "args": ["/path/to/velai-agent-skill/mcp-server/index.js"]
    }
  }
}
```

Ask Claude: *"Create a project in Velai with 5 todos"* and it will use the MCP tools.

---

### OpenCode

Load the skill:
```bash
opencode skill install /path/to/velai-agent-skill
```

OpenCode agents automatically have access to Velai instructions and can call the API.

---

### Cursor / Windsurf

Add to `.cursorrules`:
```
When working with Velai workspace:
1. Include context from: /path/to/velai-agent-skill/SKILL.md
2. Use X-Agent-Session: cursor-session for mutations
3. Validate step content against schemas in: /path/to/velai-agent-skill/schemas/
4. Always fetch GET /api/data first to inspect current state
```

---

### Aider

```bash
aider --read /path/to/velai-agent-skill/SKILL.md \
      --read /path/to/velai-agent-skill/openapi.yaml
```

Aider will use the documentation to guide API calls.

---

### Custom MCP Servers

Your MCP server can be wrapped with the provided `mcp-server/index.js` or integrated into an existing MCP implementation.

```javascript
// Import the Velai tools
const velaiTools = require('@velai/agent-skill/mcp-server/tools.js');

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: velaiTools };
});
```

---

## 9. API Response Times

Typical latencies (local network):

| Operation | Latency |
|-----------|---------|
| GET /api/data (100 projects) | 30–50ms |
| POST /api/projects | 50–80ms |
| POST /api/todos | 50–80ms |
| POST /api/steps | 50–100ms |
| PUT /api/steps | 60–100ms |
| POST /api/batch-delete (50 items) | 80–150ms |
| Desktop UI sync | < 100ms |

---

## 10. Limitations & Constraints

1. **Local-only access:** API only available at `127.0.0.1:4137` (security by design)
2. **Single database:** One Velai instance per machine (no networked DB)
3. **No WebSocket:** External polling required for change detection
4. **Session resets:** Sessions expire on app restart
5. **Cascade deletes:** Deleting a project removes all todos/steps (irreversible)
6. **Encrypted project limits:** Encrypted todos/steps not visible in `GET /api/data` until unlocked

---

## 11. Security & Privacy

- **Session-based authorization:** First mutation requires user approval
- **Local-first:** No data leaves the machine
- **Optional encryption:** Projects can be protected with PBKDF2-SHA256
- **Audit trail:** All mutations timestamped in local database
- **Desktop prompt:** Permission flow cannot be bypassed or scripted

---

## 12. Changelog & Support

**Current version:** 1.0.0 (2026-11-12)

**API compatibility:** Velai 0.1.0+

**Support:**
- See `examples/` for copy-paste workflows
- Check `openapi.yaml` for API contract
- Report issues: [github.com/Manvendra-div/velai/issues](https://github.com/Manvendra-div/velai/issues)

---

## 13. Quick Checklist Before Making Requests

- [ ] Velai desktop app is running
- [ ] API responds: `curl http://127.0.0.1:4137/api/data`
- [ ] Mutation requests include `X-Agent-Session` header
- [ ] Step content matches the schema for its `kind`
- [ ] Encrypted project is unlocked (if needed)
- [ ] Desktop permission prompt was approved
- [ ] Network firewall allows localhost:4137
