import { describe, expect, it } from 'vitest';
import type { Sheet } from '@moonbook/shared';
import { buildCharacterMessages, parseCharacterDraft } from './characterDraft';

const sheet = { id: 'a', name: 'Elara', role: 'Reine', description: 'Sévère', fields: [{ label: 'Âge', value: '40' }] } as Sheet;

describe('brouillon de personnage', () => {
  it('n’envoie que la demande et les fiches jointes', () => {
    const [, user] = buildCharacterMessages('Un forgeron taciturne', [sheet]);
    expect(user?.content).toContain('Un forgeron taciturne');
    expect(user?.content).toContain('Elara (Reine)');
    expect(buildCharacterMessages('Un forgeron', [])[1]?.content).toBe('Un forgeron');
  });

  it('lit un JSON même entouré de texte, et rejette le reste', () => {
    const reply = 'Voici :\n```json\n{"name":"Brann","role":"Forgeron","description":"Taciturne","fields":[{"label":"Âge","value":"52"},{"label":"","value":"x"}]}\n```';
    expect(parseCharacterDraft(reply)).toEqual({ name: 'Brann', role: 'Forgeron', description: 'Taciturne', fields: [{ label: 'Âge', value: '52' }] });
    expect(parseCharacterDraft('pas de json')).toBeNull();
    expect(parseCharacterDraft('{"role":"x"}')).toBeNull();
  });
});
