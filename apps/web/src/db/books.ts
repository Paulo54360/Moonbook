import type { Book, Chapter, PageStyle, Plot, Sheet } from '@moonbook/shared';
import { BOOK_TABLES, db } from './db';
import { clearAiConfig } from '../features/ai/aiConfig';
import { setSession } from '../features/account/session';
import { resetSyncState } from '../features/sync/reset';
import { deleteChapterDoc } from './chapterDoc';
import { newId, now } from '../lib/id';

export const DEFAULT_PAGE: PageStyle = { font: 'Literata', format: 'a5', marginMm: 18, fontSizePt: 11 };

export interface NewBookInput {
  title: string;
  pitch: string;
  style: string;
  actTitle: (n: number) => string;
  mainCharacterName: string;
}

/** Crée un livre prêt à écrire : trois actes, un personnage principal, une première intrigue tirée de la phrase. */
export async function createBook(input: NewBookInput): Promise<Book> {
  const time = now();
  const book: Book = {
    id: newId(),
    title: input.title.trim(),
    pitch: input.pitch.trim(),
    style: input.style,
    page: DEFAULT_PAGE,
    createdAt: time,
    updatedAt: time,
  };
  const chapters: Chapter[] = [1, 2, 3].map((n) => ({
    id: newId(),
    bookId: book.id,
    title: input.actTitle(n),
    order: n,
    createdAt: time,
    updatedAt: time,
  }));
  const mainCharacter: Sheet = {
    id: newId(),
    bookId: book.id,
    kind: 'character',
    name: input.mainCharacterName,
    role: '',
    description: '',
    fields: [],
    createdAt: time,
    updatedAt: time,
  };
  const plots: Plot[] = book.pitch
    ? [{ id: newId(), bookId: book.id, title: book.pitch, steps: [], sheetIds: [], createdAt: time, updatedAt: time }]
    : [];
  await db.transaction('rw', [db.books, db.chapters, db.sheets, db.plots], async () => {
    await db.books.add(book);
    await db.chapters.bulkAdd(chapters);
    await db.sheets.add(mainCharacter);
    await db.plots.bulkAdd(plots);
  });
  return book;
}

export async function updateBook(id: string, changes: Partial<Omit<Book, 'id' | 'createdAt'>>): Promise<void> {
  await db.books.update(id, { ...changes, updatedAt: now() });
}

export async function deleteBook(id: string): Promise<void> {
  const chapterIds = (await db.chapters.where('bookId').equals(id).primaryKeys()) as string[];
  await db.transaction('rw', [db.books, ...BOOK_TABLES.map((t) => db.table(t))], async () => {
    await db.books.delete(id);
    for (const table of BOOK_TABLES) {
      await db.table(table).where('bookId').equals(id).delete();
    }
  });
  await Promise.all(chapterIds.map(deleteChapterDoc));
}

/** Efface les livres de cet appareil uniquement : la session est fermée d'abord pour ne rien propager au serveur. */
export async function eraseEverything(): Promise<void> {
  setSession(null);
  clearAiConfig();
  await resetSyncState();
  const books = await db.books.toArray();
  await Promise.all(books.map((book) => deleteBook(book.id)));
}

export async function rememberPosition(bookId: string, chapterId: string, cursor: number): Promise<void> {
  await db.books.update(bookId, { lastChapterId: chapterId, lastCursor: cursor });
}
