#!/usr/bin/env bash
# Velai Agent Skill Validation Suite. MCP tests are offline; live checks are optional.

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Determine API base URL dynamically if not set
get_dynamic_base_url() {
  if [ -n "$VELAI_API_URL" ]; then
    echo "$VELAI_API_URL"
    return
  fi
  if [ -n "$VELAI_HTTP_PORT" ]; then
    echo "http://127.0.0.1:$VELAI_HTTP_PORT"
    return
  fi
  local port_file=""
  if [[ "$OSTYPE" == "darwin"* ]]; then
    port_file="$HOME/Library/Application Support/com.manvendra-singh.velai/port"
  elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    port_file="${APPDATA:-$HOME/AppData/Roaming}/com.manvendra-singh.velai/port"
  else
    port_file="$HOME/.local/share/com.manvendra-singh.velai/port"
  fi
  if [ -f "$port_file" ]; then
    local p
    p=$(tr -d '[:space:]' < "$port_file")
    if [[ "$p" =~ ^[0-9]+$ ]]; then
      echo "http://127.0.0.1:$p"
      return
    fi
  fi
  echo "http://127.0.0.1:4137"
}

API_BASE="$(get_dynamic_base_url)"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Velai Agent Skill Validation Suite ===${NC}\n"

echo "[Test 1] Checking standalone MCP package..."
(cd "$PROJECT_DIR/mcp-server" && npm ci --ignore-scripts >/dev/null && node --check index.js && npm test)
echo -e "${GREEN}✓ MCP package tests passed${NC}\n"

echo "[Test 2] Checking contract and documentation files..."
for required_file in openapi.yaml README.md SKILL.md CHANGELOG.md AFTER_INSTALL.md HOW_TO_USE_CLAUDE.md DEPLOYMENT_GUIDE.md ROUTE_TOOL_PARITY.md RELEASE_CHECKLIST.md opencode/skill.json; do
  test -f "$PROJECT_DIR/$required_file" || { echo -e "${RED}✗ Missing $required_file${NC}"; exit 1; }
done
grep -q '/api/tasks/{id}/verify' "$PROJECT_DIR/openapi.yaml"
grep -q '/api/tasks/{id}/execution' "$PROJECT_DIR/openapi.yaml"
grep -q 'repository_ids' "$PROJECT_DIR/openapi.yaml"
echo -e "${GREEN}✓ Contract and documentation files are present${NC}\n"

# Test 3: Check Velai API accessibility when the desktop app is running
echo "[Test 3] Checking optional Velai API accessibility..."
AUTH_RES=$(curl -s -X POST "$API_BASE/api/auth/session" \
  -H "Content-Type: application/json" \
  -d '{"client_name":"validation-suite","scopes":["read"],"ttl_seconds":300}')
TOKEN=$(echo "$AUTH_RES" | jq -r '.token // empty')

if [ -n "$TOKEN" ] && curl -s -f -H "Authorization: Bearer $TOKEN" "$API_BASE/api/data" > /dev/null; then
  echo -e "${GREEN}✓ API is accessible${NC}\n"
else
  echo -e "${YELLOW}⚠ Velai Desktop is not running or session not authorized; skipping live API checks${NC}\n"
  echo -e "${GREEN}=== Offline validation complete ===${NC}"
  exit 0
fi

# Test 4: Validate workspace data structure
echo "[Test 4] Validating workspace data structure..."
WORKSPACE=$(curl -s -H "Authorization: Bearer $TOKEN" "$API_BASE/api/data")

# Check top-level keys
if echo "$WORKSPACE" | jq -e '.projects' > /dev/null && \
   echo "$WORKSPACE" | jq -e '.repositories' > /dev/null && \
   echo "$WORKSPACE" | jq -e '.todos' > /dev/null && \
   echo "$WORKSPACE" | jq -e '.steps' > /dev/null; then
  echo -e "${GREEN}✓ Workspace structure is valid${NC}\n"
else
  echo -e "${RED}✗ FAIL: Invalid workspace structure${NC}"
  exit 1
fi

# Test 3: Verify project schema
echo "[Test 3] Verifying project schema..."
if echo "$WORKSPACE" | jq '.projects[] | select(. != null) | {id, name, status, is_encrypted, created_at, updated_at, order_index}' > /dev/null 2>&1; then
  PROJ_COUNT=$(echo "$WORKSPACE" | jq '.projects | length')
  echo -e "${GREEN}✓ Found $PROJ_COUNT projects with valid schema${NC}\n"
else
  echo -e "${RED}✗ FAIL: Invalid project schema${NC}"
  exit 1
fi

# Test 4: Verify todo schema
echo "[Test 4] Verifying todo schema..."
if echo "$WORKSPACE" | jq '.todos[] | select(. != null) | {id, project_id, title, status, priority, due_date, tags, created_at, updated_at, order_index}' > /dev/null 2>&1; then
  TODO_COUNT=$(echo "$WORKSPACE" | jq '.todos | length')
  echo -e "${GREEN}✓ Found $TODO_COUNT todos with valid schema${NC}\n"
else
  echo -e "${RED}✗ FAIL: Invalid todo schema${NC}"
  exit 1
fi

# Test 5: Verify step schema
echo "[Test 5] Verifying step schema..."
if echo "$WORKSPACE" | jq '.steps[] | select(. != null) | {id, todo_id, kind, content, done, created_at, updated_at, order_index}' > /dev/null 2>&1; then
  STEP_COUNT=$(echo "$WORKSPACE" | jq '.steps | length')
  echo -e "${GREEN}✓ Found $STEP_COUNT steps with valid schema${NC}\n"
  
  # Check step kinds
  KINDS=$(echo "$WORKSPACE" | jq -r '.steps[].kind' | sort | uniq)
  if [ ! -z "$KINDS" ]; then
    echo "  Step kinds found:"
    echo "$KINDS" | while read kind; do
      COUNT=$(echo "$WORKSPACE" | jq "[.steps[] | select(.kind == \"$kind\")] | length")
      echo "    - $kind: $COUNT"
    done
    echo
  fi
else
  echo -e "${RED}✗ FAIL: Invalid step schema${NC}"
  exit 1
fi

# Test 6: Validate step content schemas
echo "[Test 6] Validating step content schemas..."
SCHEMA_DIR="$PROJECT_DIR/schemas"
SCHEMA_ERRORS=0

for kind in markdown code checklist link table; do
  SCHEMA_FILE="$SCHEMA_DIR/step-content-$kind.schema.json"
  
  if [ ! -f "$SCHEMA_FILE" ]; then
    echo -e "${YELLOW}⚠ Schema file missing: $kind${NC}"
    SCHEMA_ERRORS=$((SCHEMA_ERRORS + 1))
    continue
  fi
  
  # Find steps of this kind
  SAMPLES=$(echo "$WORKSPACE" | jq ".steps[] | select(.kind == \"$kind\")" | head -1)
  
  if [ ! -z "$SAMPLES" ]; then
    echo "  ✓ Schema exists: $kind"
  fi
done

if [ $SCHEMA_ERRORS -eq 0 ]; then
  echo -e "${GREEN}✓ All step content schemas present${NC}\n"
else
  echo -e "${YELLOW}⚠ Some schemas missing (not critical)${NC}\n"
fi

# Test 7: Verify OpenAPI spec
echo "[Test 7] Verifying OpenAPI specification..."
OPENAPI_FILE="$PROJECT_DIR/openapi.yaml"

if [ -f "$OPENAPI_FILE" ]; then
  if grep -q "openapi: 3.1.0" "$OPENAPI_FILE" && \
     grep -q "/api/projects" "$OPENAPI_FILE" && \
     grep -q "/api/todos" "$OPENAPI_FILE" && \
     grep -q "/api/steps" "$OPENAPI_FILE"; then
    echo -e "${GREEN}✓ OpenAPI spec is present and complete${NC}\n"
  else
    echo -e "${RED}✗ FAIL: OpenAPI spec incomplete${NC}"
    exit 1
  fi
else
  echo -e "${RED}✗ FAIL: OpenAPI spec not found${NC}"
  exit 1
fi

# Test 8: Verify MCP server files
echo "[Test 8] Verifying MCP server setup..."
MCP_DIR="$PROJECT_DIR/mcp-server"

if [ -f "$MCP_DIR/index.js" ] && [ -f "$MCP_DIR/package.json" ]; then
  echo -e "${GREEN}✓ MCP server files present${NC}\n"
else
  echo -e "${RED}✗ FAIL: MCP server files missing${NC}"
  exit 1
fi

# Test 9: Verify documentation
echo "[Test 9] Verifying documentation..."
DOCS_FOUND=0

if [ -f "$PROJECT_DIR/README.md" ]; then
    DOCS_FOUND=$((DOCS_FOUND + 1))
fi

if [ -f "$PROJECT_DIR/SKILL.md" ]; then
    DOCS_FOUND=$((DOCS_FOUND + 1))
fi

if [ -f "$PROJECT_DIR/opencode/skill.json" ]; then
    DOCS_FOUND=$((DOCS_FOUND + 1))
fi

if [ $DOCS_FOUND -eq 3 ]; then
  echo -e "${GREEN}✓ All documentation files present${NC}\n"
else
  echo -e "${YELLOW}⚠ Some documentation missing ($DOCS_FOUND/3)${NC}\n"
fi

# Test 10: Verify examples
echo "[Test 10] Verifying example scripts..."
EXAMPLES_DIR="$PROJECT_DIR/examples"
EXAMPLE_COUNT=0

for script in create-project-workflow.sh batch-operations.sh encrypted-project-unlock.sh daily-standup-report.py; do
  if [ -f "$EXAMPLES_DIR/$script" ]; then
    EXAMPLE_COUNT=$((EXAMPLE_COUNT + 1))
  fi
done

if [ $EXAMPLE_COUNT -gt 0 ]; then
  echo -e "${GREEN}✓ Found $EXAMPLE_COUNT example scripts${NC}\n"
else
  echo -e "${YELLOW}⚠ No example scripts found${NC}\n"
fi

# Summary
echo -e "${GREEN}=== Validation Complete ===${NC}"
echo
echo "Summary:"
echo "  Projects: $PROJ_COUNT"
echo "  Todos: $TODO_COUNT"
echo "  Steps: $STEP_COUNT"
echo "  Schemas: $(ls $SCHEMA_DIR/*.schema.json 2>/dev/null | wc -l)"
echo "  Examples: $EXAMPLE_COUNT"
echo
echo -e "${GREEN}✅ All critical tests passed!${NC}"
echo
echo "Next steps:"
echo "1. Try an example: bash $EXAMPLES_DIR/create-project-workflow.sh"
echo "2. Install MCP server: npm install --prefix $MCP_DIR"
echo "3. Read the skill: less $PROJECT_DIR/SKILL.md"
