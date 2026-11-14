# Velai Agent Skill — Deployment Guide for Everyone

**Simple, step-by-step instructions to get Velai Agent Skill working for common people.**

---

## 🎯 What You're Deploying

The Velai Agent Skill lets people control their Velai workspace using AI agents like Claude, OpenCode, or Cursor. After deployment, users can ask their AI agent:

- _"Create a project called 'Website Redesign' with 3 todos"_
- _"Add a checklist to track my current work"_
- _"Show me all my encrypted projects"_

---

## 📋 Prerequisites

Before deploying, make sure users have:

1. **Velai Desktop App** — Download from [releases](https://github.com/Manvendra-div/velai/releases)
2. **One of these AI platforms:**
   - Claude Desktop (recommended for simplicity)
   - OpenCode
   - Cursor / Windsurf
   - Cline / Aider
3. **Node.js 18+** (if using Claude Desktop) — [Download here](https://nodejs.org)
4. **This skill package** (you have it!)

---

## 🚀 Deployment Methods

Choose one method based on your distribution preference:

### Method 1: For Tech-Savvy Users (npm + Manual)
### Method 2: For Average Users (Single Shell Script)
### Method 3: For Organizations (Automated Installer)

---

## Method 1: Manual Installation (Step-by-Step)

### Step 1: Download the Skill

Users can get the skill in two ways:

**Option A: Clone from GitHub**
```bash
git clone https://github.com/Manvendra-div/velai-agent-skill.git
cd velai-agent-skill
```

**Option B: Download ZIP**
1. Go to https://github.com/Manvendra-div/velai-agent-skill
2. Click **Code** → **Download ZIP**
3. Extract it
4. Open terminal in the folder

### Step 2: Verify Velai is Running

```bash
# Test if Velai API is accessible
curl http://127.0.0.1:4137/api/data

# Should return JSON with projects, todos, steps
# If error: Launch Velai desktop app first
```

### Step 3: Choose Your Platform

#### **A) Claude Desktop (Recommended)**

**For macOS:**
```bash
# Install MCP server
cd mcp-server
npm install

# Get the full path to mcp-server/index.js
pwd
# Note: copy the output path
```

Then edit `~/Library/Application\ Support/Claude/claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "velai": {
      "command": "node",
      "args": ["/Users/yourname/path/to/velai-agent-skill/mcp-server/index.js"]
    }
  }
}
```

**For Windows:**
```bash
# Install MCP server
cd mcp-server
npm install

# Get full path
cd mcp-server
cd /d %cd%
# Copy the path shown
```

Then edit `%APPDATA%\Claude\claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "velai": {
      "command": "node",
      "args": ["C:\\Users\\yourname\\path\\to\\velai-agent-skill\\mcp-server\\index.js"]
    }
  }
}
```

**For Linux:**
```bash
cd mcp-server
npm install
pwd  # copy this path
```

Then edit `~/.config/Claude/claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "velai": {
      "command": "node",
      "args": ["/home/username/path/to/velai-agent-skill/mcp-server/index.js"]
    }
  }
}
```

**Restart Claude Desktop** → Now you have Velai tools! ✅

#### **B) OpenCode**

```bash
opencode skill install /path/to/velai-agent-skill
```

#### **C) Cursor / Windsurf**

Create or edit `.cursorrules` in your project:
```
Include context from: /path/to/velai-agent-skill/SKILL.md
API Reference: /path/to/velai-agent-skill/openapi.yaml
```

#### **D) Aider**

```bash
aider --read /path/to/velai-agent-skill/SKILL.md
```

### Step 4: Test It Works

```bash
# Run validation suite
bash tests/validation.sh

# You should see:
# ✅ API connectivity
# ✅ Workspace data accessible
# ✅ Schema validation
# ✅ Example workflows ready
```

---

## Method 2: Single-Click Installer (For Average Users)

Create this installer script and distribute it:

**File: `install-velai-skill.sh`** (macOS/Linux)

```bash
#!/bin/bash

echo "🚀 Velai Agent Skill Installer"
echo "================================"
echo ""

# Step 1: Check prerequisites
echo "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not installed. Install from: https://nodejs.org"
    exit 1
fi

if ! curl -s http://127.0.0.1:4137/api/data > /dev/null; then
    echo "❌ Velai desktop app not running. Please launch Velai first."
    exit 1
fi

echo "✅ Prerequisites met"
echo ""

# Step 2: Ask which platform
echo "Which platform do you use?"
echo "1) Claude Desktop (Recommended)"
echo "2) OpenCode"
echo "3) Cursor / Windsurf"
echo "4) Aider"
read -p "Choose (1-4): " platform

# Step 3: Get skill path
read -p "Where is the velai-agent-skill folder? (full path): " skill_path

if [ ! -d "$skill_path" ]; then
    echo "❌ Folder not found: $skill_path"
    exit 1
fi

cd "$skill_path"

# Step 4: Install based on platform
case $platform in
    1)
        echo ""
        echo "Installing Claude Desktop integration..."
        cd mcp-server
        npm install --silent
        
        # Get absolute path
        mcp_path=$(pwd)/index.js
        
        echo "✅ MCP server installed"
        echo ""
        echo "📋 Next steps:"
        echo "1. Open Claude Desktop"
        echo "2. Click Help → Settings"
        echo "3. Find 'claude_desktop_config.json' location"
        echo "4. Edit it and add this:"
        echo ""
        echo "  \"mcpServers\": {"
        echo "    \"velai\": {"
        echo "      \"command\": \"node\","
        echo "      \"args\": [\"$mcp_path\"]"
        echo "    }"
        echo "  }"
        echo ""
        echo "5. Restart Claude Desktop"
        echo "6. Look for 'velai' tools in the interface"
        ;;
        
    2)
        echo "Running: opencode skill install $skill_path"
        opencode skill install "$skill_path"
        echo "✅ OpenCode skill installed!"
        ;;
        
    3)
        echo "📋 For Cursor/Windsurf:"
        echo "1. Create or edit .cursorrules in your project"
        echo "2. Add these lines:"
        echo ""
        echo "   Include context from: $skill_path/SKILL.md"
        echo "   API Reference: $skill_path/openapi.yaml"
        echo ""
        echo "✅ Setup complete"
        ;;
        
    4)
        echo "Run this command:"
        echo "aider --read $skill_path/SKILL.md"
        echo "✅ Ready to use"
        ;;
esac

echo ""
echo "Testing installation..."
bash "$skill_path/tests/validation.sh"

echo ""
echo "🎉 All done! You can now use Velai with your AI agent."
```

**For Windows: `install-velai-skill.bat`**

```batch
@echo off
echo 🚀 Velai Agent Skill Installer
echo ================================
echo.

REM Check if Node is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js not installed. Download from: https://nodejs.org
    exit /b 1
)

REM Check if Velai is running
curl -s http://127.0.0.1:4137/api/data >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Velai desktop app not running. Please launch it first.
    exit /b 1
)

echo ✅ Prerequisites met
echo.

echo Which platform?
echo 1) Claude Desktop (Recommended)
echo 2) Cursor / Windsurf
echo 3) Other
set /p platform="Choose (1-3): "

set /p skill_path="Full path to velai-agent-skill folder: "

if not exist "%skill_path%" (
    echo ❌ Folder not found: %skill_path%
    exit /b 1
)

if "%platform%"=="1" (
    echo Installing Claude Desktop integration...
    cd /d "%skill_path%\mcp-server"
    call npm install --silent
    
    for /f %%i in ('cd') do set "mcp_path=%%i\index.js"
    
    echo ✅ MCP server installed
    echo.
    echo 📋 Next steps:
    echo 1. Open Claude Desktop
    echo 2. Click Help ^> Settings
    echo 3. Add this to claude_desktop_config.json:
    echo.
    echo   "mcpServers": {
    echo     "velai": {
    echo       "command": "node",
    echo       "args": ["%mcp_path%"]
    echo     }
    echo   }
    echo.
    echo 4. Restart Claude Desktop
)

echo 🎉 Installation complete!
pause
```

---

## Method 3: Automated NPM Package

For organizations, publish as npm package:

```bash
npm publish
```

Users then install with:
```bash
npm install -g velai-agent-skill
velai-agent-skill install
```

---

## 📦 Distribution Checklist

Before releasing, make sure you have:

- [ ] **README.md** — Quick start (✅ Done)
- [ ] **SKILL.md** — Complete reference (✅ Done)
- [ ] **openapi.yaml** — API contract (✅ Done)
- [ ] **mcp-server/** — MCP implementation (✅ Done)
- [ ] **examples/** — Copy-paste workflows (✅ Done)
- [ ] **install-velai-skill.sh** — Installer script (create if needed)
- [ ] **LICENSE** — Legal terms (needed)
- [ ] **VERSION** — Current release (add to package.json)

---

## 🎓 User Documentation

### For End Users

Create a **QUICKSTART.md** for non-technical people:

```markdown
# Quick Start — Velai + Claude

## 1. Install Velai Desktop
Download from: https://github.com/Manvendra-div/velai/releases

## 2. Install Claude Desktop
Download from: https://claude.ai/desktop

## 3. Add Velai to Claude
- Open Claude Desktop
- Go to Help → Settings
- Find `claude_desktop_config.json`
- Copy this (replace PATH):

{
  "mcpServers": {
    "velai": {
      "command": "node",
      "args": ["PATH/TO/velai-agent-skill/mcp-server/index.js"]
    }
  }
}

- Restart Claude
- Done! ✅

## 4. Use It

Open Claude and ask:
- "Create a Velai project for my website redesign"
- "Add a todo to track progress"
- "Show me all my projects"

That's it!
```

---

## 🔧 Troubleshooting Guide

### Problem: "Cannot connect to Velai"
**Solution:** 
1. Is Velai desktop app running? (Check your applications)
2. Run `curl http://127.0.0.1:4137/api/data` in terminal
3. If it fails, restart Velai and try again

### Problem: "MCP server not found"
**Solution:**
1. Check the path in `claude_desktop_config.json` is correct
2. Make sure `node` is installed: `node --version`
3. Restart Claude Desktop completely

### Problem: "Session not approved"
**Solution:**
1. Check Claude Desktop window for permission prompt
2. Click "Allow access"
3. Try again

### Problem: "Invalid step content"
**Solution:**
1. Check SKILL.md section 2 for correct format
2. All fields must match the schema exactly

---

## 📊 Deployment Metrics

Track deployment success with:

```bash
# Users who installed successfully
echo "Testing installations..."

# 1. Check if Velai responds
curl -s http://127.0.0.1:4137/api/data | jq '.projects | length'

# 2. Check if MCP server runs
node /path/to/mcp-server/index.js &
sleep 2
curl -s http://127.0.0.1:3001/mcp/tools | jq '.tools | length'

# 3. Run validation
bash tests/validation.sh
```

---

## 🚀 Release Checklist

### Before Release
- [ ] All code reviewed and tested
- [ ] Documentation complete (README, SKILL.md, examples)
- [ ] Version updated in package.json
- [ ] CHANGELOG.md updated
- [ ] Tests passing: `bash tests/validation.sh`
- [ ] Examples work: `bash examples/create-project-workflow.sh`

### Release Steps
1. **Create release tag:**
   ```bash
   git tag -a v1.0.0 -m "Release 1.0.0"
   git push origin v1.0.0
   ```

2. **Create GitHub Release:**
   - Go to Releases
   - Click "Create Release"
   - Upload installer scripts
   - Add setup instructions

3. **Publish to npm (optional):**
   ```bash
   npm publish
   ```

4. **Announce:**
   - Email users
   - Post on forums/Discord
   - Update website

---

## 📈 Post-Deployment Support

### User Issues to Monitor
1. **Installation failures** — Update installers based on feedback
2. **Permission errors** — Clarify desktop approval flow
3. **API errors** — Point to SKILL.md troubleshooting section
4. **Platform-specific issues** — Create platform-specific guides

### Collect Feedback
```bash
# Create feedback form
# Track common questions
# Update documentation quarterly
```

---

## 💾 Archive & Backup

For long-term deployment:

```bash
# Create backup
tar -czf velai-agent-skill-v1.0.0.tar.gz velai-agent-skill/

# Store in:
# - GitHub Releases (public)
# - S3 / Cloud Storage (backup)
# - Internal artifact repository (enterprise)
```

---

## 🎯 Success Metrics

Your deployment is successful when:

- ✅ Users can install in < 5 minutes
- ✅ Claude Desktop shows Velai tools
- ✅ Users can create projects via Claude
- ✅ Examples run without errors
- ✅ Support questions decrease over time

---

## 📞 Support Resources

For users struggling with installation:

1. **First:** Check IMPLEMENTATION_COMPLETE.md
2. **Then:** Read SKILL.md troubleshooting section
3. **Finally:** Open GitHub issue with:
   - OS (macOS/Windows/Linux)
   - Platform (Claude/OpenCode/Cursor)
   - Error message
   - Steps you tried

---

**Ready to deploy!** 🚀

Choose a method above and start rolling out Velai Agent Skill to your users.
