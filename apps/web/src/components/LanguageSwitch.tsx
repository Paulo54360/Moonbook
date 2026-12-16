import { useTranslation } from 'react-i18next';
import { LANGUAGES, setLanguage, type Language } from '../i18n';

export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const { t, i18n } = useTranslation();
  const active = (i18n.resolvedLanguage ?? i18n.language).slice(0, 2).toLowerCase();

  return (
    <div className={compact ? 'choices choices--compact' : 'choices'} role="radiogroup" aria-label={t('settings.language')}>
      {LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          role="radio"
          aria-checked={active === language}
          className="choice"
          lang={language}
          onClick={() => setLanguage(language as Language)}
        >
          {t(`settings.languages.${language}`)}
        </button>
      ))}
    </div>
  );
}

/** Bouton compact en un clic pour basculer FR ↔ EN depuis la barre du haut. */
export function LanguageToggle() {
  const { t, i18n } = useTranslation();
  const active: Language = (i18n.resolvedLanguage ?? i18n.language).slice(0, 2).toLowerCase() === 'fr' ? 'fr' : 'en';
  const next: Language = active === 'fr' ? 'en' : 'fr';
  const label = `${t('settings.language')} : ${t(`settings.languages.${next}`)}`;

  return (
    <button
      type="button"
      className="icon-btn lang-toggle"
      aria-label={label}
      title={label}
      lang={active}
      onClick={() => setLanguage(next)}
    >
      {active.toUpperCase()}
    </button>
  );
}
