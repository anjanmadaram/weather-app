# Weather Forecast App

## Agent workflow

This repository includes custom GitHub Copilot agents in `.github/agents/`:

- **Weather Orchestrator** coordinates the work.
- **Weather Planner** researches the repository and proposes phased changes.
- **Weather Designer** handles accessible, responsive UI work.
- **Weather Coder** implements assigned features.
- **Weather QA** independently reviews and validates changes.

To start a step in GitHub, an authorized repository collaborator can use these commands:

- `/orchestrate` on an issue asks Weather Orchestrator to report the next assignments and dependencies from the approved plan.
- `/implement <task>` on an issue runs Weather Coder on the specified planned task and opens or updates an implementation PR.
- `/design <task>` on an issue runs Weather Designer on the specified planned UI task and opens or updates a UI PR.
- `/qa` on a pull request asks Weather QA to independently review the PR and post its report there.

The Planner remains triggered by the `ready` issue label or an authorized `/plan` issue comment. Coder and Designer require the merged plan at `docs/plans/issue-<number>-plan.md`. Each implementation role uses a separate per-issue branch. Configure the repository Actions secret `COPILOT_GITHUB_TOKEN` with Copilot Requests permission for these agent workflows.

Adding the `ready` label to an issue triggers the **Plan weather issue** GitHub Actions workflow. It runs Weather Planner, creates or updates one branch per issue, saves the plan under `docs/plans/`, and opens or updates a plan-only PR to `main`. After discussing requirements in the issue, an authorized repository collaborator can add a comment starting with `/plan` to regenerate the plan from the issue discussion; any text after `/plan` in that comment is included as input.

Workflows use restricted `GITHUB_TOKEN` permissions to publish reports and create implementation PRs. The Orchestrator and QA workflows report only; the Coder and Designer workflows create PRs but do not merge them. Review agent changes and checks before merging.

The app is intended to use a weather data API. Provider, framework, and deployment choices are left for a later step. Store credentials in environment variables or repository secrets, never in source control or chat.