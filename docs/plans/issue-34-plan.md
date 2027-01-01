# Plan for issue #34: Step 5: Tests

/ Search "**/*.{ts,tsx,json,md,js,cjs,mjs}" 7 files found

 MD Read docs/plans/issue-28-plan.md 102 lines read

# Plan for issue #34: Step 5 – Tests

## Summary
Add Vitest and React Testing Library tests for the service and UI of the city weather page. The repo has no app code yet (only `README.md`, `docs/plans/issue-28-plan.md` and `.github/agents/*`). This work depends on steps 1–4 of #28 being merged first.

## Assumptions
- Stack and behavior come from `docs/plans/issue-28-plan.md`: React, TypeScript, Vite, Vitest, RTL, Open-Meteo with no key, `forecast_days=5`, `celsius` and `kmh`.
- Typed errors are `validation`, `not-found`, `network`, `http` and `timeout`.
- Exports are `geocodeCity` and `getWeather` in `src/services/weather.ts`.
- `App` is the default or named export of `src/App.tsx` and uses the hook.
- The issue's "four states" are idle/empty, loading, error and success.
- Tests mock `fetch`. They never call the real network.

## Ordered steps
1. **Vitest config** (`vite.config.ts` or `vitest.config.ts`). Owner: Weather Coder.
   - Use the existing config file from step 1. Add `test: { environment: 'jsdom', globals: true, setupFiles: './src/test/setup.ts', css: false }`.
   - Use `defineConfig` from `vitest/config` if `test` is in `vite.config.ts`.
   - Dev dependencies: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`. Step 1 may already have added them; don't duplicate.
   - Add `"types": ["vitest/globals", "@testing-library/jest-dom"]` to `tsconfig.json` if needed.
2. **Test setup** (`src/test/setup.ts`). Owner: Weather Coder.
   - Import `@testing-library/jest-dom/vitest`.
   - Run `cleanup` after each test.
   - Call `vi.restoreAllMocks()` and `vi.useRealTimers()` after each test.
   - Stub `fetch` per test with `vi.stubGlobal`, and call `vi.unstubAllGlobals()` afterward.
3. **Service tests** (`src/services/weather.test.ts`). Owner: Weather Coder.
   - Use small fixture builders for geocoding and forecast payloads.
   - Cases:
     - **Success:** geocode then forecast returns the mapped `{location, current, daily[5]}`.
     - **No results:** missing or empty `results` gives `not-found`.
     - **Empty input:** `""` and whitespace give `validation`, and `fetch` is not called.
     - **Input handling:** trimmed input, an over-long string, and special and non-ASCII characters are URL-encoded correctly.
     - **HTTP error:** a 500 or 429 response gives `http`.
     - **Network error:** a rejected `fetch` with `TypeError` gives `network`.
     - **Timeout:** use fake timers. A never-resolving `fetch` that honors `signal` gives `timeout` after the limit.
     - **Malformed payload:** missing `daily`, mismatched array lengths, and non-numeric values give a typed error.
     - **Params:** parse the called URL with `URL.searchParams`. Assert `forecast_days=5`, `temperature_unit=celsius`, `wind_speed_unit=kmh`, `timezone=auto`, and `count=1` for geocoding.
     - **Nulls:** a `null` `precipitation_probability_max` is tolerated.
   - Assert on `error.kind` (or whatever the step 2 contract names it), not on message text.
4. **UI tests** (`src/App.test.tsx`). Owner: Weather Coder.
   - Mock `../services/weather` with `vi.mock`, or stub `fetch`. Pick one approach and use it throughout the file.
   - Cases:
     - **Idle:** shows the labeled input and a prompt, with no results.
     - **Loading:** after submit, a loading indicator appears and the submit button is disabled or guarded.
     - **Error:** a `role="alert"` message appears for not-found, network and empty input.
     - **Success:** city, region and country are shown, plus current values in °C and km/h.
     - **Forecast:** exactly 5 cards, using `getAllByRole` or a test id, with one null precipitation handled.
     - **Stale-response race:** search A with a deferred promise, then search B. Resolve B, then A. Assert B stays on screen and the A abort or ignore path works.
     - **Keyboard:** Enter submits.
   - Use `userEvent` with `findBy*` queries. Don't add arbitrary sleeps.

## Dependencies and parallel work
- Blocked on #28 steps 1–4: scaffold, service and types, hook, and UI.
- Steps 1 and 2 go first, and they're small.
- Steps 3 and 4 can run in parallel afterward.
- The README update (#28 step 6) is independent.

## API and configuration requirements
- No secrets and no environment variables. All network access is mocked.
- The test script is `vitest`. CI and validation use `npm test -- --run`.

## Risks and edge cases
- The test-id or role names and the error type names in the tests must match steps 2 and 4. Agree on them up front.
- Fake timers with `userEvent` hang unless `advanceTimers` is configured. Use fake timers only in the service timeout test.
- Race tests can pass by accident. Confirm the test fails when the abort or guard logic is removed.
- If the service never forwards `AbortSignal`, the mocked `fetch` must reject with `AbortError` on abort, as the real one does.
- Dates depend on timezone. Use fixed ISO date strings and avoid `new Date()` in assertions.
- Use `vi.waitFor` or `findBy*` to avoid flaky tests. Leave no unhandled promise rejections.
- The config must not break `vite build`.

## Validation commands
- `npm run typecheck` gives no errors, including in test files.
- `npm run lint` passes.
- `npm test -- --run` passes with all service and UI cases green.
- For the race test, temporarily disable the abort or ignore logic and confirm the test fails. Then restore it.
- `npm run build` still succeeds.
- `git grep -iE "api[_-]?key|secret" -- src` finds nothing.

## Open questions
- The exact error type field name and export names from steps 2 and 3. They are not yet in the repo.
- Whether to mock at the `fetch` level or the service-module level for UI tests. I recommend mocking the service module for UI tests, and `fetch` for service tests.
- Whether to set a coverage threshold. I recommend none unless requested.
