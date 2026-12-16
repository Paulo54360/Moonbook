import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog } from '../../components/Dialog';
import { saveQuickNote } from '../../db/notes';
import { useToast } from '../../components/Toast';
import { DictationButton } from './DictationButton';

/** Note rapide : clavier ouvert directement, enregistrement automatique à la fermeture (FR10, UX-DR13). */
export function QuickNoteDialog({ bookId, open, onOpenChange }: { bookId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [text, setText] = useState('');

  async function close() {
    const note = await saveQuickNote(bookId, text);
    setText('');
    onOpenChange(false);
    if (note) toast(t('common.savedLocally'));
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : void close())} title={t('notes.quick')} variant="sheet">
      <textarea
        className="input quick-note__input"
        rows={5}
        value={text}
        placeholder={t('notes.placeholder')}
        aria-label={t('notes.quick')}
        onChange={(e) => setText(e.target.value)}
        autoFocus
      />
      <div className="dialog__footer">
        <DictationButton onText={(spoken) => setText((current) => (current ? `${current} ${spoken}` : spoken))} />
        <button type="button" className="btn btn--primary" onClick={() => void close()}>
          {t('common.save')}
        </button>
      </div>
    </Dialog>
  );
}
