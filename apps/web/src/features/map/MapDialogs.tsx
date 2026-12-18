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

export function NameDialog({ onDone }: { onDone: (name: string | undefined) => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onDone(undefined)}
      title={t('map.placePin')}
      footer={
        <Button disabled={!name.trim()} onClick={() => onDone(name.trim())}>
          {t('common.add')}
        </Button>
      }
    >
      <form onSubmit={(e) => (e.preventDefault(), name.trim() && onDone(name.trim()))}>
        <label className="field">
          <span>{t('map.placeName')}</span>
          <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        </label>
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

export function RegionDialog({ map, points, factions, onClose }: { map: MapDoc; points: Point[]; factions: Sheet[]; onClose: () => void }) {
  const { t } = useTranslation();
  const [chosenFaction, setFactionId] = useState<string | undefined>(undefined);
  const factionId = chosenFaction ?? factions[0]?.id ?? '';
  const [newFaction, setNewFaction] = useState('');
  const [name, setName] = useState('');
  const canSave = Boolean(factionId || newFaction.trim());
  async function save() {
    let id = factionId;
    if (!id) id = (await createSheet(map.bookId, 'faction', newFaction.trim())).id;
    await addRegion(map, id, name.trim(), points);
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
        <span>{t('map.region.faction')}</span>
        <select className="input" value={factionId} onChange={(e) => setFactionId(e.target.value)}>
          {factions.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
          <option value="">{t('sheets.newFaction')}</option>
        </select>
      </label>
      {!factionId && (
        <label className="field">
          <span>{t('map.region.newFactionName')}</span>
          <input className="input" value={newFaction} onChange={(e) => setNewFaction(e.target.value)} />
        </label>
      )}
      <label className="field">
        <span>{t('map.region.name')}</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
    </Dialog>
  );
}
