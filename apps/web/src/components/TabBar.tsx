import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icon, type IconName } from './Icon';

const TABS: { to: string; icon: IconName; label: 'home' | 'write' | 'sheets' | 'map' | 'plots' }[] = [
  { to: 'home', icon: 'home', label: 'home' },
  { to: 'write', icon: 'write', label: 'write' },
  { to: 'sheets', icon: 'sheets', label: 'sheets' },
  { to: 'map', icon: 'map', label: 'map' },
  { to: 'plots', icon: 'plots', label: 'plots' },
];

/** Barre d'onglets en bas sur mobile, rail à gauche sur écran large (UX-DR10). */
export function TabBar() {
  const { t } = useTranslation();
  return (
    <nav className="tabbar" aria-label={t('nav.main')}>
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} className="tabbar__item">
          <Icon name={tab.icon} />
          <span>{t(`nav.${tab.label}`)}</span>
        </NavLink>
      ))}
    </nav>
  );
}
