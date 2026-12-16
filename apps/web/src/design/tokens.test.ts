import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { colors, darkColors, surfaces, textTokens } from './tokens';
import { contrastRatio } from './contrast';

const AA = 4.5;

describe('jetons de couleur', () => {
  for (const [label, palette] of [
    ['clair', colors],
    ['sombre', darkColors],
  ] as const) {
    describe(`thème ${label}`, () => {
      for (const surface of surfaces) {
        for (const text of textTokens) {
          it(`${text} sur ${surface} atteint AA`, () => {
            expect(contrastRatio(palette[text], palette[surface])).toBeGreaterThanOrEqual(AA);
          });
        }
      }

      it('on-accent sur accent atteint AA', () => {
        expect(contrastRatio(palette['on-accent'], palette.accent)).toBeGreaterThanOrEqual(AA);
      });

      it('sheet-ink sur sheet-bg atteint AA', () => {
        expect(contrastRatio(palette['sheet-ink'], palette['sheet-bg'])).toBeGreaterThanOrEqual(AA);
      });

      it("aucun noir pur n'est utilisé", () => {
        expect(Object.values(palette).map((c) => c.slice(0, 7).toLowerCase())).not.toContain('#000000');
      });
    });
  }
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'test' ? [] : sourceFiles(path);
    return /\.(tsx|css)$/.test(name) ? [path] : [];
  });
}

describe('couleurs en dur', () => {
  it("aucun composant ni feuille de style n'écrit de couleur hexadécimale", () => {
    const root = join(__dirname, '..');
    const offenders = sourceFiles(root).filter((file) => /#[0-9a-fA-F]{6}\b/.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
