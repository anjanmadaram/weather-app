# Plan for issue #3: add plan to implement weather api from scratch

/ Search "weather|forecast|open-meteo|vite|react" 44 lines found

 / Search "**/AGENTS.md" No matches found

 / Search "*" 10 files found

 / Search "**/*.{json,md,html,ts,tsx,js,jsx,css,scss,yml,yaml}" 9 files found

 MD Read .github/agents/weather-planner.agent.md 29 lines read

 MD Read .github/agents/weather-coder.agent.md 17 lines read

 YM Read .github/workflows/plan-weather-issue.yml 100 lines read

 MD Read docs/plans/issue-3-plan.md 83 lines read

 MD Read README.md 19 lines read

# Implementation plan for issue #3

## Summary and assumptions

Build a city-search weather page using **React + TypeScript + Vite** and Open-Meteo’s free endpoint for this **non-commercial** version. Automatically use the first geocoding match and identify the selected location by city and region/country. Show current conditions and a five-day forecast in °C and km/h, including temperature, feels-like, condition, daily high/low, humidity, wind, and precipitation chance when available. Keep deployment undecided.

The checked-out repository contains planning and agent documentation, but no application code, dependency manifest, or app tests. Before implementation, verify Open-Meteo’s current free-tier terms and required attribution; do not assume commercial use is permitted.

## Ordered steps and ownership

1. **Verify provider requirements.** Check current Open-Meteo usage terms, limits, and attribution requirements against the intended non-commercial use. **Owner:** Product owner / Weather Planner. No code files.
2. **Scaffold the app.** Create `package.json`, `package-lock.json`, `index.html`, `tsconfig.json`, `vite.config.ts`, and `src/main.tsx`. Establish test, lint, and build scripts. **Owner:** Weather Coder.
3. **Implement and test the data layer.** Add `src/types/weather.ts` for normalized location and weather data, `src/services/openMeteo.ts` for geocoding and forecast requests, and `src/services/openMeteo.test.ts` for mocked API tests. Validate provider responses and map condition codes to readable descriptions. **Owner:** Weather Coder.
4. **Build the accessible interface.** Add `src/App.tsx`, `src/components/CitySearch.tsx`, `src/components/CurrentConditions.tsx`, `src/components/FiveDayForecast.tsx`, and `src/styles.css`. Include keyboard-accessible city search; loading, no-match, and error states; and visible city plus region/country for the selected first match. Show Open-Meteo attribution near the weather data as **“Weather data by Open-Meteo.com”**, linked to Open-Meteo, and link to the CC BY 4.0 license. **Owner:** Weather Designer; Weather Coder integrates data flow.
5. **Add UI coverage and review.** Add `src/App.test.tsx` and any required test setup. Cover search, first-match location display, requested weather fields, optional precipitation chance, and error states. **Owner:** Weather Coder writes tests; Weather QA reviews and runs checks independently.
6. **Document setup and usage.** Update `README.md` with setup and validation commands, provider data flow, non-commercial terms caveat, and attribution. **Owner:** Weather Coder.

## Dependencies and parallel work

Provider-term verification gates use of the free endpoint. Scaffolding and agreement on the normalized weather-data interface are prerequisites for integration. After that interface is agreed, the API adapter/tests and UI components can be developed in parallel; wiring them together and UI tests depend on both. README updates follow the final scripts and implementation.

## API and configuration requirements

Use Open-Meteo geocoding to resolve the entered city, take the first match, and use its coordinates for the forecast request. Request current temperature, apparent temperature, condition, humidity, and wind; five forecast days of daily high/low and precipitation probability when supplied; Celsius, km/h, and the location’s timezone. Format forecast dates in that timezone. Handle unknown condition codes without fabricating descriptions.

The free endpoint is expected to require **no API key or secret**; do not add secret configuration unless the provider or architecture changes. City searches send the entered location to Open-Meteo. Keep this data flow clear to users if privacy information is added.

## Risks and edge cases

Handle blank input, no geocoding match, malformed or incomplete responses, missing precipitation probability, unknown condition codes, network/timeouts, and provider limits. Prevent older requests from replacing newer search results, and do not present stale weather as current. A first-match lookup may not match the user’s intended place, so always show the selected city and region/country. Reassess provider terms and options before any commercial use.

## Validation

These commands require the app scaffold and scripts to be added; the repository currently has no app-specific checks.

- `npm ci` — installs the locked dependencies.
- `npm run test -- --run` — passes mocked API and UI tests without live weather requests.
- `npm run lint` and `npm run build` — complete static checks and produce a successful build.
- `npm run dev` — supports a manual browser check for a valid city, no match, and request failure.

## Open questions

No blocking product decisions remain in the issue discussion. Deployment is intentionally deferred. If usage becomes commercial, confirm eligibility and provider terms before proceeding.
