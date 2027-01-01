# Plan for issue #28: create code

/ Search "**/*" 16 files found

 MD Read docs/plans/issue-28-plan.md 75 lines read

 MD Read README.md 105 lines read

# Implementation Plan: Issue #28 – City weather web page (revised with answers)

## Summary
The repo has no app code, only agent workflows and docs. Build a React + TypeScript + Vite page. The user types a city name, and the page shows current weather plus a 5-day forecast from Open-Meteo. It needs no API key. Units are fixed at °C and km/h. Only the first geocoding match is used.

## Assumptions
- Decisions come from the issue comments: Open-Meteo, a 5-day forecast minimum, °C and km/h, React + TypeScript + Vite, and first match only.
- GitHub Pages deployment is optional, so it goes in a final, deferrable step.
- The app uses Vitest with React Testing Library and a mocked `fetch`. The issue doesn't name a test runner, so this is a proposal.
- Verify the current Open-Meteo terms and the non-commercial limits before implementing.

## Ordered steps
1. **Scaffold the project** (Owner: Weather Coder). Files: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `.gitignore`, `.nvmrc` or the `engines` field.
   - Vite react-ts setup, plus scripts `dev`, `build`, `test`, `lint` and `typecheck`.
   - Set `base` in `vite.config.ts` to a configurable value for Pages.
2. **Types and weather service** (Owner: Weather Coder). Files: `src/types.ts`, `src/services/weather.ts`, `src/services/weatherCodes.ts`.
   - `geocodeCity(name, signal)` calls `geocoding-api.open-meteo.com/v1/search?name=…&count=1`. It takes `results[0]` or throws a `NotFound` error.
   - `getWeather(lat, lon, signal)` calls `api.open-meteo.com/v1/forecast` with these parameters:
     - `current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code`
     - `daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max`
     - `forecast_days=5` (or 6 if today is excluded)
     - `timezone=auto`
     - `temperature_unit=celsius`
     - `wind_speed_unit=kmh`
   - Map WMO weather codes to a label and icon.
   - Trim and validate input, and use `URLSearchParams`.
   - Use a timeout with `AbortController`, and normalize errors into typed kinds: `validation`, `not-found`, `network`, `http`, `timeout`.
   - Validate the response shape at runtime. Don't trust the JSON.
3. **Hook** (Owner: Weather Coder). Files: `src/hooks/useWeather.ts`.
   - State machine: `idle | loading | success | error`.
   - Abort the previous request on a new search, so stale responses are ignored.
4. **UI components and styles** (Owner: Weather Designer). Files: `src/App.tsx`, `src/components/SearchForm.tsx`, `CurrentWeather.tsx`, `Forecast.tsx`, `StatusMessage.tsx`, `src/styles.css`.
   - The form has a labeled input, a Search button, and Enter to submit.
   - The results region is `aria-live="polite"`. Errors use `role="alert"`.
   - Separate loading, error and empty states.
   - Responsive forecast cards, AA contrast, visible focus, and `prefers-reduced-motion`.
   - Render text through React (no `dangerouslySetInnerHTML`).
   - Show city, region and country so the user can see which match was used.
5. **Tests** (Owner: Weather Coder). Files: `src/services/weather.test.ts`, `src/App.test.tsx`, `vitest.config.ts` (or config inside `vite.config.ts`).
   - Service: success, no results, empty input, HTTP error, network error, timeout, malformed payload, and URL params (°C and km/h).
   - UI: the loading, success (5 days), error and empty states, and a stale-response race.
6. **Docs** (Owner: Weather Coder). Files: `README.md`.
   - Add the app's run, build and test instructions, plus the Open-Meteo attribution and terms.
   - Update the "Notes" line that says the provider and framework are deferred.
7. **Optional: GitHub Pages deploy** (Owner: Weather Coder). Files: `.github/workflows/deploy-pages.yml`.
   - Build, then run `actions/upload-pages-artifact` and `actions/deploy-pages` on push to `main`.
   - Defer this if it isn't wanted yet.
8. **QA review** (Owner: Weather QA). Files: none. Run the validation commands and the manual scenarios below.

## Dependencies and parallel work
- Step 1 comes first.
- Steps 2 and 4 can run in parallel once the types in `src/types.ts` are agreed. Proposed shape: `{location:{name,region,country,lat,lon}, current:{tempC,feelsLikeC,humidity,windKph,code}, daily:[{date,maxC,minC,precipPct,code}]}`.
- Step 3 depends on 2.
- Step 4 needs the hook from step 3 to be wired in. Until then it can use the types with stub props.
- Step 5 depends on 2 and 3, and UI tests need step 4.
- Steps 6 and 7 can run alongside step 5.
- Step 8 runs last.

## API and configuration requirements
- No secret is needed. Calls go straight from the browser, and Open-Meteo supports CORS.
- Endpoints are fixed in a single config constant. They could be overridden by `VITE_*` variables for tests, but no secrets go there.
- Pages deployment needs the repository setting "Pages → Source: GitHub Actions".
- The existing `COPILOT_GITHUB_TOKEN` is only for the agent workflows.
- Never log full request URLs or user-entered input beyond what's necessary.

## Risks and edge cases
- Ambiguous names such as "Springfield": only the first match is used (as decided), so show region and country. Cities that Open-Meteo doesn't know return "not found".
- Empty or whitespace-only input, very long input (cap the length), special characters, and non-ASCII names.
- Rate limits, API downtime, slow networks, and offline use.
- Rapid repeated searches causing out-of-order responses (handled by aborting).
- Daily dates should use the location's timezone (`timezone=auto`). Don't parse them in the browser's timezone, which would shift the day.
- With the Pages `base` path, asset URLs break if `base` is wrong.
- Open-Meteo's free tier is non-commercial and needs attribution.
- The `forecast_days` choice: confirm whether "5-day" includes today.

## Validation commands
- `npm ci`: installs cleanly.
- `npm run typecheck && npm run lint`: no errors.
- `npm test -- --run`: all tests pass.
- `npm run build`: produces `dist/`.
- `npm run dev` or `npm run preview`, then check manually:
  - "London" shows current weather and 5 forecast days in °C and km/h.
  - A nonsense string shows "city not found".
  - An empty submit shows a validation message.
  - With the network offline, an error message appears.
  - Keyboard-only use works, and the screen reader announces results.
  - A 320px-wide viewport doesn't overflow.
- `git grep -iE "api[_-]?key|secret"` finds nothing in `src/`.

## Open questions
1. Does "5-day minimum" include today? The plan proposes today plus the next 4 days (or `forecast_days=5`), and could show more.
2. Is GitHub Pages wanted now, or deferred (step 7 is optional)? If it's wanted, what is the repo's Pages base path?
3. Are Vitest and React Testing Library acceptable? (Proposed.)
4. Should the app remember the last searched city (for example in `localStorage`)? Not required; the plan omits it.
