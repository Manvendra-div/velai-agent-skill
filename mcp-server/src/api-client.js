import fs from "fs";
import path from "path";
import os from "os";
import { VelaiApiError, errorFromResponse, mapFetchError } from "./errors.js";

const DEFAULT_BASE_URL = "http://127.0.0.1:4137";
const DEFAULT_SESSION_ID = "mcp-server-session";
const DEFAULT_TIMEOUT_MS = 10_000;

function getDynamicBaseUrl() {
  if (process.env.VELAI_API_URL) {
    return process.env.VELAI_API_URL;
  }
  if (process.env.VELAI_HTTP_PORT) {
    return `http://127.0.0.1:${process.env.VELAI_HTTP_PORT}`;
  }
  try {
    let appDataDir;
    const platform = os.platform();
    const homedir = os.homedir();
    if (platform === "win32") {
      appDataDir = path.join(process.env.APPDATA || path.join(homedir, "AppData", "Roaming"), "com.manvendra-singh.velai");
    } else if (platform === "darwin") {
      appDataDir = path.join(homedir, "Library", "Application Support", "com.manvendra-singh.velai");
    } else {
      appDataDir = path.join(homedir, ".local", "share", "com.manvendra-singh.velai");
    }
    const portFile = path.join(appDataDir, "port");
    if (fs.existsSync(portFile)) {
      const portContent = fs.readFileSync(portFile, "utf8").trim();
      const portNum = Number(portContent);
      if (Number.isInteger(portNum) && portNum > 0 && portNum < 65536) {
        return `http://127.0.0.1:${portNum}`;
      }
    }
  } catch {}
  return DEFAULT_BASE_URL;
}

function positiveInteger(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export class VelaiApiClient {
  constructor({
    baseUrl = getDynamicBaseUrl(),
    sessionId = process.env.VELAI_SESSION_ID || DEFAULT_SESSION_ID,
    bearerToken = process.env.VELAI_BEARER_TOKEN || "",
    timeoutMs = positiveInteger(process.env.VELAI_REQUEST_TIMEOUT_MS, DEFAULT_TIMEOUT_MS),
    fetchImpl = globalThis.fetch,
  } = {}) {
    if (typeof fetchImpl !== "function") {
      throw new Error("Node.js 18 or newer with native fetch is required");
    }
    this.baseUrl = String(baseUrl).replace(/\/$/, "");
    this.sessionId = String(sessionId);
    this.bearerToken = String(bearerToken);
    this.timeoutMs = positiveInteger(timeoutMs, DEFAULT_TIMEOUT_MS);
    this.fetchImpl = fetchImpl;
    this._sessionPromise = null;
  }

  async ensureSession() {
    if (this.bearerToken) return;
    if (this._sessionPromise) return this._sessionPromise;

    this._sessionPromise = (async () => {
      try {
        const url = new URL(`${this.baseUrl}/api/auth/session`);
        const response = await this.fetchImpl(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client_name: this.sessionId,
            scopes: ["read", "write", "destructive"],
            ttl_seconds: 86400,
          }),
        });
        const text = await response.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          data = { error: text };
        }
        if (!response.ok) {
          throw errorFromResponse(response.status, data);
        }
        if (data && data.token) {
          this.bearerToken = data.token;
        } else {
          throw new VelaiApiError("Agent session response missing token", { status: 500, code: "SERVER_ERROR" });
        }
      } finally {
        this._sessionPromise = null;
      }
    })();

    return this._sessionPromise;
  }

  async request(method, path, { body, query, mutation = false } = {}) {
    if (path !== "/api/auth/session") {
      await this.ensureSession();
    }

    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
      }
    }

    const headers = {};
    if (this.bearerToken) {
      headers["Authorization"] = `Bearer ${this.bearerToken}`;
    }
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
