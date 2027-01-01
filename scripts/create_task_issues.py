#!/usr/bin/env python3
"""Create GitHub issues for each task in a plan document."""

import json
import os
import re
import subprocess
import sys
from pathlib import Path


def parse_plan_tasks(plan_content: str) -> list[dict]:
    """Extract tasks from plan document's 'Ordered steps' section."""
    tasks = []
    
    # Find "Ordered steps" section
    steps_match = re.search(
        r"##\s+Ordered steps[^\n]*\n(.*?)(?=\n##\s+|$)",
        plan_content,
        re.DOTALL
    )
    
    if not steps_match:
        return tasks
    
    steps_section = steps_match.group(1)
    
    # Parse numbered steps: "N. **Task Name.** Description... **Owner:** ..."
    # Match from number start to number end (newline followed by next number or section)
    step_pattern = r"(\d+)\.\s+\*\*([^*]+)\*\*\.?\s+(.*?)(?=\n\d+\.|$)"
    
    for match in re.finditer(step_pattern, steps_section, re.DOTALL):
        step_num = match.group(1)
        task_name = match.group(2).strip()
        task_full_text = match.group(3).strip()
        
        # Extract owner from the full text
        owner_match = re.search(r"\*\*Owner:\*\*\s+([^.\n]+)", task_full_text)
        task_owner = owner_match.group(1).strip() if owner_match else "Product owner"
        
        # Remove owner line from description
        task_description = re.sub(r"\s*\*\*Owner:\*\*.*", "", task_full_text).strip()
        
        # Determine agent type from owner
        agent_type = "coder"  # default
        if "designer" in task_owner.lower():
            agent_type = "designer"
        elif "planner" in task_owner.lower():
            agent_type = "planner"
        elif "qa" in task_owner.lower():
            agent_type = "qa"
        
        tasks.append({
            "number": int(step_num),
            "name": task_name,
            "description": task_description,
            "owner": task_owner,
            "agent_type": agent_type,
        })
    
    return tasks


def create_issue(title: str, body: str, labels: list[str], parent_issue: int, repository: str) -> dict | None:
    """Create a GitHub issue and return its details."""
    owner, repo = repository.split("/")
    
    # Build labels argument
    labels_arg = ",".join(labels) if labels else ""
    
    cmd = [
        "gh",
        "issue",
        "create",
        "--repo", repository,
        "--title", title,
        "--body", body,
    ]
    
    if labels_arg:
        cmd.extend(["--label", labels_arg])
    
    result = subprocess.run(
        cmd,
        check=False,
        capture_output=True,
        text=True,
        timeout=30,
    )
    
    if result.returncode:
        print(f"Failed to create issue '{title}': {result.stderr}", file=sys.stderr)
        return None
    
    # Parse issue URL from output
    url_match = re.search(r"(https://github\.com/[^\s]+/issues/\d+)", result.stdout)
    if url_match:
        issue_url = url_match.group(1)
        issue_num = int(issue_url.split("/issues/")[1])
        return {
            "title": title,
            "url": issue_url,
            "number": issue_num,
            "agent_type": labels[0] if labels else "task",
        }
    
    return None


def main() -> None:
    issue_number = os.environ.get("ISSUE_NUMBER", "")
    if not re.fullmatch(r"\d+", issue_number):
        raise SystemExit("ISSUE_NUMBER must contain only digits")
    
    repository = os.environ.get("GITHUB_REPOSITORY", "")
    if not repository:
        raise SystemExit("GITHUB_REPOSITORY environment variable not set")
    
    # Read the plan file
    plan_path = Path("docs/plans") / f"issue-{issue_number}-plan.md"
    if not plan_path.is_file():
        raise SystemExit(f"Plan file not found: {plan_path}")
    
    plan_content = plan_path.read_text(encoding="utf-8")
    
    # Parse tasks from plan
    tasks = parse_plan_tasks(plan_content)
    if not tasks:
        print("No tasks found in plan", file=sys.stderr)
        raise SystemExit("Could not parse tasks from plan")
    
    # Create issues for each task
    created_issues = []
    for task in tasks:
        # Skip planner tasks (they're already done)
        if task["agent_type"] == "planner":
            continue
        
        # Build issue title: "Step N: Task Name"
        issue_title = f"Step {task['number']}: {task['name']}"
        
        # Build issue body with task details and parent link
        issue_body = f"""Task from issue #{issue_number}

**Step:** {task['number']}
**Owner:** {task['owner']}
**Description:**
{task['description']}

---

**Parent issue:** #{issue_number}

This task is part of a larger feature implementation. Work on this task after the parent issue's plan is approved.
"""
        
        # Set labels based on agent type (map to actual workflow labels)
        label_map = {
            "designer": "ready-design",
            "coder": "ready-implement",
            "qa": "ready-qa",
        }
        label = label_map.get(task["agent_type"], f"ready-{task['agent_type']}")
        labels = [label]
        
        print(f"Creating issue for: {issue_title}")
        created_issue = create_issue(
            title=issue_title,
            body=issue_body,
            labels=labels,
            parent_issue=int(issue_number),
            repository=repository,
        )
        
        if created_issue:
            created_issues.append(created_issue)
            print(f"  Created: {created_issue['url']}")
        else:
            print(f"  Failed to create issue", file=sys.stderr)
    
    # Write created issues to output file
    output_file = os.environ.get("CREATED_ISSUES_FILE")
    if output_file:
        output_path = Path(output_file)
        output_path.write_text(
            json.dumps(created_issues, indent=2),
            encoding="utf-8"
        )
        print(f"Created issues saved to {output_file}")
    
    # Print summary
    print(f"\nCreated {len(created_issues)} task issues:")
    for issue in created_issues:
        print(f"  - {issue['title']}: {issue['url']}")


if __name__ == "__main__":
    main()
