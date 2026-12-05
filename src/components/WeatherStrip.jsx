import { TEXT } from '../constants';

export default function WeatherStrip({ weather }) {
  if (!weather) return null;
  return (
    <section className="weather-strip" aria-label="मौसम">
      <div>
        <strong>{TEXT.temperature}</strong>
        <span>{weather.temperature}°C</span>
      </div>
      <div>
        <strong>{TEXT.humidity}</strong>
        <span>{weather.humidity}%</span>
      </div>
      {weather.forecast?.map((day) => (
        <div key={day.date}>
          <strong>{formatDate(day.date)}</strong>
          <span>{TEXT.rain} {day.rain ?? 0} मि.मी.</span>
        </div>
      ))}
    </section>
  );
}

function formatDate(date) {
  return new Intl.DateTimeFormat('hi-IN', { day: 'numeric', month: 'short' })
    .format(new Date(`${date}T00:00:00`));
}
