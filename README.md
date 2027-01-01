# Weather Forecast App

## Agent workflow

This repository includes custom GitHub Copilot agents in `.github/agents/`:

- **Weather Orchestrator** coordinates the work.
- **Weather Planner** researches the repository and proposes phased changes.
- **Weather Designer** handles accessible, responsive UI work.
- **Weather Coder** implements assigned features.
- **Weather QA** independently reviews and validates changes.

### Workflow Triggers

All workflows are triggered by adding labels to issues and pull requests. An authorized repository collaborator can add these labels to start each workflow step:

| Workflow | Trigger Label | On | Purpose |
|----------|---------------|----|----|
| **Plan weather issue** | `ready` | Issue | Weather Planner generates implementation plan |
| **Orchestrate weather issue** | `ready-orchestrate` | Issue | Weather Orchestrator reviews plan and creates task issues for Designer, Coder, and QA |
| **Design weather UI** | `ready-design` | Issue | Weather Designer implements UI tasks |
| **Implement weather task** | `ready-implement` | Issue | Weather Coder implements backend/feature tasks |
| **QA weather pull request** | `ready-qa` | Pull Request | Weather QA reviews and validates changes |

### Workflow Steps

1. **Add `ready` label** → Weather Planner generates a plan from the issue description and discussion
   - Plan is saved to `docs/plans/issue-<number>-plan.md`
   - Plan PR is created for review and discussion
   - ⚠️ **You must merge the plan PR to `main` before proceeding**

2. **Merge the plan PR** → Approve and merge the implementation plan to `main`
   - This is a prerequisite for all subsequent agents (Orchestrator, Designer, Coder)

3. **Add `ready-orchestrate` label** → Weather Orchestrator reviews the plan and:
   - Parses the "Ordered steps" section from the plan document
   - Automatically creates separate GitHub issues for each task (except planner tasks)
   - Assigns appropriate labels to task issues:
     - `ready-design` for Designer tasks
     - `ready-implement` for Coder tasks
     - `ready-qa` for QA tasks
   - Each task issue includes:
     - Step number and task name in the title
     - Full task description and requirements
     - Link to the parent issue
   - Posts a coordination report with task assignments and workflow details
   - **Note:** Task issues are automatically created and labeled, which triggers the Designer and Coder workflows

4. **Task issues are created** → Designer and Coder workflows automatically start:
   - When a task issue gets the `ready-design` label, Weather Designer implements UI tasks
   - When a task issue gets the `ready-implement` label, Weather Coder implements backend/feature tasks
   - Each workflow opens or updates an implementation PR and reports results

5. **Add `ready-design` label** → Weather Designer implements the UI tasks from the plan
   - Opens or updates a UI implementation PR
   - Reports changes and validation results

6. **Add `ready-implement` label** → Weather Coder implements the backend/feature tasks from the plan
   - Opens or updates an implementation PR
   - Reports changes and validation results

7. **Review implementation PR(s)** → Check agent changes and CI results before merging

8. **Add `ready-qa` label to PR** → Weather QA independently reviews the PR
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

### Automatic Task Issue Creation

When you add the `ready-orchestrate` label, the Orchestrator automatically:

1. **Parses the plan document** at `docs/plans/issue-<number>-plan.md`
2. **Extracts tasks** from the "Ordered steps" section
3. **Creates GitHub issues** for each task (except Planner tasks):
   - Detects agent type from the "Owner" field in each task
   - Creates issue title as "Step N: Task Name"
   - Includes full task description and links to parent issue
4. **Assigns labels** to trigger workflows:
   - `ready-design` → Weather Designer workflow starts
   - `ready-implement` → Weather Coder workflow starts
   - `ready-qa` → Weather QA workflow starts
5. **Posts a coordination report** on the original issue listing all created task issues

**Example:** For issue #3 with plan `docs/plans/issue-3-plan.md`:
- Step 2 (Weather Coder) → creates issue #4 with label `ready-implement`
- Step 4 (Weather Designer) → creates issue #5 with label `ready-design`
- Step 5 (Weather QA) → creates issue #6 with label `ready-qa`

The Designer and Coder workflows start automatically when their respective task issues are created and labeled.