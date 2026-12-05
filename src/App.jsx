import { ScanProvider } from './context/ScanContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { useRouter, navigate } from './router';
import { usePageMeta } from './hooks/usePageMeta';
import { ROUTES } from './constants';
import AppHeader from './components/AppHeader';
import DashboardPage from './pages/DashboardPage';
import ReportPage from './pages/ReportPage';
import PrivacyPage from './pages/PrivacyPage';

function AppRoutes() {
  const path = useRouter();
  const { language, t } = useLanguage();
  usePageMeta(path, language);

  if (path === ROUTES.home || path === ROUTES.dashboard) return <DashboardPage />;
  if (path === ROUTES.report) return <ReportPage />;
  if (path === ROUTES.privacy) return <PrivacyPage />;
  return (
    <main className="page page--centered">
      <AppHeader showPrivacy />
      <h1>{t.unknownRoute}</h1>
      <a className="secondary-button" href="/" onClick={(event) => {
        event.preventDefault();
        navigate('/');
      }}>{t.backHome}</a>
    </main>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ScanProvider>
        <AppRoutes />
      </ScanProvider>
    </LanguageProvider>
  );
}
