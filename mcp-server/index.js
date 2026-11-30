#!/usr/bin/env node

const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} = require("@modelcontextprotocol/sdk/types.js");
const axios = require("axios");

const VELAI_API = "http://127.0.0.1:4137";
const SESSION_ID = process.env.VELAI_SESSION_ID || "mcp-server-session";

// Axios instance with session header
const api = axios.create({
  baseURL: VELAI_API,
  headers: {
    "X-Agent-Session": SESSION_ID,
    "Content-Type": "application/json",
  },
  timeout: 5000,
});

// MCP Server initialization
const server = new Server(
  {
    name: "velai-agent-control",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define MCP tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "velai_get_workspace",
        description:
          "Fetch all projects, todos, and steps from Velai workspace (unencrypted only). No authentication required.",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "velai_create_project",
        description:
          "Create a new project in Velai. Requires user approval on first call.",
        inputSchema: {
          type: "object",
          properties: {
            name: {
              type: "string",
              description: "Project name (required, 1-200 characters)",
            },
            description: {
              type: "string",
              description: "Optional project description (markdown-aware)",
            },
          },
          required: ["name"],
        },
      },
      {
        name: "velai_update_project",
        description: "Update an existing project (name, description, status).",
        inputSchema: {
          type: "object",
          properties: {
            project_id: {
              type: "string",
              description: "Project UUID to update",
            },
            name: {
              type: "string",
              description: "New project name",
            },
            description: {
              type: "string",
              description: "New description (or empty string to clear)",
            },
            status: {
              type: "string",
              enum: ["active", "archived"],
              description: "Project status",
            },
            order_index: {
              type: "integer",
              description: "Ordering index",
            },
          },
          required: ["project_id", "name", "status", "order_index"],
        },
      },
      {
        name: "velai_delete_project",
        description:
          "Delete a project and all its todos and steps (cascade, irreversible).",
        inputSchema: {
          type: "object",
          properties: {
            project_id: {
              type: "string",
              description: "Project UUID to delete",
            },
          },
          required: ["project_id"],
        },
      },
      {
        name: "velai_set_project_password",
        description:
          "Encrypt a project with a password or remove existing encryption.",
        inputSchema: {
          type: "object",
          properties: {
            project_id: {
              type: "string",
              description: "Project UUID",
            },
            password: {
              type: "string",
              nullable: true,
              description: "Password to encrypt, or null to decrypt",
            },
          },
          required: ["project_id", "password"],
        },
      },
      {
        name: "velai_unlock_project",
        description: "Unlock an encrypted project with its password.",
        inputSchema: {
          type: "object",
          properties: {
            project_id: {
              type: "string",
              description: "Project UUID",
            },
            password: {
              type: "string",
              description: "Encryption password",
            },
          },
          required: ["project_id", "password"],
        },
      },
      {
        name: "velai_register_repository",
        description:
          "Connect a local Git repository to a project. Inspects active branch, HEAD commit, and dirty status.",
        inputSchema: {
          type: "object",
          properties: {
            project_id: {
              type: "string",
              description: "Parent project UUID",
            },
            path: {
              type: "string",
              description: "Absolute filesystem path to the local Git repository",
            },
            name: {
              type: "string",
              description: "Optional repository display name (defaults to directory basename)",
            },
          },
          required: ["project_id", "path"],
        },
      },
      {
        name: "velai_refresh_repository",
        description:
          "Re-inspect active Git branch, HEAD commit, and dirty working tree status for a registered repository.",
        inputSchema: {
          type: "object",
          properties: {
            repository_id: {
              type: "string",
              description: "Repository UUID",
            },
          },
          required: ["repository_id"],
        },
      },
      {
        name: "velai_delete_repository",
        description: "Disconnect/remove a registered Git repository from Velai.",
        inputSchema: {
          type: "object",
          properties: {
            repository_id: {
              type: "string",
              description: "Repository UUID to delete",
            },
          },
          required: ["repository_id"],
        },
      },
      {
        name: "velai_create_todo",
        description: "Create a new todo within a project.",
        inputSchema: {
          type: "object",
          properties: {
            project_id: {
              type: "string",
              description: "Parent project UUID",
            },
            title: {
              type: "string",
              description: "Todo title (required)",
            },
            priority: {
              type: "string",
              enum: ["low", "medium", "high"],
              default: "medium",
              description: "Priority level",
            },
            status: {
              type: "string",
              enum: ["todo", "in_progress", "done"],
              default: "todo",
              description: "Initial status",
            },
            due_date: {
              type: "integer",
              nullable: true,
              description: "Due date as Unix timestamp (milliseconds)",
            },
            tags: {
              type: "array",
              items: { type: "string" },
              default: [],
              description: "Array of tag strings",
            },
          },
          required: ["project_id", "title"],
        },
      },
      {
        name: "velai_update_todo",
        description: "Update an existing todo.",
        inputSchema: {
          type: "object",
          properties: {
            todo_id: {
              type: "string",
              description: "Todo UUID to update",
            },
            project_id: {
              type: "string",
              description: "Parent project UUID (immutable)",
            },
            title: {
              type: "string",
              description: "Updated title",
            },
            status: {
              type: "string",
              enum: ["todo", "in_progress", "done"],
            },
            priority: {
              type: "string",
              enum: ["low", "medium", "high"],
            },
            due_date: {
              type: "integer",
              nullable: true,
            },
            tags: {
              type: "array",
              items: { type: "string" },
            },
            order_index: {
              type: "integer",
            },
          },
          required: [
            "todo_id",
            "project_id",
            "title",
            "status",
            "priority",
            "order_index",
            "tags",
          ],
        },
      },
      {
        name: "velai_delete_todo",
        description: "Delete a todo and all its steps.",
        inputSchema: {
          type: "object",
          properties: {
            todo_id: {
              type: "string",
              description: "Todo UUID to delete",
            },
          },
          required: ["todo_id"],
        },
      },
      {
        name: "velai_create_step",
        description:
          "Add a step (markdown/code/checklist/link/table) to a todo.",
        inputSchema: {
          type: "object",
          properties: {
            todo_id: {
              type: "string",
              description: "Parent todo UUID",
            },
            kind: {
              type: "string",
              enum: ["markdown", "code", "checklist", "link", "table"],
              description: "Step content type",
            },
            content: {
              type: "object",
              description:
                'Content schema: markdown={text}, code={language,code}, checklist={items}, link={title,url,description}, table={rows}',
            },
          },
          required: ["todo_id", "kind", "content"],
        },
      },
      {
        name: "velai_update_step",
        description: "Update an existing step.",
        inputSchema: {
          type: "object",
          properties: {
            step_id: {
              type: "string",
              description: "Step UUID to update",
            },
            todo_id: {
              type: "string",
              description: "Parent todo UUID (immutable)",
            },
            kind: {
              type: "string",
              enum: ["markdown", "code", "checklist", "link", "table"],
            },
            content: {
              type: "object",
            },
            done: {
              type: "boolean",
              description: "Completion status (independent from todo status)",
            },
            order_index: {
              type: "integer",
            },
          },
          required: [
            "step_id",
            "todo_id",
            "kind",
            "content",
            "done",
            "order_index",
          ],
        },
      },
      {
        name: "velai_get_task_context",
        description:
          "Compile and return a token-budgeted context package for a specific task (todo ID). Includes task criteria, repo states, active Git diffs, and targeted file slices.",
        inputSchema: {
          type: "object",
          properties: {
            task_id: {
              type: "string",
              description: "Todo/Task UUID",
            },
            token_budget: {
              type: "integer",
              description: "Maximum token limit (default: 8192)",
            },
          },
          required: ["task_id"],
        },
      },
      {
        name: "velai_report_task_execution",
        description:
          "Record an agent execution run outcome (success, failure, commit hash, logs) for a task.",
        inputSchema: {
          type: "object",
          properties: {
            task_id: {
              type: "string",
              description: "Todo/Task UUID",
            },
            session_id: {
              type: "string",
              description: "Agent session identifier",
            },
            status: {
              type: "string",
              enum: ["success", "failed", "verified"],
              description: "Execution status",
            },
            commit_hash: {
              type: "string",
              description: "Git commit hash resulting from execution (optional)",
            },
            logs: {
              type: "string",
              description: "Execution logs or test summary (optional)",
            },
          },
          required: ["task_id", "session_id", "status"],
        },
      },
      {
        name: "velai_verify_task",
        description:
          "Run the automated test verification suite for a task in the target repository. Captures stdout/stderr exit codes and automatically marks the task done upon success.",
        inputSchema: {
          type: "object",
          properties: {
            task_id: {
              type: "string",
              description: "Todo/Task UUID",
            },
            command_override: {
              type: "string",
              description: "Optional shell test command override (e.g. 'bun test', 'cargo test', 'pytest')",
            },
          },
          required: ["task_id"],
        },
      },
      {
        name: "velai_verify_task",
        description:
          "Run the automated test verification suite for a task in its registered repository. Captures stdout/stderr and marks the task done when the command passes.",
        inputSchema: {
          type: "object",
          properties: {
            task_id: { type: "string", description: "Todo/task UUID" },
            command_override: {
              type: "string",
              description: "Optional command such as bun test, cargo test, or pytest",
            },
          },
          required: ["task_id"],
        },
      },
      {
        name: "velai_delete_step",
        description: "Delete a step.",
        inputSchema: {
          type: "object",
          properties: {
            step_id: {
              type: "string",
              description: "Step UUID to delete",
            },
          },
          required: ["step_id"],
        },
      },
      {
        name: "velai_batch_delete",
        description:
          "Delete multiple projects, todos, or steps in one operation.",
        inputSchema: {
          type: "object",
          properties: {
            project_ids: {
              type: "array",
              items: { type: "string" },
              default: [],
            },
            repository_ids: {
              type: "array",
              items: { type: "string" },
              default: [],
            },
            todo_ids: {
              type: "array",
              items: { type: "string" },
              default: [],
            },
            step_ids: {
              type: "array",
              items: { type: "string" },
              default: [],
            },
          },
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "velai_get_workspace": {
        const response = await api.get("/api/data");
        const projectCount = response.data.projects.length;
        const repositoryCount = response.data.repositories?.length || 0;
        const todoCount = response.data.todos.length;
        const stepCount = response.data.steps.length;

        return {
          content: [
            {
              type: "text",
              text: `✓ Workspace loaded: ${projectCount} projects, ${repositoryCount} repositories, ${todoCount} todos, ${stepCount} steps\n\n${JSON.stringify(
                response.data,
                null,
                2
              )}`,
            },
          ],
        };
      }

      case "velai_create_project": {
        const response = await api.post("/api/projects", {
          name: args.name,
          description: args.description || null,
        });
        return {
          content: [
            {
              type: "text",
              text: `✓ Created project: "${response.data.name}" (ID: ${response.data.id})`,
            },
          ],
        };
      }

      case "velai_update_project": {
        const response = await api.put(`/api/projects/${args.project_id}`, {
          name: args.name,
          description: args.description || null,
          status: args.status,
          order_index: args.order_index,
        });
        return {
          content: [
            {
              type: "text",
              text: `✓ Updated project: "${response.data.name}"`,
            },
          ],
        };
      }

      case "velai_delete_project": {
        await api.delete(`/api/projects/${args.project_id}`);
        return {
          content: [
            {
              type: "text",
              text: `✓ Deleted project (ID: ${args.project_id})`,
            },
          ],
        };
      }

      case "velai_set_project_password": {
        const response = await api.post(
          `/api/projects/${args.project_id}/password`,
          {
            password: args.password,
          }
        );
        const action = args.password ? "encrypted" : "decrypted";
        return {
          content: [
            {
              type: "text",
              text: `✓ Project ${action}`,
            },
          ],
        };
      }

      case "velai_unlock_project": {
        const response = await api.post("/api/projects/unlock", {
          project_id: args.project_id,
          password: args.password,
        });
        const todoCount = response.data.todos.length;
        const stepCount = response.data.steps.length;
        return {
          content: [
            {
              type: "text",
              text: `✓ Unlocked project: ${todoCount} todos, ${stepCount} steps\n\n${JSON.stringify(
                response.data,
                null,
                2
              )}`,
            },
          ],
        };
      }

      case "velai_register_repository": {
        const response = await api.post("/api/repositories", {
          project_id: args.project_id,
          path: args.path,
          name: args.name || null,
        });
        const repo = response.data;
        const branch = repo.active_branch || "unknown";
        const dirty = repo.is_dirty ? " (dirty)" : " (clean)";
        return {
          content: [
            {
              type: "text",
              text: `✓ Registered repository "${repo.name}" at branch "${branch}"${dirty} (ID: ${repo.id})`,
            },
          ],
        };
      }

      case "velai_refresh_repository": {
        const response = await api.post(`/api/repositories/${args.repository_id}/refresh`);
        const repo = response.data;
        const branch = repo.active_branch || "unknown";
        const dirty = repo.is_dirty ? " (dirty)" : " (clean)";
        return {
          content: [
            {
              type: "text",
              text: `✓ Refreshed repository "${repo.name}": branch "${branch}"${dirty}, commit: ${repo.head_commit || "unknown"}`,
            },
          ],
        };
      }

      case "velai_delete_repository": {
        await api.delete(`/api/repositories/${args.repository_id}`);
        return {
          content: [
            {
              type: "text",
              text: `✓ Disconnected repository (ID: ${args.repository_id})`,
            },
          ],
        };
      }

      case "velai_create_todo": {
        const response = await api.post("/api/todos", {
          project_id: args.project_id,
          title: args.title,
          priority: args.priority || "medium",
          status: args.status || "todo",
          due_date: args.due_date || null,
          tags: args.tags || [],
        });
        return {
          content: [
            {
              type: "text",
              text: `✓ Created todo: "${response.data.title}" (ID: ${response.data.id})`,
            },
          ],
        };
      }

      case "velai_update_todo": {
        const response = await api.put(`/api/todos/${args.todo_id}`, {
          project_id: args.project_id,
          title: args.title,
          status: args.status,
          priority: args.priority,
          due_date: args.due_date || null,
          tags: args.tags,
          order_index: args.order_index,
        });
        return {
          content: [
            {
              type: "text",
              text: `✓ Updated todo: "${response.data.title}"`,
            },
          ],
        };
      }

      case "velai_get_task_context": {
        const response = await api.get(`/api/tasks/${args.task_id}/context`);
        const ctx = response.data;
        return {
          content: [
            {
              type: "text",
              text: `✓ Compiled context for "${ctx.task_title}" (${ctx.estimated_tokens} tokens, est. ${ctx.estimated_savings_pct.toFixed(1)}% savings):\n\n${ctx.prompt_package}`,
            },
          ],
        };
      }

      case "velai_report_task_execution": {
        const response = await api.post(`/api/tasks/${args.task_id}/execution`, {
          session_id: args.session_id,
          commit_hash: args.commit_hash || null,
          status: args.status,
          logs: args.logs || null,
        });
        const run = response.data;
        return {
          content: [
            {
              type: "text",
              text: `✓ Recorded execution run ${run.id} for task ${run.task_id}: status "${run.status}"`,
            },
          ],
        };
      }

      case "velai_verify_task": {
        const response = await api.post(`/api/tasks/${args.task_id}/verify`, {
          command_override: args.command_override || null,
        });
        const result = response.data;
        return {
          content: [
            {
              type: "text",
              text: `${result.success ? "✓ Verification passed" : "✗ Verification failed"} (${result.duration_ms}ms, exit code: ${result.exit_code ?? "N/A"})\n\n${result.stdout || result.stderr}`,
            },
          ],
          isError: !result.success,
        };
      }

      case "velai_delete_todo": {
        await api.delete(`/api/todos/${args.todo_id}`);
        return {
          content: [
            {
              type: "text",
              text: `✓ Deleted todo (ID: ${args.todo_id})`,
            },
          ],
        };
      }

      case "velai_create_step": {
        const response = await api.post("/api/steps", {
          todo_id: args.todo_id,
          kind: args.kind,
          content: args.content,
        });
        return {
          content: [
            {
              type: "text",
              text: `✓ Created ${args.kind} step (ID: ${response.data.id})`,
            },
          ],
        };
      }

      case "velai_update_step": {
        const response = await api.put(`/api/steps/${args.step_id}`, {
          todo_id: args.todo_id,
          kind: args.kind,
          content: args.content,
          done: args.done,
          order_index: args.order_index,
        });
        return {
          content: [
            {
              type: "text",
              text: `✓ Updated ${args.kind} step`,
            },
          ],
        };
      }

      case "velai_delete_step": {
        await api.delete(`/api/steps/${args.step_id}`);
        return {
          content: [
            {
              type: "text",
              text: `✓ Deleted step (ID: ${args.step_id})`,
            },
          ],
        };
      }

      case "velai_batch_delete": {
        const totalCount =
          (args.project_ids?.length || 0) +
          (args.repository_ids?.length || 0) +
          (args.todo_ids?.length || 0) +
          (args.step_ids?.length || 0);

        if (totalCount === 0) {
          return {
            content: [
              {
                type: "text",
                text: "⚠ No items specified for deletion",
              },
            ],
          };
        }

        await api.post("/api/batch-delete", {
          project_ids: args.project_ids || [],
          repository_ids: args.repository_ids || [],
          todo_ids: args.todo_ids || [],
          step_ids: args.step_ids || [],
        });

        return {
          content: [
            {
              type: "text",
              text: `✓ Batch deleted ${totalCount} item(s)`,
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const isConnectionError = error.code === "ECONNREFUSED" || error.errno === -111;

    if (isConnectionError) {
      return {
        content: [
          {
            type: "text",
            text: "❌ ERROR: Cannot connect to Velai API at http://127.0.0.1:4137\n\nPlease ensure the Velai desktop app is running. You can download it from: https://github.com/Manvendra-div/velai/releases",
          },
        ],
        isError: true,
      };
    }

    if (error.response?.status === 403) {
      return {
        content: [
          {
            type: "text",
            text: "❌ ERROR: Session not approved (403 Forbidden)\n\nPlease check the Velai desktop app for a permission prompt and click 'Allow access'.",
          },
        ],
        isError: true,
      };
    }

    if (error.response?.status === 401) {
      return {
        content: [
          {
            type: "text",
            text: "❌ ERROR: Unauthorized (401)\n\nPossible causes:\n- Invalid password for encrypted project\n- Invalid credentials\n\nCheck the error details and try again.",
          },
        ],
        isError: true,
      };
    }

    if (error.response?.status === 400) {
      const details = error.response?.data?.error || error.message;
      return {
        content: [
          {
            type: "text",
            text: `❌ ERROR: Bad request (400)\n\nDetails: ${details}\n\nCheck your request payload matches the API schema.`,
          },
        ],
        isError: true,
      };
    }

    if (error.response?.status === 404) {
      return {
        content: [
          {
            type: "text",
            text: "❌ ERROR: Resource not found (404)\n\nThe project, todo, or step you're trying to access doesn't exist or was already deleted.",
          },
        ],
        isError: true,
      };
    }

    return {
      content: [
        {
          type: "text",
          text: `❌ ERROR: ${error.message}\n\n${
            error.response?.data ? JSON.stringify(error.response.data, null, 2) : ""
          }`,
        },
      ],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Velai MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
