import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";

function rpc(id, method, params) { return `${JSON.stringify({ jsonrpc: "2.0", id, method, ...(params ? { params } : {}) })}\n`; }

test("stdio MCP server initializes and lists all tools", async () => {
  const child = spawn(process.execPath, ["index.js"], { cwd: new URL("..", import.meta.url), stdio: ["pipe", "pipe", "pipe"] });
  let buffer = "";
  const messages = [];
  child.stdout.on("data", (chunk) => { buffer += chunk; while (buffer.includes("\n")) { const index = buffer.indexOf("\n"); messages.push(JSON.parse(buffer.slice(0, index))); buffer = buffer.slice(index + 1); } });
  child.stdin.write(rpc(1, "initialize", { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "test", version: "1" } }));
  child.stdin.write(rpc(2, "tools/list"));
  await new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error("MCP response timeout")), 3000); const poll = () => messages.some((message) => message.id === 2) ? (clearTimeout(timer), resolve()) : setImmediate(poll); poll(); });
  const response = messages.find((message) => message.id === 2);
  assert.equal(response.error, undefined);
  assert.equal(response.result.tools.length, 19);
  assert.ok(response.result.tools.every((tool) => tool.inputSchema.type === "object"));
  child.kill();
  await once(child, "exit");
});
