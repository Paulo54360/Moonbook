const LAST_BOOK = 'moonbook.lastBook';
const QUICK_OPEN = 'moonbook.quickOpen';
const DICTATION_LANG = 'moonbook.dictationLanguage';

export const prefs = {
  lastBook: (): string | null => localStorage.getItem(LAST_BOOK),
  setLastBook: (id: string | null) => (id ? localStorage.setItem(LAST_BOOK, id) : localStorage.removeItem(LAST_BOOK)),
  quickOpen: (): boolean => localStorage.getItem(QUICK_OPEN) === 'true',
  setQuickOpen: (value: boolean) => localStorage.setItem(QUICK_OPEN, String(value)),
  dictationLanguage: (): string | null => localStorage.getItem(DICTATION_LANG),
  setDictationLanguage: (value: string) => localStorage.setItem(DICTATION_LANG, value),
};
