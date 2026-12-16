import { describe, expect, it } from 'vitest';
import { findMentioned, mentions, nameEndingAt, normalize } from './names';

describe('noms', () => {
  it('ignore les accents et la casse', () => {
    expect(normalize('Élodie ÇA')).toBe('elodie ca');
    expect(mentions('Puis elodie partit.', 'Élodie')).toBe(true);
  });

  it('ne reconnaît que des mots entiers', () => {
    expect(mentions('Linard rentra', 'Lina')).toBe(false);
    expect(mentions('Lina rentra', 'Lina')).toBe(true);
  });

  it('trouve les fiches citées et le nom juste tapé', () => {
    const sheets = [{ name: 'Lina' }, { name: 'Oren Vale' }];
    expect(findMentioned('Oren Vale et Lina', sheets)).toHaveLength(2);
    expect(nameEndingAt('Alors Oren Vale', sheets)?.name).toBe('Oren Vale');
    expect(nameEndingAt('Alors Ore', sheets)).toBeUndefined();
  });
});
