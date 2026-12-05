import { navigate } from '../router';
import { ROUTES } from '../constants';
import { useLanguage } from '../context/LanguageContext';
import AppHeader from '../components/AppHeader';

export default function PrivacyPage() {
  const { t } = useLanguage();

  return (
    <div className="page privacy-page">
      <AppHeader />
      <main className="privacy-card">
        <h1>{t.privacyTitle}</h1>
        <p>{t.privacyText}</p>
        <a
          className="secondary-button"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            navigate(ROUTES.home);
          }}
        >{t.appName}</a>
      </main>
    </div>
  );
}
