import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Logo } from '../../components/Logo';

/** Page d'accueil publique Art déco minimal, sans script tiers (Story 9.8). */
export function LandingPage() {
  const { t } = useTranslation();

  return (
    <main className="page landing">
      <header className="landing__header">
        <Logo />
      </header>
      <section className="landing__hero">
        <h1 className="page-title">{t('landing.headline')}</h1>
        <p className="lead">{t('landing.subline')}</p>
        <div className="row">
          <Link to="/library" className="btn btn--primary">
            {t('landing.openApp')}
          </Link>
          <Link to="/settings/privacy" className="btn btn--secondary">
            {t('privacy.title')}
          </Link>
        </div>
      </section>
      <ul className="list landing__pillars">
        <li className="list-row">
          <div className="list-row__body">
            <span className="list-row__title">{t('landing.pillarLocalTitle')}</span>
            <span className="list-row__sub">{t('landing.pillarLocalBody')}</span>
          </div>
        </li>
        <li className="list-row">
          <div className="list-row__body">
            <span className="list-row__title">{t('landing.pillarNoAiTitle')}</span>
            <span className="list-row__sub">{t('landing.pillarNoAiBody')}</span>
          </div>
        </li>
        <li className="list-row">
          <div className="list-row__body">
            <span className="list-row__title">{t('landing.pillarOpenTitle')}</span>
            <span className="list-row__sub">{t('landing.pillarOpenBody')}</span>
          </div>
        </li>
      </ul>
    </main>
  );
}
