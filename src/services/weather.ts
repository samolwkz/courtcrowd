// Talks to Open-Meteo (https://open-meteo.com): free weather data, no API key needed.

export type CurrentWeather = {
  temperatureF: number;
  feelsLikeF: number;
  humidityPercent: number;
  windMph: number;
  precipitationInches: number; // rain/snow in the last 15 minutes or so
  weatherCode: number; // a number describing the sky (see describeWeather below)
  isDay: boolean;
  observedAt: string; // local time of the reading, e.g. "2026-12-14T15:45"
};

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';

// Ask Open-Meteo for the weather right now at a latitude/longitude.
export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<CurrentWeather> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,is_day',
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    precipitation_unit: 'inch',
    timezone: 'auto',
  });

  const response = await fetch(`${BASE_URL}?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Weather service error (${response.status})`);
  }
  const data = await response.json();
  const c = data.current;

  return {
    temperatureF: c.temperature_2m,
    feelsLikeF: c.apparent_temperature,
    humidityPercent: c.relative_humidity_2m,
    windMph: c.wind_speed_10m,
    precipitationInches: c.precipitation,
    weatherCode: c.weather_code,
    isDay: c.is_day === 1,
    observedAt: c.time,
  };
}

// Turn Open-Meteo's weather code (WMO standard) into words and an emoji.
export function describeWeather(code: number, isDay: boolean): { label: string; emoji: string } {
  if (code === 0) return { label: 'Clear', emoji: isDay ? '☀️' : '🌙' };
  if (code === 1) return { label: 'Mostly clear', emoji: isDay ? '🌤️' : '🌙' };
  if (code === 2) return { label: 'Partly cloudy', emoji: '⛅' };
  if (code === 3) return { label: 'Cloudy', emoji: '☁️' };
  if (code === 45 || code === 48) return { label: 'Foggy', emoji: '🌫️' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', emoji: '🌦️' };
  if (code >= 61 && code <= 67) return { label: 'Rain', emoji: '🌧️' };
  if (code >= 71 && code <= 77) return { label: 'Snow', emoji: '🌨️' };
  if (code >= 80 && code <= 82) return { label: 'Rain showers', emoji: '🌦️' };
  if (code === 85 || code === 86) return { label: 'Snow showers', emoji: '🌨️' };
  if (code >= 95) return { label: 'Thunderstorm', emoji: '⛈️' };
  return { label: 'Unknown', emoji: '🌡️' };
}

export type PlayStatus = { level: 'good' | 'caution' | 'bad'; message: string };

// A quick "should I play outside?" note. Indoor courts aren't affected.
export function playStatus(weather: CurrentWeather, indoor: boolean): PlayStatus {
  if (indoor) return { level: 'good', message: "Indoor courts: weather won't affect play." };

  const code = weather.weatherCode;
  if (code >= 95) return { level: 'bad', message: 'Thunderstorms: not safe to play outside.' };
  if ((code >= 51 && code <= 67) || (code >= 71 && code <= 86) || weather.precipitationInches > 0) {
    return { level: 'bad', message: 'Wet weather: courts are likely slippery.' };
  }
  if (weather.windMph >= 15) {
    return { level: 'caution', message: 'Windy: expect the ball to drift.' };
  }
  if (weather.feelsLikeF >= 95) return { level: 'caution', message: 'Very hot: bring extra water.' };
  if (weather.feelsLikeF <= 40) return { level: 'caution', message: 'Cold: dress in layers.' };
  return { level: 'good', message: 'Good conditions to play.' };
}
