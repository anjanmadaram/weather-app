# Plan for issue #36: Step 7: Optional, deferred: GitHub Pages

● List directory . 5 files found

 / Search ".github/**" 11 files found

 MD Read README.md 105 lines read

 / Search "{docs,scripts}/**" 4 files found

 MD Read docs/plans/issue-28-plan.md 102 lines read

# Plan for issue #36: Step 7 – Optional, deferred: GitHub Pages

## Summary
Add `.github/workflows/deploy-pages.yml`. It builds the Vite app and deploys it to GitHub Pages with `actions/upload-pages-artifact` and `actions/deploy-pages`. The parent plan (`docs/plans/issue-28-plan.md`) marks this step "Skip this unless requested." The issue as written does not request it, so the default outcome is **no code change**. Implement only after the product owner confirms.

## Assumptions
- The repo currently has no app code (only `.github/`, `docs/`, `scripts/`, `README.md`). The build depends on Step 1 (scaffold) delivering `package.json`, a `build` script, `.nvmrc`, and a configurable Vite `base`.
- Stack is Vite + npm, per the parent plan. Build output is `dist/`.
- The deploy triggers are not decided. This plan proposes `push` to `main` plus `workflow_dispatch`, pending confirmation.
- The repo is `anjanmadaram/weather-app`. A project site would be served at `/weather-app/`.

## Ordered steps
1. **Confirm the request** (Product owner). No files. Confirm Pages is wanted now, plus the trigger and base path. If not confirmed, close or defer this issue with no changes.
2. **Verify prerequisites** (Weather Coder). No files. Check that the Step 1 scaffold is merged: `package.json` with a `build` script, a lockfile, `.nvmrc`, and a `base` that reads from the environment or a flag.
3. **Create the workflow** (Weather Coder). File: `.github/workflows/deploy-pages.yml`.
   - Triggers: `push` on `main` and `workflow_dispatch`.
   - Workflow-level `permissions`: `contents: read`, `pages: write`, `id-token: write`.
   - `concurrency: { group: pages, cancel-in-progress: false }`.
   - `build` job: `actions/checkout`, `actions/setup-node` (`node-version-file: .nvmrc`, npm cache), `npm ci`, then `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`. The build gets the base path, for example `/${{ github.event.repository.name }}/`, via the mechanism from Step 1. Then `actions/upload-pages-artifact` with `path: dist`.
   - `deploy` job: `needs: build`, `environment: { name: github-pages, url: ${{ steps.deployment.outputs.page_url }} }`, and a step with `id: deployment` using `actions/deploy-pages`.
   - Pin actions to current major versions, or to SHAs to match repo convention. Check the latest versions at implementation time.
4. **Document** (Weather Coder). File: `README.md`. Add a short "Deployment" note covering the Pages source setting, the workflow trigger, and the live URL. Update the Notes line that says deployment is deferred.
5. **Validate** (Weather QA). No files. See the validation section.

## Dependencies and parallel work
- Blocked by: issue #28's plan approval, Step 1 (scaffold), and the Step 5 tests if the workflow runs them.
- Step 3 and Step 4 can be done in parallel once Step 2 passes.
- Nothing else depends on this step.

## API and configuration requirements
- No secrets or environment variables. `GITHUB_TOKEN` is used implicitly, and OIDC goes through `id-token: write`.
- One-time repository setting (an admin does this): **Settings → Pages → Source: GitHub Actions**. Optionally add `main` as an allowed branch on the `github-pages` environment.
- `COPILOT_GITHUB_TOKEN` is not needed for this workflow.
- Open-Meteo needs no key, so nothing is exposed in the static bundle.

## Risks and edge cases
- A wrong Vite `base` gives 404s for assets on a project site.
- Pages is unavailable on private repos on some plans.
- Deploying on every push to `main` could publish unreviewed agent-merged changes. Consider `workflow_dispatch` only, or a required environment reviewer.
- Without the Pages source setting, `deploy-pages` fails with a 404.
- The `actions/*` majors must be compatible: `upload-pages-artifact` v3 or later, with `deploy-pages` v4.
- There is no SPA routing, so client-side routes would 404. This is not an issue for a single page.
- Open-Meteo's free tier is non-commercial and needs attribution. Confirm that a public deployment fits the terms.
- Concurrent runs are handled by the `concurrency` group.

## Validation commands
- `npm ci && npm run typecheck && npm run lint && npm test -- --run && npm run build` run locally. Expected: all pass and `dist/` is produced.
- `npx vite build --base=/weather-app/ && npm run preview` run locally. Expected: assets load under `/weather-app/`.
- `python -c "import yaml;yaml.safe_load(open('.github/workflows/deploy-pages.yml'))"` or `actionlint`. Expected: no errors.
- Trigger via `workflow_dispatch` (`gh workflow run deploy-pages.yml`), then `gh run watch`. Expected: both jobs succeed and the `page_url` output loads the app.
- On the live site, check that London returns weather with no console errors and no 404s.
- `git grep -iE "api[_-]?key|secret" -- src .github/workflows/deploy-pages.yml` finds nothing.

## Open questions
1. Is GitHub Pages requested now? If not, skip this step entirely.
2. What should trigger a deploy: every push to `main`, manual dispatch only, or releases?
3. Is the project-site base path (`/weather-app/`) correct, or is there a custom domain?
4. Should tests and lint gate the deploy?
5. Does Open-Meteo's free-tier terms fit a public deployment?
