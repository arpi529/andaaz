import { useState } from 'react';
import { useScan } from '../context/ScanContext';
import { useLanguage } from '../context/LanguageContext';
import AppHeader from '../components/AppHeader';
import PhotoCapture from '../components/PhotoCapture';
import { navigate } from '../router';
import { ROUTES } from '../constants';
import { fetchWeather } from '../lib/weather';
import { analyzePhotos } from '../lib/api';

export default function DashboardPage() {
  const scan = useScan();
  const { language, t } = useLanguage();
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updatePhoto = (kind, photo, errorType) => {
    if (errorType) setError('imageError');
    else {
      setError('');
      if (kind === 'crop') scan.setCrop(photo);
      else scan.setSoil(photo);
    }
  };

  const proceed = async () => {
    setLoading(true);
    setError('');
    try {
      setStatus('locationLoading');
      const position = await getPosition();
      setStatus('weatherLoading');
      const weather = await fetchWeather(position.coords.latitude, position.coords.longitude);
      setStatus('resizeLoading');
      const cropBase64 = scan.crop?.base64 || null;
      const soilBase64 = scan.soil?.base64 || null;
      setStatus('apiLoading');
      const report = await analyzePhotos({ crop: cropBase64, soil: soilBase64, weather, language });
      scan.setWeather(weather);
      scan.setReport(report);
      scan.setReportLanguage(language);
      navigate(ROUTES.report);
    } catch (failure) {
      setError(getErrorKey(failure));
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="page dashboard-page">
      <AppHeader showPrivacy />
      <main className="dashboard-main">
        <section className="dashboard-intro">
          <p className="eyebrow">{t.dashboardEyebrow}</p>
          <h1>{t.dashboardHeadline}<br /><span>{t.dashboardHeadlineAccent}</span></h1>
          <p>{t.dashboardDescription}</p>
        </section>
        <ol className="workflow-steps" aria-label={t.workflowLabel}>
          <li><span>01</span>{t.workflowPhoto}</li>
          <li><span>02</span>{t.workflowWeather}</li>
          <li><span>03</span>{t.workflowAdvice}</li>
        </ol>
        <div className="capture-grid">
          <PhotoCapture step="01" title={t.cropTitle} photo={scan.crop} onCapture={(photo, errorType) => updatePhoto('crop', photo, errorType)} />
          <PhotoCapture step="02" title={t.soilTitle} photo={scan.soil} onCapture={(photo, errorType) => updatePhoto('soil', photo, errorType)} />
        </div>
        <p className="dashboard-guidance">{t.photoRequirement}</p>
        {loading && <p className="loading-status" role="status"><span className="loader" />{t[status]}</p>}
        {error && <p className="error" role="alert">{t[error]}</p>}
        {error && <button type="button" className="secondary-button retry-button" onClick={proceed}>{t.retry}</button>}
        <button type="button" className="primary-button" disabled={!scan.crop && !scan.soil || loading} onClick={proceed}>{t.proceed}</button>
      </main>
      <footer className="dashboard-footer">{t.appDescription}</footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: getApplicationJsonLd(t, language) }} />
    </div>
  );
}

function getApplicationJsonLd(t, language) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: t.appName,
        description: t.appDescription,
        inLanguage: language
      },
      {
        '@type': 'WebApplication',
        name: t.appName,
        description: t.appDescription,
        inLanguage: language,
        applicationCategory: 'BusinessApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }
      }
    ]
  });
}

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) reject(new Error('location'));
    else navigator.geolocation.getCurrentPosition(resolve, () => reject(new Error('location')), {
      enableHighAccuracy: true,
      timeout: 10000
    });
  });
}

function getErrorKey(error) {
  if (error.message === 'location') return 'locationError';
  if (error.message === 'weather') return 'weatherError';
  if (error.message === 'image') return 'imageError';
  return 'apiError';
}
