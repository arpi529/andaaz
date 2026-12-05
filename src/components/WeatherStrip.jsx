import { useLanguage } from '../context/LanguageContext';

export default function WeatherStrip({ weather }) {
  const { language, t } = useLanguage();
  if (!weather) return null;
  return (
    <section className="weather-strip" aria-label={t.weather}>
      <div>
        <strong>{t.temperature}</strong>
        <span>{weather.temperature}°C</span>
      </div>
      <div>
        <strong>{t.humidity}</strong>
        <span>{weather.humidity}%</span>
      </div>
      {weather.forecast?.map((day) => (
        <div key={day.date}>
          <strong>{formatDate(day.date, language)}</strong>
          <span>{t.rain} {day.rain ?? 0} {t.rainUnit}</span>
        </div>
      ))}
    </section>
  );
}

function formatDate(date, language) {
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' })
    .format(new Date(`${date}T00:00:00`));
}
