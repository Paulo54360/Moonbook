import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import { plotStatus } from '@moonbook/shared';
import { db } from '../../db/db';
import { createPlot } from '../../db/plots';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ListRow } from '../../components/ListRow';
import { Dialog } from '../../components/Dialog';
import { useBookId } from '../book/useBook';

/** Fils : ouvrir une intrigue en une ligne, statut et avancement (FR23). */
export function PlotsPage() {
  const { t } = useTranslation();
  const bookId = useBookId();
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const plots = useLiveQuery(() => db.plots.where('bookId').equals(bookId).toArray(), [bookId]);
  if (!plots) return null;

  const sorted = [...plots].sort((a, b) => Number(plotStatus(a) === 'resolved') - Number(plotStatus(b) === 'resolved') || b.updatedAt - a.updatedAt);

  async function create() {
    if (!title.trim()) return;
    await createPlot(bookId, title);
    setTitle('');
    setCreating(false);
  }

  return (
    <div className="page">
      <h1 className="page-title">{t('plots.title')}</h1>
      {sorted.length === 0 ? (
        <EmptyState title={t('plots.emptyTitle')} help={t('plots.emptyHelp')} action={<Button onClick={() => setCreating(true)}>{t('plots.create')}</Button>} />
      ) : (
        <>
          <ul className="list">
            {sorted.map((plot) => (
              <ListRow
                key={plot.id}
                title={plot.title}
                subtitle={t(`plots.status.${plotStatus(plot)}`)}
                meta={t('plots.progress', { count: plot.steps.length })}
                to={`../plots/${plot.id}`}
              />
            ))}
          </ul>
          <div className="library__actions">
            <Button onClick={() => setCreating(true)}>{t('plots.create')}</Button>
          </div>
        </>
      )}
      <Dialog
        open={creating}
        onOpenChange={setCreating}
        title={t('plots.create')}
        footer={
          <Button disabled={!title.trim()} onClick={() => void create()}>
            {t('common.save')}
          </Button>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void create();
          }}
        >
          <label className="field">
            <span>{t('plots.titleLabel')}</span>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
          </label>
        </form>
      </Dialog>
    </div>
  );
}
