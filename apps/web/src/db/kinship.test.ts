import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './db';
import { createSheet } from './sheets';
import { KinshipError, removeKinship, setKinship } from './kinship';
import { setLink } from './links';

async function trio() {
  const [a, b, c] = await Promise.all(['Elara', 'Kael', 'Mira'].map((n) => createSheet('livre', 'character', n)));
  return { a: a!, b: b!, c: c! };
}

describe('parenté', () => {
  beforeEach(async () => {
    await db.links.clear();
  });

  it('refuse un personnage son propre ancêtre', async () => {
    const { a, b, c } = await trio();
    await setKinship('livre', a.id, b.id, 'parent');
    await setKinship('livre', b.id, c.id, 'parent');
    await expect(setKinship('livre', c.id, a.id, 'parent')).rejects.toBeInstanceOf(KinshipError);
    await expect(setKinship('livre', a.id, a.id, 'sibling')).rejects.toBeInstanceOf(KinshipError);
  });

  it('garde la relation d\'amitié quand on retire la parenté', async () => {
    const { a, b } = await trio();
    await setLink('livre', a.id, b.id, 0.8);
    await setKinship('livre', a.id, b.id, 'parent');
    const [link] = await db.links.where('bookId').equals('livre').toArray();
    expect(link?.value).toBe(0.8);
    await removeKinship(link!);
    expect((await db.links.get(link!.id))?.kinship).toBeUndefined();
  });
});
