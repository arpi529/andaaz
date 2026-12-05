import { navigate } from '../router';
import { ROUTES, TEXT } from '../constants';

export default function AppHeader({ showPrivacy = false }) {
  return (
    <header className="app-header">
      <div className="brand-lockup" aria-label={TEXT.appName}>
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M19.5 4.5C11.3 4.5 5.2 7.1 5.2 13.1c0 3 2.2 5 5 5 6 0 8.6-6.1 9.3-13.6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M3.5 20.5c2.6-4 5.4-6.6 10-9.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </span>
        <span>
          <span className="brand-name">{TEXT.appName}</span>
          <span className="brand-caption">आपका डिजिटल खेत साथी</span>
        </span>
      </div>
      {showPrivacy && (
        <a className="header-link" href="/privacy" onClick={(event) => {
          event.preventDefault();
          navigate(ROUTES.privacy);
        }}>{TEXT.privacy}</a>
      )}
    </header>
  );
}
