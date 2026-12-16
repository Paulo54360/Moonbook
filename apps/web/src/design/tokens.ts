/** Jetons de DESIGN.md (source unique). Thème Papier (clair par défaut) et Encre (sombre). */
export const colors = {
  'surface-base': '#f6f2ea',
  'surface-raised': '#efe9dd',
  'surface-high': '#fdfbf7',
  'surface-top': '#e6dfd1',
  'text-primary': '#1a1714',
  'text-secondary': '#4e473e',
  'text-subtle': '#5e564b',
  line: '#1a17141a',
  'line-strong': '#1a171438',
  accent: '#ad3b24',
  'on-accent': '#fdfbf7',
  'accent-wash': '#ad3b2416',
  'sheet-bg': '#fffdf9',
  'sheet-ink': '#1a1714',
  'paper-shadow': '#1a171414',
} as const;

export const darkColors = {
  'surface-base': '#141518',
  'surface-raised': '#1b1d22',
  'surface-high': '#23262d',
  'surface-top': '#2c3039',
  'text-primary': '#efece6',
  'text-secondary': '#b8b3aa',
  'text-subtle': '#a39e95',
  line: '#efece618',
  'line-strong': '#efece633',
  accent: '#df7358',
  'on-accent': '#141518',
  'accent-wash': '#df735822',
  'sheet-bg': '#f7f3eb',
  'sheet-ink': '#1a1714',
  'paper-shadow': '#08090b66',
} as const;

export type ColorToken = keyof typeof colors;
export type ThemeMode = 'light' | 'dark';

export const surfaces: ColorToken[] = ['surface-base', 'surface-raised', 'surface-high', 'surface-top'];
export const textTokens: ColorToken[] = ['text-primary', 'text-secondary', 'text-subtle'];

const THEME_KEY = 'moonbook.theme';

function varsFor(palette: Record<string, string>): string {
  return Object.entries(palette)
    .map(([name, value]) => `--color-${name}: ${value};`)
    .join('\n');
}

export function cssVariables(): string {
  return varsFor(colors);
}

export function themeStylesheet(): string {
  return `:root {\n${varsFor(colors)}\ncolor-scheme: light;\n}\n:root[data-theme='dark'] {\n${varsFor(darkColors)}\ncolor-scheme: dark;\n}`;
}

export function getStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors in private contexts
  }
  return 'light';
}

export function applyTheme(mode: ThemeMode): void {
  const root = document.documentElement;
  root.dataset.theme = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', mode === 'dark' ? darkColors['surface-base'] : colors['surface-base']);
  }
}

export function setTheme(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // Ignore storage access errors
  }
  applyTheme(mode);
}
