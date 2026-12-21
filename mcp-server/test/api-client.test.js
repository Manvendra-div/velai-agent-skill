import test from "node:test";
import assert from "node:assert/strict";
import { VelaiApiClient } from "../src/api-client.js";
import { VelaiApiError } from "../src/errors.js";

function response(status, body, headers = {}) {
  return { ok: status >= 200 && status < 300, status, text: async () => body, headers };
}

test("GET parses JSON with bearer token and without mutation headers", async () => {
  let request;
  const client = new VelaiApiClient({
    baseUrl: "http://test.local",
    bearerToken: "test-token",
    fetchImpl: async (url, options) => { request = { url, options }; return response(200, '{"projects":[]}'); }
  });
  assert.deepEqual(await client.get("/api/data"), { projects: [] });
  assert.equal(request.options.headers["Authorization"], "Bearer test-token");
  assert.equal(request.options.headers["X-Agent-Session"], undefined);
});

test("POST sends JSON, bearer token, and session header", async () => {
  let request;
  const client = new VelaiApiClient({
    sessionId: "test-session",
    bearerToken: "test-token",
    fetchImpl: async (url, options) => { request = { url, options }; return response(200, '{"id":"p1"}'); }
  });
  assert.deepEqual(await client.post("/api/projects", { name: "Test" }), { id: "p1" });
  assert.equal(request.options.headers["Authorization"], "Bearer test-token");
  assert.equal(request.options.headers["X-Agent-Session"], "test-session");
  assert.equal(request.options.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(request.options.body), { name: "Test" });
});

test("Automatic session negotiation requests token via /api/auth/session", async () => {
  let requests = [];
  const client = new VelaiApiClient({
    baseUrl: "http://test.local",
    sessionId: "auto-session",
    fetchImpl: async (url, options) => {
      requests.push({ url: url.toString(), options });
      if (url.pathname === "/api/auth/session") {
        return response(200, JSON.stringify({ token: "negotiated-token", session_id: "auto-session" }));
      }
      return response(200, '{"success":true}');
    }
  });
  assert.deepEqual(await client.get("/api/data"), { success: true });
  assert.equal(requests.length, 2);
  assert.equal(new URL(requests[0].url).pathname, "/api/auth/session");
  assert.equal(new URL(requests[1].url).pathname, "/api/data");
  assert.equal(requests[1].options.headers["Authorization"], "Bearer negotiated-token");
});

for (const [status, code] of [[400, "BAD_REQUEST"], [401, "UNAUTHORIZED"], [403, "PERMISSION_DENIED"], [404, "NOT_FOUND"], [409, "CONFLICT"], [500, "SERVER_ERROR"]]) {
  test(`maps HTTP ${status}`, async () => {
    const client = new VelaiApiClient({ bearerToken: "test-token", fetchImpl: async () => response(status, '{"error":"password=redacted-test-value"}') });
    await assert.rejects(() => client.get("/api/data"), (error) => error instanceof VelaiApiError && error.status === status && error.code === code && !error.message.includes("redacted-test-value"));
  });
}

test("maps malformed JSON", async () => {
  const client = new VelaiApiClient({ bearerToken: "test-token", fetchImpl: async () => response(200, "not json") });
  await assert.rejects(() => client.get("/api/data"), /malformed JSON/);
});

test("maps connection failure and timeout", async () => {
  const refused = new VelaiApiClient({ bearerToken: "test-token", fetchImpl: async () => { const error = new Error("refused"); error.code = "ECONNREFUSED"; throw error; } });
  await assert.rejects(() => refused.get("/api/data"), /Cannot connect to Velai/);
  const timeout = new VelaiApiClient({ bearerToken: "test-token", timeoutMs: 1, fetchImpl: async (_url, options) => await new Promise((_resolve, reject) => { options.signal.addEventListener("abort", () => { const error = new Error("aborted"); error.name = "AbortError"; reject(error); }); }) });
  await assert.rejects(() => timeout.get("/api/data"), /timeout/);
});
