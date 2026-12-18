import type { Sheet, SheetKind } from '@moonbook/shared';
import { db } from './db';
import { newId, now } from '../lib/id';

export function blankSheet(bookId: string, kind: SheetKind, name: string): Sheet {
  const time = now();
  return { id: newId(), bookId, kind, name: name.trim(), role: '', description: '', fields: [], createdAt: time, updatedAt: time };
}

export async function createSheet(bookId: string, kind: SheetKind, name: string): Promise<Sheet> {
  const sheet = blankSheet(bookId, kind, name);
  await db.sheets.add(sheet);
  return sheet;
}

export async function updateSheet(id: string, changes: Partial<Omit<Sheet, 'id' | 'bookId' | 'createdAt'>>): Promise<void> {
  await db.sheets.update(id, { ...changes, updatedAt: now() });
}

/** Identifiants des images du tableau, l'ancienne image unique en premier. */
export function moodboardOf(sheet: Pick<Sheet, 'imageAssetId' | 'imageAssetIds'>): string[] {
  return [...new Set([sheet.imageAssetId, ...(sheet.imageAssetIds ?? [])].filter((id): id is string => Boolean(id)))];
}

export async function addToMoodboard(sheetId: string, assetIds: string[]): Promise<void> {
  const sheet = await db.sheets.get(sheetId);
  if (!sheet) return;
  await updateSheet(sheetId, { imageAssetIds: [...new Set([...(sheet.imageAssetIds ?? []), ...assetIds])] });
}

export async function removeFromMoodboard(sheetId: string, assetId: string): Promise<void> {
  const sheet = await db.sheets.get(sheetId);
  if (!sheet) return;
  await updateSheet(sheetId, {
    imageAssetId: sheet.imageAssetId === assetId ? undefined : sheet.imageAssetId,
    imageAssetIds: (sheet.imageAssetIds ?? []).filter((id) => id !== assetId),
  });
  await db.assets.delete(assetId);
}

/** Supprime la fiche et tout ce qui la cite par identifiant. */
export async function deleteSheet(id: string): Promise<void> {
  await db.transaction('rw', [db.sheets, db.links, db.notes, db.plots, db.pins, db.regions, db.factionRelations], async () => {
    await db.sheets.delete(id);
    await db.links.where('fromId').equals(id).delete();
    await db.links.where('toId').equals(id).delete();
    await db.notes.filter((n) => n.filedTo?.id === id).delete();
    await db.plots.where('sheetIds').equals(id).modify((plot) => {
      plot.sheetIds = plot.sheetIds.filter((sid) => sid !== id);
    });
    await db.pins.where('sheetId').equals(id).delete();
    await db.pins.filter((pin) => pin.presences.some((p) => p.sheetId === id)).modify((pin) => {
      pin.presences = pin.presences.filter((p) => p.sheetId !== id);
    });
    await db.regions.where('factionId').equals(id).delete();
    await db.factionRelations.where('a').equals(id).delete();
    await db.factionRelations.where('b').equals(id).delete();
  });
}

export async function sheetsOf(bookId: string, kind?: SheetKind): Promise<Sheet[]> {
  const sheets = kind
    ? await db.sheets.where('[bookId+kind]').equals([bookId, kind]).toArray()
    : await db.sheets.where('bookId').equals(bookId).toArray();
  return sheets.sort((a, b) => a.name.localeCompare(b.name));
}
