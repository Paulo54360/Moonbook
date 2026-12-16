import { describe, expect, it } from 'vitest';
import type { Chapter, Sheet } from '@moonbook/shared';
import { searchBook } from './searchBook';

const chapter = { id: 'c1', bookId: 'b', title: 'Le port', order: 1, plainText: 'Au matin, Élodie quitta la ville sans un mot.', createdAt: 0, updatedAt: 0 } as Chapter;
const sheet = { id: 's1', bookId: 'b', kind: 'character', name: 'Élodie', role: 'sœur', description: '', fields: [], createdAt: 0, updatedAt: 0 } as Sheet;

describe('recherche', () => {
  it('trouve sans accents ni casse, avec un extrait', () => {
    const result = searchBook('elodie', { chapters: [chapter], sheets: [sheet], notes: [], plots: [] });
    expect(result.chapters[0]?.excerpt).toContain('Élodie quitta');
    expect(result.sheets).toHaveLength(1);
  });

  it('ne renvoie rien sur une recherche absente', () => {
    const result = searchBook('dragon', { chapters: [chapter], sheets: [sheet], notes: [], plots: [] });
    expect(result.chapters).toHaveLength(0);
    expect(result.sheets).toHaveLength(0);
  });
});
