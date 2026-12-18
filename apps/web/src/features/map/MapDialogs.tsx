import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { MapDoc, Sheet } from '@moonbook/shared';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { newId } from '../../lib/id';
import { createSheet } from '../../db/sheets';
import type { DrawItem, Point } from './drawingTypes';
import { fitLabel, polylineLength } from './drawingOps';
import { addRegion } from './maps';

export interface PlaceChoice {
  name: string;
  /** Fiche de lieu déjà écrite, à poser sur la carte au lieu d'en créer une. */
  sheetId?: string;
}

export function NameDialog({ places, onDone }: { places: Sheet[]; onDone: (choice: PlaceChoice | undefined) => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onDone(undefined)}
      title={t('map.placePin')}
      footer={
        <Button disabled={!name.trim()} onClick={() => onDone({ name: name.trim() })}>
          {t('common.add')}
        </Button>
      }
    >
      <form onSubmit={(e) => (e.preventDefault(), name.trim() && onDone({ name: name.trim() }))}>
        <label className="field">
          <span>{t('map.placeName')}</span>
          <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        {places.length > 0 && (
          <label className="field">
            <span>{t('map.placeExisting')}</span>
            <select className="input" value="" onChange={(e) => onDone({ name: places.find((p) => p.id === e.target.value)?.name ?? '', sheetId: e.target.value })}>
              <option value="">{t('map.placeExistingNone')}</option>
              {places.map((place) => (
                <option key={place.id} value={place.id}>
                  {place.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </form>
    </Dialog>
  );
}

/** Étiquette courbe : refusée sous la taille lisible minimale (Story 4.8). */
export function LabelDialog({ points, commit, onClose }: { points: Point[]; commit: (change: (items: DrawItem[]) => DrawItem[]) => void; onClose: () => void }) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [font, setFont] = useState<'display' | 'deco'>('display');
  const fit = fitLabel(text, polylineLength(points), 48);
  const valid = text.trim() !== '' && fit.fits;
  const save = () => {
    if (!valid) return;
    commit((items) => [...items, { kind: 'label', id: newId(), text: text.trim(), points, size: fit.size, font }]);
    onClose();
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('map.tools.label')}
      footer={
        <Button disabled={!valid} onClick={save}>
          {t('common.add')}
        </Button>
      }
    >
      <form onSubmit={(e) => (e.preventDefault(), save())}>
        <label className="field">
          <span>{t('map.labelText')}</span>
          <input className="input" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
        </label>
      </form>
      <div className="choices">
        <button type="button" className="choice" aria-pressed={font === 'display'} onClick={() => setFont('display')}>
          {t('map.fontDisplay')}
        </button>
        <button type="button" className="choice" aria-pressed={font === 'deco'} onClick={() => setFont('deco')}>
          {t('map.fontDeco')}
        </button>
      </div>
      {text.trim() && !fit.fits ? <p role="alert">{t('map.labelTooSmall')}</p> : null}
    </Dialog>
  );
}

const TERRITORY_KINDS = ['faction', 'place'] as const;

export function RegionDialog({ map, points, sheets, onClose }: { map: MapDoc; points: Point[]; sheets: Sheet[]; onClose: () => void }) {
  const { t } = useTranslation();
  const [kind, setKind] = useState<(typeof TERRITORY_KINDS)[number]>('faction');
  const [chosen, setChosen] = useState('');
  const [name, setName] = useState('');
  const candidates = sheets.filter((s) => s.kind === kind);
  const canSave = Boolean(chosen || name.trim());
  async function save() {
    const sheet = chosen ? candidates.find((s) => s.id === chosen) : await createSheet(map.bookId, kind, name.trim());
    if (sheet) await addRegion(map, sheet.id, sheet.name, points);
    onClose();
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('map.region.assign')}
      footer={
        <Button disabled={!canSave} onClick={() => void save()}>
          {t('common.save')}
        </Button>
      }
    >
      <label className="field">
        <span>{t('map.region.kind')}</span>
        <select
          className="input"
          value={kind}
          onChange={(e) => {
            setKind(e.target.value as (typeof TERRITORY_KINDS)[number]);
            setChosen('');
          }}
        >
          {TERRITORY_KINDS.map((k) => (
            <option key={k} value={k}>
              {t(`map.region.kinds.${k}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>{t('map.region.sheet')}</span>
        <select className="input" value={chosen} onChange={(e) => setChosen(e.target.value)}>
          <option value="">{t('map.region.create')}</option>
          {candidates.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      {!chosen && (
        <label className="field">
          <span>{t('map.region.name')}</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
      )}
    </Dialog>
  );
}
