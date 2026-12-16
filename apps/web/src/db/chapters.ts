import type { Chapter } from '@moonbook/shared';
import { db } from './db';
import { deleteChapterDoc } from './chapterDoc';
import { newId, now } from '../lib/id';
import { countWords, lastSentence } from '../lib/chapterContent';

export async function chaptersOf(bookId: string): Promise<Chapter[]> {
  return db.chapters.where('[bookId+order]').between([bookId, -Infinity], [bookId, Infinity]).toArray();
}

export async function addChapter(bookId: string, title: string): Promise<Chapter> {
  const existing = await chaptersOf(bookId);
  const time = now();
  const chapter: Chapter = {
    id: newId(),
    bookId,
    title,
    order: (existing.at(-1)?.order ?? 0) + 1,
    createdAt: time,
    updatedAt: time,
  };
  await db.chapters.add(chapter);
  return chapter;
}

export async function renameChapter(id: string, title: string): Promise<void> {
  await db.chapters.update(id, { title, updatedAt: now() });
}

export async function deleteChapter(id: string): Promise<void> {
  await db.chapters.delete(id);
  await deleteChapterDoc(id);
}

/** Échange la position d'un chapitre avec son voisin. */
export async function moveChapter(bookId: string, id: string, direction: -1 | 1): Promise<void> {
  const chapters = await chaptersOf(bookId);
  const index = chapters.findIndex((c) => c.id === id);
  const neighbour = chapters[index + direction];
  const current = chapters[index];
  if (!current || !neighbour) return;
  await db.transaction('rw', db.chapters, async () => {
    await db.chapters.update(current.id, { order: neighbour.order });
    await db.chapters.update(neighbour.id, { order: current.order });
  });
}

export async function recordChapterText(id: string, text: string): Promise<void> {
  await db.chapters.update(id, {
    plainText: text,
    wordCount: countWords(text),
    lastSentence: lastSentence(text),
    updatedAt: now(),
  });
}
