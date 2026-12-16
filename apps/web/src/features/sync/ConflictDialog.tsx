import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SyncConflict } from '../../db/db';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { formatConflictValue, resolveConflict } from './conflicts';

interface ConflictDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conflicts: SyncConflict[];
}

/** Résolution de conflits de synchro : garder sa version, celle de l'autre, ou fusionner (Story 8.5, UX-DR17). */
export function ConflictDialog({ open, onOpenChange, conflicts }: ConflictDialogProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const current = conflicts[0];
  const [merging, setMerging] = useState(false);
  const [mergedText, setMergedText] = useState('');

  if (!current) return null;

  const isStringField = typeof current.localValue === 'string' && typeof current.remoteValue === 'string';

  async function choose(choice: 'local' | 'remote' | 'merged') {
    if (!current) return;
    await resolveConflict(current, choice, choice === 'merged' ? mergedText : undefined);
    setMerging(false);
    setMergedText('');
    toast(t('conflicts.resolved'));
    if (conflicts.length <= 1) onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t('conflicts.title')} description={t('conflicts.description')}>
      <p className="section-label">
        {current.recordLabel} · {current.field}
      </p>
      <div className="conflict__columns">
        <div className="conflict__card">
          <span className="section-label">{t('conflicts.localVersion')}</span>
          <p>{formatConflictValue(current.localValue)}</p>
          <Button variant="secondary" onClick={() => void choose('local')}>
            {t('conflicts.keepMine')}
          </Button>
        </div>
        <div className="conflict__card">
          <span className="section-label">{t('conflicts.remoteVersion')}</span>
          <p>{formatConflictValue(current.remoteValue)}</p>
          <Button variant="secondary" onClick={() => void choose('remote')}>
            {t('conflicts.keepTheirs')}
          </Button>
        </div>
      </div>
      {isStringField ? (
        merging ? (
          <div className="conflict__merge">
            <textarea
              className="textarea"
              rows={4}
              aria-label={t('conflicts.mergeLabel')}
              value={mergedText}
              onChange={(e) => setMergedText(e.target.value)}
            />
            <div className="row">
              <Button onClick={() => void choose('merged')}>{t('conflicts.applyMerge')}</Button>
              <Button variant="quiet" onClick={() => setMerging(false)}>
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="quiet"
            onClick={() => {
              setMergedText(`${String(current.localValue)}\n${String(current.remoteValue)}`);
              setMerging(true);
            }}
          >
            {t('conflicts.merge')}
          </Button>
        )
      ) : null}
      <p className="muted">{t('conflicts.historyNotice')}</p>
    </Dialog>
  );
}
