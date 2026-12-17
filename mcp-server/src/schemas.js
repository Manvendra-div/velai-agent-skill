const noAdditional = { additionalProperties: false };
const id = { type: "string", minLength: 1 };
const nullableString = { type: ["string", "null"] };
const integer = { type: "integer" };

const markdownContent = {
  type: "object", ...noAdditional, required: ["text"],
  properties: { text: { type: "string" } },
};
const codeContent = {
  type: "object", ...noAdditional, required: ["language", "code"],
  properties: { language: { type: "string" }, code: { type: "string" } },
};
const checklistContent = {
  type: "object", ...noAdditional, required: ["items"],
  properties: {
    items: { type: "array", minItems: 1, items: {
      type: "object", ...noAdditional, required: ["text", "checked"],
      properties: { text: { type: "string" }, checked: { type: "boolean" } },
    } },
  },
};
const linkContent = {
  type: "object", ...noAdditional, required: ["title", "url"],
  properties: { title: { type: "string" }, url: { type: "string", format: "uri" }, description: { type: "string" } },
};
const tableContent = {
  type: "object", ...noAdditional, required: ["rows"],
  properties: { rows: { type: "array", minItems: 1, items: {
    type: "object", ...noAdditional, required: ["cells"],
    properties: { cells: { type: "array", minItems: 1, items: { type: "string" } } },
  } } },
};

const stepBranches = [
  ["markdown", markdownContent], ["code", codeContent], ["checklist", checklistContent],
  ["link", linkContent], ["table", tableContent],
];

function stepSchema(required) {
  return {
    type: "object", ...noAdditional,
    required,
    oneOf: stepBranches.map(([kind, content]) => ({
      properties: { kind: { const: kind }, content },
      required: ["kind", "content"],
    })),
    properties: { todo_id: id, kind: { type: "string", enum: stepBranches.map(([kind]) => kind) }, content: { type: "object" } },
  };
}

const descriptions = {
  read: "Read-only. Inspect current Velai state before making changes.",
  write: "Changes the Velai desktop database. Requires user approval in Velai; inspect current workspace and IDs before calling.",
  destructive: "Destructive and irreversible. Requires user approval in Velai; inspect the target and its relationships before calling. Deletion may cascade.",
};

export const TOOL_DEFINITIONS = [
  { name: "velai_get_workspace", description: `${descriptions.read} Fetch projects, repositories, todos, and steps visible to the current workspace.`, inputSchema: { type: "object", ...noAdditional, properties: {} } },
  { name: "velai_get_task_context", description: `${descriptions.read} Compile a token-budgeted context package. Requires a todo/task ID; inspect the workspace first.`, inputSchema: { type: "object", ...noAdditional, required: ["task_id"], properties: { task_id: id, token_budget: { type: "integer", minimum: 1, description: "Positive token budget; defaults to 8192." } } } },
  { name: "velai_report_task_execution", description: `${descriptions.write} Records an execution run for a task. Requires task ID, agent session ID, and status; inspect the task first.`, inputSchema: { type: "object", ...noAdditional, required: ["task_id", "session_id", "status"], properties: { task_id: id, session_id: { type: "string", minLength: 1 }, status: { type: "string", minLength: 1 }, commit_hash: { type: "string" }, logs: { type: "string" } } } },
  { name: "velai_verify_task", description: `${descriptions.write} Runs the verification command owned by Velai and may mark the task done. Verification commands are powerful; inspect the task and repository before calling and obtain user approval.`, inputSchema: { type: "object", ...noAdditional, required: ["task_id"], properties: { task_id: id, command_override: { type: "string", minLength: 1, description: "Optional command executed by Velai under its timeout policy." } } } },
  { name: "velai_register_repository", description: `${descriptions.write} Connects a local Git repository to a project. Requires project ID and path; inspect the project and path before calling.`, inputSchema: { type: "object", ...noAdditional, required: ["project_id", "path"], properties: { project_id: id, path: { type: "string", minLength: 1 }, name: { type: "string" } } } },
  { name: "velai_refresh_repository", description: `${descriptions.write} Refreshes a registered repository's branch, HEAD, and dirty state. Requires repository ID; inspect the workspace first.`, inputSchema: { type: "object", ...noAdditional, required: ["repository_id"], properties: { repository_id: id } } },
  { name: "velai_get_repository_diff", description: `${descriptions.read} Inspects unified git diffs and file changes for a registered repository. Requires repository ID; inspect the workspace first.`, inputSchema: { type: "object", ...noAdditional, required: ["repository_id"], properties: { repository_id: id } } },
  { name: "velai_get_task_diff", description: `${descriptions.read} Inspects unified git diff report across repositories connected to a task's project. Requires task ID; inspect the workspace first.`, inputSchema: { type: "object", ...noAdditional, required: ["task_id"], properties: { task_id: id } } },
  { name: "velai_delete_repository", description: `${descriptions.destructive} Disconnects a repository from Velai (does not delete files from disk). Requires repository ID; inspect it first.`, inputSchema: { type: "object", ...noAdditional, required: ["repository_id"], properties: { repository_id: id } } },
  { name: "velai_create_project", description: `${descriptions.write} Creates a project. Requires a name; inspect existing projects to avoid duplicates.`, inputSchema: { type: "object", ...noAdditional, required: ["name"], properties: { name: { type: "string", minLength: 1, maxLength: 200 }, description: { type: "string" } } } },
  { name: "velai_update_project", description: `${descriptions.write} Replaces a project's editable fields. Requires project ID, name, status, and order index; inspect the current project first.`, inputSchema: { type: "object", ...noAdditional, required: ["project_id", "name", "status", "order_index"], properties: { project_id: id, name: { type: "string", minLength: 1, maxLength: 200 }, description: nullableString, status: { type: "string", enum: ["active", "archived"] }, order_index: integer } } },
  { name: "velai_delete_project", description: `${descriptions.destructive} Deletes a project. This cascades to its repositories, todos, steps, and execution runs and is irreversible. Requires project ID; inspect the full workspace first.`, inputSchema: { type: "object", ...noAdditional, required: ["project_id"], properties: { project_id: id } } },
  { name: "velai_set_project_password", description: `${descriptions.write} Encrypts a project with a password or removes encryption when password is null. Requires project ID; inspect the project and obtain explicit approval before handling a password.`, inputSchema: { type: "object", ...noAdditional, required: ["project_id", "password"], properties: { project_id: id, password: { type: ["string", "null"] } } } },
  { name: "velai_unlock_project", description: `${descriptions.read} Unlocks an encrypted project. Requires project ID and password; inspect workspace encryption state first. The password is sent only to Velai and is never stored by this package.`, inputSchema: { type: "object", ...noAdditional, required: ["project_id", "password"], properties: { project_id: id, password: { type: "string", minLength: 1 } } } },
  { name: "velai_create_todo", description: `${descriptions.write} Creates a todo in a project. Requires project ID and title; inspect the project first.`, inputSchema: { type: "object", ...noAdditional, required: ["project_id", "title"], properties: { project_id: id, title: { type: "string", minLength: 1 }, priority: { type: "string", enum: ["low", "medium", "high"] }, status: { type: "string", enum: ["todo", "in_progress", "done"] }, due_date: { type: ["integer", "null"] }, tags: { type: "array", items: { type: "string" } } } } },
  { name: "velai_update_todo", description: `${descriptions.write} Replaces a todo's editable fields. Requires todo ID, parent project ID, and all fields; inspect the current todo first.`, inputSchema: { type: "object", ...noAdditional, required: ["todo_id", "project_id", "title", "status", "priority", "order_index", "tags"], properties: { todo_id: id, project_id: id, title: { type: "string", minLength: 1 }, status: { type: "string", enum: ["todo", "in_progress", "done"] }, priority: { type: "string", enum: ["low", "medium", "high"] }, due_date: { type: ["integer", "null"] }, order_index: integer, tags: { type: "array", items: { type: "string" } } } } },
  { name: "velai_delete_todo", description: `${descriptions.destructive} Deletes a todo and cascades to its steps and execution runs. Requires todo ID; inspect it first.`, inputSchema: { type: "object", ...noAdditional, required: ["todo_id"], properties: { todo_id: id } } },
  { name: "velai_create_step", description: `${descriptions.write} Adds a typed step to a todo. Requires todo ID, kind, and matching content; inspect the todo first.`, inputSchema: stepSchema(["todo_id", "kind", "content"]) },
  { name: "velai_update_step", description: `${descriptions.write} Replaces a typed step. Requires step ID, parent todo ID, kind, content, completion, and order; inspect the step first.`, inputSchema: { ...stepSchema(["step_id", "todo_id", "kind", "content", "done", "order_index"]), properties: { step_id: id, todo_id: id, kind: { type: "string", enum: stepBranches.map(([kind]) => kind) }, content: { type: "object" }, done: { type: "boolean" }, order_index: integer } } },
  { name: "velai_delete_step", description: `${descriptions.destructive} Deletes one step. This is irreversible; requires step ID and inspection before calling.`, inputSchema: { type: "object", ...noAdditional, required: ["step_id"], properties: { step_id: id } } },
  { name: "velai_batch_delete", description: `${descriptions.destructive} Deletes listed projects, repositories, todos, and/or steps. Project and todo deletion cascades; the operation is irreversible and requires user approval. Inspect every ID before calling.`, inputSchema: { type: "object", ...noAdditional, properties: { project_ids: { type: "array", items: id }, repository_ids: { type: "array", items: id }, todo_ids: { type: "array", items: id }, step_ids: { type: "array", items: id } } } },
];

export const TOOL_NAMES = TOOL_DEFINITIONS.map((tool) => tool.name);
export { markdownContent, codeContent, checklistContent, linkContent, tableContent };
