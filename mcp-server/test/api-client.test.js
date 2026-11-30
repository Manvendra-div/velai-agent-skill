import test from "node:test";
import assert from "node:assert/strict";
import { VelaiApiClient } from "../src/api-client.js";
import { VelaiApiError } from "../src/errors.js";

function response(status, body, headers = {}) {
  return { ok: status >= 200 && status < 300, status, text: async () => body, headers };
}

test("GET parses JSON without mutation headers", async () => {
  let request;
  const client = new VelaiApiClient({ baseUrl: "http://test.local", fetchImpl: async (url, options) => { request = { url, options }; return response(200, '{"projects":[]}'); } });
  assert.deepEqual(await client.get("/api/data"), { projects: [] });
  assert.equal(request.options.headers["X-Agent-Session"], undefined);
});

test("POST sends JSON and session header", async () => {
  let request;
  const client = new VelaiApiClient({ sessionId: "test-session", fetchImpl: async (url, options) => { request = { url, options }; return response(200, '{"id":"p1"}'); } });
  assert.deepEqual(await client.post("/api/projects", { name: "Test" }), { id: "p1" });
  assert.equal(request.options.headers["X-Agent-Session"], "test-session");
  assert.equal(request.options.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(request.options.body), { name: "Test" });
});

for (const [status, code] of [[400, "BAD_REQUEST"], [401, "UNAUTHORIZED"], [403, "PERMISSION_DENIED"], [404, "NOT_FOUND"], [409, "CONFLICT"], [500, "SERVER_ERROR"]]) {
  test(`maps HTTP ${status}`, async () => {
    const client = new VelaiApiClient({ fetchImpl: async () => response(status, '{"error":"password=redacted-test-value"}') });
    await assert.rejects(() => client.get("/api/data"), (error) => error instanceof VelaiApiError && error.status === status && error.code === code && !error.message.includes("redacted-test-value"));
  });
}

test("maps malformed JSON", async () => {
  const client = new VelaiApiClient({ fetchImpl: async () => response(200, "not json") });
  await assert.rejects(() => client.get("/api/data"), /malformed JSON/);
});

test("maps connection failure and timeout", async () => {
  const refused = new VelaiApiClient({ fetchImpl: async () => { const error = new Error("refused"); error.code = "ECONNREFUSED"; throw error; } });
  await assert.rejects(() => refused.get("/api/data"), /Cannot connect to Velai/);
  const timeout = new VelaiApiClient({ timeoutMs: 1, fetchImpl: async (_url, options) => await new Promise((_resolve, reject) => { options.signal.addEventListener("abort", () => { const error = new Error("aborted"); error.name = "AbortError"; reject(error); }); }) });
  await assert.rejects(() => timeout.get("/api/data"), /timeout/);
});
