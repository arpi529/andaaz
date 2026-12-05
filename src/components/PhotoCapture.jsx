import { readImage, resizeImage } from '../lib/image';
import { useLanguage } from '../context/LanguageContext';

export default function PhotoCapture({ step, title, photo, onCapture }) {
  const { t } = useLanguage();

  const capturePhoto = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImage(file);
      onCapture({ preview: dataUrl, base64: await resizeImage(dataUrl) });
    } catch {
      onCapture(null, 'image');
    } finally {
      input.value = '';
    }
  };

  return (
    <section className="capture-block">
      <div className="capture-heading">
        <span className="step-number">{step}</span>
        <h2>{title}</h2>
      </div>
      {photo ? (
        <div className="photo-preview">
          <img src={photo.preview} alt={title} width="480" height="360" />
          <div className="photo-actions">
            <label className="retake-button">
              {t.retake}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={capturePhoto}
                aria-label={`${title} - ${t.retake}`}
              />
            </label>
            <label className="upload-button">
              {t.choosePhoto}
              <input
                type="file"
                accept="image/*"
                onChange={capturePhoto}
                aria-label={`${title} - ${t.choosePhoto}`}
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="capture-options">
          <label className="capture-button">
            <span className="capture-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.2-1.6h6.6L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                <circle cx="12" cy="12.5" r="3.2" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            </span>
            <span className="capture-button-title">{t.capturePhoto}</span>
            <span className="capture-hint">{t.captureHint}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={capturePhoto}
              aria-label={`${title} - ${t.capturePhoto}`}
            />
          </label>
          <label className="upload-button">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-11Z" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="9" cy="9" r="1.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="m5 17 4.5-4 3 2 2.5-2 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            {t.choosePhoto}
            <input
              type="file"
              accept="image/*"
              onChange={capturePhoto}
              aria-label={`${title} - ${t.choosePhoto}`}
            />
          </label>
        </div>
      )}
    </section>
  );
}
