import type { Book, Chapter } from '@moonbook/shared';
import { db } from '../../db/db';
import { chaptersOf } from '../../db/chapters';
import { readChapterUpdate } from '../../db/chapterDoc';
import { blocksFromUpdate, plainText, type Block } from '../../lib/chapterContent';

export interface ChapterContent {
  chapter: Chapter;
  blocks: Block[];
  update: Uint8Array;
}

export interface BookContent {
  book: Book;
  chapters: ChapterContent[];
}

export async function loadBookContent(bookId: string): Promise<BookContent> {
  const book = await db.books.get(bookId);
  if (!book) throw new Error('book not found');
  const chapters = await chaptersOf(bookId);
  const contents = await Promise.all(
    chapters.map(async (chapter) => {
      const update = await readChapterUpdate(chapter.id);
      return { chapter, update, blocks: blocksFromUpdate(update) };
    }),
  );
  return { book, chapters: contents };
}

export function hasText(content: BookContent): boolean {
  return content.chapters.some((c) => plainText(c.blocks).trim().length > 0);
}
