# Weather Forecast App

## Agent workflow

This repository includes custom GitHub Copilot agents in `.github/agents/`:

- **Weather Orchestrator** coordinates the work.
- **Weather Planner** researches the repository and proposes phased changes.
- **Weather Designer** handles accessible, responsive UI work.
- **Weather Coder** implements assigned features.
- **Weather QA** independently reviews and validates changes.

To start a step, select **Weather Orchestrator** in Copilot Chat and describe the outcome you want. The orchestrator follows a plan → implement → validate workflow and runs the checks available in the project. Agent execution is user-initiated; these definitions do not create an automatic GitHub Actions job.

The app is intended to use a weather data API. Provider, framework, and deployment choices are left for a later step. Store credentials in environment variables or repository secrets, never in source control or chat.