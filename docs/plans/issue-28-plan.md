# Plan for issue #28: create code

● List directory . 4 files found

 MD Read README.md 105 lines read

 / Search "{.github,scripts}/**" 14 files found

# Implementation Plan: Issue #28 – City weather web page

## Summary
The repo has no app code (only `README.md`, `scripts/`, and agent workflows). The plan is a small web page with a city-name text box that shows current weather from a free API. It needs no API key.

## Assumptions
- The user wants current conditions only. The issue doesn't mention a forecast.
- Framework and deployment are undecided. The default is a static page (plain HTML, CSS and JS with no build step), because it is the simplest option. This is a proposal, not a decision.
- The provider is also undecided. The proposed default is **Open-Meteo**. It is free, needs no key for non-commercial use, and has a geocoding endpoint (`geocoding-api.open-meteo.com/v1/search?name=`) and a forecast endpoint (`api.open-meteo.com/v1/forecast?current=...`). Verify its current terms before implementing.
- With a keyless provider, no secret is needed and the browser can call the API directly (CORS is supported).

## Ordered steps
1. **Confirm decisions** (Owner: Weather Planner / user). Confirm the provider, units, and stack (see open questions). Files: none.
2. **Weather service module** (Owner: Weather Coder). Files: `src/weather.js`.
   - `geocodeCity(name)` returns the top match (name, country, lat, lon) or a "not found" result.
   - `getCurrentWeather(lat, lon)` returns temperature, apparent temperature, humidity, wind and weather code.
   - Map weather codes to text descriptions.
   - Trim and validate input, use `encodeURIComponent`, set a timeout with `AbortController`, and normalize errors (network, HTTP status, no results).
3. **Page UI** (Owner: Weather Designer). Files: `index.html`, `styles.css`.
   - A labeled form with a text input and a Search button, and a results region.
   - The results region is `aria-live="polite"`, with separate loading, error and empty states.
   - Responsive layout, sufficient color contrast, visible focus styles, and keyboard submit with Enter.
4. **Wire up the UI** (Owner: Weather Coder). Files: `src/main.js`.
   - Handle form submit, call the service, and render results using `textContent` (no `innerHTML`, to avoid XSS).
   - Disable the button while loading and ignore stale responses.
5. **Tests** (Owner: Weather Coder). Files: `tests/weather.test.js`.
   - Use mocked `fetch`. Cover success, city not found, empty input, HTTP error, network failure and timeout.
   - This needs a test runner. Node's built-in `node:test` avoids dependencies, and the step needs `package.json` with a `test` script.
6. **Docs** (Owner: Weather Coder). Files: `README.md`. Add run and test instructions and the API attribution/terms.
7. **QA review** (Owner: Weather QA). Files: none. Run the validation commands below and do a manual check of the scenarios.

## Dependencies and parallel work
- Step 1 must finish first.
- Steps 2 and 3 can run in parallel, but they must agree on the result object shape (`{city, country, tempC, feelsLikeC, humidity, windKph, description}`).
- Step 4 depends on 2 and 3. Step 5 depends on 2. Step 6 can run alongside 5.
- Step 7 runs last.

## API and configuration requirements
- No secret is needed for Open-Meteo.
- If a keyed provider is chosen instead (for example OpenWeatherMap, with the secret `WEATHER_API_KEY`), a key must not ship in client-side code. That would need a small server or serverless proxy, with the key kept in an env var or repo secret and kept out of logs.
- Existing `COPILOT_GITHUB_TOKEN` is only for the agent workflows.

## Risks and edge cases
- Ambiguous city names (for example, "Springfield") and non-ASCII names. Consider showing the country or region, or offering a choice of matches.
- Empty or whitespace-only input, very long input, and special characters.
- Rate limits, API downtime, slow networks, and offline use.
- The free tier's terms (non-commercial use, attribution) may limit later use.
- Rapid repeated searches causing out-of-order responses.
- Units (°C or °F) are not specified.

## Validation commands
- `node --test tests/` should pass all tests.
- `python3 -m http.server 8000`, then open `http://localhost:8000` and check these cases:
  - A valid city such as "London" shows weather.
  - A nonsense string shows a "city not found" message.
  - An empty submit shows a validation message.
  - With the network offline, an error message appears.
- Keyboard-only use works, and the screen-reader live region announces results.
- `git grep -i "api[_-]key"` finds no secrets.

## Open questions
1. Is Open-Meteo acceptable, or is another provider preferred?
2. Is current weather enough, or is a multi-day forecast needed?
3. Should units be °C, °F, or switchable?
4. Is plain HTML/JS fine, or is a specific framework required?
5. Is there a deployment target (for example GitHub Pages)?
6. Should the page handle multiple matching cities, or just use the top match?
