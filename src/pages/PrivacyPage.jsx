import { navigate } from '../router';
import { ROUTES, TEXT } from '../constants';

export default function PrivacyPage() {
  return (
    <main className="page page--centered">
      <section className="privacy-card">
        <h1>{TEXT.privacyTitle}</h1>
        <p>{TEXT.privacyText}</p>
        <a
          className="secondary-button"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            navigate(ROUTES.home);
          }}
        >{TEXT.appName}</a>
      </section>
    </main>
  );
}
