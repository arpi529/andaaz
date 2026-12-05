import { useEffect } from 'react';
import { useScan } from '../context/ScanContext';
import { useLanguage } from '../context/LanguageContext';
import AppHeader from '../components/AppHeader';
import WeatherStrip from '../components/WeatherStrip';
import AudioNote from '../components/AudioNote';
import { navigate } from '../router';
import { ROUTES } from '../constants';

export default function ReportPage() {
  const scan = useScan();
  const { language, t } = useLanguage();

  useEffect(() => {
    if (!scan.report) navigate(ROUTES.dashboard);
  }, [scan.report]);

  if (!scan.report) return null;
  const name = t.firstNameFallback;
  const date = new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  const newCheck = () => {
    scan.clearPhotosAndReport();
    navigate(ROUTES.dashboard);
  };

  return (
    <main className="page report-page">
      <AppHeader />
      <section className="document-sheet" aria-labelledby="report-title">
        <div className="report-topline">
          <p className="report-kicker">{t.reportKicker}</p>
          <span className="report-date">{t.reportDate}: {date}</span>
        </div>
        <h1 id="report-title">{t.reportTitle}</h1>
        <p className="report-owner">{name}</p>
        <WeatherStrip weather={scan.weather} />
        <section className="report-copy" aria-labelledby="report-advice-title">
          <h2 id="report-advice-title">{t.reportBodyHeading}</h2>
          <p className="report-text">{scan.report}</p>
        </section>
        {scan.reportLanguage !== language && (
          <p className="language-note" role="status">
            {scan.reportLanguage === 'hi' ? t.reportRemainsHindi : t.reportRemainsEnglish}
          </p>
        )}
        <p className="safety-note">{t.safety}</p>
      </section>
      <AudioNote report={scan.report} language={scan.reportLanguage} />
      <div className="report-actions">
        <button type="button" className="secondary-button print-button" onClick={() => window.print()}>{t.savePdf}</button>
        <button type="button" className="primary-button" onClick={newCheck}>{t.newCheck}</button>
      </div>
    </main>
  );
}
