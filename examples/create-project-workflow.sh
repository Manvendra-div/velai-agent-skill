#!/bin/bash
# Example: Create a project with a multi-step todo

API_BASE="http://127.0.0.1:4137"
SESSION="my-agent-session"

echo "=== Velai: Create Project with Multi-Step Todo ==="
echo

# Step 1: Fetch workspace to ensure API is accessible
echo "1. Fetching workspace..."
WORKSPACE=$(curl -s "$API_BASE/api/data")

if [ -z "$WORKSPACE" ]; then
  echo "❌ ERROR: Cannot connect to Velai API at $API_BASE"
  echo "Make sure Velai desktop app is running"
  exit 1
fi

PROJECT_COUNT=$(echo "$WORKSPACE" | jq '.projects | length')
echo "✓ Found $PROJECT_COUNT existing projects"
echo

# Step 2: Create project (idempotent check)
echo "2. Creating project..."
PROJECT_NAME="API Refactor"
EXISTING=$(echo "$WORKSPACE" | jq -r ".projects[] | select(.name == \"$PROJECT_NAME\") | .id")

if [ ! -z "$EXISTING" ]; then
  echo "⚠ Project already exists: $EXISTING"
  PROJECT_ID="$EXISTING"
else
  NEW_PROJECT=$(curl -s -X POST "$API_BASE/api/projects" \
    -H "Content-Type: application/json" \
    -H "X-Agent-Session: $SESSION" \
    -d "{\"name\": \"$PROJECT_NAME\", \"description\": \"Modernize REST endpoints\"}")
  
  PROJECT_ID=$(echo "$NEW_PROJECT" | jq -r '.id')
  echo "✓ Created project: $PROJECT_ID"
fi

echo

# Step 3: Create todo
echo "3. Creating todo..."
TODO=$(curl -s -X POST "$API_BASE/api/todos" \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: $SESSION" \
  -d "{
    \"project_id\": \"$PROJECT_ID\",
    \"title\": \"Implement rate limiting\",
    \"priority\": \"high\",
    \"status\": \"todo\",
    \"tags\": [\"backend\", \"performance\"]
  }")

TODO_ID=$(echo "$TODO" | jq -r '.id')
echo "✓ Created todo: $TODO_ID"
echo

# Step 4: Add markdown step
echo "4. Adding markdown overview step..."
curl -s -X POST "$API_BASE/api/steps" \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: $SESSION" \
  -d "{
    \"todo_id\": \"$TODO_ID\",
    \"kind\": \"markdown\",
    \"content\": {
      \"text\": \"## Rate Limiting Strategy\n\nImplement token bucket algorithm to prevent API abuse.\n\n### Requirements\n- Allow 1000 requests per minute\n- Per-user and per-IP limits\n- Graceful degradation under load\"
    }
  }" > /dev/null
echo "✓ Added markdown step"
echo

# Step 5: Add code step
echo "5. Adding code implementation step..."
curl -s -X POST "$API_BASE/api/steps" \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: $SESSION" \
  -d "{
    \"todo_id\": \"$TODO_ID\",
    \"kind\": \"code\",
    \"content\": {
      \"language\": \"typescript\",
      \"code\": \"export interface RateLimitConfig {\\n  limit: number;\\n  window: number;\\n  keyGenerator: (req: Request) => string;\\n}\\n\\nexport function rateLimiter(config: RateLimitConfig) {\\n  const store = new Map<string, number[]>();\\n  \\n  return (req: Request) => {\\n    const key = config.keyGenerator(req);\\n    const now = Date.now();\\n    const requests = store.get(key) || [];\\n    \\n    const validRequests = requests.filter(\\n      t => now - t < config.window\\n    );\\n    \\n    if (validRequests.length >= config.limit) {\\n      return { allowed: false, retryAfter: config.window };\\n    }\\n    \\n    validRequests.push(now);\\n    store.set(key, validRequests);\\n    return { allowed: true };\\n  };\\n}\"
    }
  }" > /dev/null
echo "✓ Added code step"
echo

# Step 6: Add checklist step
echo "6. Adding task checklist..."
curl -s -X POST "$API_BASE/api/steps" \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: $SESSION" \
  -d "{
    \"todo_id\": \"$TODO_ID\",
    \"kind\": \"checklist\",
    \"content\": {
      \"items\": [
        {\"text\": \"Design rate limit algorithm\", \"checked\": false},
        {\"text\": \"Implement core logic\", \"checked\": false},
        {\"text\": \"Add Redis integration (optional)\", \"checked\": false},
        {\"text\": \"Write unit tests\", \"checked\": false},
        {\"text\": \"Integration test with API\", \"checked\": false},
        {\"text\": \"Document usage examples\", \"checked\": false}
      ]
    }
  }" > /dev/null
echo "✓ Added checklist step"
echo

# Step 7: Add link reference
echo "7. Adding reference link..."
curl -s -X POST "$API_BASE/api/steps" \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: $SESSION" \
  -d "{
    \"todo_id\": \"$TODO_ID\",
    \"kind\": \"link\",
    \"content\": {
      \"title\": \"Token Bucket Algorithm\",
      \"url\": \"https://en.wikipedia.org/wiki/Token_bucket\",
      \"description\": \"Reference implementation and mathematical basis for rate limiting\"
    }
  }" > /dev/null
echo "✓ Added reference link"
echo

# Step 8: Add requirements table
echo "8. Adding requirements table..."
curl -s -X POST "$API_BASE/api/steps" \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: $SESSION" \
  -d "{
    \"todo_id\": \"$TODO_ID\",
    \"kind\": \"table\",
    \"content\": {
      \"rows\": [
        {\"cells\": [\"Limit Type\", \"Value\", \"Window\", \"Scope\"]},
        {\"cells\": [\"API calls\", \"1000\", \"1 minute\", \"Per user\"]},
        {\"cells\": [\"Connections\", \"100\", \"10 seconds\", \"Per IP\"]},
        {\"cells\": [\"Burst requests\", \"50\", \"1 second\", \"Per endpoint\"]}
      ]
    }
  }" > /dev/null
echo "✓ Added requirements table"
echo

echo "✅ Complete! Created todo with 5 different step kinds"
echo
echo "Project ID: $PROJECT_ID"
echo "Todo ID: $TODO_ID"
echo
echo "View in Velai desktop app to see all steps"
