# Plan for issue #3: add plan to implement weather api from scratch

/ Search "AGENTS.md" No matches found

 / Search "**/*test*" No matches found

 / Search "package.json" No matches found

 / Search "**/*.{html,css,js,jsx,ts,tsx,json,yml,yaml}" 2 files found

 / Search "README*" 1 file found

 ● List directory . 4 files found

 MD Read README.md 19 lines read

 YM Read .github/workflows/plan-weather-issue.yml 100 lines read

 YM Read .github/workflows/validate-agents.yml 83 lines read

 MD Read .github/agents/weather-planner.agent.md 29 lines read

 MD Read .github/agents/weather-orchestrator.agent.md 27 lines read

 PY Read scripts/generate_weather_plan.py 99 lines read

 / Search "scripts/*" 1 file found

 / Search ".github/agents/*" 5 files found

 / Search "docs/plans/*" No matches found

 MD Read .github/agents/weather-designer.agent.md 19 lines read

 MD Read .github/agents/weather-coder.agent.md 17 lines read

 MD Read .github/agents/weather-qa.agent.md 18 lines read

 / Search "**/*" in .github 7 files found

## Summary and assumptions

Issue #3 asks for a web page where someone enters a city and checks its weather, using a free weather API. The repository currently has no application code, dependency manifest, tests, or established framework, deployment target, provider, or API contract. The README confirms those choices are still open. Don’t choose them until they’re agreed.

## Ordered implementation steps

1. **Set product and technology decisions.** Confirm whether the page needs current conditions, a forecast, or both; choose the framework, provider, and deployment target. Decide how to handle ambiguous city names and whether users can supply a country or region. **Ownership:** issue discussion with the product owner; Weather Planner documents the resulting decisions.
2. **Scaffold the app.** Create the application structure and minimal run/build setup for the selected framework. **Ownership:** Weather Coder. Exact file paths depend on the framework decision; none exist yet.
3. **Implement weather lookup.** Add a provider adapter, city lookup if required, response validation, and typed or otherwise explicit handling of provider results. Keep provider-specific logic separate from the page. **Ownership:** Weather Coder. Exact paths depend on the scaffold and provider.
4. **Build the city-search experience.** Add the city input, submit interaction, weather display, and accessible loading, empty, invalid-location, and error states. **Ownership:** Weather Designer for UI/design files and Weather Coder for data-flow integration; assign exact paths once the framework is chosen.
5. **Add focused tests and project checks.** Cover input validation, successful lookup, ambiguous or unknown locations, malformed provider responses, network/provider errors, and missing configuration. **Ownership:** Weather QA validates independently; Weather Coder owns test files and test setup.
6. **Document setup.** Update `README.md` with install/run/test instructions, provider attribution or usage constraints, and configuration variable names—never secret values. **Ownership:** Weather Coder.

## Dependencies and parallel work

Step 1 gates the scaffold and all provider/UI implementation. After those decisions, the provider adapter and initial UI design can proceed in parallel if their interface is agreed first. Tests and README setup instructions depend on the chosen framework and configuration. Exact application file ownership should be recorded before implementation, since the current repository provides no app structure to follow.

## API and configuration requirements

Choose a free provider only after comparing its current-weather/forecast coverage, city-resolution behavior, rate limits, attribution requirements, and key requirements. Some free APIs require no key; others do. Define environment-variable or secret names only after choosing the provider and deployment target. Never commit credentials, expose them in client-side bundles when they must remain secret, or include them in logs.

## Risks and edge cases

City names may be ambiguous or unavailable; provider responses may be incomplete or malformed; requests may fail, time out, or be rate-limited. The UI should distinguish invalid input, no matching location, loading, and service/network errors, and should not present stale data as current. Follow the selected provider’s attribution, privacy, and usage limits.

## Validation

No app-specific validation command can be named yet: the repository has no app manifest, tests, or build setup. Once selected, run that framework’s install/check, focused test, lint, and build commands; expect success for valid lookups and explicit, tested behavior for the failure cases above. The existing **Validate agent definitions** workflow checks agent metadata only, not application code.

## Open questions

- Should results show current conditions, a forecast, or both?
- Which framework and deployment target should be used?
- Which free provider meets the required data, attribution, and usage needs?
- Should users enter a country/region to disambiguate cities?
