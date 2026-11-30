import { VelaiApiError, errorFromResponse, mapFetchError } from "./errors.js";

const DEFAULT_BASE_URL = "http://127.0.0.1:4137";
const DEFAULT_SESSION_ID = "mcp-server-session";
const DEFAULT_TIMEOUT_MS = 10_000;

function positiveInteger(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export class VelaiApiClient {
  constructor({
    baseUrl = process.env.VELAI_API_URL || DEFAULT_BASE_URL,
    sessionId = process.env.VELAI_SESSION_ID || DEFAULT_SESSION_ID,
    timeoutMs = positiveInteger(process.env.VELAI_REQUEST_TIMEOUT_MS, DEFAULT_TIMEOUT_MS),
    fetchImpl = globalThis.fetch,
  } = {}) {
    if (typeof fetchImpl !== "function") {
      throw new Error("Node.js 18 or newer with native fetch is required");
    }
    this.baseUrl = String(baseUrl).replace(/\/$/, "");
    this.sessionId = String(sessionId);
    this.timeoutMs = positiveInteger(timeoutMs, DEFAULT_TIMEOUT_MS);
    this.fetchImpl = fetchImpl;
  }

  async request(method, path, { body, query, mutation = false } = {}) {
    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
      }
    }

    const headers = {};
    if (mutation) headers["X-Agent-Session"] = this.sessionId;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      let response;
      try {
        response = await this.fetchImpl(url, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: controller.signal,
        });
      } catch (error) {
        throw mapFetchError(error, this.baseUrl);
      }

      const text = await response.text();
      let parsed;
      if (text.trim() !== "") {
        try {
          parsed = JSON.parse(text);
        } catch (error) {
          throw new VelaiApiError(
            `Velai returned malformed JSON (HTTP ${response.status}). Check the Velai desktop version and logs.`,
            { status: response.status, code: "INVALID_JSON", cause: error },
          );
        }
      }

      if (!response.ok) throw errorFromResponse(response.status, parsed ?? text);
      return parsed;
    } finally {
      clearTimeout(timer);
    }
  }

  get(path, options = {}) {
    return this.request("GET", path, options);
  }

  post(path, body, options = {}) {
    return this.request("POST", path, { ...options, body, mutation: options.mutation ?? true });
  }

  put(path, body, options = {}) {
    return this.request("PUT", path, { ...options, body, mutation: options.mutation ?? true });
  }

  delete(path, options = {}) {
    return this.request("DELETE", path, { ...options, mutation: options.mutation ?? true });
  }
}

export const defaultClient = new VelaiApiClient();
