import { beforeEach, describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AiDisabledError, requireAiEnabled, setAiEnabled } from './aiGate';

describe('IA désactivée par défaut', () => {
  beforeEach(() => localStorage.clear());

  it('refuse tout appel tant que l’auteur ne l’a pas activée', () => {
    expect(() => requireAiEnabled()).toThrow(AiDisabledError);
  });

  it('laisse passer une fois activée, puis refuse de nouveau une fois désactivée', () => {
    setAiEnabled(true);
    expect(() => requireAiEnabled()).not.toThrow();
    setAiEnabled(false);
    expect(() => requireAiEnabled()).toThrow(AiDisabledError);
  });

  it('chaque module d’IA qui appelle le réseau passe par la garde', () => {
    const files = readdirSync(__dirname).filter((name) => /\.tsx?$/.test(name) && !/\.test\./.test(name) && name !== 'aiGate.ts');
    const unguarded = files.filter((name) => {
      const source = readFileSync(join(__dirname, name), 'utf8');
      return /\bfetch\(/.test(source) && !source.includes('requireAiEnabled()');
    });
    expect(unguarded).toEqual([]);
  });
});
