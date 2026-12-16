import { db } from '../../db/db';
import { openChapterDoc } from '../../db/chapterDoc';
import { recordChapterText } from '../../db/chapters';
import { blocksFromDoc, plainText } from '../../lib/chapterContent';

const TIMEOUT_MS = 10_000;
const synced = new Map<string, number>();

/** Met à jour en arrière-plan le texte des chapitres non ouverts, un à la fois. */
export async function syncChapterTexts(bookIds: string[]): Promise<void> {
  for (const bookId of bookIds) {
    for (const chapter of await db.chapters.where('bookId').equals(bookId).toArray()) {
      if (synced.get(chapter.id) === chapter.updatedAt) continue;
      const opened = openChapterDoc(chapter.id, bookId);
      try {
        await opened.ready;
        if (!opened.provider) return;
        await new Promise<void>((resolve, reject) => {
          const timer = window.setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS);
          opened.provider!.on('synced', () => {
            window.clearTimeout(timer);
            resolve();
          });
        });
        await recordChapterText(chapter.id, plainText(blocksFromDoc(opened.doc)));
        synced.set(chapter.id, (await db.chapters.get(chapter.id))?.updatedAt ?? chapter.updatedAt);
      } catch {
        return;
      } finally {
        await opened.close();
      }
    }
  }
}
