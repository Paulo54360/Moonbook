import { beforeEach, describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import * as Y from 'yjs';
import { db } from '../../db/db';
import { chaptersOf } from '../../db/chapters';
import { createSheet } from '../../db/sheets';
import { writeChapterUpdate, readChapterUpdate } from '../../db/chapterDoc';
import { blocksFromUpdate, writeBlocks } from '../../lib/chapterContent';
import { ArchiveError, exportArchive, importArchive, readArchive } from './archive';
import { makeBook, resetDb } from '../../test/helpers';

beforeEach(resetDb);

async function bookWithText() {
  const book = await makeBook();
  const [first] = await chaptersOf(book.id);
  const doc = new Y.Doc();
  writeBlocks(doc, [{ type: 'paragraph', runs: [{ text: 'La nuit tombait sur le port.' }] }]);
  await writeChapterUpdate(first!.id, Y.encodeStateAsUpdate(doc));
  await createSheet(book.id, 'character', 'Lina');
  return { book, chapterId: first!.id };
}

describe('archive complète', () => {
  it('contient le manifeste lisible, les chapitres en Markdown et un README', async () => {
    const { book } = await bookWithText();
    const zip = await JSZip.loadAsync(await exportArchive(book.id));
    const files = Object.keys(zip.files);
    expect(files).toContain('moonbook.json');
    expect(files).toContain('README.txt');
    const markdown = files.find((f) => f.startsWith('chapters/01-'));
    expect(await zip.file(markdown!)!.async('string')).toContain('La nuit tombait sur le port.');
  });

  it('restaure tout à l’identique après suppression (aller-retour)', async () => {
    const { book, chapterId } = await bookWithText();
    const blob = await exportArchive(book.id);
    await resetDb();
    const restored = await importArchive(await readArchive(blob));
    expect(restored.id).toBe(book.id);
    expect(await db.sheets.where('bookId').equals(book.id).count()).toBe(2);
    const update = await readChapterUpdate(chapterId);
    expect(blocksFromUpdate(update)[0]?.runs[0]?.text).toBe('La nuit tombait sur le port.');
  });

  it('garde les deux livres avec de nouveaux identifiants', async () => {
    const { book } = await bookWithText();
    const archive = await readArchive(await exportArchive(book.id));
    const copy = await importArchive(archive, 'keepBoth');
    expect(copy.id).not.toBe(book.id);
    expect(await db.books.count()).toBe(2);
    expect(await db.chapters.where('bookId').equals(copy.id).count()).toBe(3);
  });

  it('refuse une archive qui écraserait un autre livre', async () => {
    const { book } = await bookWithText();
    const other = await makeBook('Autre');
    const zip = await JSZip.loadAsync(await exportArchive(book.id));
    const manifest = JSON.parse(await zip.file('moonbook.json')!.async('string'));
    const foreign = await db.chapters.where('bookId').equals(other.id).first();
    manifest.tables.chapters.push({ ...foreign, title: 'Piraté' });
    zip.file('moonbook.json', JSON.stringify(manifest));
    const archive = await readArchive(await zip.generateAsync({ type: 'blob' }));
    await expect(importArchive(archive)).rejects.toBeInstanceOf(ArchiveError);
    expect((await db.chapters.get(foreign!.id))?.title).toBe(foreign!.title);
    expect(await db.books.get(book.id)).toBeDefined();
  });

  it('refuse un fichier illisible ou d’une version future', async () => {
    await expect(readArchive(new Blob(['pas un zip']))).rejects.toBeInstanceOf(ArchiveError);
    const zip = new JSZip();
    zip.file('moonbook.json', JSON.stringify({ format: 'moonbook-archive', version: 999, book: { id: 'x' }, tables: {}, assets: [] }));
    await expect(readArchive(await zip.generateAsync({ type: 'blob' }))).rejects.toThrow('tooNew');
  });
});
