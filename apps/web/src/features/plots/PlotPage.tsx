import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PLOT_STEPS, plotStatus } from '@moonbook/shared';
import { db } from '../../db/db';
import { associateSheet, deletePlot, toggleStep, updatePlot } from '../../db/plots';
import { Button, IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { ConfirmDialog, Dialog } from '../../components/Dialog';

/** Frise d'intrigue en quatre étapes, cochables à la main (FR24). */
export function PlotPage() {
  const { t } = useTranslation();
  const { plotId = '' } = useParams();
  const navigate = useNavigate();
  const plot = useLiveQuery(async () => (await db.plots.get(plotId)) ?? null, [plotId]);
  const sheets = useLiveQuery(async () => (plot ? db.sheets.where('bookId').equals(plot.bookId).toArray() : []), [plot?.bookId]);
  const [associating, setAssociating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (plot === null) return <Navigate to="../plots" replace />;
  if (!plot || !sheets) return null;

  const linked = sheets.filter((s) => plot.sheetIds.includes(s.id));
  const status = plotStatus(plot);

  return (
    <div className="page plot">
      <div className="row">
        <IconButton label={t('common.back')} onClick={() => navigate('../plots')}>
          <Icon name="back" />
        </IconButton>
        <p className="deco-label muted">{t(`plots.status.${status}`)}</p>
      </div>
      <input
        key={plot.id}
        className="sheet__name"
        aria-label={t('plots.titleLabel')}
        defaultValue={plot.title}
        onBlur={(e) => {
          const title = e.target.value.trim();
          if (title && title !== plot.title) void updatePlot(plot.id, { title });
        }}
      />

      <h2 className="section-label">{t('plots.timeline')}</h2>
      <ol className="timeline">
        {PLOT_STEPS.map((step) => {
          const done = plot.steps.includes(step);
          return (
            <li key={step} className={`timeline__step${done ? ' timeline__step--done' : ''}`}>
              <label>
                <input type="checkbox" checked={done} onChange={() => void toggleStep(plot.id, step)} />
                <span className="timeline__mark" aria-hidden="true" />
                <span>{t(`plots.steps.${step}`)}</span>
              </label>
            </li>
          );
        })}
      </ol>
      <p className="status-line">{t('plots.progress', { count: plot.steps.length })}</p>

      <h2 className="section-label">{t('plots.linkedSheets')}</h2>
      <ul className="list">
        {linked.map((sheet) => (
          <li key={sheet.id} className="list-row">
            <Link className="list-row__body" to={`../sheets/${sheet.id}`}>
              <span className="list-row__title">{sheet.name}</span>
              <span className="list-row__meta">{t(`sheets.kinds.${sheet.kind}`)}</span>
            </Link>
            <IconButton label={t('common.delete')} onClick={() => void associateSheet(plot.id, sheet.id, false)}>
              <Icon name="close" size={18} />
            </IconButton>
          </li>
        ))}
      </ul>
      <Button variant="secondary" onClick={() => setAssociating(true)}>
        {t('plots.associate')}
      </Button>

      <div className="library__actions">
        <Button variant="secondary" onClick={() => setDeleting(true)}>
          {t('common.delete')}
        </Button>
      </div>

      <Dialog open={associating} onOpenChange={setAssociating} title={t('plots.associate')} variant="sheet">
        <div className="choices">
          {sheets.map((sheet) => (
            <button key={sheet.id} type="button" className="choice" aria-pressed={plot.sheetIds.includes(sheet.id)} onClick={() => void associateSheet(plot.id, sheet.id, !plot.sheetIds.includes(sheet.id))}>
              {sheet.name}
            </button>
          ))}
        </div>
      </Dialog>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t('plots.deleteTitle', { title: plot.title })}
        description={t('plots.deleteBody')}
        confirmLabel={t('common.delete')}
        onConfirm={async () => {
          await deletePlot(plot.id);
          navigate('../plots', { replace: true });
        }}
      />
    </div>
  );
}
