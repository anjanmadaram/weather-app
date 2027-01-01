# Plan for issue #35: Step 6: Docs

MD Read README.md 105 lines read

 / Search "*" 16 files found

 MD Read docs/plans/issue-28-plan.md 102 lines read

# Plan for issue #35: Step 6 – Docs (README)

## Summary
Update only `README.md`. Add app run, build and test instructions and the Open-Meteo attribution. Replace the "Notes" bullet that says the provider, framework and deployment are deferred. The repo currently has only agent workflows and docs. The app files come from steps 1–5 of the parent plan (`docs/plans/issue-28-plan.md`).

## Assumptions
- Stack from the parent plan: React + TypeScript + Vite, with Vitest and React Testing Library. Provider: Open-Meteo, no API key.
- Steps 1 and 5 define these npm scripts: `dev`, `build`, `test`, `lint`, `typecheck`. Confirm the names in `package.json` before documenting them.
- `.nvmrc` from step 1 sets the Node version.
- GitHub Pages deployment (step 7) is optional and deferred.

## Ordered steps
1. **Confirm the facts to document** (Weather Coder). Read `package.json`, `.nvmrc`, `vite.config.ts` and the Vite dev URL. No file changes. If steps 1–5 haven't merged, use the parent plan's script names and flag them for a re-check.
2. **Add an app section to `README.md`** (Weather Coder). Put it above "Agent workflow" or in a new top-level section, and keep the existing agent-workflow content intact. Include:
   - A one-line description: city search, current weather and a 5-day forecast (today plus 4 days), in °C and km/h.
   - Prerequisites: Node version per `.nvmrc`. State that no API key or `.env` file is needed.
   - Commands: `npm ci`, `npm run dev`, `npm run build`, `npm run preview`, `npm test -- --run`, and `npm run typecheck` / `npm run lint`.
   - Attribution: "Weather data by Open-Meteo.com", linked to https://open-meteo.com/, with a link to its license (CC BY 4.0). Mention that the free tier is for non-commercial use.
3. **Update the "Notes" bullet** (Weather Coder). Replace "provider, framework, and deployment choices are deferred to later steps" with: the app uses Open-Meteo (no key) and React + TypeScript + Vite. Say that GitHub Pages deployment is optional and not yet configured. Keep the credentials note. Say that the app itself needs no secrets, and that `COPILOT_GITHUB_TOKEN` is only for the agent workflows.
4. **Self-review** (Weather Coder). Check that every documented command exists, that the links work, and that no other README sections changed unintentionally.

## Dependencies and parallel work
- Depends on the script names and stack from steps 1–5 of #28. It can be drafted in parallel with step 5 (tests), but verify the commands after they merge.
- It is independent of step 7 (Pages) and step 4 (UI).
- QA (step 8) runs after this.

## API and configuration requirements
- No secrets or environment variables for the app.
- The docs may mention `COPILOT_GITHUB_TOKEN` (already present) for the agent workflows only. Never include a value.

## Risks and edge cases
- The documented scripts could drift from `package.json`. Verify by running them.
- The Node version could disagree with `.nvmrc`. Reference the file instead of hardcoding a version.
- The attribution wording or license could be outdated. Check the current Open-Meteo terms page.
- Don't mention deployment as working. Pages is deferred.
- The existing README example (issue #3 and so on) is unrelated. Leave it alone.

## Validation commands
- `npm ci && npm run typecheck && npm run lint && npm test -- --run && npm run build`. Each should succeed, which confirms the documented commands are real.
- `grep -n "deferred" README.md` should return nothing about the provider or framework.
- `grep -n "Open-Meteo" README.md` should show the attribution and link.
- Optionally, run a Markdown link check or preview the rendering.
- Confirm `git diff --stat` touches only `README.md`.

## Open questions
- Should the app section go above "Agent workflow" or after it? Default: above.
- Is the free non-commercial tier acceptable for the intended use? This is the parent plan's open item, and it affects the attribution wording.
- Is the Pages note wanted in the README before step 7 exists? Default: one line saying it's optional and not yet configured.
