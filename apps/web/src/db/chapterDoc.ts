import * as Y from 'yjs';
import { IndexeddbPersistence } from 'y-indexeddb';
import type { HocuspocusProvider } from '@hocuspocus/provider';
import { attachChapterProvider } from '../features/collab/provider';

/** Le texte d'un chapitre vit dans un document Yjs (AD-3), persisté localement. */
export const FRAGMENT = 'body';

export function chapterRoom(chapterId: string): string {
  return `moonbook-chapter-${chapterId}`;
}

export interface OpenedChapterDoc {
  doc: Y.Doc;
  persistence: IndexeddbPersistence;
  provider?: HocuspocusProvider;
  ready: Promise<void>;
  close: () => Promise<void>;
}

/** Avec `bookId` et un auteur connecté, le document se synchronise aussi avec le serveur. */
export function openChapterDoc(chapterId: string, bookId?: string): OpenedChapterDoc {
  const doc = new Y.Doc();
  const persistence = new IndexeddbPersistence(chapterRoom(chapterId), doc);
  const ready = persistence.whenSynced.then(() => undefined);
  const provider = bookId ? attachChapterProvider(doc, bookId, chapterId) : undefined;
  return {
    doc,
    persistence,
    provider,
    ready,
    close: async () => {
      provider?.destroy();
      await persistence.destroy();
      doc.destroy();
    },
  };
}

export async function deleteChapterDoc(chapterId: string): Promise<void> {
  const opened = openChapterDoc(chapterId);
  await opened.ready;
  await opened.persistence.clearData();
  opened.doc.destroy();
}

/** Lit le contenu d'un chapitre une fois, sans le garder ouvert. */
export async function readChapterUpdate(chapterId: string): Promise<Uint8Array> {
  const opened = openChapterDoc(chapterId);
  await opened.ready;
  const update = Y.encodeStateAsUpdate(opened.doc);
  await opened.close();
  return update;
}

export async function writeChapterUpdate(chapterId: string, update: Uint8Array): Promise<void> {
  const opened = openChapterDoc(chapterId);
  await opened.ready;
  Y.applyUpdate(opened.doc, update);
  await opened.close();
}
