export class VelaiApiError extends Error {
  constructor(message, { status = undefined, code = "VELAI_API_ERROR", cause = undefined } = {}) {
    super(message, { cause });
    this.name = "VelaiApiError";
    this.status = status;
    this.code = code;
  }
}

export class VelaiValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "VelaiValidationError";
    this.code = "INVALID_INPUT";
  }
}

function isAbortError(error) {
  return error?.name === "AbortError" || error?.code === "ABORT_ERR";
}

export function mapFetchError(error, baseUrl) {
  if (isAbortError(error)) {
    return new VelaiApiError(
      `Velai did not respond within the configured timeout. Check that Velai is running at ${baseUrl} and retry.`,
      { code: "TIMEOUT", cause: error },
    );
  }

  if (["ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "EHOSTUNREACH"].includes(error?.code)) {
    return new VelaiApiError(
      `Cannot connect to Velai at ${baseUrl}. Start the Velai desktop app and retry.`,
      { code: "CONNECTION_REFUSED", cause: error },
    );
  }

  return new VelaiApiError(
    `Unable to reach Velai at ${baseUrl}. Start the Velai desktop app and retry.`,
    { code: "CONNECTION_ERROR", cause: error },
  );
}

function safeServerDetail(value) {
  if (typeof value !== "string") return undefined;
  return value
    .replace(/(?:password|token|secret|authorization)\s*[:=]\s*[^\s,;]+/gi, "$1: [redacted]")
    .replace(/Bearer\s+[^\s]+/gi, "Bearer [redacted]");
}

export function errorFromResponse(status, body) {
  const detail = safeServerDetail(
    typeof body === "string" ? body : body?.error ?? body?.message,
  );

  switch (status) {
    case 400:
      return new VelaiApiError(
        `Velai rejected the request (400). Check the IDs, enum values, and payload shape${detail ? `: ${detail}` : "."}`,
        { status, code: "BAD_REQUEST" },
      );
    case 401:
      return new VelaiApiError(
        "Velai could not unlock the encrypted project. Check the project ID and password, then retry.",
        { status, code: "UNAUTHORIZED" },
      );
    case 403:
      return new VelaiApiError(
        "Velai is waiting for desktop approval. Click “Allow access” in Velai, then retry with the same session ID. The approval request may expire after 60 seconds.",
        { status, code: "PERMISSION_DENIED" },
      );
    case 404:
      return new VelaiApiError(
        `Velai could not find the requested resource${detail ? `: ${detail}` : ". Refresh the workspace and verify the ID."}`,
        { status, code: "NOT_FOUND" },
      );
    case 409:
      return new VelaiApiError(
        `Velai reported a conflict${detail ? `: ${detail}` : ". Refresh the workspace and retry."}`,
        { status, code: "CONFLICT" },
      );
    default:
      if (status >= 500) {
        return new VelaiApiError(
          "Velai reported an internal server error. Inspect the Velai desktop logs and retry when the app is healthy.",
          { status, code: "SERVER_ERROR" },
        );
      }
      return new VelaiApiError(`Velai returned HTTP ${status}.`, { status, code: "HTTP_ERROR" });
  }
}

export function formatToolError(error) {
  if (error instanceof VelaiValidationError || error instanceof VelaiApiError) {
    return error.message;
  }
  return "The Velai MCP bridge encountered an unexpected error. Check the Velai desktop app and MCP diagnostics.";
}
