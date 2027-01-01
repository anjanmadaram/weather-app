# Plan for issue #33: Step 4: UI and styles

● List directory . 5 files found

 MD Read README.md 105 lines read

 / Search "{docs,scripts,.github}/**" 15 files found

 MD Read docs/plans/issue-28-plan.md 102 lines read

# Plan for issue #33: Step 4 – UI and styles

## Summary
Build the presentational layer for the city weather page: `App`, four components, and one stylesheet. The repo currently has no app code, only agent workflows and docs. The approved parent plan (`docs/plans/issue-28-plan.md`) fixes React + TypeScript + Vite, with Open-Meteo as the provider. This step consumes the `src/types.ts` and `useWeather` contracts and doesn't call the network itself.

## Assumptions
- Steps 1–3 (scaffold, types/service, hook) are merged first. If they aren't, the UI is coded against the contract below and integrated later.
- Types: `{location:{name,region,country,lat,lon}, current:{tempC,feelsLikeC,humidity,windKph,code}, daily:[{date,maxC,minC,precipPct,code}]}`.
- Hook state: `idle | loading | success | error`. Error kinds: `validation | not-found | network | http | timeout`.
- Units are fixed at °C and km/h. The forecast has 5 days, today included.
- Tests belong to Step 5, so this step adds none unless the Designer chooses to.

## Ordered steps (file ownership: Weather Designer)
1. **`src/styles.css`**
   - Define CSS custom properties for colors, spacing and type.
   - Choose text/background pairs with at least 4.5:1 contrast (3:1 for large text and UI borders).
   - Add a `:focus-visible` outline with at least 3:1 contrast.
   - Make the forecast a CSS grid, e.g. `repeat(auto-fit, minmax(~140px, 1fr))`. It must not overflow at 320px.
   - Wrap any transitions or animations, including the loading spinner, in `@media (prefers-reduced-motion: reduce)` so they are disabled or reduced.
2. **`src/components/StatusMessage.tsx`**
   - Props: `variant: 'empty' | 'loading' | 'error'` and `message`.
   - `error` renders `role="alert"`.
   - `loading` and `empty` are plain text, so `aria-live` is not duplicated.
   - Render text through JSX only.
3. **`src/components/SearchForm.tsx`**
   - A `<form>` with a `<label htmlFor>` and an `<input type="search">`. Set `autoComplete="off"`, `maxLength` matching the service cap, and `enterKeyHint="search"`.
   - A `<button type="submit">Search</button>`. Enter submits natively.
   - Disable the button while loading, but keep the input usable.
   - Trim and validate in the service, not here. An optional inline hint is fine.
4. **`src/components/CurrentWeather.tsx`**
   - Show `City, Region, Country` and skip any empty parts.
   - Show the condition label and icon, temperature, feels-like, humidity and wind, each with its unit.
   - Give icons `aria-hidden` and a text label, or an `aria-label`.
5. **`src/components/Forecast.tsx`**
   - A `<ul>` of 5 cards, each an `<li>` with a date, icon/label, max/min and precipitation %.
   - Format dates as location-local. Parse the `YYYY-MM-DD` string without `new Date(string)` timezone shifts, e.g. using UTC or `Intl` with `timeZone: 'UTC'`.
   - Show "–" when `precipPct` is null.
6. **`src/App.tsx`**
   - Wire `useWeather` to `SearchForm`.
   - Render a persistent `<main>` containing the form and a results region with `aria-live="polite"` (and `aria-busy` while loading).
   - Branch on state: idle shows an empty prompt, loading shows a loading message, error shows a `StatusMessage` with `role="alert"` and a friendly message per error kind, and success shows `CurrentWeather` and `Forecast`.
   - Import `./styles.css`. Keep the h1 and heading order sensible, and include the Open-Meteo attribution link if the README step doesn't cover it (coordinate with Step 6).
   - Don't use `dangerouslySetInnerHTML`.

## Dependencies and parallel work
- Steps 1–3 must land first for a full build. Steps 1 and 2 of this plan can start against the agreed contract.
- Inside this step, `styles.css`, `StatusMessage`, `SearchForm`, `CurrentWeather` and `Forecast` can be built in parallel. `App.tsx` comes last because it depends on them and on the hook.
- Step 5 (tests) and Step 8 (QA) depend on this step. Step 6 (docs) can run in parallel.

## API and configuration requirements
- No secrets or env vars are needed. Don't log user input or request URLs in the UI.
- This step makes no API calls. The provider is Open-Meteo, handled in Step 2.

## Risks and edge cases
- Error and loading messages announced twice if `aria-live` and `role="alert"` overlap. Put the alert inside the live region only if tests with a screen reader show no double announcement, otherwise render it as a sibling.
- The live region must exist in the DOM before content changes, or updates aren't announced.
- Long or non-ASCII city and region names can break layout, so use `overflow-wrap`.
- Missing region or country gives stray commas.
- The ambiguous-match case needs the location visible at all times on success.
- A stale result stays visible while a new search loads. Decide whether to clear it, and keep the behavior consistent with the hook's state machine.
- Null precipitation and unknown weather codes must render a fallback.
- Color alone must not convey error status, so add an icon or text prefix.
- The 320px viewport and 200% zoom must not cause horizontal scroll.

## Validation commands
- `npm run typecheck && npm run lint`: no errors.
- `npm run build`: produces `dist/`.
- `npm test -- --run`: passes (once Step 5 exists).
- `git grep -n "dangerouslySetInnerHTML" -- src`: no matches.
- Manual with `npm run preview`:
  - Tab order is label → input → button, and Enter submits.
  - Focus is visible everywhere.
  - Empty, loading, error and success each render distinctly.
  - "London" shows city, region and country plus 5 cards.
  - Screen reader announces results politely and errors assertively.
  - Reduced-motion OS setting stops animations.
  - 320px viewport doesn't scroll horizontally.
  - Run a contrast check, e.g. Lighthouse or axe, with no AA failures.

## Open questions
None blocking. Optional:
- Clear the previous result while loading, or keep it dimmed?
- Should the Open-Meteo attribution live in the UI footer, the README, or both?
