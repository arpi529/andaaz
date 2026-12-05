import { useState } from 'react';
import { useScan } from '../context/ScanContext';
import AppHeader from '../components/AppHeader';
import PhotoCapture from '../components/PhotoCapture';
import { navigate } from '../router';
import { ROUTES, TEXT } from '../constants';
import { fetchWeather } from '../lib/weather';
import { analyzePhotos } from '../lib/api';

export default function DashboardPage() {
  const scan = useScan();
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updatePhoto = (kind, photo, errorType) => {
    if (errorType) setError(TEXT.imageError);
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
      setStatus(TEXT.locationLoading);
      const position = await getPosition();
      setStatus(TEXT.weatherLoading);
      const weather = await fetchWeather(position.coords.latitude, position.coords.longitude);
      setStatus(TEXT.resizeLoading);
      const cropBase64 = scan.crop?.base64 || null;
      const soilBase64 = scan.soil?.base64 || null;
      setStatus(TEXT.apiLoading);
      const report = await analyzePhotos({ crop: cropBase64, soil: soilBase64, weather });
      scan.setWeather(weather);
      scan.setReport(report);
      navigate(ROUTES.report);
    } catch (failure) {
      setError(getErrorMessage(failure));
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
          <p className="eyebrow">{TEXT.dashboardEyebrow}</p>
          <h1>{TEXT.dashboardHeadline}<br /><span>{TEXT.dashboardHeadlineAccent}</span></h1>
          <p>{TEXT.dashboardDescription}</p>
        </section>
        <ol className="workflow-steps" aria-label="जाँच की प्रक्रिया">
          <li><span>01</span>{TEXT.workflowPhoto}</li>
          <li><span>02</span>{TEXT.workflowWeather}</li>
          <li><span>03</span>{TEXT.workflowAdvice}</li>
        </ol>
        <div className="capture-grid">
          <PhotoCapture step="01" title={TEXT.cropTitle} photo={scan.crop} onCapture={(photo, errorType) => updatePhoto('crop', photo, errorType)} />
          <PhotoCapture step="02" title={TEXT.soilTitle} photo={scan.soil} onCapture={(photo, errorType) => updatePhoto('soil', photo, errorType)} />
        </div>
        <p className="dashboard-guidance">{TEXT.photoRequirement}</p>
        {loading && <p className="loading-status" role="status"><span className="loader" />{status}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {error && <button type="button" className="secondary-button retry-button" onClick={proceed}>{TEXT.retry}</button>}
        <button type="button" className="primary-button" disabled={!scan.crop && !scan.soil || loading} onClick={proceed}>{TEXT.proceed}</button>
      </main>
      <footer className="dashboard-footer">{TEXT.appDescription}</footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: applicationJsonLd }} />
    </div>
  );
}

const applicationJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: TEXT.appName,
      description: TEXT.appDescription,
      inLanguage: 'hi'
    },
    {
      '@type': 'WebApplication',
      name: TEXT.appName,
      description: TEXT.appDescription,
      inLanguage: 'hi',
      applicationCategory: 'BusinessApplication',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }
    }
  ]
});

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) reject(new Error(TEXT.locationError));
    else navigator.geolocation.getCurrentPosition(resolve, () => reject(new Error('location')), {
      enableHighAccuracy: true,
      timeout: 10000
    });
  });
}

function getErrorMessage(error) {
  if (error.message === 'location') return TEXT.locationError;
  if (error.message === 'weather') return TEXT.weatherError;
  if (error.message === 'image') return TEXT.imageError;
  return TEXT.apiError;
}
