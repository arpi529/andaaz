import { FORECAST_DAYS, WEATHER_TIMEZONE } from '../constants';

export async function fetchWeather(latitude, longitude) {
  const parameters = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,relative_humidity_2m',
    daily: 'precipitation_sum,temperature_2m_max,temperature_2m_min',
    timezone: WEATHER_TIMEZONE,
    forecast_days: String(FORECAST_DAYS)
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${parameters}`);
  if (!response.ok) throw new Error('weather');
  const data = await response.json();
  return {
    temperature: data.current?.temperature_2m,
    humidity: data.current?.relative_humidity_2m,
    forecast: (data.daily?.time || []).map((date, index) => ({
      date,
      rain: data.daily.precipitation_sum[index],
      maximum: data.daily.temperature_2m_max[index],
      minimum: data.daily.temperature_2m_min[index]
    }))
  };
}
