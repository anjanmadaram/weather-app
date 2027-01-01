# Plan for issue #28: create code

● List directory . 5 files found

 MD Read README.md 105 lines read

 / Search "{.github,docs,scripts}/**" 15 files found

 MD Read docs/plans/issue-28-plan.md 102 lines read

# Implementation Plan: Issue #28 – City weather web page

## Summary
The repo has no app code, only agent workflows and docs (`docs/plans/issue-28-plan.md` already holds an earlier draft). Build a React + TypeScript + Vite page. The user types a city and gets current weather plus a 5-day forecast (today plus the next 4 days) from Open-Meteo. Units are fixed at °C and km/h, and only the first geocoding match is used.

## Assumptions
All decisions come from the issue comments:
- Provider: Open-Meteo, no API key.
- Forecast: `forecast_days=5`, today included.
- Stack: React + TypeScript + Vite, with Vitest and React Testing Library.
- GitHub Pages is deferred and optional.
- No `localStorage` feature.

## Ordered steps
1. **Scaffold** (Weather Coder). Files: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `.gitignore`, `.nvmrc`.
   - Add scripts `dev`, `build`, `test`, `lint`, `typecheck`.
   - Make `base` configurable so Pages can be added later.
2. **Types and service** (Weather Coder). Files: `src/types.ts`, `src/services/weather.ts`, `src/services/weatherCodes.ts`.
   - `geocodeCity` calls `geocoding-api.open-meteo.com/v1/search?name=…&count=1`. It uses `results[0]` or throws `not-found`.
   - `getWeather` calls `api.open-meteo.com/v1/forecast` with:
     - `current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code`
     - `daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max`
     - `forecast_days=5`, `timezone=auto`, `temperature_unit=celsius`, `wind_speed_unit=kmh`
   - Trim input and cap its length. Build URLs with `URLSearchParams`.
   - Use an `AbortController` timeout.
   - Use typed errors: `validation`, `not-found`, `network`, `http`, `timeout`.
   - Validate the response shape at runtime.
   - Map WMO weather codes to a label and icon.
3. **Hook** (Weather Coder). Files: `src/hooks/useWeather.ts`.
   - State machine: `idle | loading | success | error`.
   - Abort the previous request on a new search.
4. **UI and styles** (Weather Designer). Files: `src/App.tsx`, `src/components/{SearchForm,CurrentWeather,Forecast,StatusMessage}.tsx`, `src/styles.css`.
   - Labeled input, Enter to submit, and a Search button.
   - The results region is `aria-live="polite"`, and errors use `role="alert"`.
   - Separate empty, loading, error and success states.
   - Show city, region and country so the user sees which match was used.
   - Responsive forecast cards, AA contrast, visible focus, `prefers-reduced-motion`, and no `dangerouslySetInnerHTML`.
5. **Tests** (Weather Coder). Files: `src/services/weather.test.ts`, `src/App.test.tsx`, Vitest config (inside `vite.config.ts` or `vitest.config.ts`), test setup file.
   - Service: success, no results, empty input, HTTP error, network error, timeout, malformed payload, and the unit and `forecast_days` params.
   - UI: the four states, 5 forecast cards, and a stale-response race.
6. **Docs** (Weather Coder). Files: `README.md`.
   - Add run, build and test instructions and the Open-Meteo attribution.
   - Update the "Notes" line that says provider and framework are deferred.
7. **Optional, deferred: GitHub Pages** (Weather Coder). Files: `.github/workflows/deploy-pages.yml`.
   - Build, then run `actions/upload-pages-artifact` and `actions/deploy-pages`.
   - Skip this unless requested.
8. **QA** (Weather QA). No files. Run the validation commands and manual checks below.

## Dependencies and parallel work
- Step 1 comes first.
- Steps 2 and 4 can run in parallel once the `src/types.ts` contract is agreed: `{location:{name,region,country,lat,lon}, current:{tempC,feelsLikeC,humidity,windKph,code}, daily:[{date,maxC,minC,precipPct,code}]}`.
- Step 3 depends on 2.
- Wiring the hook into the UI in step 4 depends on 3.
- Step 5 depends on steps 2–4.
- Step 6 can run in parallel with step 5.
- Step 8 runs last.

## API and configuration requirements
- No secrets and no environment variables are needed. Endpoints are constants in the service.
- `COPILOT_GITHUB_TOKEN` is only for the agent workflows.
- Step 7 would need "Pages → Source: GitHub Actions".
- Don't log full request URLs or user input.

## Risks and edge cases
- Ambiguous names such as "Springfield": the first match is used, so show region and country.
- Unknown cities give "not found".
- Empty, whitespace-only, very long, special-character and non-ASCII input.
- Rate limits, downtime, slow network and offline use.
- Out-of-order responses from rapid searches, handled by aborting.
- Parse daily dates as location-local (`timezone=auto`) to avoid day shifts in other timezones.
- The Open-Meteo free tier is non-commercial and needs attribution. Check the current terms before implementing.
- A wrong Vite `base` breaks assets on Pages.
- Precipitation probability may be null for some days, so render it gracefully.

## Validation commands
- `npm ci` installs cleanly.
- `npm run typecheck && npm run lint` pass with no errors.
- `npm test -- --run` passes.
- `npm run build` produces `dist/`.
- `npm run preview`, then check manually:
  - "London" shows current weather and 5 days in °C and km/h.
  - A nonsense string shows "not found".
  - An empty submit shows a validation message.
  - Offline shows a network error.
  - Keyboard-only use works.
  - A 320px viewport doesn't overflow.
- `git grep -iE "api[_-]?key|secret" -- src` finds nothing.

## Open questions
None blocking. Everything the issue left open was answered in the comments. The only remaining items are optional:
- The Pages base path, if step 7 is taken up later.
- Whether the Open-Meteo free-tier terms fit the intended use.
