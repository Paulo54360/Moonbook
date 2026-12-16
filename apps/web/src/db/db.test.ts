import { beforeEach, describe, expect, it } from 'vitest';
import { db } from './db';
import { deleteBook } from './books';
import { addChapter, chaptersOf, deleteChapter, moveChapter, recordChapterText } from './chapters';
import { createSheet, deleteSheet } from './sheets';
import { linksOf, setLink } from './links';
import { fileNote, inboxOf, saveQuickNote } from './notes';
import { associateSheet, nextStep, openPlotsOf, toggleStep } from './plots';
import { makeBook, resetDb } from '../test/helpers';

beforeEach(resetDb);

describe('livres', () => {
  it('crée un livre prêt à écrire : trois actes, un personnage, une intrigue', async () => {
    const book = await makeBook();
    expect((await chaptersOf(book.id)).map((c) => c.title)).toEqual(['Acte 1', 'Acte 2', 'Acte 3']);
    expect(await db.sheets.where('bookId').equals(book.id).count()).toBe(1);
    expect((await openPlotsOf(book.id))[0]?.title).toBe('Une sœur cherche son frère disparu');
  });

  it('isole les livres et supprime tout le contenu du livre supprimé', async () => {
    const kept = await makeBook('Gardé');
    const removed = await makeBook('Supprimé');
    await saveQuickNote(removed.id, 'idée');
    await deleteBook(removed.id);
    expect(await db.books.get(removed.id)).toBeUndefined();
    expect(await db.chapters.where('bookId').equals(removed.id).count()).toBe(0);
    expect(await db.notes.where('bookId').equals(removed.id).count()).toBe(0);
    expect(await db.chapters.where('bookId').equals(kept.id).count()).toBe(3);
  });
});

describe('chapitres', () => {
  it('ajoute, réordonne et supprime', async () => {
    const book = await makeBook();
    const added = await addChapter(book.id, 'Épilogue');
    await moveChapter(book.id, added.id, -1);
    expect((await chaptersOf(book.id)).map((c) => c.title)).toEqual(['Acte 1', 'Acte 2', 'Épilogue', 'Acte 3']);
    await deleteChapter(added.id);
    expect(await chaptersOf(book.id)).toHaveLength(3);
  });

  it('garde en cache le texte, le nombre de mots et la dernière phrase', async () => {
    const book = await makeBook();
    const [first] = await chaptersOf(book.id);
    await recordChapterText(first!.id, 'Elle ouvrit la porte. Le vent entra');
    const chapter = await db.chapters.get(first!.id);
    expect(chapter?.wordCount).toBe(7);
    expect(chapter?.lastSentence).toBe('Le vent entra');
  });
});

describe('fiches, liens, notes, intrigues', () => {
  it('ne crée jamais deux liens pour la même paire', async () => {
    const book = await makeBook();
    const a = await createSheet(book.id, 'character', 'Lina');
    const b = await createSheet(book.id, 'character', 'Oren');
    await setLink(book.id, a.id, b.id, 0.5);
    await setLink(book.id, b.id, a.id, -0.8);
    const links = await linksOf(a.id);
    expect(links).toHaveLength(1);
    expect(links[0]?.value).toBe(-0.8);
  });

  it('supprime les liens d’une fiche supprimée', async () => {
    const book = await makeBook();
    const a = await createSheet(book.id, 'character', 'Lina');
    const b = await createSheet(book.id, 'character', 'Oren');
    await setLink(book.id, a.id, b.id, 0.5);
    await deleteSheet(a.id);
    expect(await linksOf(b.id)).toHaveLength(0);
  });

  it('ignore une note vide et range une note hors de la boîte', async () => {
    const book = await makeBook();
    expect(await saveQuickNote(book.id, '   ')).toBeUndefined();
    const note = await saveQuickNote(book.id, 'Le phare est hanté');
    const sheet = await createSheet(book.id, 'place', 'Le phare');
    await fileNote(note!.id, { kind: 'sheet', id: sheet.id });
    expect(await inboxOf(book.id)).toHaveLength(0);
  });

  it('avance les étapes d’une intrigue dans l’ordre', async () => {
    const book = await makeBook();
    const [plot] = await openPlotsOf(book.id);
    expect(nextStep(plot!)).toBe('launched');
    await toggleStep(plot!.id, 'launched');
    const updated = await db.plots.get(plot!.id);
    expect(nextStep(updated!)).toBe('relaunched');
    const sheet = await createSheet(book.id, 'character', 'Lina');
    await associateSheet(plot!.id, sheet.id, true);
    expect((await db.plots.get(plot!.id))?.sheetIds).toEqual([sheet.id]);
  });
});
