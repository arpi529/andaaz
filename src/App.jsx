import { ScanProvider } from './context/ScanContext';
import { useRouter, navigate } from './router';
import { usePageMeta } from './hooks/usePageMeta';
import { ROUTES, TEXT } from './constants';
import DashboardPage from './pages/DashboardPage';
import ReportPage from './pages/ReportPage';
import PrivacyPage from './pages/PrivacyPage';

function AppRoutes() {
  const path = useRouter();
  usePageMeta(path);

  if (path === ROUTES.home || path === ROUTES.dashboard) return <DashboardPage />;
  if (path === ROUTES.report) return <ReportPage />;
  if (path === ROUTES.privacy) return <PrivacyPage />;
  return (
    <main className="page page--centered">
      <h1>{TEXT.unknownRoute}</h1>
      <a className="secondary-button" href="/" onClick={(event) => {
        event.preventDefault();
        navigate('/');
      }}>{TEXT.backHome}</a>
    </main>
  );
}

export default function App() {
  return (
    <ScanProvider>
      <AppRoutes />
    </ScanProvider>
  );
}
