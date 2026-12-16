import { useEffect, useState } from 'react';
import type * as Y from 'yjs';
import type { HocuspocusProvider } from '@hocuspocus/provider';
import { openChapterDoc } from '../../db/chapterDoc';
import { recordChapterText } from '../../db/chapters';
import { blocksFromDoc, plainText, type Block } from '../../lib/chapterContent';

const RECORD_DELAY_MS = 300;

/** Ouvre le document Yjs d'un chapitre, sauvegarde continue et blocs dérivés pour l'aperçu. */
export function useChapterDoc(chapterId: string | undefined, bookId?: string) {
  const [doc, setDoc] = useState<Y.Doc | null>(null);
  const [provider, setProvider] = useState<HocuspocusProvider | undefined>(undefined);
  const [blocks, setBlocks] = useState<Block[]>([]);

  useEffect(() => {
    if (!chapterId) return;
    const opened = openChapterDoc(chapterId, bookId);
    let timer: number | undefined;
    let alive = true;
    let loaded = false;

    const record = () => {
      window.clearTimeout(timer);
      timer = undefined;
      const next = blocksFromDoc(opened.doc);
      setBlocks(next);
      return recordChapterText(chapterId, plainText(next));
    };
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void record(), RECORD_DELAY_MS);
    };
    const flushOnHide = () => {
      if (timer !== undefined && (document.visibilityState === 'hidden' || !document.hasFocus())) void record();
    };
    window.addEventListener('pagehide', flushOnHide);
    document.addEventListener('visibilitychange', flushOnHide);

    void opened.ready.then(() => {
      if (!alive) return;
      loaded = true;
      setDoc(opened.doc);
      setProvider(opened.provider);
      setBlocks(blocksFromDoc(opened.doc));
      opened.doc.on('update', refresh);
    });

    return () => {
      alive = false;
      window.removeEventListener('pagehide', flushOnHide);
      document.removeEventListener('visibilitychange', flushOnHide);
      opened.doc.off('update', refresh);
      window.clearTimeout(timer);
      const flush = loaded ? recordChapterText(chapterId, plainText(blocksFromDoc(opened.doc))) : Promise.resolve();
      void flush.finally(() => void opened.close());
      setDoc(null);
      setProvider(undefined);
    };
  }, [chapterId, bookId]);

  return { doc, blocks, provider };
}
