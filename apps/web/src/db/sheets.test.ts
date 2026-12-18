import { describe, expect, it } from 'vitest';
import { db } from './db';
import { createSheet, moodboardOf, addToMoodboard, removeFromMoodboard } from './sheets';

describe('tableau d\'images', () => {
  it('place l\'ancienne image en premier, sans doublon', () => {
    expect(moodboardOf({ imageAssetId: 'a', imageAssetIds: ['b', 'a'] })).toEqual(['a', 'b']);
    expect(moodboardOf({})).toEqual([]);
  });

  it('ajoute puis retire une image avec son fichier', async () => {
    const sheet = await createSheet('livre', 'place', 'Le phare');
    await db.assets.add({ id: 'img1', bookId: 'livre', name: 'a.png', mime: 'image/png', kind: 'image', blob: new Blob(['x']), createdAt: 0, updatedAt: 0 } as never);
    await addToMoodboard(sheet.id, ['img1']);
    await addToMoodboard(sheet.id, ['img1']);
    expect((await db.sheets.get(sheet.id))?.imageAssetIds).toEqual(['img1']);
    await removeFromMoodboard(sheet.id, 'img1');
    expect((await db.sheets.get(sheet.id))?.imageAssetIds).toEqual([]);
    expect(await db.assets.get('img1')).toBeUndefined();
  });
});
