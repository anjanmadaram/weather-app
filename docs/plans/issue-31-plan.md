# Plan for issue #31: Step 2: Types and service

● List directory . 5 files found

 / Search "{package.json,tsconfig*.json,vite.config.*,vitest.config.*,src/**/*,.env*,R… 1 file found

 MD Read README.md 105 lines read

 / Search "{docs,scripts,.github}/**/*" 15 files found

 MD Read docs/plans/issue-28-plan.md 102 lines read

# Plan for issue #31: Step 2 – Types and service

## Summary
Implement the typed Open-Meteo data layer for parent issue #28. The scope is `src/types.ts`, `src/services/weather.ts` and `src/services/weatherCodes.ts`. The repo has no app code yet, so Step 1 (scaffold) must land first. This step adds no UI, hook or tests. Those belong to steps 3–5, though the service should be easy to unit-test.

## Assumptions
- Step 1 provides `package.json`, `tsconfig.json` (strict) and Vite. Nothing has been verified, because `src/` doesn't exist.
- Open-Meteo needs no API key. Units are fixed at °C and km/h.
- Only `results[0]` is used. `forecast_days=5` includes today.
- The types contract is the one in the parent plan: `{location:{name,region,country,lat,lon}, current:{tempC,feelsLikeC,humidity,windKph,code}, daily:[{date,maxC,minC,precipPct,code}]}`.
- The `validation`, `not-found`, `network`, `http` and `timeout` error kinds are exactly as the issue specifies.
- Region and country may be missing from geocoding results, so they are optional or nullable.
- Runtime validation is hand-written type guards. No dependency such as zod is added, because none is established.

## Ordered steps
1. **`src/types.ts`** (Weather Coder)
   - Export `Location`, `CurrentWeather`, `DailyForecast` and `WeatherReport`, following the contract above.
   - Export `WeatherErrorKind = 'validation' | 'not-found' | 'network' | 'http' | 'timeout'`.
   - Export `WeatherError extends Error`, with `kind`, an optional `status` for `http`, and a safe user-facing message.
   - Make `precipPct` `number | null`.
2. **`src/services/weatherCodes.ts`** (Weather Coder)
   - Export `describeWeatherCode(code): { label; icon }`.
   - Cover the WMO codes Open-Meteo returns: 0, 1–3, 45/48, 51–57, 61–67, 71–77, 80–82, 85–86 and 95–99.
   - Unknown codes get a fallback ("Unknown"). The icon is a string or emoji, and the UI controls its accessible name.
3. **`src/services/weather.ts`** (Weather Coder)
   - Put the endpoints and the timeout in constants.
   - Add `normalizeCity(input)`. It trims the input, rejects an empty string, and caps the length (for example 100 characters). Decide whether to reject or truncate over-long input; reject is the safer default.
   - Add `geocodeCity(city, signal?)`.
     - Call `/v1/search` with `name` and `count=1`, building the URL with `URLSearchParams`.
     - Use `results[0]` or throw `not-found`. Open-Meteo omits `results` when nothing matches.
     - Validate the lat/lon and name fields.
   - Add `getWeather(location | {lat, lon}, signal?)`.
     - Call `/v1/forecast` with the issue's `current`, `daily`, `forecast_days=5`, `timezone=auto`, `temperature_unit=celsius` and `wind_speed_unit=kmh` parameters.
     - Map the response to `WeatherReport`.
   - Add a shared `fetchJson` helper.
     - It creates an `AbortController` with a timeout.
     - It links any caller-supplied signal, so the hook in step 3 can cancel. A caller abort is rethrown as an abort and is not mapped to `timeout`.
     - Failure mapping:
       - A timeout abort becomes `timeout`.
       - A fetch rejection becomes `network`.
       - `!res.ok` becomes `http`.
       - A JSON parse failure or a shape mismatch becomes `http` or a malformed-response error. Pick one (open question below).
     - It clears the timer in `finally`.
   - Validate the shape at runtime.
     - `daily` arrays must be equal in length and there must be 5 entries.
     - Numbers must be finite. `precipitation_probability_max` may be null.
   - Don't log URLs or user input.

## Dependencies and parallel work
- Depends on Step 1 (scaffold and TS config).
- Do `types.ts` first. `weatherCodes.ts` and `weather.ts` can then proceed in parallel, since `weather.ts` only imports the `describeWeatherCode` signature.
- Step 3 (hook) and Step 4 (UI) consume these exports. Freeze the export names and signatures early.
- Step 5 adds the service tests.

## API and configuration requirements
- No secrets or environment variables are needed.
- Endpoints are constants:
  - `https://geocoding-api.open-meteo.com/v1/search`
  - `https://api.open-meteo.com/v1/forecast`
- Attribution goes in the README (step 6). The free tier is non-commercial, so check the current terms.

## Risks and edge cases
- Input: empty, whitespace-only, very long, non-ASCII and special characters. `URLSearchParams` handles the encoding.
- Geocoding returns no `results` key for unknown cities.
- Ambiguous names: the first match is used, so the location must carry region and country.
- Null precipitation probability.
- Daily dates are location-local strings (`YYYY-MM-DD`). Keep them as strings, and don't convert with `new Date()`.
- A caller abort and a timeout abort must be distinguished.
- HTTP 429 and 5xx responses map to `http`, with a generic message.
- Offline use or CORS failure maps to `network`.
- Error messages must not leak URLs.
- A stale response must not be committed. The service only passes the signal through, and the hook enforces this.

## Validation commands
- `npm run typecheck` gives no errors.
- `npm run lint` gives no errors.
- `npm run build` succeeds.
- `npm test -- --run` passes once step 5 lands. Until then, a quick manual check: `npx tsx -e` calling `geocodeCity('London')` and `getWeather`, expecting 5 daily entries with °C and km/h values.
- `git grep -iE "api[_-]?key|secret" -- src` finds nothing.

## Open questions
- Maximum city length: is 100 characters acceptable?
- Should over-long input be rejected with `validation` or truncated? The plan defaults to reject.
- Should a malformed payload use `http` (as the issue's five kinds imply) or a sixth kind? The plan assumes `http` with no status, and adds no new kind.
- Should the timeout be 8–10 seconds? The plan assumes 10 s.
- Should the weather icon be an emoji or an SVG name? The plan assumes a string key or emoji, with the UI deciding how to render it.
