import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { fr } from './fr';
import { en } from './en';

export const LANGUAGES = ['fr', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = 'moonbook.language';

export function detectLanguage(navigatorLanguages: readonly string[], stored: string | null): Language {
  if (stored === 'fr' || stored === 'en') return stored;
  const first = navigatorLanguages[0]?.slice(0, 2).toLowerCase();
  return first === 'fr' ? 'fr' : 'en';
}

export function setLanguage(language: Language): void {
  localStorage.setItem(STORAGE_KEY, language);
  void i18n.changeLanguage(language);
  document.documentElement.lang = language;
}

export function initI18n(): typeof i18n {
  const language = detectLanguage(navigator.languages ?? [navigator.language], localStorage.getItem(STORAGE_KEY));
  document.documentElement.lang = language;
  void i18n.use(initReactI18next).init({
    resources: { fr: { translation: fr }, en: { translation: en } },
    lng: language,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  return i18n;
}
