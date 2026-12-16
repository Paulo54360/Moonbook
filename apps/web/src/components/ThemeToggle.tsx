import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getStoredTheme, setTheme, type ThemeMode } from '../design/tokens';
import { Icon } from './Icon';

export function ThemeToggle() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<ThemeMode>(() => getStoredTheme());

  function toggle() {
    const next: ThemeMode = mode === 'light' ? 'dark' : 'light';
    setTheme(next);
    setMode(next);
  }

  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      onClick={toggle}
      aria-label={t('settings.switchTheme')}
      title={t(`settings.themes.${mode === 'light' ? 'dark' : 'light'}`)}
      aria-pressed={mode === 'dark'}
    >
      <Icon name={mode === 'light' ? 'moon' : 'sun'} size={19} />
    </button>
  );
}

export function ThemeSwitch() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<ThemeMode>(() => getStoredTheme());

  function choose(next: ThemeMode) {
    setTheme(next);
    setMode(next);
  }

  return (
    <div className="choices" role="radiogroup" aria-label={t('settings.theme')}>
      {(['light', 'dark'] as const).map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={mode === option}
          className="choice"
          onClick={() => choose(option)}
        >
          {t(`settings.themes.${option}`)}
        </button>
      ))}
    </div>
  );
}
