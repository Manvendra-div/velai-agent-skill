#!/usr/bin/env python3
"""
Example: Generate an automated daily standup report from Velai workspace.

Shows how to fetch completed work from yesterday and format it as markdown.
"""

import requests
import json
import os
import sys
import pathlib
from datetime import datetime, timedelta

def get_api_base():
    if os.environ.get("VELAI_API_URL"):
        return os.environ["VELAI_API_URL"]
    if os.environ.get("VELAI_HTTP_PORT"):
        return f"http://127.0.0.1:{os.environ['VELAI_HTTP_PORT']}"
    try:
        home = pathlib.Path.home()
        if os.name == "nt":
            app_data = pathlib.Path(os.environ.get("APPDATA", home / "AppData" / "Roaming"))
            port_file = app_data / "com.manvendra-singh.velai" / "port"
        elif sys.platform == "darwin":
            port_file = home / "Library" / "Application Support" / "com.manvendra-singh.velai" / "port"
        else:
            port_file = home / ".local" / "share" / "com.manvendra-singh.velai" / "port"
        if port_file.exists():
            port_num = int(port_file.read_text().strip())
            if 0 < port_num < 65536:
                return f"http://127.0.0.1:{port_num}"
    except Exception:
        pass
    return "http://127.0.0.1:4137"

API_BASE = get_api_base()

def get_workspace():
    """Fetch all workspace data with session authorization."""
    try:
        # Request session token first
        auth_resp = requests.post(
            f"{API_BASE}/api/auth/session",
            json={"client_name": "standup-report-script", "scopes": ["read"], "ttl_seconds": 3600},
            timeout=5
        )
        auth_resp.raise_for_status()
        token = auth_resp.json().get("token")
        
        headers = {"Authorization": f"Bearer {token}"} if token else {}
        response = requests.get(f"{API_BASE}/api/data", headers=headers, timeout=5)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.ConnectionError:
        print("❌ ERROR: Cannot connect to Velai at", API_BASE)
        print("Make sure Velai desktop app is running")
        return None

def generate_standup_report():
    """Generate a standup report of yesterday's work."""
    print("=== Velai: Daily Standup Report Generator ===\n")
    
    # Fetch workspace
    print("1. Fetching workspace...")
    workspace = get_workspace()
    
    if not workspace:
        return
    
    print(f"✓ Loaded {len(workspace['projects'])} projects, "
          f"{len(workspace['todos'])} todos, "
          f"{len(workspace['steps'])} steps\n")
    
    # Calculate yesterday's timeframe
    now = datetime.now()
    yesterday_start = int((now - timedelta(days=1)).timestamp() * 1000)
    
    print("2. Analyzing completed work from yesterday...")
    
    # Find completed todos from yesterday
    completed_yesterday = [
        todo for todo in workspace["todos"]
        if todo["status"] == "done" and todo["updated_at"] > yesterday_start
    ]
    
    print(f"✓ Found {len(completed_yesterday)} completed todos\n")
    
    # Build project lookup
    projects = {p["id"]: p for p in workspace["projects"]}
    steps_by_todo = {}
    for step in workspace["steps"]:
        if step["todo_id"] not in steps_by_todo:
            steps_by_todo[step["todo_id"]] = []
        steps_by_todo[step["todo_id"]].append(step)
    
    # Generate markdown report
    print("3. Generating report...\n")
    report = []
    report.append("# Daily Standup Report")
    report.append(f"**Date:** {(now - timedelta(days=1)).strftime('%A, %B %d, %Y')}\n")
    
    if not completed_yesterday:
        report.append("No completed items yesterday.\n")
    else:
        report.append(f"## Summary\n**{len(completed_yesterday)} todos completed**\n")
        
        # Group by project
        by_project = {}
        for todo in completed_yesterday:
            proj_id = todo["project_id"]
            proj_name = projects[proj_id]["name"]
            if proj_name not in by_project:
                by_project[proj_name] = []
            by_project[proj_name].append(todo)
        
        # Generate grouped output
        report.append("## Completed Work\n")
        for proj_name, todos in sorted(by_project.items()):
            report.append(f"### {proj_name}")
            for todo in todos:
                priority_emoji = {"high": "🔴", "medium": "🟡", "low": "🟢"}.get(
                    todo["priority"], "⚪"
                )
                report.append(f"- {priority_emoji} **{todo['title']}**")
                
                # Show associated steps
                steps = steps_by_todo.get(todo["id"], [])[:3]  # Show up to 3 steps
                for step in steps:
                    if step["kind"] == "markdown":
                        preview = step["content"]["text"][:50]
                        report.append(f"  - {preview}...")
                    elif step["kind"] == "checklist":
                        checked = sum(1 for item in step["content"]["items"] if item["checked"])
                        total = len(step["content"]["items"])
                        report.append(f"  - Checklist: {checked}/{total} done")
                    else:
                        report.append(f"  - {step['kind'].capitalize()}")
            
            report.append("")
    
    # Print report
    print("\n" + "=" * 50)
    report_text = "\n".join(report)
    print(report_text)
    print("=" * 50)
    
    # Save report to file
    filename = f"standup-{(now - timedelta(days=1)).strftime('%Y-%m-%d')}.md"
    with open(filename, "w") as f:
        f.write(report_text)
    
    print(f"\n✅ Report saved to: {filename}")

if __name__ == "__main__":
    generate_standup_report()
