import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fr } from './fr';
import { en } from './en';
import { detectLanguage } from './index';

function keys(value: object, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'string' ? [`${prefix}${key}`] : keys(child as object, `${prefix}${key}.`),
  );
}

describe('traductions', () => {
  it('chaque clé existe dans les deux langues', () => {
    expect(keys(en).sort()).toEqual(keys(fr).sort());
  });

  it('choisit la langue de l’appareil, anglais par défaut', () => {
    expect(detectLanguage(['fr-FR'], null)).toBe('fr');
    expect(detectLanguage(['de-DE'], null)).toBe('en');
    expect(detectLanguage(['fr-FR'], 'en')).toBe('en');
  });
});

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return tsxFiles(path);
    return name.endsWith('.tsx') && !name.endsWith('.test.tsx') ? [path] : [];
  });
}

describe('chaînes en dur', () => {
  it('aucun texte visible n’est écrit en dur dans le JSX', () => {
    const root = join(__dirname, '..');
    const offenders = tsxFiles(root).flatMap((file) => {
      const source = readFileSync(file, 'utf8');
      const matches = source.match(/[^=]>\s*[A-Za-zÀ-ÿ][^<>{}=;()|&]*[A-Za-zÀ-ÿ.!?]\s*</g) ?? [];
      return matches.filter((m) => !/>\s*(MOONBOOK)\s*</.test(m)).map((m) => `${file}: ${m.trim()}`);
    });
    expect(offenders).toEqual([]);
  });
});
