import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import type { Note, Sheet } from '@moonbook/shared';
import { db } from '../../db/db';
import { deleteNote, fileNote, inboxOf } from '../../db/notes';
import { findMentioned } from '../../lib/names';
import { Button, IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Dialog } from '../../components/Dialog';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../components/Toast';
import { useBookId } from '../book/useBook';

/** Boîte de réception : un seul bouton « Ranger dans… », suggestion par noms de fiches (FR11). */
export function InboxPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const bookId = useBookId();
  const [choosing, setChoosing] = useState<Note | null>(null);
  const data = useLiveQuery(async () => {
    const [notes, sheets, chapters] = await Promise.all([inboxOf(bookId), db.sheets.where('bookId').equals(bookId).toArray(), db.chapters.where('bookId').equals(bookId).sortBy('order')]);
    return { notes, sheets, chapters };
  }, [bookId]);
  if (!data) return null;

  async function file(note: Note, destination: { kind: 'sheet' | 'chapter'; id: string; name: string }) {
    await fileNote(note.id, { kind: destination.kind, id: destination.id });
    setChoosing(null);
    toast(t('notes.filed', { name: destination.name }));
  }

  return (
    <div className="page">
      <h1 className="page-title">{t('notes.inbox')}</h1>
      {data.notes.length === 0 ? (
        <EmptyState title={t('notes.inbox')} help={t('notes.emptyInbox')} />
      ) : (
        <ul className="list">
          {data.notes.map((note) => {
            const suggestion: Sheet | undefined = findMentioned(note.text, data.sheets)[0];
            return (
              <li key={note.id} className="inbox__note">
                <p className="inbox__text">{note.text}</p>
                {note.authorName ? <p className="muted">{t('notes.byAuthor', { author: note.authorName })}</p> : null}
                <div className="row">
                  {suggestion ? (
                    <Button variant="quiet" onClick={() => void file(note, { kind: 'sheet', id: suggestion.id, name: suggestion.name })}>
                      {t('notes.suggestion', { name: suggestion.name })}
                    </Button>
                  ) : null}
                  <Button variant="secondary" onClick={() => setChoosing(note)}>
                    {t('notes.fileInto')}
                  </Button>
                  <IconButton label={t('common.delete')} onClick={() => void deleteNote(note.id)}>
                    <Icon name="trash" size={18} />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Dialog open={choosing !== null} onOpenChange={(open) => !open && setChoosing(null)} title={t('notes.chooseDestination')} variant="sheet">
        {(['character', 'place', 'faction'] as const).map((kind) => {
          const list = data.sheets.filter((s) => s.kind === kind);
          if (!list.length) return null;
          return (
            <section key={kind}>
              <h2 className="section-label">{t(`sheets.kindsPlural.${kind}`)}</h2>
              <div className="choices">
                {list.map((sheet) => (
                  <button key={sheet.id} type="button" className="choice" onClick={() => choosing && void file(choosing, { kind: 'sheet', id: sheet.id, name: sheet.name })}>
                    {sheet.name}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
        <h2 className="section-label">{t('editor.chapters')}</h2>
        <div className="choices">
          {data.chapters.map((chapter) => (
            <button key={chapter.id} type="button" className="choice" onClick={() => choosing && void file(choosing, { kind: 'chapter', id: chapter.id, name: chapter.title })}>
              {chapter.title}
            </button>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
