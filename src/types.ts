/**
 * Weather data types for the application.
 * These types represent the data contract for weather information
 * from the Open-Meteo API.
 */

/**
 * Geographic location information from geocoding.
 */
export interface Location {
  name: string;
  region?: string | null;
  country?: string | null;
  lat: number;
  lon: number;
}

/**
 * Current weather conditions at a location.
 */
export interface CurrentWeather {
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKph: number;
  code: number;
}

/**
 * Daily forecast entry for a specific day.
 */
export interface DailyForecast {
  date: string;
  maxC: number;
  minC: number;
  precipPct: number | null;
  code: number;
}

/**
 * Complete weather report for a location.
 * Includes current conditions and a 5-day forecast.
 */
export interface WeatherReport {
  location: Location;
  current: CurrentWeather;
  daily: DailyForecast[];
}

/**
 * Error kinds for weather service operations.
 * These are the specific types of errors that can occur.
 */
export type WeatherErrorKind = 'validation' | 'not-found' | 'network' | 'http' | 'timeout';

/**
 * Weather service error with typed error kind and optional HTTP status.
 */
export class WeatherError extends Error {
  constructor(
    public kind: WeatherErrorKind,
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = 'WeatherError';
  }

  /**
   * User-facing error message that doesn't leak implementation details.
   */
  getUserMessage(): string {
    switch (this.kind) {
      case 'validation':
        return 'Invalid input provided.';
      case 'not-found':
        return 'Location not found.';
      case 'network':
        return 'Network error. Please check your connection.';
      case 'http':
        return 'Server error. Please try again later.';
      case 'timeout':
        return 'Request timed out. Please try again.';
      default: {
        const _exhaustive: never = this.kind;
        return _exhaustive;
      }
    }
  }
}
