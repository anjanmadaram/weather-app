# Plan for issue #30: Step 1: Scaffold

● List directory . 5 files found

 MD Read README.md 105 lines read

 / Search "{.github,docs,scripts}/**" 15 files found

 MD Read docs/plans/issue-28-plan.md 102 lines read

# Implementation Plan: Issue #30 – Step 1: Scaffold

## Summary
The repo has no app code, only agent workflows, docs and scripts. This step adds a minimal React + TypeScript + Vite scaffold, as set by the approved parent plan `docs/plans/issue-28-plan.md`. It adds no weather logic. Later steps (types and service, hook, UI, tests, docs) build on it.

## Assumptions
- The stack is React + TypeScript + Vite, with Vitest and React Testing Library for tests. This comes from the parent plan.
- Package manager is npm, because the parent plan's validation uses `npm ci`. Commit `package-lock.json`. The issue doesn't list it, but `npm ci` needs it.
- The repo has no existing Node tooling, so the versions below are choices for the Coder to confirm against current docs:
  - Node version in `.nvmrc`: an active LTS.
  - ESLint: flat config with `typescript-eslint` and the React hooks plugin.
- `src/main.tsx` needs a root component to render. Step 4 owns `src/App.tsx`. Use a temporary placeholder so `build` and `typecheck` pass. Step 4 replaces it.

## Ordered steps (all Weather Coder)
1. **`package.json`**
   - Set `"type": "module"` and `"private": true`.
   - Dependencies: `react`, `react-dom`.
   - Dev dependencies: `typescript`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`.
   - Scripts:
     - `dev`: `vite`
     - `build`: `tsc --noEmit && vite build`
     - `test`: `vitest`. `npm test -- --run` is the CI form.
     - `lint`: `eslint .`
     - `typecheck`: `tsc --noEmit`
   - Add `preview` as `vite preview`, since the parent validation uses it.
   - Add an `engines` field matching `.nvmrc`.
2. **`tsconfig.json`**
   - Use strict mode, `jsx: react-jsx`, `moduleResolution: bundler`, `noEmit`, and `types: ["vite/client"]`.
   - Include `src` and `vite.config.ts`.
3. **`vite.config.ts`**
   - Add the React plugin.
   - Set `base` from an env var such as `process.env.VITE_BASE_PATH ?? '/'`. The Pages step can set it later.
   - Use `defineConfig` from `vitest/config`, and leave the `test` block (jsdom) for step 5.
4. **`index.html`**
   - Add `lang="en"`, charset, a viewport meta tag, a title, `<div id="root">`, and `<script type="module" src="/src/main.tsx">`.
   - Use a relative or base-aware asset path. Don't hardcode `/`.
5. **`src/main.tsx`**
   - Render into `#root` with `StrictMode`.
   - Throw a clear error if the root element is missing.
   - Render a minimal placeholder component, which step 4 replaces.
6. **`.gitignore`**
   - Ignore `node_modules`, `dist`, `*.local`, `.env*` (keep any `.env.example`), coverage, logs and editor files.
7. **`.nvmrc`**
   - A single Node major version.
   - Keep it consistent with `engines`.

Add `eslint.config.js` and `package-lock.json` as necessary supporting files. The issue's file list doesn't name them, but `lint` and `npm ci` need them. Remember that the plan-listed files are the only ones the issue names.

## Dependencies and parallel work
- This step blocks steps 2–6.
- Within the step, `package.json`, `tsconfig.json` and `vite.config.ts` should be done together, and `package-lock.json` comes last.
- `.gitignore`, `.nvmrc` and `index.html` are independent and can be done in parallel.
- `eslint.config.js` only needs the dependency list.

## API and configuration requirements
- No weather API, secrets or required env vars for this step.
- Optional env var: `VITE_BASE_PATH`, with no secret value and default `/`.
- `.gitignore` must keep any `.env*` files out of source control.
- `COPILOT_GITHUB_TOKEN` is only for the agent workflows.

## Risks and edge cases
- `lint` fails if no ESLint config exists. `test` fails with "no test files" under `vitest --run` unless `--passWithNoTests` is set or a placeholder test exists. Decide this up front, because step 5 adds the real tests.
- `tsc` errors if `src/` has no valid files, or if `main.tsx` imports a missing `App`. Use the placeholder.
- Version mismatches between Vite, Vitest and the React plugin. Pin compatible majors.
- A `base` without a leading and trailing slash can break Pages assets. Normalize the value or document the format.
- Committing `node_modules` or `dist`, or the `.nvmrc` not matching `engines`.
- Adding CI would go beyond the issue, so don't add a workflow. The existing workflows expect the scripts to exist.

## Validation commands
- `npm ci` installs cleanly.
- `npm run typecheck` exits 0.
- `npm run lint` exits 0.
- `npm test -- --run` exits 0 (with the no-tests decision above).
- `npm run build` creates `dist/index.html` with correctly prefixed assets.
- `VITE_BASE_PATH=/weather-app/ npm run build` gives asset URLs that start with `/weather-app/`.
- `npm run dev` serves the placeholder page, and `curl` on the dev URL returns 200.
- `git status --short` shows no `node_modules` or `dist`.

## Open questions
None blocking. Optional items for the Coder to choose:
- Whether to add a placeholder test or use `--passWithNoTests`.
- Which Node LTS version to pin.
- Whether the base env var should be named `VITE_BASE_PATH` or `BASE_PATH`.

<!-- Validation triggered -->
