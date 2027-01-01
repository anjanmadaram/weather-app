# Plan for issue #32: Step 3: Hook

✗ Search  rg: /home/runner/work/weather-app/weather-app/src: No such file or directory (os error 2)
   rg: /home/runner/work/weather-app/weather-app/src: No such file or directory (os error 2)
   rg: /home/runner/work/weather-app/weather-app/package.json: No such file or directory (os error 
   2)

 ● List directory . 5 files found

 MD Read README.md 105 lines read

 / Search "{docs,scripts,.github}/**/*" 15 files found

 MD Read docs/plans/issue-28-plan.md 102 lines read

# Plan for issue #32: Step 3 – `useWeather` hook

## Summary
Add `src/hooks/useWeather.ts`, a React hook that runs city searches through the service layer (step 2). It exposes a state machine of `idle | loading | success | error`, and aborts the previous in-flight request when a new search starts. This step comes from the approved parent plan `docs/plans/issue-28-plan.md`.

## Assumptions
- The repository has no app code yet: no `package.json` and no `src/`. Step 1 (scaffold) and step 2 (`src/types.ts`, `src/services/weather.ts`) must land first.
- The stack is React + TypeScript + Vite, as decided in the parent plan.
- The service contract is `geocodeCity` and `getWeather`, with typed errors `validation`, `not-found`, `network`, `http` and `timeout`. `src/types.ts` defines `{location, current, daily}`.
- The hook does not call `fetch` directly. It needs the service to accept an `AbortSignal`. The parent plan only says the service uses its own timeout controller, so this is an open item (see the questions).
- The owner label says "Product owner", but the body says Weather Coder. I assume Weather Coder implements it.

## Ordered steps
1. **Confirm the contract** (Weather Coder). No files. Read `src/types.ts` and `src/services/weather.ts` once step 2 has merged. Check the function signatures, the error type and whether an external `AbortSignal` is accepted.
2. **Implement `src/hooks/useWeather.ts`** (Weather Coder, sole owner).
   - Export the discriminated union:
     - `{status:'idle'}`
     - `{status:'loading'}`
     - `{status:'success', data: WeatherResult}`
     - `{status:'error', error: WeatherError}`
   - Return `{state, search(city: string), reset()}`. Keep the names stable so the step 4 UI can wire to them.
   - Keep the current `AbortController` in a `useRef`.
   - `search` does the following:
     - Aborts the previous controller, then creates a new one.
     - Sets `loading`.
     - Awaits geocode, then weather, passing `signal`.
     - Ignores results and errors if the controller was aborted or is no longer the latest.
     - Maps an unknown thrown value to a typed error.
   - Never set state for an aborted request, so an `AbortError` never shows as an error.
   - Abort on unmount through a `useEffect` cleanup, which avoids setting state after unmount.
   - `reset` aborts the request and returns to `idle`.
   - Don't log the user input or full URLs.
3. **Add hook tests** (Weather Coder). File: `src/hooks/useWeather.test.ts`. The parent plan's step 5 covers service and UI tests but not the hook, so adding this file extends that plan slightly.
   - Use a mocked service module, Vitest and React Testing Library's `renderHook`.
   - Cover idle → loading → success and idle → loading → error.
   - A second search aborts the first, and the stale response is ignored.
   - Unmount aborts the request.
   - `reset` returns to `idle`.
   - An empty-input validation error passes through.

## Dependencies and parallel work
- Depends on step 1 (scaffold) and step 2 (types and service).
- The step 4 UI wiring depends on this hook's API. The UI can be built against the agreed return shape in parallel.
- Step 5's `App.test.tsx` stale-response test depends on this hook.
- Steps 2 and 3 of this task are sequential, and the test can be written together with the hook.

## API and configuration requirements
- No secrets and no environment variables. The hook only calls the service.
- `COPILOT_GITHUB_TOKEN` is needed only for the agent workflows, not the app.

## Risks and edge cases
- Rapid successive searches can produce out-of-order responses. Guard with both the abort signal and a latest-controller check.
- The service may not forward an external signal. Then abort would not cancel the network request, and the hook must still discard the stale result.
- The service's own timeout must not be confused with a user abort. Only a timeout should surface as `error`.
- React StrictMode double-invokes effects in dev. The cleanup abort must not leave the hook stuck in `loading`.
- `search` should keep a stable identity (`useCallback`) to avoid effect loops in the UI.
- Whitespace-only input should lead to a `validation` error, not a network call. Decide whether the hook or the service owns that check.

## Validation commands
- `npm run typecheck && npm run lint` pass with no errors.
- `npm test -- --run src/hooks/useWeather.test.ts` passes.
- `npm run build` succeeds.
- `git grep -iE "api[_-]?key|secret|console\." -- src/hooks` finds nothing.

## Open questions
1. Should the service functions accept an external `AbortSignal`? This is recommended. Without it, cancelling a request is impossible.
2. Should validation of empty input live in the service or in the hook? The parent plan puts trimming in the service.
3. Should `search` clear the previous `success` data while loading, or keep it? The default assumption is to clear it, which matches the plan's separate loading state.
4. Is adding `useWeather.test.ts` acceptable? It is outside the parent plan's listed files.
