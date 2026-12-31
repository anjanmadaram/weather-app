# Weather Forecast App

## Agent workflow

This repository includes custom GitHub Copilot agents in `.github/agents/`:

- **Weather Orchestrator** coordinates the work.
- **Weather Planner** researches the repository and proposes phased changes.
- **Weather Designer** handles accessible, responsive UI work.
- **Weather Coder** implements assigned features.
- **Weather QA** independently reviews and validates changes.

To start a step, select **Weather Orchestrator** in Copilot Chat and describe the outcome you want. The orchestrator follows a plan → implement → validate workflow and runs the checks available in the project. Agent execution is user-initiated; these definitions do not create an automatic GitHub Actions job.

Adding the `ready` label to an issue triggers the **Plan weather issue** GitHub Actions workflow. It runs Weather Planner, creates or updates one branch per issue, saves the plan under `docs/plans/`, and opens or updates a plan-only PR to `main`. After discussing requirements in the issue, an authorized repository collaborator can add a comment starting with `/plan` to regenerate the plan from the issue discussion; any text after `/plan` in that comment is included as input. Implementation branches for individual plan tasks are a later workflow step.

To enable the planner workflow, add a fine-grained personal access token with the **Copilot Requests** permission as the repository Actions secret `COPILOT_GITHUB_TOKEN`. The workflow uses its own restricted `GITHUB_TOKEN` permissions to create and push the plan branch and open the PR. The planner workflow does not implement tasks.

The app is intended to use a weather data API. Provider, framework, and deployment choices are left for a later step. Store credentials in environment variables or repository secrets, never in source control or chat.