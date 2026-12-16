import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Sheet } from '@moonbook/shared';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { findDuplicates, guessMapping, rowsToSheets, saveImportedSheets, SheetImportError, type DuplicateChoice, type Row, type Target } from './importSheets';

const TARGETS: Target[] = ['name', 'role', 'description', 'kind', 'field', 'ignore'];

/** Association des colonnes, aperçu et choix pour les doublons avant toute création (Story 5.6). */
export function SheetImportDialog({ bookId, rows, onClose }: { bookId: string; rows: Row[]; onClose: () => void }) {
  const { t } = useTranslation();
  const toast = useToast();
  const columns = Object.keys(rows[0] ?? {});
  const [mapping, setMapping] = useState(() => guessMapping(columns));
  const [duplicates, setDuplicates] = useState<Sheet[] | null>(null);
  const [choice, setChoice] = useState<DuplicateChoice>('merge');

  const label = (target: Target) => {
    if (target === 'ignore') return t('importSheets.ignore');
    if (target === 'field') return t('sheets.fields');
    if (target === 'kind') return t('sheets.title');
    return t(`sheets.${target}`);
  };

  async function run() {
    try {
      const sheets = rowsToSheets(bookId, rows, mapping);
      const found = duplicates ?? (await findDuplicates(bookId, sheets));
      if (found.length && duplicates === null) return setDuplicates(found);
      const count = await saveImportedSheets(bookId, sheets, choice);
      toast(t('errors.importedSheets', { count }));
      onClose();
    } catch (error) {
      toast(error instanceof SheetImportError ? t('errors.sheetImportLine', { line: error.line }) : t('errors.fileUnreadable'));
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('importSheets.title')}
      variant="sheet"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button onClick={() => void run()}>{t('importSheets.run')}</Button>
        </>
      }
    >
      <p className="muted">{t('importSheets.mapping')}</p>
      {columns.map((column) => (
        <label key={column} className="field import-map">
          <span>{column}</span>
          <select className="input" value={mapping[column]} onChange={(e) => setMapping({ ...mapping, [column]: e.target.value as Target })}>
            {TARGETS.map((target) => (
              <option key={target} value={target}>
                {label(target)}
              </option>
            ))}
          </select>
        </label>
      ))}
      <p className="status-line">{t('importSheets.preview', { count: rows.length })}</p>
      {duplicates && duplicates.length > 0 && (
        <section>
          {duplicates.map((d) => (
            <p key={d.id} className="muted">
              {t('importSheets.duplicate', { name: d.name })}
            </p>
          ))}
          <div className="choices" role="radiogroup">
            {(['merge', 'keepBoth', 'skip'] as const).map((c) => (
              <button key={c} type="button" role="radio" aria-checked={choice === c} className="choice" onClick={() => setChoice(c)}>
                {c === 'merge' ? t('importSheets.merge') : c === 'keepBoth' ? t('importSheets.keepBoth') : t('importSheets.skipDuplicate')}
              </button>
            ))}
          </div>
        </section>
      )}
    </Dialog>
  );
}
