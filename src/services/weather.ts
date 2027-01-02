/**
 * Weather service for fetching weather data from Open-Meteo API.
 * Handles geocoding, weather forecasts, and error handling.
 */

import { CurrentWeather, DailyForecast, Location, WeatherError, WeatherReport } from '../types';
import { describeWeatherCode } from './weatherCodes';

// API endpoints
const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

// Configuration
const REQUEST_TIMEOUT_MS = 10000;
const MAX_CITY_LENGTH = 100;

/**
 * Normalize and validate city name input.
 * Trims whitespace and enforces maximum length.
 */
export function normalizeCity(input: string): string {
  const trimmed = input.trim();

  if (trimmed.length === 0) {
    throw new WeatherError('validation', 'City name cannot be empty');
  }

  if (trimmed.length > MAX_CITY_LENGTH) {
    throw new WeatherError(
      'validation',
      `City name must be ${MAX_CITY_LENGTH} characters or fewer`,
    );
  }

  return trimmed;
}

/**
 * Fetch and parse JSON with timeout and error handling.
 * Links caller-supplied AbortSignal for cancellation.
 */
async function fetchJson(
  url: string,
  signal?: AbortSignal,
): Promise<Record<string, unknown>> {
  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  try {
    // Link caller abort signal if provided
    if (signal) {
      signal.addEventListener('abort', () => controller.abort());
    }

    // Set up timeout
    timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const response = await fetch(url, { signal: controller.signal });

    // Clear timeout on successful response
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new WeatherError('http', `HTTP ${response.status}`, response.status);
    }

    return (await response.json()) as Record<string, unknown>;
  } catch (error) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    // Handle abort (either timeout or caller abort)
    if (error instanceof DOMException && error.name === 'AbortError') {
      // Check if it was due to timeout or caller abort
      if (controller.signal.aborted && !signal?.aborted) {
        throw new WeatherError('timeout', 'Request timed out');
      }
      // Otherwise, it was caller abort - rethrow as-is
      throw error;
    }

    // Handle fetch errors
    if (error instanceof TypeError) {
      throw new WeatherError('network', 'Network error');
    }

    // Re-throw WeatherError
    if (error instanceof WeatherError) {
      throw error;
    }

    throw new WeatherError('http', 'Failed to fetch weather data');
  }
}

/**
 * Geocode a city name to coordinates and location info.
 * Returns the first match from Open-Meteo geocoding API.
 */
export async function geocodeCity(city: string, signal?: AbortSignal): Promise<Location> {
  const normalized = normalizeCity(city);

  const params = new URLSearchParams({
    name: normalized,
    count: '1',
  });

  const url = `${GEOCODING_ENDPOINT}?${params}`;

  try {
    const data = await fetchJson(url, signal);

    const results = data.results as unknown[];
    if (!results || results.length === 0) {
      throw new WeatherError('not-found', `No location found for "${normalized}"`);
    }

    const result = results[0] as Record<string, unknown>;

    // Validate required fields
    if (typeof result.name !== 'string') {
      throw new WeatherError('http', 'Invalid geocoding response');
    }

    if (typeof result.latitude !== 'number' || typeof result.longitude !== 'number') {
      throw new WeatherError('http', 'Invalid coordinates in geocoding response');
    }

    if (!Number.isFinite(result.latitude) || !Number.isFinite(result.longitude)) {
      throw new WeatherError('http', 'Invalid coordinates in geocoding response');
    }

    return {
      name: result.name,
      region: result.admin1 ? String(result.admin1) : null,
      country: result.country ? String(result.country) : null,
      lat: result.latitude,
      lon: result.longitude,
    };
  } catch (error) {
    if (error instanceof WeatherError) {
      throw error;
    }
    throw new WeatherError('http', 'Failed to geocode location');
  }
}

/**
 * Fetch weather forecast for a location.
 * Returns current conditions and 5-day forecast.
 */
export async function getWeather(
  location: Location | { lat: number; lon: number },
  signal?: AbortSignal,
): Promise<WeatherReport> {
  const lat = location.lat;
  const lon = location.lon;

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new WeatherError('validation', 'Invalid coordinates');
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: '5',
    timezone: 'auto',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
  });

  const url = `${FORECAST_ENDPOINT}?${params}`;

  try {
    const data = await fetchJson(url, signal);

    // Validate current weather
    const current = data.current as Record<string, unknown>;
    if (!current) {
      throw new WeatherError('http', 'Missing current weather data');
    }

    const currentWeather: CurrentWeather = {
      tempC: validateNumber(current.temperature_2m, 'current temperature'),
      feelsLikeC: validateNumber(current.apparent_temperature, 'feels like temperature'),
      humidity: validateNumber(current.relative_humidity_2m, 'humidity'),
      windKph: validateNumber(current.wind_speed_10m, 'wind speed'),
      code: validateNumber(current.weather_code, 'weather code'),
    };

    // Validate daily forecast
    const daily = data.daily as Record<string, unknown>;
    if (!daily) {
      throw new WeatherError('http', 'Missing daily forecast data');
    }

    const dates = daily.time as unknown[];
    const codes = daily.weather_code as unknown[];
    const maxTemps = daily.temperature_2m_max as unknown[];
    const minTemps = daily.temperature_2m_min as unknown[];
    const precipPcts = daily.precipitation_probability_max as unknown[];

    if (!Array.isArray(dates) || !Array.isArray(codes)) {
      throw new WeatherError('http', 'Invalid forecast format');
    }

    if (dates.length !== 5 || codes.length !== 5) {
      throw new WeatherError('http', 'Expected 5 days of forecast data');
    }

    const dailyForecasts: DailyForecast[] = [];
    for (let i = 0; i < 5; i++) {
      const date = dates[i];
      if (typeof date !== 'string') {
        throw new WeatherError('http', 'Invalid forecast date');
      }

      dailyForecasts.push({
        date,
        maxC: validateNumber(maxTemps?.[i], `day ${i} max temperature`),
        minC: validateNumber(minTemps?.[i], `day ${i} min temperature`),
        precipPct: validateNullableNumber(precipPcts?.[i], `day ${i} precipitation`),
        code: validateNumber(codes[i], `day ${i} weather code`),
      });
    }

    return {
      location: 'name' in location ? location : { name: 'Unknown', lat, lon },
      current: currentWeather,
      daily: dailyForecasts,
    };
  } catch (error) {
    if (error instanceof WeatherError) {
      throw error;
    }
    throw new WeatherError('http', 'Failed to fetch weather forecast');
  }
}

/**
 * Validate that a value is a finite number.
 */
function validateNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new WeatherError('http', `Invalid or missing ${field}`);
  }
  return value;
}

/**
 * Validate that a value is a finite number or null.
 */
function validateNullableNumber(value: unknown, field: string): number | null {
  if (value === null) {
    return null;
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new WeatherError('http', `Invalid or missing ${field}`);
  }
  return value;
}
