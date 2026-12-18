import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { DistanceUnit, FactionRelation, FogStyle, MapDoc, MapGroup, MapStyle, Sheet } from '@moonbook/shared';
import { Button, IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Dialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { safeFileName, saveFile } from '../../lib/files';
import { db } from '../../db/db';
import { DEFAULT_LAYER_ORDER, setFactionRelation, updateMap } from './maps';
import { relationOf, type SceneProps } from './MapScene';
import { exportArea, exportFits, exportMapPng, exportSize, MapExportError, RESOLUTIONS } from './exportMap';
import type { FactionRelationRecord } from './drawingTypes';
import { DEFAULT_MAP_STYLE, MAP_STYLES } from './mapPalette';
import { DISTANCE_UNITS } from './mapScale';

/** Calques : afficher, masquer, réordonner ; état conservé par carte (Story 4.5). */
export function LayersPanel({ map, onReseed, open, onOpenChange, showSecrets, onShowSecrets }: { map: MapDoc; onReseed: (seed: number) => void; open: boolean; onOpenChange: (open: boolean) => void; showSecrets: boolean; onShowSecrets: (show: boolean) => void }) {
  const { t } = useTranslation();
  const order = map.layerOrder ?? DEFAULT_LAYER_ORDER;
  const hidden = new Set(map.hiddenGroups);
  const toggle = (group: MapGroup) => void updateMap(map.id, { hiddenGroups: hidden.has(group) ? map.hiddenGroups.filter((g) => g !== group) : [...map.hiddenGroups, group] });
  const move = (index: number, direction: -1 | 1) => {
    const next = [...order];
    const [item] = next.splice(index, 1);
    next.splice(index + direction, 0, item!);
    void updateMap(map.id, { layerOrder: next });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t('map.layers')} variant="sheet">
      {map.kind === 'drawn' && (
        <div className="field">
          <span>{t('map.style')}</span>
          <div className="choices" role="radiogroup" aria-label={t('map.style')}>
            {MAP_STYLE_NAMES.map((style) => (
              <button key={style} type="button" role="radio" aria-checked={(map.style ?? DEFAULT_MAP_STYLE) === style} className="choice" onClick={() => void updateMap(map.id, { style })}>
                {t(`map.styles.${style}`)}
              </button>
            ))}
          </div>
        </div>
      )}
      <ul className="list">
        {[...order].reverse().map((group) => {
          const index = order.indexOf(group);
          return (
            <li key={group} className="list-row">
              <label className="toggle list-row__body">
                <input type="checkbox" checked={!hidden.has(group)} onChange={() => toggle(group)} />
                <span>{t(`map.groups.${group}`)}</span>
              </label>
              <IconButton label={t('common.moveUp')} disabled={index === order.length - 1} onClick={() => move(index, 1)}>
                <Icon name="up" size={16} />
              </IconButton>
              <IconButton label={t('common.moveDown')} disabled={index === 0} onClick={() => move(index, -1)}>
                <Icon name="down" size={16} />
              </IconButton>
            </li>
          );
        })}
      </ul>
      {map.kind !== 'real' && <Landmarks map={map} />}
      {map.generated && <SeedField key={map.generated.seed} seed={map.generated.seed} onReseed={onReseed} />}
      <label className="toggle">
        <input type="checkbox" checked={showSecrets} onChange={(e) => onShowSecrets(e.target.checked)} />
        <span>{t('map.withSecrets')}</span>
      </label>
    </Dialog>
  );
}

/** Une même graine redonne la même carte : on la note pour retrouver une carte, ou on en tape une. */
function SeedField({ seed, onReseed }: { seed: number; onReseed: (seed: number) => void }) {
  const { t } = useTranslation();
  const [value, setValue] = useState(String(seed));
  const chosen = Number(value);
  return (
    <div className="field">
      <span>{t('map.seed')}</span>
      <div className="row">
        <input className="input" inputMode="numeric" aria-label={t('map.seed')} value={value} onChange={(e) => setValue(e.target.value.replace(/\D/g, ''))} />
        <Button variant="secondary" disabled={value === '' || chosen === seed} onClick={() => onReseed(chosen)}>
          {t('map.seedApply')}
        </Button>
      </div>
      <small className="muted">{t('map.seedHint')}</small>
    </div>
  );
}

function Landmarks({ map }: { map: MapDoc }) {
  const { t } = useTranslation();
  const unit = map.scale?.unit ?? 'km';
  const setScale = (distance: number, nextUnit: DistanceUnit) => void updateMap(map.id, { scale: distance > 0 ? { distance, unit: nextUnit } : undefined });
  return (
    <div className="field">
      <span>{t('map.guides')}</span>
      <label className="toggle">
        <input type="checkbox" checked={map.grid ?? false} onChange={(e) => void updateMap(map.id, { grid: e.target.checked })} />
        <span>{t('map.grid')}</span>
      </label>
      <label className="toggle">
        <input type="checkbox" checked={map.compass ?? false} onChange={(e) => void updateMap(map.id, { compass: e.target.checked })} />
        <span>{t('map.compass')}</span>
      </label>
      <label className="toggle">
        <input type="checkbox" checked={map.legend ?? false} onChange={(e) => void updateMap(map.id, { legend: e.target.checked })} />
        <span>{t('map.legend')}</span>
      </label>
      <div className="row">
        <label className="field">
          <span>{t('map.scaleWidth')}</span>
          <input placeholder="500" className="input" type="number" min={0} step="any" inputMode="decimal" value={map.scale?.distance ?? ''} onChange={(e) => setScale(Number(e.target.value), unit)} />
        </label>
        <label className="field">
          <span>{t('map.scaleUnit')}</span>
          <select className="input" value={unit} onChange={(e) => setScale(map.scale?.distance ?? 0, e.target.value as DistanceUnit)}>
            {DISTANCE_UNITS.map((u) => (
              <option key={u} value={u}>
                {t(`map.units.${u}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

const MAP_STYLE_NAMES = Object.keys(MAP_STYLES) as MapStyle[];
const FOG_STYLES: FogStyle[] = ['cloud', 'parchment', 'night'];

export function FogPanel({ map, tool, onTool }: { map: MapDoc; tool: string; onTool: (tool: 'fogReveal' | 'fogHide' | 'fogPolygon' | 'pan') => void }) {
  const { t } = useTranslation();
  return (
    <div className="map-panel" role="group" aria-label={t('map.fog')}>
      <label className="toggle">
        <input type="checkbox" checked={map.fogEnabled} onChange={(e) => void updateMap(map.id, { fogEnabled: e.target.checked })} />
        <span>{t('map.fogOn')}</span>
      </label>
      {map.fogEnabled && (
        <>
          <div className="choices">
            <button type="button" className="choice" aria-pressed={tool === 'fogReveal'} onClick={() => onTool(tool === 'fogReveal' ? 'pan' : 'fogReveal')}>
              {t('map.fogReveal')}
            </button>
            <button type="button" className="choice" aria-pressed={tool === 'fogPolygon'} onClick={() => onTool(tool === 'fogPolygon' ? 'pan' : 'fogPolygon')}>
              {t('map.tools.region')}
            </button>
            <button type="button" className="choice" aria-pressed={tool === 'fogHide'} onClick={() => onTool(tool === 'fogHide' ? 'pan' : 'fogHide')}>
              {t('map.fogHide')}
            </button>
          </div>
          <div className="choices" role="radiogroup" aria-label={t('map.fogStyle')}>
            {FOG_STYLES.map((style) => (
              <button key={style} type="button" role="radio" aria-checked={(map.fogStyle ?? 'cloud') === style} className="choice" onClick={() => void updateMap(map.id, { fogStyle: style })}>
                {t(`map.fogStyles.${style}`)}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const RELATIONS: FactionRelation[] = ['alliance', 'neutral', 'war'];

/** Relations entre factions, dites en texte (Story 4.10). */
export function FactionsPanel({ bookId, factions, relations, open, onOpenChange }: { bookId: string; factions: Sheet[]; relations: FactionRelationRecord[]; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const pairs = factions.flatMap((a, i) => factions.slice(i + 1).map((b) => [a, b] as const));
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t('map.relations')} variant="sheet">
      {pairs.length === 0 ? <p className="muted">{t('sheets.emptyHelp')}</p> : null}
      <ul className="list">
        {pairs.map(([a, b]) => {
          const current = relationOf(relations, a.id, b.id)?.relation ?? 'neutral';
          return (
            <li key={`${a.id}-${b.id}`} className="faction-pair">
              <span className="faction-pair__names">
                {a.name} · {b.name}
              </span>
              <div className="choices" role="radiogroup" aria-label={`${a.name} · ${b.name}`}>
                {RELATIONS.map((relation) => (
                  <button key={relation} type="button" role="radio" aria-checked={current === relation} className={`choice faction-relation--${relation}`} onClick={() => void setFactionRelation(bookId, a.id, b.id, relation)}>
                    {t(`map.relation.${relation}`)}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}

/** Export PNG : résolution, fond transparent, étiquettes, éléments secrets (Story 4.11). */
export function ExportDialog({ scene, open, onOpenChange }: { scene: Omit<SceneProps, 'baseUrls'>; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [factor, setFactor] = useState<number>(1);
  const [transparent, setTransparent] = useState(false);
  const [labels, setLabels] = useState(true);
  const [secrets, setSecrets] = useState(false);
  const [busy, setBusy] = useState(false);
  const { map } = scene;

  async function run() {
    setBusy(true);
    try {
      const assets = {
        image: map.imageAssetId ? await db.assets.get(map.imageAssetId) : undefined,
        tiles: (
          await Promise.all(
            (map.tiles ?? []).map(async (tile) => {
              const asset = await db.assets.get(tile.assetId);
              return asset ? [{ ...tile, asset }] : [];
            }),
          )
        ).flat(),
      };
      const blob = await exportMapPng({ ...scene, transparent, showLabels: labels, showSecrets: secrets, currentPinId: undefined, selectedPinId: undefined, onPinSelect: undefined, overlay: undefined, fogOpacityFactor: undefined }, assets, factor);
      await saveFile(blob, `${safeFileName(map.name)}.png`);
      onOpenChange(false);
    } catch (error) {
      toast(error instanceof MapExportError ? t('map.exportTooBig') : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('map.exportImage')}
      footer={
        <Button disabled={busy} onClick={() => void run()}>
          {t('map.exportImage')}
        </Button>
      }
    >
      <div className="field">
        <span>{t('map.resolution')}</span>
        <div className="choices" role="radiogroup" aria-label={t('map.resolution')}>
          {RESOLUTIONS.map((f) => {
            const area = exportArea(scene);
            const size = exportSize(area.width, area.height, f);
            return (
              <button key={f} type="button" role="radio" aria-checked={factor === f} className="choice" disabled={!exportFits(size.width, size.height)} onClick={() => setFactor(f)}>
                {size.width} × {size.height}
              </button>
            );
          })}
        </div>
      </div>
      <label className="toggle">
        <input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} />
        <span>{t('map.transparent')}</span>
      </label>
      <label className="toggle">
        <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} />
        <span>{t('map.withLabels')}</span>
      </label>
      <label className="toggle">
        <input type="checkbox" checked={secrets} onChange={(e) => setSecrets(e.target.checked)} />
        <span>{t('map.withSecrets')}</span>
      </label>
    </Dialog>
  );
}
