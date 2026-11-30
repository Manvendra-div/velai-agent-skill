#!/bin/bash
# Example: Encrypt a project and unlock it

API_BASE="http://127.0.0.1:4137"
SESSION="secure-agent"

echo "=== Velai: Project Encryption Example ==="
echo

# Step 1: Get workspace
echo "1. Fetching workspace..."
WORKSPACE=$(curl -s "$API_BASE/api/data")

if [ -z "$WORKSPACE" ]; then
  echo "❌ ERROR: Cannot connect to Velai at $API_BASE"
  exit 1
fi

# Find first project
PROJECT_ID=$(echo "$WORKSPACE" | jq -r '.projects[0].id')
PROJECT_NAME=$(echo "$WORKSPACE" | jq -r '.projects[0].name')
IS_ENCRYPTED=$(echo "$WORKSPACE" | jq -r '.projects[0].is_encrypted')

if [ -z "$PROJECT_ID" ]; then
  echo "❌ No projects found. Create one first with create-project-workflow.sh"
  exit 1
fi

echo "✓ Found project: $PROJECT_NAME"
echo "  Current encryption status: $IS_ENCRYPTED"
echo

# Step 2: Encrypt project (if not already encrypted)
if [ "$IS_ENCRYPTED" = "false" ]; then
  echo "2. Encrypting project..."
  read -r -s -p "Enter a new project password (input hidden): " PASSWORD
  echo
  if [ -z "$PASSWORD" ]; then
    echo "❌ Password cannot be empty"
    exit 1
  fi
  
  ENCRYPT_RESULT=$(curl -s -X POST "$API_BASE/api/projects/$PROJECT_ID/password" \
    -H "Content-Type: application/json" \
    -H "X-Agent-Session: $SESSION" \
    -d "{\"password\": \"$PASSWORD\"}")
  
  echo "✓ Project encrypted. Keep the password safe; it is not printed or stored by this script."
  echo
else
  PASSWORD="$1"
  if [ -z "$PASSWORD" ]; then
    echo "2. ⚠ Project is already encrypted"
    echo "   Usage: $0 <password>"
    echo "   (Provide the password to unlock and demonstrate)"
    exit 0
  fi
fi

echo "3. Unlocking project with password..."
echo

# Step 3: Unlock project
UNLOCK_RESULT=$(curl -s -X POST "$API_BASE/api/projects/unlock" \
  -H "Content-Type: application/json" \
  -d "{
    \"project_id\": \"$PROJECT_ID\",
    \"password\": \"$PASSWORD\"
  }")

# Check if unlock succeeded. The API returns repositories, todos, and steps;
# it does not return a separate project field.
if echo "$UNLOCK_RESULT" | jq -e '.todos' > /dev/null 2>&1; then
  echo "✓ Project unlocked successfully!"
  echo
  
  TODO_COUNT=$(echo "$UNLOCK_RESULT" | jq '.todos | length')
  STEP_COUNT=$(echo "$UNLOCK_RESULT" | jq '.steps | length')
  
  echo "  Todos: $TODO_COUNT"
  echo "  Steps: $STEP_COUNT"
  echo
  
  # Display first todo if exists
  if [ $TODO_COUNT -gt 0 ]; then
    echo "  Sample todos:"
    echo "$UNLOCK_RESULT" | jq '.todos[0:2][] | "    - \(.title) (\(.status))"'
  fi
  
  echo
  echo "✅ Encryption/decryption working!"
else
  ERROR=$(echo "$UNLOCK_RESULT" | jq -r '.error // "Unknown error"')
  echo "❌ Failed to unlock: $ERROR"
  exit 1
fi
