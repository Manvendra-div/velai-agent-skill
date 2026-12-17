import test from "node:test";
import assert from "node:assert/strict";
import { callTool } from "../src/tools.js";
import { TOOL_DEFINITIONS } from "../src/schemas.js";

function fakeClient() {
  const calls = [];
  const client = {
    calls,
    get: async (path, options) => { calls.push(["GET", path, options]); return path.includes("context") ? { todo_id: "t1", project_name: "P", task_title: "T", token_budget: 100, estimated_tokens: 10, estimated_savings_pct: 50, prompt_package: "package", sections: { file_slices: [], repository_states: "", git_diffs: "" } } : { projects: [], repositories: [], todos: [], steps: [] }; },
    post: async (path, body, options) => { calls.push(["POST", path, body, options]); if (path.includes("verify")) return { success: true, status: "passed", exit_code: 0, stdout: "ok", stderr: "", duration_ms: 3 }; if (path.includes("execution")) return { id: "run1", task_id: "t1", session_id: "s1", status: "success", commit_hash: "abc", created_at: 1 }; if (path === "/api/projects") return { id: "p1", name: body.name, status: "active" }; if (path === "/api/repositories") return { id: "r1", name: "repo", active_branch: "main", is_dirty: false }; return { id: "new1", ...body }; },
    put: async (path, body) => { calls.push(["PUT", path, body]); return { id: "p1", name: body.name, status: body.status }; },
    delete: async (path) => { calls.push(["DELETE", path]); return { success: true }; },
  };
  return client;
}

test("all tools have strict object schemas", () => {
  assert.equal(TOOL_DEFINITIONS.length, 21);
  for (const tool of TOOL_DEFINITIONS) {
    assert.equal(tool.inputSchema.type, "object");
    assert.equal(tool.inputSchema.additionalProperties, false);
  }
});

test("read, context, register, refresh, diff, verify, execution tools call expected routes", async () => {
  const client = fakeClient();
  await callTool("velai_get_workspace", {}, client);
  await callTool("velai_get_task_context", { task_id: "t1", token_budget: 100 }, client);
  await callTool("velai_register_repository", { project_id: "p1", path: "/tmp/repo" }, client);
  await callTool("velai_refresh_repository", { repository_id: "r1" }, client);
  await callTool("velai_get_repository_diff", { repository_id: "r1" }, client);
  await callTool("velai_get_task_diff", { task_id: "t1" }, client);
  await callTool("velai_verify_task", { task_id: "t1" }, client);
  await callTool("velai_report_task_execution", { task_id: "t1", session_id: "s1", status: "success" }, client);
  assert.deepEqual(client.calls.map(([method, path]) => `${method} ${path}`), ["GET /api/data", "GET /api/tasks/t1/context", "POST /api/repositories", "POST /api/repositories/r1/refresh", "GET /api/repositories/r1/diff", "GET /api/tasks/t1/diff", "POST /api/tasks/t1/verify", "POST /api/tasks/t1/execution"]);
});

test("create project, todo, step, and batch delete validate and call API", async () => {
  const client = fakeClient();
  await callTool("velai_create_project", { name: "P" }, client);
  await callTool("velai_create_todo", { project_id: "p1", title: "T" }, client);
  await callTool("velai_create_step", { todo_id: "t1", kind: "markdown", content: { text: "hello" } }, client);
  await callTool("velai_batch_delete", { repository_ids: ["r1"] }, client);
  assert.equal(client.calls[0][1], "/api/projects");
  assert.equal(client.calls[1][1], "/api/todos");
  assert.equal(client.calls[2][1], "/api/steps");
  assert.equal(client.calls[3][1], "/api/batch-delete");
});

test("rejects missing and invalid fields before HTTP", async () => {
  const client = fakeClient();
  await assert.rejects(() => callTool("velai_create_step", { todo_id: "t1", kind: "markdown", content: {} }, client), /requires/);
  await assert.rejects(() => callTool("velai_get_task_context", { task_id: "t1", token_budget: 0 }, client), /positive/);
  await assert.rejects(() => callTool("velai_batch_delete", {}, client), /At least one/);
});
