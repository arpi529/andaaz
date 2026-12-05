import { useEffect } from 'react';
import { useScan } from '../context/ScanContext';
import AppHeader from '../components/AppHeader';
import WeatherStrip from '../components/WeatherStrip';
import AudioNote from '../components/AudioNote';
import { navigate } from '../router';
import { ROUTES, TEXT } from '../constants';

export default function ReportPage() {
  const scan = useScan();

  useEffect(() => {
    if (!scan.report) navigate(ROUTES.dashboard);
  }, [scan.report]);

  if (!scan.report) return null;
  const name = TEXT.firstNameFallback;
  const date = new Intl.DateTimeFormat('hi-IN', {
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
          <p className="report-kicker">{TEXT.reportKicker}</p>
          <span className="report-date">{TEXT.reportDate}: {date}</span>
        </div>
        <h1 id="report-title">{TEXT.reportTitle}</h1>
        <p className="report-owner">{name}</p>
        <WeatherStrip weather={scan.weather} />
        <section className="report-copy" aria-labelledby="report-advice-title">
          <h2 id="report-advice-title">{TEXT.reportBodyHeading}</h2>
          <p className="report-text">{scan.report}</p>
        </section>
        <p className="safety-note">{TEXT.safety}</p>
      </section>
      <AudioNote report={scan.report} />
      <div className="report-actions">
        <button type="button" className="secondary-button print-button" onClick={() => window.print()}>{TEXT.savePdf}</button>
        <button type="button" className="primary-button" onClick={newCheck}>{TEXT.newCheck}</button>
      </div>
    </main>
  );
}
