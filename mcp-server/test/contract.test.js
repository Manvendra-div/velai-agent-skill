import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import Ajv from "ajv";
import YAML from "yaml";

const packageDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(packageDir, "../..");

test("OpenAPI parses and declares every current HTTP route", async () => {
  const document = YAML.parse(await readFile(path.join(rootDir, "openapi.yaml"), "utf8"));
  assert.equal(document.openapi, "3.1.0");
  for (const route of ["/api/data", "/api/projects", "/api/projects/unlock", "/api/projects/{id}", "/api/projects/{id}/password", "/api/repositories", "/api/repositories/{id}/refresh", "/api/repositories/{id}", "/api/todos", "/api/todos/{id}", "/api/steps", "/api/steps/{id}", "/api/tasks/{id}/context", "/api/tasks/{id}/execution", "/api/tasks/{id}/verify", "/api/batch-delete", "/api/auth/resolve"]) {
    assert.ok(document.paths[route], `missing OpenAPI route ${route}`);
  }
  assert.ok(document.paths["/api/batch-delete"].post.requestBody.content["application/json"].schema.properties.repository_ids);
});

test("step JSON schemas are valid draft-07 schemas", async () => {
  const ajv = new Ajv({ strict: false });
  for (const kind of ["markdown", "code", "checklist", "link", "table"]) {
    const schema = JSON.parse(await readFile(path.join(rootDir, "schemas", `step-content-${kind}.schema.json`), "utf8"));
    assert.doesNotThrow(() => ajv.compile(schema), kind);
  }
});
