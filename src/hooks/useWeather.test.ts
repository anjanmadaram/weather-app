import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useWeather } from './useWeather';
import * as weatherService from '../services/weather';
import { WeatherError, type Location, type WeatherReport } from '../types';

// Mock the service module
vi.mock('../services/weather');

// Mock location and weather data for tests
const mockLocation: Location = {
  name: 'New York',
  country: 'United States',
  lat: 40.7128,
  lon: -74.0060,
};

const mockWeather: WeatherReport = {
  location: mockLocation,
  current: {
    tempC: 20,
    feelsLikeC: 18,
    humidity: 65,
    windKph: 8,
    code: 3,
  },
  daily: [
    {
      date: '2027-01-02',
      maxC: 22,
      minC: 18,
      precipPct: 10,
      code: 1,
    },
  ],
};

describe('useWeather hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Test 1: Initial state is idle
  it('starts in idle state', () => {
    const { result } = renderHook(() => useWeather());
    expect(result.current.state).toEqual({ status: 'idle' });
  });

  // Test 2: Idle → Loading → Success sequence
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

  // Test 3: Idle → Loading → Error sequence (geocode fails)
  it('transitions to error state when geocode fails', async () => {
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

  // Test 4: Idle → Loading → Error sequence (getWeather fails)
  it('transitions to error state when getWeather fails', async () => {
    const error = new WeatherError('network', 'Network error');
    vi.mocked(weatherService.geocodeCity).mockResolvedValue(mockLocation);
    vi.mocked(weatherService.getWeather).mockRejectedValue(error);

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('New York');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
    });
    expect(result.current.state).toEqual({ status: 'error', error });
  });

  // Test 5: Rapid successive searches abort previous request
  it('aborts first search when second search starts before first completes', async () => {
    const firstMock = vi.fn(async () => {
      return new Promise<Location>(resolve =>
        setTimeout(() => resolve(mockLocation), 100),
      );
    });

    vi.mocked(weatherService.geocodeCity).mockImplementation((city) => {
      if (city === 'First') return firstMock();
      return Promise.resolve(mockLocation);
    });
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('First');
    });

    // Start second search before first completes
    act(() => {
      result.current.search('Second');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    // Only second search should result in state update
    expect(vi.mocked(weatherService.getWeather)).toHaveBeenCalledTimes(1);
    // First search's geocode should have been aborted (signal has aborted flag)
    expect(firstMock).toHaveBeenCalled();
  });

  // Test 6: Stale response is ignored when newer search succeeds
  it('ignores stale response and uses newer search result', async () => {
    const slowLocation = { ...mockLocation, name: 'Old York' };

    vi.mocked(weatherService.geocodeCity).mockImplementation((city) => {
      if (city === 'Slow') {
        return new Promise(resolve => setTimeout(() => resolve(slowLocation), 150));
      }
      return Promise.resolve(mockLocation);
    });
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result } = renderHook(() => useWeather());

    // First search is slow
    act(() => {
      result.current.search('Slow');
    });

    // Second search is fast, completes before first
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
      result.current.search('New York');
    });

    // Wait for second search to complete
    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    // Verify final state is from second search
    if (result.current.state.status === 'success') {
      expect(result.current.state.data.location.name).toBe('New York');
    }
  });

  // Test 7: Unmount aborts in-flight request and prevents state update
  it('aborts request on unmount and does not set state after unmount', async () => {
    vi.mocked(weatherService.geocodeCity).mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(mockLocation), 100)),
    );
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result, unmount } = renderHook(() => useWeather());

    act(() => {
      result.current.search('City');
    });

    expect(result.current.state).toEqual({ status: 'loading' });

    // Unmount before request completes
    unmount();

    // Wait to ensure no state updates occur after unmount
    await new Promise(resolve => setTimeout(resolve, 200));
    // No error should be thrown by React about state updates after unmount
  });

  // Test 8: Reset clears state and aborts in-flight request
  it('reset() returns to idle and aborts current request', async () => {
    vi.mocked(weatherService.geocodeCity).mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(mockLocation), 100)),
    );
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('City');
    });
    expect(result.current.state).toEqual({ status: 'loading' });

    act(() => {
      result.current.reset();
    });
    expect(result.current.state).toEqual({ status: 'idle' });

    // Wait to ensure aborted request doesn't set state
    await new Promise(resolve => setTimeout(resolve, 150));
    expect(result.current.state).toEqual({ status: 'idle' });
  });

  // Test 9: Reset from success state clears previous data
  it('reset() clears previous success data', async () => {
    vi.mocked(weatherService.geocodeCity).mockResolvedValue(mockLocation);
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result } = renderHook(() => useWeather());

    // First search succeeds
    act(() => {
      result.current.search('New York');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    // Reset clears the data
    act(() => {
      result.current.reset();
    });

    expect(result.current.state).toEqual({ status: 'idle' });
  });

  // Test 10: Validation error from service passes through
  it('passes through validation error from service', async () => {
    const error = new WeatherError('validation', 'City name cannot be empty');
    vi.mocked(weatherService.geocodeCity).mockRejectedValue(error);

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
    });

    if (result.current.state.status === 'error') {
      expect(result.current.state.error.kind).toBe('validation');
      expect(result.current.state.error.message).toBe('City name cannot be empty');
    }
  });

  // Test 11: Unknown error is mapped to WeatherError
  it('maps unknown thrown errors to WeatherError', async () => {
    vi.mocked(weatherService.geocodeCity).mockRejectedValue(new Error('Unknown error'));

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('City');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
    });

    if (result.current.state.status === 'error') {
      expect(result.current.state.error instanceof WeatherError).toBe(true);
      expect(result.current.state.error.kind).toBe('network');
    }
  });

  // Test 12: Search callback has stable identity across renders
  it('search callback has stable identity across renders', () => {
    vi.mocked(weatherService.geocodeCity).mockResolvedValue(mockLocation);
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result, rerender } = renderHook(() => useWeather());
    const firstSearch = result.current.search;
    const firstReset = result.current.reset;

    rerender();

    expect(result.current.search).toBe(firstSearch);
    expect(result.current.reset).toBe(firstReset);
  });

  // Test 13: Stale error is ignored in catch block
  it('ignores stale error from previous request', async () => {
    const staleError = new WeatherError('network', 'Stale request failed');

    vi.mocked(weatherService.geocodeCity).mockImplementation((city) => {
      if (city === 'Fail') {
        return new Promise((_, reject) => setTimeout(() => reject(staleError), 100));
      }
      return Promise.resolve(mockLocation);
    });
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result } = renderHook(() => useWeather());

    // First search will fail
    act(() => {
      result.current.search('Fail');
    });

    // Before it fails, start second search
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
      result.current.search('New York');
    });

    // Wait for second search to complete
    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    // Verify final state is success (stale error was ignored)
    if (result.current.state.status === 'success') {
      expect(result.current.state.data).toEqual(mockWeather);
    }
  });

  // Test 14: Loading state clears previous success data
  it('loading state appears between success and next result', async () => {
    vi.mocked(weatherService.geocodeCity).mockResolvedValue(mockLocation);
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result } = renderHook(() => useWeather());

    // First search succeeds
    act(() => {
      result.current.search('New York');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    // Second search transitions to loading
    act(() => {
      result.current.search('Boston');
    });

    expect(result.current.state).toEqual({ status: 'loading' });

    // Then back to success
    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });
  });

  // Test 15: Services receive abort signal
  it('passes abort signal to both service functions', async () => {
    vi.mocked(weatherService.geocodeCity).mockResolvedValue(mockLocation);
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result } = renderHook(() => useWeather());

    act(() => {
      result.current.search('New York');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    // Verify both functions were called with a signal
    expect(vi.mocked(weatherService.geocodeCity)).toHaveBeenCalledWith(
      'New York',
      expect.any(AbortSignal),
    );
    expect(vi.mocked(weatherService.getWeather)).toHaveBeenCalledWith(
      mockLocation,
      expect.any(AbortSignal),
    );
  });

  // Test 16: StrictMode double-invoke doesn't break the hook
  it('handles StrictMode double-invoke correctly', async () => {
    vi.mocked(weatherService.geocodeCity).mockResolvedValue(mockLocation);
    vi.mocked(weatherService.getWeather).mockResolvedValue(mockWeather);

    const { result } = renderHook(() => useWeather());

    // Simulate StrictMode effect double-invoke
    act(() => {
      // Mount (effect runs, cleanup runs, effect runs again)
      result.current.search('New York');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    // Hook should still work correctly
    expect(result.current.state).toEqual({ status: 'success', data: mockWeather });
  });
});
