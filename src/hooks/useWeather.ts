import { useCallback, useEffect, useRef, useState } from 'react';
import { geocodeCity, getWeather } from '../services/weather';
import { WeatherError, WeatherReport } from '../types';

/**
 * Discriminated union for hook state machine.
 * Transitions: idle → loading → (success | error) → idle/loading
 */
export type WeatherState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: WeatherReport }
  | { status: 'error'; error: WeatherError };

/**
 * Return type for useWeather hook.
 */
export interface UseWeatherReturn {
  state: WeatherState;
  search: (city: string) => void;
  reset: () => void;
}

/**
 * React hook for weather searches with state machine and request cancellation.
 *
 * Features:
 * - State machine: idle → loading → (success | error)
 * - Aborts previous search when new search starts
 * - Ignores stale responses via signal.aborted checks
 * - Prevents state updates after unmount
 * - Maps unknown errors to WeatherError type
 * - Stable search and reset callbacks via useCallback
 *
 * @returns {UseWeatherReturn} state, search function, and reset function
 */
export function useWeather(): UseWeatherReturn {
  const [state, setState] = useState<WeatherState>({ status: 'idle' });
  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  // Cleanup: abort request and mark unmounted on unmount
  useEffect(() => {
    // Ensure mounted flag is true at mount (handles StrictMode double-invoke)
    isMountedRef.current = true;

    return () => {
      // Only set to false on actual unmount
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
        // Check for abort first (signal.aborted or AbortError)
        if (signal.aborted) return;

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
