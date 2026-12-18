import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Sheet } from '@moonbook/shared';
import { db } from '../../db/db';
import { deleteSheet, updateSheet } from '../../db/sheets';
import { mentions } from '../../lib/names';
import { Button, IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { ConfirmDialog } from '../../components/Dialog';
import { SheetLinks } from './SheetLinks';
import { SheetKinship } from './SheetKinship';
import { SheetMoodboard } from './SheetMoodboard';

const SAVE_DELAY_MS = 400;

function sameContent(a: Sheet, b: Sheet): boolean {
  return (a.name === b.name || !b.name.trim()) && a.role === b.role && a.description === b.description && JSON.stringify(a.fields) === JSON.stringify(b.fields);
}

/** Enregistre seulement les modifications de l'auteur, jamais en boucle sur les mises à jour de la base. */
function useAutosave(sheet: Sheet, draft: Sheet) {
  useEffect(() => {
    if (sameContent(sheet, draft)) return;
    const timer = window.setTimeout(() => {
      const { name, role, description, fields } = draft;
      void updateSheet(sheet.id, { name: name.trim() ? name : sheet.name, role, description, fields });
    }, SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [sheet, draft]);
}

export function SheetPage() {
  const { sheetId = '' } = useParams();
  const sheet = useLiveQuery(async () => (await db.sheets.get(sheetId)) ?? null, [sheetId]);
  if (sheet === null) return <Navigate to="../sheets" replace />;
  if (!sheet) return null;
  return <SheetEditor key={sheet.id} sheet={sheet} />;
}

function SheetEditor({ sheet }: { sheet: Sheet }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Sheet>(sheet);
  const [deleting, setDeleting] = useState(false);
  useAutosave(sheet, draft);

  const related = useLiveQuery(async () => {
    const [chapters, notes, plots, pins] = await Promise.all([
      db.chapters.where('bookId').equals(sheet.bookId).sortBy('order'),
      db.notes.filter((n) => n.filedTo?.id === sheet.id).toArray(),
      db.plots.where('sheetIds').equals(sheet.id).toArray(),
      db.pins.where('bookId').equals(sheet.bookId).toArray(),
    ]);
    const presences = pins.filter((pin) => pin.presences.some((p) => p.sheetId === sheet.id));
    const placeSheets = await db.sheets.bulkGet(presences.map((p) => p.sheetId));
    return {
      cited: chapters.filter((c) => mentions(c.plainText ?? '', sheet.name)),
      notes,
      plots,
      presences: presences.map((pin, i) => ({ pin, place: placeSheets[i], doing: pin.presences.find((p) => p.sheetId === sheet.id)?.doing ?? '' })),
    };
  }, [sheet.id, sheet.name]);

  if (!related) return null;

  const set = (changes: Partial<Sheet>) => setDraft((d) => ({ ...d, ...changes }));
  const setField = (index: number, changes: Partial<Sheet['fields'][number]>) =>
    set({ fields: draft.fields.map((f, i) => (i === index ? { ...f, ...changes } : f)) });

  return (
    <div className="page sheet">
      <div className="row">
        <IconButton label={t('common.back')} onClick={() => navigate('../sheets')}>
          <Icon name="back" />
        </IconButton>
        <p className="deco-label muted">{t(`sheets.kinds.${sheet.kind}`)}</p>
      </div>
      <input className="sheet__name" aria-label={t('sheets.name')} value={draft.name} onChange={(e) => set({ name: e.target.value })} />
      <label className="field">
        <span>{t('sheets.role')}</span>
        <input className="input" value={draft.role} placeholder={t('sheets.rolePlaceholder')} onChange={(e) => set({ role: e.target.value })} />
      </label>
      <label className="field">
        <span>{t('sheets.description')}</span>
        <textarea className="input" rows={5} value={draft.description} onChange={(e) => set({ description: e.target.value })} />
      </label>

      <SheetMoodboard sheet={sheet} />

      <h2 className="section-label">{t('sheets.fields')}</h2>
      {draft.fields.map((field, index) => (
        <div className="sheet__field" key={index}>
          <input className="input" aria-label={t('sheets.fieldLabel')} placeholder={t('sheets.fieldLabel')} value={field.label} onChange={(e) => setField(index, { label: e.target.value })} />
          <input className="input" aria-label={t('sheets.fieldValue')} placeholder={t('sheets.fieldValue')} value={field.value} onChange={(e) => setField(index, { value: e.target.value })} />
          <IconButton label={t('common.delete')} onClick={() => set({ fields: draft.fields.filter((_, i) => i !== index) })}>
            <Icon name="trash" size={18} />
          </IconButton>
        </div>
      ))}
      <Button variant="secondary" onClick={() => set({ fields: [...draft.fields, { label: '', value: '' }] })}>
        {t('sheets.addField')}
      </Button>

      {sheet.kind === 'character' && <SheetLinks sheet={sheet} />}
      {sheet.kind === 'character' && <SheetKinship sheet={sheet} />}

      <h2 className="section-label">{t('sheets.citedIn')}</h2>
      {related.cited.length ? (
        <ul className="list">
          {related.cited.map((c) => (
            <li key={c.id} className="list-row">
              <Link className="list-row__body" to={`../write/${c.id}`}>
                <span className="list-row__title">{c.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{t('sheets.notCited')}</p>
      )}

      {related.presences.length > 0 && (
        <>
          <h2 className="section-label">{t('sheets.presentAt')}</h2>
          <ul className="list">
            {related.presences.map(({ pin, place, doing }) => (
              <li key={pin.id} className="list-row">
                <Link className="list-row__body" to={`../map/${pin.mapId}?pin=${pin.id}`}>
                  <span className="list-row__main">
                    <span className="list-row__title">{place?.name}</span>
                    {doing ? <small className="list-row__subtitle">{doing}</small> : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {related.plots.length > 0 && (
        <>
          <h2 className="section-label">{t('sheets.plots')}</h2>
          <ul className="list">
            {related.plots.map((plot) => (
              <li key={plot.id} className="list-row">
                <Link className="list-row__body" to={`../plots/${plot.id}`}>
                  <span className="list-row__title">{plot.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {related.notes.length > 0 && (
        <>
          <h2 className="section-label">{t('sheets.notes')}</h2>
          {related.notes.map((note) => (
            <p key={note.id} className="sheet__note">
              {note.text}
            </p>
          ))}
        </>
      )}

      <div className="library__actions">
        <Button variant="secondary" onClick={() => setDeleting(true)}>
          {t('common.delete')}
        </Button>
      </div>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t('sheets.deleteTitle', { name: sheet.name })}
        description={t('sheets.deleteBody')}
        confirmLabel={t('common.delete')}
        onConfirm={async () => {
          await deleteSheet(sheet.id);
          navigate('../sheets', { replace: true });
        }}
      />
    </div>
  );
}
