import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Logo } from '../../components/Logo';
import { LanguageSwitch } from '../../components/LanguageSwitch';
import { ThemeToggle } from '../../components/ThemeToggle';

/** Page d'accueil publique éditoriale, sans script tiers (Story 9.8). */
export function LandingPage() {
  const { t } = useTranslation();

  return (
    <div className="landing-shell">
      <header className="landing__header">
        <Logo />
        <div className="landing__nav">
          <ThemeToggle />
          <LanguageSwitch compact />
          <Link to="/library" className="btn btn--quiet landing__nav-cta">
            {t('landing.openApp')}
          </Link>
        </div>
      </header>

      <main className="landing">
        <section className="landing__hero">
          <div className="landing__copy">
            <h1 className="landing__headline">{t('landing.headline')}</h1>
            <p className="landing__subline">{t('landing.subline')}</p>
            <div className="row landing__actions">
              <Link to="/library" className="btn btn--primary">
                {t('landing.openApp')}
              </Link>
              <Link to="/settings/privacy" className="btn btn--secondary">
                {t('privacy.title')}
              </Link>
            </div>
          </div>

          <figure className="specimen" aria-hidden="true">
            <div className="specimen__folio">
              <div className="specimen__running">
                <span>{'Moonbook'}</span>
                <span className="specimen__dot" />
                <span>{t('preview.page', { n: 42 })}</span>
              </div>
              <p className="specimen__chapter">{t('landing.specimenChapter')}</p>
              <p className="specimen__prose">{t('landing.specimenQuote')}</p>
              <div className="specimen__rule" />
              <div className="specimen__footer">
                <span>{t('landing.specimenMeta')}</span>
              </div>
            </div>
          </figure>
        </section>

        <section className="landing__pillars" aria-label={t('privacy.title')}>
          <article className="pillar">
            <span className="pillar__mark" aria-hidden="true" />
            <h2 className="pillar__title">{t('landing.pillarLocalTitle')}</h2>
            <p className="pillar__body">{t('landing.pillarLocalBody')}</p>
          </article>
          <article className="pillar">
            <span className="pillar__mark" aria-hidden="true" />
            <h2 className="pillar__title">{t('landing.pillarNoAiTitle')}</h2>
            <p className="pillar__body">{t('landing.pillarNoAiBody')}</p>
          </article>
          <article className="pillar">
            <span className="pillar__mark" aria-hidden="true" />
            <h2 className="pillar__title">{t('landing.pillarOpenTitle')}</h2>
            <p className="pillar__body">{t('landing.pillarOpenBody')}</p>
          </article>
        </section>

        <section className="landing__studio">
          <h2 className="landing__studio-heading">{t('landing.studioHeading')}</h2>
          <div className="studio-grid">
            <article className="studio-item">
              <h3>{t('landing.studioItems.writeTitle')}</h3>
              <p>{t('landing.studioItems.writeBody')}</p>
            </article>
            <article className="studio-item">
              <h3>{t('landing.studioItems.sheetsTitle')}</h3>
              <p>{t('landing.studioItems.sheetsBody')}</p>
            </article>
            <article className="studio-item">
              <h3>{t('landing.studioItems.mapTitle')}</h3>
              <p>{t('landing.studioItems.mapBody')}</p>
            </article>
            <article className="studio-item">
              <h3>{t('landing.studioItems.plotsTitle')}</h3>
              <p>{t('landing.studioItems.plotsBody')}</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="landing__footer">
        <Logo compact />
        <Link to="/settings/privacy" className="landing__footer-link">
          {t('privacy.title')}
        </Link>
      </footer>
    </div>
  );
}
