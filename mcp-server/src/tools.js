import { defaultClient } from "./api-client.js";
import { VelaiValidationError } from "./errors.js";
import { formatContext, formatExecution, formatVerification, formatWorkspace, entitySummary, textResult } from "./formatters.js";
import { TOOL_DEFINITIONS } from "./schemas.js";

const STEP_KINDS = new Set(["markdown", "code", "checklist", "link", "table"]);
const TODO_STATUSES = new Set(["todo", "in_progress", "done"]);
const PRIORITIES = new Set(["low", "medium", "high"]);

function requireString(args, key) {
  if (typeof args?.[key] !== "string" || args[key].trim() === "") throw new VelaiValidationError(`${key} must be a non-empty string.`);
  return args[key];
}

function optionalNullableString(args, key) {
  if (args[key] !== undefined && args[key] !== null && typeof args[key] !== "string") throw new VelaiValidationError(`${key} must be a string or null.`);
  return args[key] ?? null;
}

function positiveBudget(value) {
  if (value !== undefined && (!Number.isInteger(value) || value <= 0)) throw new VelaiValidationError("token_budget must be a positive integer.");
  return value;
}

function validateStepContent(kind, content) {
  if (!STEP_KINDS.has(kind) || !content || typeof content !== "object" || Array.isArray(content)) throw new VelaiValidationError("kind must be one of markdown, code, checklist, link, or table and content must be an object.");
  const string = (key) => typeof content[key] === "string" && content[key].length > 0;
  if (kind === "markdown" && !string("text")) throw new VelaiValidationError("markdown content requires a non-empty text string.");
  if (kind === "code" && (!string("language") || typeof content.code !== "string")) throw new VelaiValidationError("code content requires language and code strings.");
  if (kind === "checklist" && (!Array.isArray(content.items) || content.items.length === 0 || content.items.some((item) => !item || typeof item.text !== "string" || typeof item.checked !== "boolean"))) throw new VelaiValidationError("checklist content requires a non-empty items array of {text, checked} objects.");
  if (kind === "link" && (!string("title") || typeof content.url !== "string" || content.url.length === 0)) throw new VelaiValidationError("link content requires title and url strings.");
  if (kind === "table" && (!Array.isArray(content.rows) || content.rows.length === 0 || content.rows.some((row) => !row || !Array.isArray(row.cells) || row.cells.length === 0 || row.cells.some((cell) => typeof cell !== "string")))) throw new VelaiValidationError("table content requires a non-empty rows array of {cells: string[]} objects.");
}

function validateTodoFields(args, create = false) {
  requireString(args, "project_id"); requireString(args, "title");
  if (args.status !== undefined && !TODO_STATUSES.has(args.status)) throw new VelaiValidationError("status must be todo, in_progress, or done.");
  if (args.priority !== undefined && !PRIORITIES.has(args.priority)) throw new VelaiValidationError("priority must be low, medium, or high.");
  if (!create) { requireString(args, "todo_id"); if (!Number.isInteger(args.order_index)) throw new VelaiValidationError("order_index must be an integer."); if (!Array.isArray(args.tags)) throw new VelaiValidationError("tags must be an array."); }
  if (args.due_date !== undefined && args.due_date !== null && !Number.isInteger(args.due_date)) throw new VelaiValidationError("due_date must be an integer or null.");
}

function validateArgs(name, args = {}) {
  switch (name) {
    case "velai_get_task_context": requireString(args, "task_id"); positiveBudget(args.token_budget); break;
    case "velai_create_project": requireString(args, "name"); break;
    case "velai_update_project": requireString(args, "project_id"); requireString(args, "name"); if (!new Set(["active", "archived"]).has(args.status)) throw new VelaiValidationError("status must be active or archived."); if (!Number.isInteger(args.order_index)) throw new VelaiValidationError("order_index must be an integer."); break;
    case "velai_delete_project": requireString(args, "project_id"); break;
    case "velai_set_project_password": requireString(args, "project_id"); if (args.password !== null && typeof args.password !== "string") throw new VelaiValidationError("password must be a string or null."); break;
    case "velai_unlock_project": requireString(args, "project_id"); requireString(args, "password"); break;
    case "velai_register_repository": requireString(args, "project_id"); requireString(args, "path"); break;
    case "velai_refresh_repository": case "velai_delete_repository": case "velai_get_repository_diff": requireString(args, "repository_id"); break;
    case "velai_get_task_diff": requireString(args, "task_id"); break;
    case "velai_create_todo": validateTodoFields(args, true); break;
    case "velai_update_todo": validateTodoFields(args); break;
    case "velai_delete_todo": requireString(args, "todo_id"); break;
    case "velai_create_step": requireString(args, "todo_id"); validateStepContent(args.kind, args.content); break;
    case "velai_update_step": requireString(args, "step_id"); requireString(args, "todo_id"); validateStepContent(args.kind, args.content); if (typeof args.done !== "boolean" || !Number.isInteger(args.order_index)) throw new VelaiValidationError("done must be boolean and order_index must be an integer."); break;
    case "velai_delete_step": requireString(args, "step_id"); break;
    case "velai_report_task_execution": requireString(args, "task_id"); requireString(args, "session_id"); requireString(args, "status"); break;
    case "velai_verify_task": requireString(args, "task_id"); break;
    case "velai_batch_delete": for (const key of ["project_ids", "repository_ids", "todo_ids", "step_ids"]) if (args[key] !== undefined && (!Array.isArray(args[key]) || args[key].some((item) => typeof item !== "string" || item.length === 0))) throw new VelaiValidationError(`${key} must be an array of non-empty strings.`); break;
    case "velai_get_workspace": break;
    default: throw new VelaiValidationError(`Unknown tool: ${name}`);
  }
}

export async function callTool(name, args = {}, client = defaultClient) {
  validateArgs(name, args);
  switch (name) {
    case "velai_get_workspace": return formatWorkspace(await client.get("/api/data"));
    case "velai_get_task_context": return formatContext(await client.get(`/api/tasks/${encodeURIComponent(args.task_id)}/context`, { query: { budget: positiveBudget(args.token_budget) } }));
    case "velai_report_task_execution": return formatExecution(await client.post(`/api/tasks/${encodeURIComponent(args.task_id)}/execution`, { session_id: args.session_id, commit_hash: optionalNullableString(args, "commit_hash"), status: args.status, logs: optionalNullableString(args, "logs") }));
    case "velai_verify_task": return formatVerification(await client.post(`/api/tasks/${encodeURIComponent(args.task_id)}/verify`, { command_override: optionalNullableString(args, "command_override") }));
    case "velai_register_repository": { const entity = await client.post("/api/repositories", { project_id: args.project_id, path: args.path, name: optionalNullableString(args, "name") }); return textResult(entitySummary("Repository registered", entity), entity); }
    case "velai_refresh_repository": { const entity = await client.post(`/api/repositories/${encodeURIComponent(args.repository_id)}/refresh`); return textResult(entitySummary("Repository refreshed", entity), entity); }
    case "velai_get_repository_diff": { const entity = await client.get(`/api/repositories/${encodeURIComponent(args.repository_id)}/diff`); return textResult(`Repository diff report for ${entity.repository_name ?? args.repository_id} (${entity.files?.length ?? 0} files changed, +${entity.total_additions ?? 0} / -${entity.total_deletions ?? 0})`, entity); }
    case "velai_get_task_diff": { const entity = await client.get(`/api/tasks/${encodeURIComponent(args.task_id)}/diff`); return textResult(`Task diff report for task ${args.task_id} across ${entity.repositories?.length ?? 0} repository(ies)`, entity); }
    case "velai_delete_repository": await client.delete(`/api/repositories/${encodeURIComponent(args.repository_id)}`); return textResult(`Repository disconnected (ID: ${args.repository_id}). Files on disk were not deleted.`, { id: args.repository_id, success: true });
    case "velai_create_project": { const entity = await client.post("/api/projects", { name: args.name, description: optionalNullableString(args, "description") }); return textResult(entitySummary("Project created", entity), entity); }
    case "velai_update_project": { const entity = await client.put(`/api/projects/${encodeURIComponent(args.project_id)}`, { name: args.name, description: optionalNullableString(args, "description"), status: args.status, order_index: args.order_index }); return textResult(entitySummary("Project updated", entity), entity); }
    case "velai_delete_project": await client.delete(`/api/projects/${encodeURIComponent(args.project_id)}`); return textResult(`Project deleted (ID: ${args.project_id}). Its repositories, todos, steps, and execution runs may have been cascaded and this cannot be undone.`, { id: args.project_id, success: true });
    case "velai_set_project_password": { const entity = await client.post(`/api/projects/${encodeURIComponent(args.project_id)}/password`, { password: args.password }); return textResult(`Project ${args.password === null ? "decrypted" : "encrypted"} (ID: ${entity.id ?? args.project_id}). The password was not stored by the MCP bridge.`, entity); }
    case "velai_unlock_project": { const entity = await client.post("/api/projects/unlock", { project_id: args.project_id, password: args.password }, { mutation: false }); return textResult(`Project unlocked (ID: ${args.project_id}); ${entity.todos?.length ?? 0} todos, ${entity.steps?.length ?? 0} steps, and ${entity.repositories?.length ?? 0} repositories returned. The password was not stored by the MCP bridge.`, entity); }
    case "velai_create_todo": { const entity = await client.post("/api/todos", { project_id: args.project_id, title: args.title, priority: args.priority ?? "medium", status: args.status ?? "todo", due_date: args.due_date ?? null, tags: args.tags ?? [] }); return textResult(entitySummary("Todo created", entity), entity); }
    case "velai_update_todo": { const entity = await client.put(`/api/todos/${encodeURIComponent(args.todo_id)}`, { project_id: args.project_id, title: args.title, status: args.status, priority: args.priority, due_date: args.due_date ?? null, order_index: args.order_index, tags: args.tags }); return textResult(entitySummary("Todo updated", entity), entity); }
    case "velai_delete_todo": await client.delete(`/api/todos/${encodeURIComponent(args.todo_id)}`); return textResult(`Todo deleted (ID: ${args.todo_id}). Its steps and execution runs may have been cascaded and this cannot be undone.`, { id: args.todo_id, success: true });
    case "velai_create_step": { const entity = await client.post("/api/steps", { todo_id: args.todo_id, kind: args.kind, content: args.content }); return textResult(entitySummary("Step created", entity), entity); }
    case "velai_update_step": { const entity = await client.put(`/api/steps/${encodeURIComponent(args.step_id)}`, { todo_id: args.todo_id, kind: args.kind, content: args.content, done: args.done, order_index: args.order_index }); return textResult(entitySummary("Step updated", entity), entity); }
    case "velai_delete_step": await client.delete(`/api/steps/${encodeURIComponent(args.step_id)}`); return textResult(`Step deleted (ID: ${args.step_id}). This cannot be undone.`, { id: args.step_id, success: true });
    case "velai_batch_delete": { const payload = { project_ids: args.project_ids ?? [], repository_ids: args.repository_ids ?? [], todo_ids: args.todo_ids ?? [], step_ids: args.step_ids ?? [] }; const count = Object.values(payload).reduce((sum, values) => sum + values.length, 0); if (count === 0) throw new VelaiValidationError("At least one ID must be supplied to batch delete."); await client.post("/api/batch-delete", payload); return textResult(`Batch deletion requested for ${count} item(s). Project and todo deletions may cascade and are irreversible.`, { success: true, count, ...payload }); }
    default: throw new VelaiValidationError(`Unknown tool: ${name}`);
  }
}

export { TOOL_DEFINITIONS };
