/**
 * WMO Weather Code mappings to human-readable labels and icon identifiers.
 * Reference: https://www.open-meteo.com/en/docs
 */

export interface WeatherCodeInfo {
  label: string;
  icon: string;
}

/**
 * Map WMO weather codes to display label and icon.
 * Codes follow the WMO Weather interpretation codes.
 */
export function describeWeatherCode(code: number): WeatherCodeInfo {
  switch (code) {
    // Clear sky
    case 0:
      return { label: 'Clear sky', icon: '☀️' };

    // Mainly clear
    case 1:
      return { label: 'Mainly clear', icon: '🌤️' };

    // Partly cloudy
    case 2:
      return { label: 'Partly cloudy', icon: '⛅' };

    // Overcast
    case 3:
      return { label: 'Overcast', icon: '☁️' };

    // Foggy
    case 45:
    case 48:
      return { label: 'Foggy', icon: '🌫️' };

    // Light drizzle
    case 51:
    case 53:
    case 55:
      return { label: 'Light drizzle', icon: '🌦️' };

    // Moderate to heavy drizzle
    case 56:
    case 57:
      return { label: 'Drizzle', icon: '🌧️' };

    // Light rain
    case 61:
      return { label: 'Slight rain', icon: '🌦️' };

    // Moderate rain
    case 63:
      return { label: 'Moderate rain', icon: '🌧️' };

    // Heavy rain
    case 65:
      return { label: 'Heavy rain', icon: '⛈️' };

    // Freezing rain (light to moderate)
    case 66:
      return { label: 'Freezing rain', icon: '🧊' };

    // Freezing rain (heavy)
    case 67:
      return { label: 'Heavy freezing rain', icon: '🧊' };

    // Light snow
    case 71:
    case 73:
      return { label: 'Light snow', icon: '❄️' };

    // Heavy snow
    case 75:
      return { label: 'Heavy snow', icon: '❄️' };

    // Snow grains
    case 77:
      return { label: 'Snow grains', icon: '❄️' };

    // Rain shower (light to moderate)
    case 80:
    case 81:
      return { label: 'Rain showers', icon: '🌧️' };

    // Rain shower (violent)
    case 82:
      return { label: 'Violent rain showers', icon: '⛈️' };

    // Snow shower (light to moderate)
    case 85:
      return { label: 'Snow showers', icon: '❄️' };

    // Snow shower (heavy)
    case 86:
      return { label: 'Heavy snow showers', icon: '❄️' };

    // Thunderstorm (slight or moderate)
    case 95:
      return { label: 'Thunderstorm', icon: '⛈️' };

    // Thunderstorm with hail (slight or moderate)
    case 96:
      return { label: 'Thunderstorm with hail', icon: '⛈️' };

    // Thunderstorm with hail (heavy)
    case 99:
      return { label: 'Heavy thunderstorm with hail', icon: '⛈️' };

    // Unknown code
    default:
      return { label: 'Unknown', icon: '❓' };
  }
}
