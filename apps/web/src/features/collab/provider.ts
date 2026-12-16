import { HocuspocusProvider } from '@hocuspocus/provider';
import type * as Y from 'yjs';
import { chapterDocumentName } from '@moonbook/shared';
import { validSession } from '../account/oidc';
import { collabUrl, getSession } from '../account/session';

/** Relie le document Yjs local d'un chapitre au serveur de collaboration, pour un auteur connecté (Story 7.5). */
export function attachChapterProvider(doc: Y.Doc, bookId: string, chapterId: string): HocuspocusProvider | undefined {
  const url = collabUrl();
  if (!url || !getSession()) return undefined;
  return new HocuspocusProvider({
    url,
    name: chapterDocumentName(bookId, chapterId),
    document: doc,
    token: async () => (await validSession())?.accessToken ?? '',
  });
}
