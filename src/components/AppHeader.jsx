import { navigate } from '../router';
import { ROUTES } from '../constants';
import { useLanguage } from '../context/LanguageContext';

export default function AppHeader({ showPrivacy = false }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="app-header">
      <div className="brand-lockup" aria-label={t.appName}>
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M19.5 4.5C11.3 4.5 5.2 7.1 5.2 13.1c0 3 2.2 5 5 5 6 0 8.6-6.1 9.3-13.6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M3.5 20.5c2.6-4 5.4-6.6 10-9.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </span>
        <span>
          <span className="brand-name">{t.appName}</span>
          <span className="brand-caption">{t.brandCaption}</span>
        </span>
      </div>
      <div className="header-actions">
        <button
          type="button"
          className="language-toggle"
          aria-label={language === 'en' ? t.switchToHindiAria : t.switchToEnglishAria}
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
        >{language === 'en' ? t.switchToHindi : t.switchToEnglish}</button>
        {showPrivacy && (
          <a className="header-link" href="/privacy" onClick={(event) => {
            event.preventDefault();
            navigate(ROUTES.privacy);
          }}>{t.privacy}</a>
        )}
      </div>
    </header>
  );
}
