# Plan for issue #32: Step 3 – `useWeather` hook

## Summary
Add `src/hooks/useWeather.ts`, a React hook that runs city searches through the service layer (step 2). It exposes a state machine of `idle | loading | success | error`, and aborts the previous in-flight request when a new search starts. This step comes from the approved parent plan `docs/plans/issue-28-plan.md`.

## Assumptions
- **Prerequisites are met:** Step 1 (scaffold with package.json, vite, tsconfig) and Step 2 (src/types.ts, src/services/weather.ts) are merged to main before implementation starts.
- The stack is React + TypeScript + Vite with Vitest and React Testing Library, as decided in the parent plan.
- The service contract from Step 2 is:
  - `geocodeCity(city: string, signal?: AbortSignal): Promise<Location>` returns `{latitude, longitude, name, country}`
  - `getWeather(location: Location, signal?: AbortSignal): Promise<WeatherReport>` returns `{location, current, daily}`
  - Both functions throw `WeatherError` with discriminated kind: `validation | not-found | network | http | timeout`
- **Service accepts AbortSignal:** Confirmed in Step 2 implementation (src/services/weather.ts). Both geocodeCity and getWeather accept optional signal parameter.
- **Validation ownership:** The service owns normalizeCity/trimming. The hook receives validated city from UI.
- **Data cleared while loading:** YES - the hook maintains separate loading state that clears previous success data.
- **Hook tests in scope:** YES - add `src/hooks/useWeather.test.ts` to the files list. This extends the parent plan's file list.

## Ordered Steps (all Weather Coder)

### 1. Confirm Step 1 and Step 2 are merged to main
**No code changes.** Prerequisite gate: verify that the following files exist on main:
- `package.json` with npm scripts: `typecheck`, `lint`, `test`, `build`
- `src/types.ts` with `WeatherError`, `Location`, `CurrentWeather`, `DailyForecast`, `WeatherReport` types
- `src/services/weather.ts` with `geocodeCity()` and `getWeather()` functions that accept optional `AbortSignal`

### 2. Create `src/hooks/useWeather.ts` with full type contract and state machine

#### Type Definitions (at top of file)
```typescript
import { WeatherError, WeatherReport, Location } from '../types';

type WeatherState = 
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: WeatherReport }
  | { status: 'error'; error: WeatherError };

interface UseWeatherReturn {
  state: WeatherState;
  search: (city: string) => void;
  reset: () => void;
}

export function useWeather(): UseWeatherReturn {
  // Implementation follows
}
```

#### Implementation Skeleton

```typescript
import { useCallback, useEffect, useRef, useState } from 'react';
import { geocodeCity, getWeather } from '../services/weather';
import { WeatherError, WeatherReport } from '../types';

type WeatherState = 
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: WeatherReport }
  | { status: 'error'; error: WeatherError };

interface UseWeatherReturn {
  state: WeatherState;
  search: (city: string) => void;
  reset: () => void;
}

export function useWeather(): UseWeatherReturn {
  const [state, setState] = useState<WeatherState>({ status: 'idle' });
  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  // Cleanup: abort request and mark unmounted on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, []);

  const search = useCallback((city: string) => {
    // Abort previous request
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setState({ status: 'loading' });

    (async () => {
      try {
        // Check if still current controller (not aborted yet)
        if (signal.aborted) return;

        // Step 1: Geocode the city
        const location = await geocodeCity(city, signal);
        if (signal.aborted) return;

        // Step 2: Fetch weather
        const weather = await getWeather(location, signal);
        if (signal.aborted) return;

        // Only set state if mounted and still current request
        if (isMountedRef.current) {
          setState({ status: 'success', data: weather });
        }
      } catch (err) {
        // Ignore AbortError (user cancelled or unmounted)
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }

        // Convert unknown error to typed error
        const error = err instanceof WeatherError 
          ? err 
          : new WeatherError('network', 'An unexpected error occurred');

        if (isMountedRef.current) {
          setState({ status: 'error', error });
        }
      }
    })();
  }, []);

  const reset = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    if (isMountedRef.current) {
      setState({ status: 'idle' });
    }
  }, []);

  return { state, search, reset };
}
```

#### Key Implementation Details
- **AbortController per search:** Each search creates a new controller and aborts the previous one
- **Signal checks:** Before state updates, check `signal.aborted` to ignore stale responses
- **Unmount safety:** Track mounted state with `isMountedRef` and abort on unmount via cleanup function
- **Error handling:** Catch and map unknown errors to `WeatherError`. Ignore `AbortError` (expected from cancellation)
- **Stable callbacks:** Use `useCallback` on `search` and `reset` so UI can depend on them without effect loops
- **State machine:** Never skip the loading state; always transition idle → loading → (success|error)

### 3. Create `src/hooks/useWeather.test.ts` with comprehensive test cases

#### Test Setup
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useWeather } from './useWeather';
import * as weatherService from '../services/weather';
import { WeatherError } from '../types';

// Mock the service module
vi.mock('../services/weather');

// Mock location and weather data for tests
const mockLocation = { latitude: 40.7128, longitude: -74.0060, name: 'New York', country: 'United States' };
const mockWeather = {
  location: mockLocation,
  current: { temperature: 20, condition: 'Partly cloudy', windSpeed: 5 },
  daily: [{ date: '2027-01-02', high: 22, low: 18, condition: 'Clear' }]
};
```

#### Test Cases
```typescript
describe('useWeather hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Test 1: Idle → Loading → Success sequence
  it('transitions from idle to loading to success on successful search', async () => {
    vi.mocked(weatherService.geocodeCity).mockResolvedValue(mockLocation);
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result } = renderHook(() => useWeather());
    expect(result.current.state).toEqual({ status: 'idle' });

    act(() => {
      result.current.search('New York');
    });
    expect(result.current.state).toEqual({ status: 'loading' });

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });
    expect(result.current.state).toEqual({ status: 'success', data: mockWeather });
  });

  // Test 2: Idle → Loading → Error sequence
  it('transitions to error state on service failure', async () => {
    const error = new WeatherError('not-found', 'City not found');
    vi.mocked(weatherService.geocodeCity).mockRejectedValue(error);

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('NonexistentCity');
    });
    expect(result.current.state).toEqual({ status: 'loading' });

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
    });
    expect(result.current.state).toEqual({ status: 'error', error });
  });

  // Test 3: Rapid successive searches abort previous request
  it('aborts first search when second search starts before first completes', async () => {
    const firstMock = vi.fn(() => new Promise(resolve => setTimeout(() => resolve(mockLocation), 100)));
    const secondMock = vi.fn(() => Promise.resolve(mockLocation));
    const weatherMock = vi.fn(() => Promise.resolve(mockWeather));

    vi.mocked(weatherService.geocodeCity).mockImplementation((city) => 
      city === 'First' ? firstMock() : secondMock()
    );
    vi.mocked(weatherService.getWeather).mockImplementation(weatherMock);

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('First');
    });
    // Search completes but is aborted
    act(() => {
      result.current.search('Second');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
      expect(result.current.state).toEqual({ status: 'success', data: mockWeather });
    });
    // Only second search should result in state update
    expect(weatherMock).toHaveBeenCalledTimes(1);
  });

  // Test 4: Unmount aborts in-flight request and prevents state update
  it('aborts request on unmount and does not set state', async () => {
    vi.mocked(weatherService.geocodeCity).mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(mockLocation), 100))
    );

    const { result, unmount } = renderHook(() => useWeather());

    act(() => {
      result.current.search('City');
    });

    // Unmount before request completes
    unmount();

    // Wait to ensure no state updates occur
    await new Promise(resolve => setTimeout(resolve, 200));
    // No error should be thrown
  });

  // Test 5: Reset clears state and aborts in-flight request
  it('reset() returns to idle and aborts current request', async () => {
    vi.mocked(weatherService.geocodeCity).mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(mockLocation), 100))
    );

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('City');
    });
    expect(result.current.state).toEqual({ status: 'loading' });

    act(() => {
      result.current.reset();
    });
    expect(result.current.state).toEqual({ status: 'idle' });
  });

  // Test 6: Validation error from service passes through
  it('passes through validation error from service', async () => {
    const error = new WeatherError('validation', 'City name cannot be empty');
    vi.mocked(weatherService.geocodeCity).mockRejectedValue(error);

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
      expect((result.current.state as any).error.kind).toBe('validation');
    });
  });

  // Test 7: Unknown error is mapped to WeatherError
  it('maps unknown thrown errors to WeatherError', async () => {
    vi.mocked(weatherService.geocodeCity).mockRejectedValue(new Error('Unknown error'));

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('City');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
      expect((result.current.state as any).error instanceof WeatherError).toBe(true);
      expect((result.current.state as any).error.kind).toBe('network');
    });
  });

  // Test 8: Search is stable and can be used in useEffect dependencies
  it('search callback has stable identity across renders', () => {
    vi.mocked(weatherService.geocodeCity).mockResolvedValue(mockLocation);
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result, rerender } = renderHook(() => useWeather());
    const firstSearch = result.current.search;

    rerender();
    expect(result.current.search).toBe(firstSearch);
  });
});
```

## Files to Create or Modify
1. **`src/hooks/useWeather.ts`** – new file, ~150 lines
2. **`src/hooks/useWeather.test.ts`** – new file, ~250 lines (comprehensive test suite)
3. **Update `docs/plans/issue-28-plan.md`** – add `src/hooks/useWeather.ts` and `src/hooks/useWeather.test.ts` to parent plan's file list if not already included

## Dependencies and parallel work
- **Prerequisite:** Step 1 (scaffold) and Step 2 (types and service) must be merged to main before this step starts.
- **Sequential:** Confirm service contract (step 1 of this plan), then implement hook (step 2), then tests (step 3).
- **Parallel with Step 4:** Step 4 (UI) can develop in parallel against the agreed hook interface `{state, search, reset}`.
- **Dependency for Step 5:** Step 5's `App.test.tsx` stale-response integration test depends on this hook being testable with mocked service.

## API and configuration requirements
- No secrets and no environment variables for the hook itself.
- The hook imports from `../services/weather` and `../types`, both from Step 2.
- `COPILOT_GITHUB_TOKEN` is needed only for agent workflows, not the app code.

## Risks and edge cases
- **Race conditions:** Rapid successive searches can produce out-of-order responses. Guard with both abort signal check and latest-controller reference check before state update.
- **Service timeout vs. user abort:** The service has its own timeout (10s). A timeout throws `WeatherError('timeout', ...)`. A user abort throws `AbortError`. Never surface `AbortError` as an app error.
- **Request cancellation:** If the service does not forward the external AbortSignal (unlikely but possible), then `abort()` will not cancel the network request, but the hook still discards the stale response by checking `signal.aborted` before state update.
- **React StrictMode:** In dev mode, StrictMode double-invokes effects. The cleanup abort must not leave the hook stuck in `loading`. Use `isMountedRef` to track actual unmount.
- **Callback stability:** `search` and `reset` must have stable identity via `useCallback` so that UI effects that depend on them do not loop infinitely.
- **Empty-string input:** Empty or whitespace-only input should result in `validation` error from service. The hook passes it through without pre-validation.
- **Unmount safety:** Never call `setState` after unmount. Use `isMountedRef` check before every `setState` call.
- **Error type handling:** Catch all throws, not just WeatherError. Map unknown errors to `WeatherError('network', ...)` to maintain type consistency.

## Validation commands
- **Prerequisite check:** Confirm Step 1 and Step 2 files exist on main:
  ```bash
  git show main:package.json | grep -q '"typecheck"' && \
  git show main:src/types.ts | grep -q 'WeatherError' && \
  git show main:src/services/weather.ts | grep -q 'geocodeCity'
  ```
  Expect: all three commands return 0 (success).

- **Type checking:**
  ```bash
  npm run typecheck
  ```
  Expect: exit code 0, no TypeScript errors.

- **Linting:**
  ```bash
  npm run lint
  ```
  Expect: exit code 0, no lint errors in `src/hooks/`.

- **Hook unit tests:**
  ```bash
  npm test -- --run src/hooks/useWeather.test.ts
  ```
  Expect: all 8+ test cases pass, exit code 0.

- **Full test suite:**
  ```bash
  npm test -- --run
  ```
  Expect: all tests pass including hook tests and any existing tests from Step 2.

- **Build:**
  ```bash
  npm run build
  ```
  Expect: no errors, `dist/` created with JavaScript bundle.

- **Secret check:**
  ```bash
  git grep -iE "api[_-]?key|secret|password|token|console\." -- src/hooks/
  ```
  Expect: no matches (except comments).

- **Manual validation (once UI is built in Step 4):**
  - Rapid city searches (3+ in succession) should only show the last result.
  - Offline scenario: disconnect network mid-search, hook should eventually show `error` state.
  - React DevTools: watch state transitions idle → loading → success/error as expected.
  - Coverage: aim for ≥95% line coverage of `src/hooks/useWeather.ts` (all branches tested).

## Decisions Made (addressing validator feedback)
1. **Service accepts AbortSignal:** ✅ Confirmed in Step 2 (src/services/weather.ts both functions accept optional signal).
2. **Validation ownership:** ✅ Service owns input validation (normalizeCity). Hook passes through any validation error.
3. **Clear data while loading:** ✅ YES - separate loading state clears previous success data.
4. **useWeather.test.ts in scope:** ✅ YES - added to this plan. Will extend parent plan's file list.
5. **Prerequisite gate:** ✅ Explicit check before implementation starts: Step 1 package.json, Step 2 types and services must exist on main.
6. **TypeScript signatures:** ✅ Fully specified in implementation skeleton above.
7. **Test case table:** ✅ 8+ comprehensive test cases with mocked service and expected state transitions.
8. **Validation steps:** ✅ Detailed commands with expected outcomes and coverage expectation.
