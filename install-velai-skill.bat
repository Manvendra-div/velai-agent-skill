@echo off
REM ##########################################################################
REM Velai Agent Skill — Automated Installer for Windows
REM Supports: Claude Desktop, Cursor, Aider
REM ##########################################################################

setlocal enabledelayedexpansion

cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  Velai Agent Skill Installer (Windows)                    ║
echo ║  Version: 1.0.0                                           ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM ##########################################################################
REM Check Prerequisites
REM ##########################################################################

echo [1/5] Checking prerequisites...
echo.

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js not installed
    echo    Download from: https://nodejs.org (LTS recommended)
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js installed: %NODE_VERSION%

REM Check Velai is running
curl -s http://127.0.0.1:4137/api/data >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Velai desktop app not running
    echo    Please launch Velai first, then run this installer again
    echo.
    pause
    exit /b 1
)
echo ✅ Velai API is accessible

REM Check curl
where curl >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ curl not installed
    pause
    exit /b 1
)
echo ✅ curl available
echo.

REM ##########################################################################
REM Select Platform
REM ##########################################################################

echo [2/5] Select your AI platform
echo.
echo   1) Claude Desktop (Recommended - easiest setup)
echo   2) Cursor / Windsurf
echo   3) Aider
echo.
set /p platform_choice="Choose (1-3): "

if "%platform_choice%"=="1" (
    set PLATFORM=claude
    set PLATFORM_NAME=Claude Desktop
) else if "%platform_choice%"=="2" (
    set PLATFORM=cursor
    set PLATFORM_NAME=Cursor / Windsurf
) else if "%platform_choice%"=="3" (
    set PLATFORM=aider
    set PLATFORM_NAME=Aider
) else (
    echo ❌ Invalid choice
    pause
    exit /b 1
)

echo ✅ Selected: %PLATFORM_NAME%
echo.

REM ##########################################################################
REM Get Skill Path with Smart Defaults
REM ##########################################################################

set SKILL_PATH=

REM Try current directory first
if exist "SKILL.md" (
    set SKILL_PATH=!cd!
    echo ✅ Found skill in current directory
    goto :skill_path_confirmed
)

REM Try common locations
for %%P in (
    "%USERPROFILE%\velai-agent-skill"
    "%USERPROFILE%\projects\velai-agent-skill"
    "%USERPROFILE%\Downloads\velai-agent-skill"
    "%USERPROFILE%\Desktop\velai-agent-skill"
    "C:\velai-agent-skill"
    "C:\opt\velai-agent-skill"
) do (
    if exist "%%P\SKILL.md" (
        set SKILL_PATH=%%P
        echo ✅ Auto-detected skill folder: !SKILL_PATH!
        set /p confirm="Use this path? (Y/n): "
        if /i not "!confirm!"=="n" (
            goto :skill_path_confirmed
        )
    )
)

REM Ask user if not found
echo [3/5] Locate Velai Agent Skill folder
echo.
if "!SKILL_PATH!"=="" (
    echo Example: C:\Users\John\projects\velai-agent-skill
    set /p SKILL_PATH="Enter full path: "
)

:skill_path_confirmed

if not exist "!SKILL_PATH!" (
    echo ❌ Folder not found: !SKILL_PATH!
    pause
    exit /b 1
)

if not exist "!SKILL_PATH!\SKILL.md" (
    echo ❌ Not a valid Velai skill folder (missing SKILL.md)
    pause
    exit /b 1
)

echo ✅ Skill path: !SKILL_PATH!
echo.

REM ##########################################################################
REM Install Claude Desktop
REM ##########################################################################

if "%PLATFORM%"=="claude" (
    echo [4/5] Installing Claude Desktop Integration...
    echo.
    
    if not exist "!SKILL_PATH!\mcp-server" (
        echo ❌ MCP server directory not found
        pause
        exit /b 1
    )
    
    echo Installing MCP server dependencies...
    cd /d "!SKILL_PATH!\mcp-server"
    call npm install --silent
    if %errorlevel% neq 0 (
        echo ❌ Failed to install npm dependencies
        pause
        exit /b 1
    )
    
    echo ✅ Dependencies installed
    
    REM Get absolute path
    for %%i in ("!SKILL_PATH!\mcp-server\index.js") do set MCP_PATH=%%~fi
    
    echo MCP server path: !MCP_PATH!
    echo.
    
    REM Claude config location
    set CLAUDE_CONFIG=!APPDATA!\Claude\claude_desktop_config.json
    
    echo Claude config: !CLAUDE_CONFIG!
    echo.
    
    REM Create config if doesn't exist
    if not exist "!APPDATA!\Claude\" mkdir "!APPDATA!\Claude!"
    if not exist "!CLAUDE_CONFIG!" (
        echo {} > "!CLAUDE_CONFIG!"
    )
    
    echo Updating Claude Desktop configuration...
    
    REM Use Python to update JSON
    python -c "
import json
import os

config_path = r'!CLAUDE_CONFIG!'

try:
    with open(config_path, 'r') as f:
        config = json.load(f)
except:
    config = {}

if 'mcpServers' not in config:
    config['mcpServers'] = {}

config['mcpServers']['velai'] = {
    'command': 'node',
    'args': [r'!MCP_PATH!']
}

with open(config_path, 'w') as f:
    json.dump(config, f, indent=2)

print('Config updated successfully')
"
    
    if %errorlevel% neq 0 (
        echo ❌ Failed to update config
        pause
        exit /b 1
    )
    
    echo ✅ Claude Desktop configuration updated
    echo.
    echo.
    echo ╔════════════════════════════════════════════════════════════╗
    echo ║  Next Steps                                                ║
    echo ╚════════════════════════════════════════════════════════════╝
    echo.
    echo 1. Restart Claude Desktop completely
    echo 2. Open Claude and look for a tool icon
    echo 3. You should see 'velai' in the available tools
    echo 4. Try asking: "Create a Velai project"
    echo.
    echo Config file: !CLAUDE_CONFIG!
    echo.
)

REM ##########################################################################
REM Install Cursor / Windsurf
REM ##########################################################################

if "%PLATFORM%"=="cursor" (
    echo [4/5] Installing Cursor / Windsurf Integration...
    echo.
    
    echo Add these lines to your .cursorrules file:
    echo.
    echo   Include context from: !SKILL_PATH!\SKILL.md
    echo   API Reference: !SKILL_PATH!\openapi.yaml
    echo.
    
    echo Step-by-step:
    echo 1. Open your project in Cursor or Windsurf
    echo 2. Create or edit '.cursorrules' in project root
    echo 3. Copy the lines above into that file
    echo 4. Save and restart the editor
    echo 5. Start using Velai in your agent conversations
    echo.
)

REM ##########################################################################
REM Install Aider
REM ##########################################################################

if "%PLATFORM%"=="aider" (
    echo [4/5] Installing Aider Integration...
    echo.
    
    where aider >nul 2>nul
    if %errorlevel% neq 0 (
        echo ❌ Aider not found in PATH
        echo    Install with: pip install aider-chat
        pause
        exit /b 1
    )
    
    echo To use Velai with Aider, run this command:
    echo.
    echo   aider --read "!SKILL_PATH!\SKILL.md"
    echo.
    
    set /p run_aider="Run this command now? (y/n): "
    if /i "!run_aider!"=="y" (
        aider --read "!SKILL_PATH!\SKILL.md"
    )
    echo.
)

REM ##########################################################################
REM Validation
REM ##########################################################################

echo [5/5] Running validation tests...
echo.

if exist "!SKILL_PATH!\tests\validation.sh" (
    echo Running: validation.sh
    bash "!SKILL_PATH!\tests\validation.sh" >nul 2>&1
    if %errorlevel% equ 0 (
        echo ✅ All validation tests passed!
    ) else (
        echo ⚠️  Some validation tests had warnings
    )
) else (
    echo ⚠️  Validation script not found
)

echo.
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  ✨ Installation Complete!                                 ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

echo You're all set! 🎉
echo.
echo Next steps:
echo   1. Restart your AI platform (%PLATFORM_NAME%)
echo   2. Try using Velai with your AI agent
echo   3. Check SKILL.md for complete documentation
echo.
echo Documentation:
echo   • README.md — Quick reference
echo   • SKILL.md — Complete guide  
echo   • openapi.yaml — API specification
echo.
echo Need help?
echo   See: !SKILL_PATH!\SKILL.md (Section 7: Troubleshooting)
echo.

pause
