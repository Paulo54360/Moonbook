import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { MapDoc, Pin, Sheet } from '@moonbook/shared';
import { Button, IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { ConfirmDialog, Dialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { linkChildMap, removePin, removePresence, setPresence, updatePin } from './maps';
import { PIN_ICONS } from './MapScene';
import { MoodboardGallery } from '../sheets/SheetMoodboard';

interface PinSheetProps {
  pin: Pin;
  place: Sheet | undefined;
  characters: Sheet[];
  maps: MapDoc[];
  onClose: () => void;
  onMove: () => void;
}

/** Feuille basse d'un lieu : qui s'y trouve et ce qu'il y fait (FR20). */
export function PinSheet({ pin, place, characters, maps, onClose, onMove }: PinSheetProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const [presenceSheet, setPresenceSheet] = useState('');
  const [doing, setDoing] = useState('');
  const [removing, setRemoving] = useState(false);
  const childMap = maps.find((m) => m.id === pin.childMapId);
  const nameOf = (id: string) => characters.find((c) => c.id === id)?.name ?? '';
  const otherMaps = maps.filter((m) => m.id !== pin.mapId);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={place?.name ?? ''} variant="sheet">
      {place?.description ? <p className="pin-sheet__desc">{place.description}</p> : null}
      {place && <MoodboardGallery sheet={place} />}

      <div className="row">
        {childMap && <Button onClick={() => navigate(`../map/${childMap.id}`)}>{t('map.openMap')}</Button>}
        <Button variant="secondary" onClick={() => navigate(`../sheets/${pin.sheetId}`)}>
          {t('map.openSheet')}
        </Button>
      </div>

      <h3 className="section-label">{t('map.present')}</h3>
      {pin.presences.length === 0 ? (
        <p className="muted">{t('map.noPresence')}</p>
      ) : (
        <ul className="list">
          {pin.presences.map((presence) => (
            <li key={presence.sheetId} className="list-row">
              <div className="list-row__body">
                <span className="list-row__main">
                  <span className="list-row__title">{nameOf(presence.sheetId)}</span>
                  {presence.doing ? <small className="list-row__subtitle">{presence.doing}</small> : null}
                </span>
              </div>
              <IconButton label={t('common.delete')} onClick={() => void removePresence(pin, presence.sheetId)}>
                <Icon name="close" size={18} />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
      {characters.length > 0 && (
        <form
          className="pin-sheet__presence"
          onSubmit={(e) => {
            e.preventDefault();
            if (!presenceSheet) return;
            void setPresence(pin, { sheetId: presenceSheet, doing: doing.trim() });
            setDoing('');
            setPresenceSheet('');
          }}
        >
          <select className="input" aria-label={t('map.addPresence')} value={presenceSheet} onChange={(e) => setPresenceSheet(e.target.value)}>
            <option value="">{t('map.addPresence')}</option>
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input className="input" aria-label={t('map.doing')} placeholder={t('map.doing')} value={doing} onChange={(e) => setDoing(e.target.value)} />
          <Button type="submit" variant="quiet" disabled={!presenceSheet}>
            {t('common.add')}
          </Button>
        </form>
      )}

      <details className="pin-sheet__more">
        <summary>{t('common.edit')}</summary>
        <div className="field">
          <span>{t('map.icon')}</span>
          <div className="choices">
            {PIN_ICONS.map((icon) => (
              <button key={icon} type="button" className="choice" aria-pressed={pin.icon === icon} onClick={() => void updatePin(pin.id, { icon })}>
                {t(`map.icons.${icon}`)}
              </button>
            ))}
          </div>
        </div>
        <label className="field">
          <span>{t('map.category')}</span>
          <input className="input" defaultValue={pin.category} onBlur={(e) => void updatePin(pin.id, { category: e.target.value.trim() })} />
        </label>
        <label className="toggle">
          <input type="checkbox" checked={pin.secret} onChange={(e) => void updatePin(pin.id, { secret: e.target.checked })} />
          <span>
            {t('map.secret')} — <span className="muted">{t('map.secretHint')}</span>
          </span>
        </label>
        <label className="field">
          <span>{t('map.linkMap')}</span>
          <select
            className="input"
            value={pin.childMapId ?? ''}
            onChange={async (e) => {
              const result = await linkChildMap(pin, e.target.value || undefined);
              if (result === 'loop') toast(t('map.loopRefused'));
            }}
          >
            <option value="">{t('common.none')}</option>
            {otherMaps.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <div className="row">
          <Button variant="quiet" onClick={onMove}>
            {t('map.move')}
          </Button>
          <Button variant="secondary" onClick={() => setRemoving(true)}>
            {t('common.delete')}
          </Button>
        </div>
      </details>

      <ConfirmDialog
        open={removing}
        onOpenChange={setRemoving}
        title={t('map.deletePinTitle', { name: place?.name ?? '' })}
        description={t('map.deleteSheet')}
        confirmLabel={t('map.keepSheet')}
        onConfirm={async () => {
          await removePin(pin, false);
          onClose();
        }}
        extra={
          <Button
            variant="quiet"
            onClick={async () => {
              await removePin(pin, true);
              setRemoving(false);
              onClose();
            }}
          >
            {t('map.deleteSheet')}
          </Button>
        }
      />
    </Dialog>
  );
}
