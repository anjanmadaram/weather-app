# Plan for issue #37: Step 8: QA

● List directory . 5 files found

 MD Read README.md 105 lines read

 / Search "{docs,scripts,.github}/**" 15 files found

 MD Read docs/plans/issue-28-plan.md 102 lines read

# Plan for issue #37: Step 8 – QA (parent #28)

## Summary
Step 8 is a QA-only task with no file changes. It validates the city weather page from the parent plan, `docs/plans/issue-28-plan.md`: React + TypeScript + Vite, Open-Meteo, current weather plus a 5-day forecast in °C and km/h.

The checked-out repo has **no app code yet**: no `package.json` and no `src/`. It contains only the agent workflows, `scripts/` and docs. QA is blocked until the implementation PRs from steps 1–6 are merged or checked out.

## Assumptions
- The owner is the product owner. The automated checks may also run through Weather QA, which is triggered by the `ready-qa` label on a PR.
- The stack, provider and validation commands come from the approved parent plan. I have not added any new decisions.
- Step 7 (GitHub Pages) is optional and deferred, so it is out of scope unless it was implemented.

## Ordered steps (file ownership: none)
1. **Confirm readiness.** Check that the step 1–6 PRs are merged (or that QA has the combined branch) and that `package.json` and `src/` exist. Owner: Product owner.
2. **Run automated checks.** Owner: Product owner or Weather QA. See the validation commands below.
3. **Run manual checks** with `npm run preview`. Owner: Product owner.
   - "London" shows current weather (temperature, feels-like, humidity, wind, condition) and 5 daily cards, today plus 4 days. Units are °C and km/h. City, region and country are shown.
   - An ambiguous name such as "Springfield" shows region and country for the match used.
   - A nonsense string shows a "not found" message.
   - An empty or whitespace submit shows a validation message and makes no request.
   - Very long, special-character and non-ASCII input (e.g. "São Paulo", "東京") is handled without a crash.
   - Offline, or with the request blocked in DevTools, shows a network error. Throttling shows a loading state, or a timeout message.
   - Rapid consecutive searches always end on the last query (no stale response).
   - Missing precipitation probability renders gracefully.
   - Keyboard-only use: Tab order, Enter submits, focus is visible.
   - A screen reader announces results (`aria-live="polite"`) and errors (`role="alert"`).
   - A 320px viewport has no horizontal overflow. Contrast meets AA. `prefers-reduced-motion` is respected.
   - Daily dates are correct for the searched location's timezone.
   - Open-Meteo attribution is present in the README and the UI.
4. **Report results** as a comment on #37 and on parent #28. Log each defect as an issue linked to the relevant step. Sign off only when all checks pass.

## Dependencies and parallel work
- Depends on steps 1–6 of #28, and on step 7 only if it was requested.
- The automated checks (step 2) and the manual checks (step 3) can run in parallel once the build works. Accessibility, responsive and network-failure checks can be split among testers.

## API and configuration requirements
- No secrets or environment variables are needed for the app, since Open-Meteo needs no key.
- `COPILOT_GITHUB_TOKEN` (Actions secret) is needed only if the Weather QA workflow is used.
- The test machine needs network access to `geocoding-api.open-meteo.com` and `api.open-meteo.com`, and a Node version matching `.nvmrc`.

## Risks and edge cases
- The app code does not exist yet, so QA cannot start and the issue is premature.
- Live API calls make manual results flaky (rate limits, downtime), so retry before filing a defect.
- Step 7 is optional, and a wrong Vite `base` would break assets on Pages if it is taken up.
- The Open-Meteo free tier is non-commercial. Confirm it fits the intended use.
- The plan file has agent transcript text at its top. That is a documentation defect worth noting, but it is not part of QA.

## Validation commands (expected outcomes)
```
npm ci                                  # installs cleanly, no errors
npm run typecheck && npm run lint       # exit 0, no errors
npm test -- --run                       # all tests pass
npm run build                           # creates dist/
npm run preview                         # serves the app for the manual checks
git grep -inE "api[_-]?key|secret" -- src   # no matches (exit 1)
```
Also confirm that the browser console and any logs do not expose full request URLs or user input.

## Open questions
- Are the implementation PRs for steps 1–6 ready? None of them are in this checkout.
- Is step 7 (Pages) in scope for sign-off?
- Who signs off if Weather QA and the product owner disagree?
