# Weather Forecast App

## Agent workflow

This repository includes custom GitHub Copilot agents in `.github/agents/`:

- **Weather Orchestrator** coordinates the work.
- **Weather Planner** researches the repository and proposes phased changes.
- **Weather Designer** handles accessible, responsive UI work.
- **Weather Coder** implements assigned features.
- **Weather QA** independently reviews and validates changes.

### Workflow Triggers

Labels and comments are used to trigger agent workflows:

| Workflow | Trigger Type | Details |
|----------|--------------|---------|
| **Plan weather issue** | Label: `ready` | Automatically triggered on issues labeled "ready" |
| **Orchestrate weather issue** | Label: `ready-orchestrate` | Automatically triggered on issues labeled "ready-orchestrate" |
| **Design weather UI** | Comment: `/design {task}` | Triggered by commenting `/design` + task name on the issue |
| **Implement weather task** | Comment: `/implement {task}` | Triggered by commenting `/implement` + task name on the issue |
| **QA weather pull request** | Label: `ready-qa` | Automatically triggered on PRs labeled "ready-qa" |

### Workflow Steps

1. **Add `ready` label** → Weather Planner generates a plan from the issue description and discussion
   - Plan is saved to `docs/plans/issue-<number>-plan.md`
   - Plan PR is created for review and discussion
   - ⚠️ **You must merge the plan PR to `main` before proceeding**

2. **Merge the plan PR** → Approve and merge the implementation plan to `main`
   - This is a prerequisite for all subsequent agents (Orchestrator, Designer, Coder)

3. **Add `ready-orchestrate` label** → Weather Orchestrator reviews the plan and reports:
   - Next actionable tasks
   - Task assignments (Designer, Coder, or both)
   - Dependencies and parallel work opportunities
   - Suggested order of execution

4. **Comment `/design {task}`** → Weather Designer implements the UI task (e.g., `/design Build the accessible interface`)
   - Opens or updates a UI implementation PR
   - Reports changes and validation results
   - Replace `{task}` with the exact task name from the plan's "Ordered steps" section

5. **Comment `/implement {task}`** → Weather Coder implements the backend/feature task (e.g., `/implement Scaffold the app`)
   - Opens or updates an implementation PR
   - Reports changes and validation results
   - Replace `{task}` with the exact task name from the plan's "Ordered steps" section

6. **Review implementation PR(s)** → Check agent changes and CI results before merging

7. **Add `ready-qa` label to PR** → Weather QA independently reviews the PR
   - Runs validation checks
   - Reports defects or concerns as a pull request comment

### Configuration

- Configure the repository Actions secret `COPILOT_GITHUB_TOKEN` with Copilot Requests permission for agent workflows to run
- Each issue gets its own branches:
  - Plan branch: `plans/issue-<number>`
  - Design branch: `agents/issue-<number>-designer`
  - Implementation branch: `agents/issue-<number>-coder`
- The Planner, Coder, and Designer use the approved plan at `docs/plans/issue-<number>-plan.md`
- Orchestrator and QA workflows report findings only; Coder and Designer workflows create PRs but do not merge them

### Notes

- Store credentials in environment variables or repository secrets, never in source control or chat
- The app is intended to use a weather data API; provider, framework, and deployment choices are deferred to later steps
- Review all agent-generated changes and CI checks before merging PRs