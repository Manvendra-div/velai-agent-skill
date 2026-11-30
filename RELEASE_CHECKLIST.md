# Velai 1.0.0 release checklist

## Automated gates

- [ ] `node --check mcp-server/index.js`
- [ ] `cd mcp-server && npm ci && npm test`
- [ ] MCP subprocess `initialize` and `tools/list` return all 19 tools
- [ ] HTTP tests cover success, malformed JSON, connection refusal, timeout, 400, 401, 403, 404, 409, and 500+
- [ ] `npm pack --dry-run` contains no secrets or maintainer-specific paths
- [ ] OpenAPI and JSON schema validation pass
- [ ] `bunx tsc --noEmit` passes in Velai
- [ ] `bun run test` passes in Velai
- [ ] `cd src-tauri && cargo test` passes in Velai
- [ ] `bash tests/validation.sh` passes with Velai running

## Manual gates

- [ ] Launch Velai Desktop 0.1.0+ and confirm `GET http://127.0.0.1:4137/api/data`.
- [ ] Test local Claude Desktop config with an absolute user-local path.
- [ ] Test published-style `npx -y velai-mcp-server` configuration after npm name/account confirmation.
- [ ] Test one mutation and click the Velai **Allow access** prompt.
- [ ] Confirm 403 guidance tells the user to retry with the same session ID.
- [ ] Confirm encrypted-project unlock does not write the password to logs.
- [ ] Confirm verification is approved and executed by Velai, not by the MCP process.
- [ ] Review `ROUTE_TOOL_PARITY.md` against the Rust router before tagging.

## Publication

Do not run `npm publish` until the package name, npm ownership, license terms, repository URL, and release tag are explicitly authorized.
