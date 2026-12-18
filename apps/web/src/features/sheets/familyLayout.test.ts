import { describe, expect, it } from 'vitest';
import type { Link, Sheet } from '@moonbook/shared';
import { layoutFamily } from './familyLayout';

const sheet = (id: string): Sheet => ({ id, name: id, kind: 'character' }) as Sheet;
const link = (fromId: string, toId: string, kinship: Link['kinship']): Link => ({ id: fromId + toId, fromId, toId, kinship, value: 0 }) as Link;

describe('arbre généalogique', () => {
  it('place les générations, les conjoints côte à côte et ignore les non-parents', () => {
    const placed = layoutFamily(
      ['a', 'b', 'c', 'd', 'x'].map(sheet),
      [link('a', 'b', 'spouse'), link('a', 'c', 'parent'), link('c', 'd', 'parent'), link('x', 'a', undefined)],
    );
    expect(placed.get('a')?.generation).toBe(0);
    expect(placed.get('b')?.generation).toBe(0);
    expect(Math.abs(placed.get('a')!.column - placed.get('b')!.column)).toBe(1);
    expect(placed.get('c')?.generation).toBe(1);
    expect(placed.get('d')?.generation).toBe(2);
    expect(placed.has('x')).toBe(false);
  });
});
