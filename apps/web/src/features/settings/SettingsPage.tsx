import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { LanguageSwitch } from '../../components/LanguageSwitch';
import { ThemeSwitch } from '../../components/ThemeToggle';
import { prefs } from '../../lib/prefs';
import { AccountSection } from '../account/AccountSection';
import { AiSection } from '../ai/AiSection';
import { SubscriptionSection } from '../billing/SubscriptionSection';

export function SettingsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [quickOpen, setQuickOpen] = useState(prefs.quickOpen());

  return (
    <main className="page">
      <div className="row">
        <IconButton label={t('common.back')} onClick={() => navigate(-1)}>
          <Icon name="back" />
        </IconButton>
      </div>
      <h1 className="page-title">{t('settings.title')}</h1>

      <h2 className="section-label">{t('settings.theme')}</h2>
      <ThemeSwitch />

      <h2 className="section-label">{t('settings.language')}</h2>
      <LanguageSwitch />

      <h2 className="section-label">{t('notes.quick')}</h2>
      <label className="toggle">
        <input
          type="checkbox"
          checked={quickOpen}
          onChange={(e) => {
            prefs.setQuickOpen(e.target.checked);
            setQuickOpen(e.target.checked);
          }}
        />
        <span>{t('settings.quickOpen')}</span>
      </label>

      <AiSection />

      <AccountSection />
      <SubscriptionSection />

      <ul className="list settings__links">
        <li className="list-row">
          <Link className="list-row__body" to="/settings/data">
            <span className="list-row__title">{t('data.title')}</span>
          </Link>
        </li>
        <li className="list-row">
          <Link className="list-row__body" to="/settings/privacy">
            <span className="list-row__title">{t('privacy.title')}</span>
          </Link>
        </li>
      </ul>
    </main>
  );
}
