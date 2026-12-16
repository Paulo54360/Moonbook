import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';

/** Page Confidentialité et conditions en langage simple (Story 9.6, NFR4). */
export function PrivacyPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <main className="page data-page">
      <div className="row">
        <IconButton label={t('common.back')} onClick={() => navigate(-1)}>
          <Icon name="back" />
        </IconButton>
      </div>
      <h1 className="page-title">{t('privacy.title')}</h1>
      <p className="lead">{t('privacy.intro')}</p>

      <h2 className="section-label">{t('privacy.collectedTitle')}</h2>
      <p>{t('privacy.collectedBody')}</p>

      <h2 className="section-label">{t('privacy.locationTitle')}</h2>
      <p>{t('privacy.locationBody')}</p>

      <h2 className="section-label">{t('privacy.retentionTitle')}</h2>
      <p>{t('privacy.retentionBody')}</p>

      <h2 className="section-label">{t('privacy.rightsTitle')}</h2>
      <p>{t('privacy.rightsBody')}</p>

      <h2 className="section-label">{t('privacy.telemetryTitle')}</h2>
      <p>{t('privacy.telemetryBody')}</p>

      <h2 className="section-label">{t('privacy.termsTitle')}</h2>
      <p>{t('privacy.termsBody')}</p>

      <p>
        <Link to="/settings">{t('settings.title')}</Link>
      </p>
    </main>
  );
}
