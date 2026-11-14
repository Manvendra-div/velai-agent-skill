#!/bin/bash

##############################################################################
# Velai Agent Skill — Simple Automated Installer
# For: macOS, Linux
##############################################################################

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_header() {
    echo -e "\n${BLUE}═══════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}\n"
}

print_ok() { echo -e "${GREEN}✅ $1${NC}"; }
print_err() { echo -e "${RED}❌ $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }

# Step 1: Prerequisites
print_header "🚀 Velai Agent Skill Installer"

echo "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    print_err "Node.js not installed"
    print_info "Download from: https://nodejs.org"
    exit 1
fi
print_ok "Node.js $(node --version | tr -d 'v')"

if ! curl -s http://127.0.0.1:4137/api/data > /dev/null 2>&1; then
    print_err "Velai not running"
    print_info "Launch Velai desktop app first"
    exit 1
fi
print_ok "Velai API accessible"

# Step 2: Find skill path
print_header "Finding Skill Package"

SKILL_PATH=""

# Try current directory
if [ -f "SKILL.md" ]; then
    SKILL_PATH="$(pwd)"
fi

# Try common locations
if [ -z "$SKILL_PATH" ]; then
    for dir in "$HOME/velai-agent-skill" "$HOME/projects/velai-agent-skill" "$HOME/Downloads/velai-agent-skill"; do
        if [ -f "$dir/SKILL.md" ]; then
            SKILL_PATH="$dir"
            break
        fi
    done
fi

# If not found, ask user
if [ -z "$SKILL_PATH" ]; then
    print_info "Enter path to velai-agent-skill folder:"
    print_info "Example: /home/user/projects/velai-agent-skill"
    read -p "Path: " SKILL_PATH
fi

SKILL_PATH=$(eval echo "$SKILL_PATH")

if [ ! -f "$SKILL_PATH/SKILL.md" ]; then
    print_err "Invalid path: $SKILL_PATH"
    exit 1
fi

print_ok "Found at: $SKILL_PATH"

# Step 3: Platform selection
print_header "Select Platform"

echo "Which AI platform?"
echo ""
echo "  1) Claude Desktop (Recommended)"
echo "  2) OpenCode"
echo "  3) Cursor / Windsurf"
echo "  4) Aider"
echo ""
read -p "Choose (1-4): " PLATFORM

case $PLATFORM in
    1)
        PNAME="Claude Desktop"
        ;;
    2)
        PNAME="OpenCode"
        ;;
    3)
        PNAME="Cursor / Windsurf"
        ;;
    4)
        PNAME="Aider"
        ;;
    *)
        print_err "Invalid choice"
        exit 1
        ;;
esac

print_ok "Selected: $PNAME"

# Step 4: Install based on platform
print_header "Installing for $PNAME"

case $PLATFORM in
    1)
        # Claude Desktop
        echo "Installing MCP server..."
        cd "$SKILL_PATH/mcp-server"
        npm install --silent 2>/dev/null
        print_ok "Dependencies installed"
        
        MCP_PATH="$(pwd)/index.js"
        
        # Determine config location
        if [[ "$OSTYPE" == "darwin"* ]]; then
            CONFIG="$HOME/Library/Application Support/Claude/claude_desktop_config.json"
        else
            CONFIG="$HOME/.config/Claude/claude_desktop_config.json"
        fi
        
        mkdir -p "$(dirname "$CONFIG")"
        
        # Update config
        python3 << EOF
import json, os

config_path = "$CONFIG"
try:
    with open(config_path) as f:
        cfg = json.load(f)
except:
    cfg = {}

if 'mcpServers' not in cfg:
    cfg['mcpServers'] = {}

cfg['mcpServers']['velai'] = {
    'command': 'node',
    'args': ['$MCP_PATH']
}

with open(config_path, 'w') as f:
    json.dump(cfg, f, indent=2)
EOF
        
        print_ok "Claude configured"
        echo ""
        echo "Next steps:"
        echo "  1. Restart Claude Desktop"
        echo "  2. Look for 'velai' tools"
        echo "  3. Try: 'Create a Velai project'"
        ;;
        
    2)
        # OpenCode
        if ! command -v opencode &> /dev/null; then
            print_err "OpenCode CLI not found"
            exit 1
        fi
        
        opencode skill install "$SKILL_PATH"
        print_ok "OpenCode skill installed"
        echo ""
        echo "Next: Restart OpenCode"
        ;;
        
    3)
        # Cursor / Windsurf
        print_ok "Add to .cursorrules:"
        echo ""
        echo "  Include context from: $SKILL_PATH/SKILL.md"
        echo "  API Reference: $SKILL_PATH/openapi.yaml"
        echo ""
        echo "Then restart your editor."
        ;;
        
    4)
        # Aider
        if ! command -v aider &> /dev/null; then
            print_err "Aider not found"
            print_info "Install: pip install aider-chat"
            exit 1
        fi
        
        echo "Run:"
        echo ""
        echo "  aider --read \"$SKILL_PATH/SKILL.md\""
        echo ""
        ;;
esac

# Done
print_header "✨ All Set!"
echo ""
echo "Documentation:"
echo "  • Quick start: QUICKSTART.md"
echo "  • Full guide: SKILL.md"
echo "  • API: openapi.yaml"
echo ""
