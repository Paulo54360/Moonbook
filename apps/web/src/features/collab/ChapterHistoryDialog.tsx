import { useEffect, useState } from 'react';
import * as Y from 'yjs';
import { useTranslation } from 'react-i18next';
import type { ChapterVersionMeta } from '@moonbook/shared';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { FRAGMENT } from '../../db/chapterDoc';
import { blocksFromDoc, plainText, type Block } from '../../lib/chapterContent';
import { listChapterVersions, readChapterVersion } from '../sync/api';

interface ChapterHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookId: string;
  chapterId: string;
  doc: Y.Doc | null;
  readOnly: boolean;
}

/** Applique les blocs d'un instantané dans le document Yjs actif comme une nouvelle version (Story 8.6). */
function replaceFragmentWithBlocks(doc: Y.Doc, blocks: Block[]): void {
  const fragment = doc.getXmlFragment(FRAGMENT);
  doc.transact(() => {
    if (fragment.length > 0) fragment.delete(0, fragment.length);
    for (const block of blocks) {
      const el = new Y.XmlElement(block.type === 'heading' ? 'heading' : 'paragraph');
      if (block.type === 'heading') el.setAttribute('level', '2');
      const text = new Y.XmlText();
      for (const run of block.runs) {
        if (!run.text) continue;
        const attrs: Record<string, unknown> = {};
        if (run.bold) attrs.bold = {};
        if (run.italic) attrs.italic = {};
        text.insert(text.length, run.text, Object.keys(attrs).length ? attrs : undefined);
      }
      el.insert(0, [text]);
      fragment.insert(fragment.length, [el]);
    }
  });
}

/** Historique daté des instantanés d'un chapitre avec aperçu et restauration non destructive (Story 8.6). */
export function ChapterHistoryDialog({ open, onOpenChange, bookId, chapterId, doc, readOnly }: ChapterHistoryDialogProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const [versions, setVersions] = useState<ChapterVersionMeta[] | null>(null);
  const [selected, setSelected] = useState<ChapterVersionMeta | null>(null);
  const [previewBlocks, setPreviewBlocks] = useState<Block[] | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    void listChapterVersions(bookId, chapterId)
      .then((list) => {
        if (alive) setVersions(list);
      })
      .catch(() => {
        if (alive) setVersions([]);
      });
    return () => {
      alive = false;
    };
  }, [open, bookId, chapterId]);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setVersions(null);
      setSelected(null);
      setPreviewBlocks(null);
    }
    onOpenChange(next);
  };

  async function inspect(version: ChapterVersionMeta) {
    setSelected(version);
    setLoadingPreview(true);
    try {
      const state = await readChapterVersion(bookId, chapterId, version.id);
      const snapshotDoc = new Y.Doc();
      Y.applyUpdate(snapshotDoc, state);
      setPreviewBlocks(blocksFromDoc(snapshotDoc));
      snapshotDoc.destroy();
    } catch {
      setPreviewBlocks(null);
      toast(t('common.error'));
    } finally {
      setLoadingPreview(false);
    }
  }

  function restore() {
    if (!doc || !previewBlocks || readOnly) return;
    replaceFragmentWithBlocks(doc, previewBlocks);
    toast(t('history.restored'));
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} title={t('history.title')} variant="sheet">
      {versions === null ? <p className="muted">{t('common.loading')}</p> : null}
      {versions !== null && versions.length === 0 ? <p className="muted">{t('history.empty')}</p> : null}
      {versions !== null && versions.length > 0 ? (
        <ul className="list">
          {versions.map((v) => (
            <li key={v.id} className="list-row">
              <button type="button" className="list-row__body" onClick={() => void inspect(v)}>
                <span className="list-row__title">{new Date(v.createdAt).toLocaleString()}</span>
                <span className="list-row__sub">{v.author || t('history.unknownAuthor')}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {selected ? (
        <section className="history__preview">
          <h3 className="section-label">{t('history.preview')}</h3>
          {loadingPreview ? (
            <p className="muted">{t('common.loading')}</p>
          ) : (
            <>
              <pre className="history__text">{plainText(previewBlocks ?? []) || t('preview.empty')}</pre>
              {!readOnly ? (
                <Button onClick={restore}>{t('history.restore')}</Button>
              ) : (
                <p className="muted">{t('editor.readOnlyReason')}</p>
              )}
            </>
          )}
        </section>
      ) : null}
    </Dialog>
  );
}
