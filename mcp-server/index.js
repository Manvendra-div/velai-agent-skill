#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { formatToolError } from "./src/errors.js";
import { callTool, TOOL_DEFINITIONS } from "./src/tools.js";

export function createServer({ client } = {}) {
  const server = new Server(
    { name: "velai-mcp-server", version: "1.1.0" },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOL_DEFINITIONS }));
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    try {
      return await callTool(request.params.name, request.params.arguments ?? {}, client);
    } catch (error) {
      return { content: [{ type: "text", text: formatToolError(error) }], isError: true };
    }
  });
  return server;
}

async function main() {
  const server = createServer();
  await server.connect(new StdioServerTransport());
  console.error("Velai MCP server running on stdio");
}

// index.js is the package's declared executable. Start unconditionally so
// npm, npx, and package-manager shims all launch the stdio server reliably.
main().catch((error) => {
  console.error(`Velai MCP server failed to start: ${formatToolError(error)}`);
  process.exitCode = 1;
});
