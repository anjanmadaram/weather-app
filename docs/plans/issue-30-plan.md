# Implementation Plan: Issue #30 – Step 1: Scaffold

## Summary
The repo has no app code, only agent workflows, docs and scripts. This step adds a minimal React + TypeScript + Vite scaffold, as set by the approved parent plan `docs/plans/issue-28-plan.md`. It adds no weather logic. Later steps (types and service, hook, UI, tests, docs) build on it.

## Assumptions
- The stack is React + TypeScript + Vite, with Vitest and React Testing Library for tests. This comes from the parent plan.
- Package manager is npm, because the parent plan's validation uses `npm ci`. Commit `package-lock.json`. The issue doesn't list it, but `npm ci` needs it.
- **Node version:** 20 LTS (pinned in `.nvmrc` and `engines.node`).
- **Package versions:** React 18, TypeScript 5, Vite 5, Vitest 1, jsdom 24. These are compatible majors as of 2024.
- ESLint: flat config with `typescript-eslint` and the React hooks plugin.
- `src/main.tsx` needs a root component to render. Step 4 owns `src/App.tsx`. Use a temporary placeholder so `build` and `typecheck` pass. Step 4 replaces it.
- **No-tests handling:** use `--passWithNoTests` flag in vitest config. Step 5 adds real tests.
- **Base env var name:** `VITE_BASE_PATH` (follows Vite convention for public env vars).

## Ordered steps (all Weather Coder)
1. **`package.json`** – Create with the structure below. Set Node engine to 20 LTS and compatible package versions.
   ```json
   {
     "name": "weather-app",
     "private": true,
     "version": "0.1.0",
     "type": "module",
     "engines": {
       "node": ">=20.0.0"
     },
     "scripts": {
       "dev": "vite",
       "build": "tsc --noEmit && vite build",
       "preview": "vite preview",
       "lint": "eslint .",
       "typecheck": "tsc --noEmit",
       "test": "vitest --run"
     },
     "dependencies": {
       "react": "^18.2.0",
       "react-dom": "^18.2.0"
     },
     "devDependencies": {
       "@eslint/js": "^9.0.0",
       "@testing-library/jest-dom": "^6.1.4",
       "@testing-library/react": "^14.0.0",
       "@types/react": "^18.2.0",
       "@types/react-dom": "^18.2.0",
       "@vitejs/plugin-react": "^4.2.0",
       "@types/node": "^20.0.0",
       "eslint": "^9.0.0",
       "eslint-plugin-react-hooks": "^5.0.0",
       "jsdom": "^24.0.0",
       "typescript": "^5.3.0",
       "typescript-eslint": "^8.0.0",
       "vite": "^5.0.0",
       "vitest": "^1.0.0"
     }
   }
   ```

2. **`tsconfig.json`** – Use strict mode with React JSX, bundler resolution, and Vite+Vitest types. Do NOT include `references` to avoid missing file errors.
   ```json
   {
     "compilerOptions": {
       "target": "ES2020",
       "useDefineForClassFields": true,
       "lib": ["ES2020", "DOM", "DOM.Iterable"],
       "module": "ESNext",
       "skipLibCheck": true,
       "esModuleInterop": true,
       "allowSyntheticDefaultImports": true,
       "strict": true,
       "noEmit": true,
       "jsx": "react-jsx",
       "moduleResolution": "bundler",
       "resolveJsonModule": true,
       "types": ["vite/client", "vitest/globals", "node"],
       "baseUrl": "."
     },
     "include": ["src", "vite.config.ts"]
   }
   ```

3. **`vite.config.ts`** – Configure React plugin, `base` from `VITE_BASE_PATH` env var, and vitest with jsdom, setupFiles, and `passWithNoTests` config key.
   ```typescript
   import { defineConfig } from 'vitest/config';
   import react from '@vitejs/plugin-react';

   export default defineConfig({
     plugins: [react()],
     base: process.env.VITE_BASE_PATH ?? '/',
     server: {
       port: 5173,
     },
     build: {
       outDir: 'dist',
     },
     test: {
       globals: true,
       environment: 'jsdom',
       setupFiles: ['./src/test/setup.ts'],
       passWithNoTests: true,
     },
   });
   ```

4. **`index.html`** – Standard React entry point with proper meta tags and asset path.
   ```html
   <!doctype html>
   <html lang="en">
     <head>
       <meta charset="UTF-8" />
       <meta name="viewport" content="width=device-width, initial-scale=1.0" />
       <title>Weather Forecast App</title>
     </head>
     <body>
       <div id="root"></div>
       <script type="module" src="/src/main.tsx"></script>
     </body>
   </html>
   ```

5. **`src/main.tsx`** – Entry point that renders the placeholder App into root with StrictMode, error handling.
   ```typescript
   import React from 'react';
   import ReactDOM from 'react-dom/client';
   import App from './App';

   const root = document.getElementById('root');
   if (!root) {
     throw new Error('Root element #root not found in index.html');
   }

   ReactDOM.createRoot(root).render(
     <React.StrictMode>
       <App />
     </React.StrictMode>,
   );
   ```

6. **`src/App.tsx`** – Temporary placeholder; Step 4 replaces this with real App.
   ```typescript
   export default function App() {
     return <h1>Weather App – Step 1 Scaffold</h1>;
   }
   ```

7. **`.gitignore`** – Standard ignores for Node, build output, env files, editor configs.
   ```
   node_modules/
   dist/
   *.local
   .env
   .env.local
   .env.*.local
   .DS_Store
   *.log
   .vscode/
   .idea/
   ```

8. **`.nvmrc`** – Pin to Node 20 LTS (matches `engines.node` in package.json).
   ```
   20
   ```

9. **`eslint.config.js`** – Flat config with TypeScript and React hooks plugin. Ignore dist/ to prevent linting generated bundle.
   ```javascript
   import js from '@eslint/js';
   import tsEslint from 'typescript-eslint';
   import reactHooks from 'eslint-plugin-react-hooks';

   export default [
     { ignores: ['dist'] },
     js.configs.recommended,
     ...tsEslint.configs.recommended,
     {
       files: ['src/**/*.{ts,tsx}'],
       plugins: {
         'react-hooks': reactHooks,
       },
       rules: {
         'react-hooks/rules-of-hooks': 'error',
         'react-hooks/exhaustive-deps': 'warn',
       },
     },
   ];
   ```

10. **`src/test/setup.ts`** – Vitest setup file for testing library globals.
    ```typescript
    import '@testing-library/jest-dom';
    ```

`package-lock.json` is generated by `npm ci` and `npm install`; do not edit manually.

## Dependencies and parallel work
- **Step 1 comes first.** It is a prerequisite for steps 2–6 (aligns with parent plan requirement). Once this step is complete, later steps can proceed.
- Within the step, `package.json`, `tsconfig.json` and `vite.config.ts` should be done together, and `package-lock.json` comes last.
- `.gitignore`, `.nvmrc` and `index.html` are independent and can be done in parallel.
- `eslint.config.js` depends only on the dependency list from `package.json` being complete.

## API and configuration requirements
- No weather API, secrets or required env vars for this step.
- Optional env var: `VITE_BASE_PATH`, with no secret value and default `/`.
- `.gitignore` must keep any `.env*` files out of source control.
- `COPILOT_GITHUB_TOKEN` is only for the agent workflows.

## Risks and edge cases
- `lint` fails if no ESLint config exists or if `dist/` is linted. Flat config includes `{ ignores: ['dist'] }` to prevent this post-build.
- `tsc` errors if `src/` has no valid files or if `main.tsx` imports a missing `App`. Use the placeholder `App.tsx` to prevent errors.
- Version mismatches between Vite, Vitest and the React plugin. Pinned compatible majors in Assumptions.
- `typescript-eslint` v8 requires ESLint 9; v7 requires ESLint 8. Do not mix versions.
- `@eslint/js` must be declared in `devDependencies` for flat config to work.
- `VITE_BASE_PATH` without a leading and trailing slash can break GitHub Pages assets. Always validate the format: if used, ensure it is `/` or `/app-name/`.
- `.nvmrc` contains `20` and `engines.node` is `>=20.0.0`. These are compatible (the minor patch is not identical, but the major/minor versions align). Confirm the Node version at runtime with `node --version`.
- Committing `node_modules` or `dist` to source control.
- In the build output (`dist/index.html`), Vite rewrites asset paths using the `base` setting. With default `base: '/'`, assets are at `/assets/...`. With `VITE_BASE_PATH=/weather-app/`, assets are at `/weather-app/assets/...`. Inspect `dist/index.html` after build to confirm.
- `src/test/setup.ts` must exist for Vitest's `setupFiles` to work. Confirm the file is created before running tests.
- Adding CI workflows goes beyond this step. The issue and validation use only npm scripts and the existing workflows expect them to exist.

## Validation commands
- `npm ci` installs cleanly.
- `npm run typecheck` exits 0.
- `npm run lint` exits 0 (lint ignores `dist/`, so post-build lint still passes).
- `npm test -- --run` exits 0 (uses `passWithNoTests` setting; no test files yet).
- `npm run build` creates `dist/index.html` and `dist/assets/` with no errors.
- `npm run build && cat dist/index.html | grep -o 'src="[^"]*"' | head -1` shows assets with no base prefix, e.g., `src="/assets/main-HASH.js"`.
- `VITE_BASE_PATH=/weather-app/ npm run build && cat dist/index.html | grep -o 'src="[^"]*"' | head -1` shows assets with the base prefix, e.g., `src="/weather-app/assets/main-HASH.js"`.
- Start `npm run dev` in the background, then `curl http://localhost:5173/` returns 200 with the placeholder page, then kill the dev server.
- `git status --short` shows no `node_modules` or `dist`.
- `grep -m1 '"node"' package.json` shows `"node": ">=20.0.0"` (or tighter constraint).
- `cat .nvmrc` shows `20` and is compatible with `engines.node >= 20.0.0` in `package.json`.

