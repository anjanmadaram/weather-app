# Plan for issue #3: add plan to implement weather api from scratch

/ Search "**/*" 10 files found

 / Search "**/{AGENTS.md,CLAUDE.md,README*,package.json,pyproject.toml,requirements*.… 8 files found

 / Search "weather|forecast|framework|api|attribution" in *.{md,json,ts,tsx,js,jsx,h… 46 lines found

 MD Read README.md 19 lines read

 MD Read .github/agents/weather-coder.agent.md 17 lines read

 MD Read .github/agents/weather-designer.agent.md 19 lines read

 MD Read .github/agents/weather-planner.agent.md 29 lines read

 MD Read docs/plans/issue-3-plan.md 75 lines read

 MD Read .github/agents/weather-qa.agent.md 18 lines read

 MD Read .github/agents/weather-orchestrator.agent.md 27 lines read

 YM Read .github/workflows/validate-agents.yml 83 lines read

 YM Read .github/workflows/plan-weather-issue.yml 100 lines read

 ✗ Fetching web content  Permission denied because no interactive user response was available. Retry
   Approval check
     └ ✗ Denied, no one to approve URL (https://open-meteo.com/en/pricing)
   Permission denied because no interactive user response was available. Retry in an interactive 
   session so the user can approve it, or try an alternative that does not require this permission.

 ✗ Fetching web content  Permission denied because no interactive user response was available. Retry
   Permission denied because no interactive user response was available. Retry in an interactive 
   session so the user can approve it, or try an alternative that does not require this permission.

 ✗ Fetching web content  Permission denied because no interactive user response was available. Retry
   Permission denied because no interactive user response was available. Retry in an interactive 
   session so the user can approve it, or try an alternative that does not require this permission.

## Summary and assumptions

Issue #3 now specifies current conditions and a 5-day forecast, using °C and km/h, with temperature, feels-like, condition, daily high/low, humidity, wind, and precipitation chance when available.

The repository has no application code, dependency manifest, established framework, or app tests. I recommend **React + TypeScript + Vite** as a simple client-side starting point, subject to approval. I recommend **Open-Meteo** as a provider candidate: its published API supports city geocoding and the requested forecast fields; its free access is described for non-commercial use without an API key, and attribution is required. Confirm current usage terms, limits, and attribution before implementation: [pricing](https://open-meteo.com/en/pricing), [forecast API](https://open-meteo.com/en/docs), [geocoding API](https://open-meteo.com/en/docs/geocoding-api). Deployment remains undecided.

## Ordered implementation steps

1. **Confirm provider and stack.** Approve or replace the Open-Meteo and React + TypeScript + Vite recommendations; confirm whether usage is non-commercial. **Ownership:** product owner; Weather Planner records the decisions. No code files.
2. **Scaffold the app.** If the proposed stack is approved, add `package.json`, `package-lock.json`, `index.html`, `tsconfig.json`, `vite.config.ts`, and `src/main.tsx`. **Ownership:** Weather Coder.
3. **Implement weather data flow.** Add `src/services/openMeteo.ts` for geocoding and forecast requests, `src/types/weather.ts` for normalized results, and `src/services/openMeteo.test.ts` for mocked API tests. Validate responses and keep provider handling separate from the UI. **Ownership:** Weather Coder.
4. **Build the accessible city-search experience.** Add `src/App.tsx`, `src/components/CitySearch.tsx`, `src/components/CurrentConditions.tsx`, `src/components/FiveDayForecast.tsx`, and `src/styles.css`. Show matching locations with country/region so users can resolve ambiguous city names; include keyboard-accessible search and clear loading, empty, invalid-location, and error states. **Ownership:** Weather Designer owns the components and styles; Weather Coder owns app data-flow integration.
5. **Add UI tests and independent review.** Add `src/App.test.tsx` and any required test configuration in `vite.config.ts`; cover search, location selection, displayed fields, and failure states. **Ownership:** Weather Coder writes tests; Weather QA reviews and runs checks independently.
6. **Document setup and provider requirements.** Update `README.md` with setup, test commands, provider attribution, usage constraints, and any configuration. **Ownership:** Weather Coder.

## Dependencies and parallel work

Step 1 gates the scaffold and provider integration. After the stack is approved and the normalized weather-data interface is agreed, the API adapter/tests and UI components can proceed in parallel; the app integration depends on both. README instructions depend on the final scripts and provider choice. Exact paths above are conditional on adopting the recommended stack.

## API and configuration requirements

Use Open-Meteo geocoding to resolve a city to coordinates, then request current conditions and five forecast days. Request Celsius, km/h, the location’s timezone, current temperature/feels-like/condition/humidity/wind, daily highs/lows, and daily precipitation probability when supplied. Map provider condition codes to readable text and handle unknown codes without inventing conditions. Credit and link to Open-Meteo in the UI as required by its terms.

For the proposed direct client-side integration, **no API key or secret is expected**. Do not add a credential variable unless a later provider or architecture decision requires one. City searches send the entered location to the provider; document that data flow if the project adds privacy information.

## Risks and edge cases

Handle blank input, multiple or missing matches, malformed or incomplete responses, unavailable precipitation probability, timeouts, network/provider errors, and rate limits. Prevent earlier requests from overwriting newer searches, avoid displaying stale results as current, and use the location’s timezone for forecast dates. Recheck provider terms if the application will be used commercially.

## Validation

There are currently no app-specific validation commands because the repository has no app manifest or tests. With the proposed setup, add scripts and run:

- `npm ci` — installs the locked dependencies.
- `npm run test -- --run` — passes focused mocked API and UI tests without relying on live weather services.
- `npm run lint` and `npm run build` — pass static checks and produce the application build.
- `npm run dev` — supports a manual browser smoke test for a valid city, an ambiguous city, and error/empty states.

## Open questions

- Is the intended use non-commercial, and is Open-Meteo acceptable after its current terms and attribution requirements are confirmed?
- Is React + TypeScript + Vite an acceptable starting stack?
- How should users choose among ambiguous city matches? The plan recommends showing selectable results with country/region. Deployment is deferred.
