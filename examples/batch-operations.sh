#!/bin/bash
# Example: Batch operations - cleanup completed todos and archive old projects

API_BASE="http://127.0.0.1:4137"
SESSION="cleanup-agent"

echo "=== Velai: Batch Cleanup Operations ==="
echo

# Fetch workspace
echo "1. Fetching workspace..."
WORKSPACE=$(curl -s "$API_BASE/api/data")

if [ -z "$WORKSPACE" ]; then
  echo "❌ ERROR: Cannot connect to Velai at $API_BASE"
  exit 1
fi

echo "✓ Workspace loaded"
echo

# Find completed todos
echo "2. Finding completed todos..."
DONE_TODOS=$(echo "$WORKSPACE" | jq -r '.todos[] | select(.status == "done") | .id' | jq -R . | jq -s .)
DONE_COUNT=$(echo "$WORKSPACE" | jq '[.todos[] | select(.status == "done")] | length')
echo "Found $DONE_COUNT completed todos"
echo

# Find archived projects
echo "3. Finding archived projects..."
ARCHIVED_PROJECTS=$(echo "$WORKSPACE" | jq -r '.projects[] | select(.status == "archived") | .id' | jq -R . | jq -s .)
ARCHIVED_COUNT=$(echo "$WORKSPACE" | jq '[.projects[] | select(.status == "archived")] | length')
echo "Found $ARCHIVED_COUNT archived projects"
echo

# Calculate total
TOTAL=$((DONE_COUNT + ARCHIVED_COUNT))

if [ $TOTAL -eq 0 ]; then
  echo "⚠ Nothing to clean up"
  exit 0
fi

echo "4. Batch deleting $TOTAL items..."
echo

# Build batch delete request
BATCH_REQUEST=$(cat <<EOF
{
  "project_ids": $(echo "$ARCHIVED_PROJECTS" | jq -s 'add | if type == "array" then . else [] end'),
  "todo_ids": $(echo "$DONE_TODOS" | jq -s 'add | if type == "array" then . else [] end'),
  "step_ids": []
}
EOF
)

# Execute batch delete
RESULT=$(curl -s -X POST "$API_BASE/api/batch-delete" \
  -H "Content-Type: application/json" \
  -H "X-Agent-Session: $SESSION" \
  -d "$BATCH_REQUEST")

if [ $? -eq 0 ]; then
  echo "✓ Batch deletion completed"
  echo "  - Deleted $DONE_COUNT completed todos"
  echo "  - Deleted $ARCHIVED_COUNT archived projects"
  echo
  echo "✅ Cleanup finished!"
else
  echo "❌ Batch deletion failed"
  echo "$RESULT"
  exit 1
fi
