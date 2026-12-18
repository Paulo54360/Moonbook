import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { FileSource, PMTiles, Protocol } from 'pmtiles';
import { layers, namedFlavor } from '@protomaps/basemaps';
import type { MapDoc, Pin } from '@moonbook/shared';
import { db } from '../../db/db';
import { Button } from '../../components/Button';
import { useToast } from '../../components/Toast';
import { attachRegion } from './realMap';
import { placePin, updatePin } from './maps';
import type { PlaceChoice } from './MapDialogs';
import { paletteOf } from './mapPalette';
import { colors } from '../../design/tokens';

const protocol = new Protocol();
let protocolAdded = false;

function ensureProtocol() {
  if (protocolAdded) return;
  maplibregl.addProtocol('pmtiles', protocol.tile);
  protocolAdded = true;
}

/** Style sans police ni service externe : les noms viennent des lieux de l'auteur. */
function styleFor(key: string): maplibregl.StyleSpecification {
  const flavor = { ...namedFlavor('dark'), background: colors['surface-base'], earth: paletteOf(undefined).terrain.land, water: paletteOf(undefined).terrain.sea };
  return {
    version: 8,
    sources: { protomaps: { type: 'vector', url: `pmtiles://${key}`, attribution: '© OpenStreetMap' } },
    layers: layers('protomaps', flavor).filter((layer) => layer.type !== 'symbol'),
  };
}

interface Props {
  map: MapDoc;
  pins: Pin[];
  placeNames: Record<string, string>;
  placing: boolean;
  onPlaced: () => void;
  onSelect: (pin: Pin) => void;
  askName: () => Promise<PlaceChoice | undefined>;
}

export function RealMapView({ map, pins, placeNames, placing, onPlaced, onSelect, askName }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const container = useRef<HTMLDivElement>(null);
  const instance = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const asset = useLiveQuery(() => (map.imageAssetId ? db.assets.get(map.imageAssetId) : undefined), [map.imageAssetId]);
  const [ready, setReady] = useState(false);
  const latest = useRef({ placing, map, askName, onPlaced });

  useEffect(() => {
    latest.current = { placing, map, askName, onPlaced };
  }, [placing, map, askName, onPlaced]);

  useEffect(() => {
    if (!asset || !container.current) return;
    ensureProtocol();
    const file = new File([asset.blob], `${asset.id}.pmtiles`);
    const tiles = new PMTiles(new FileSource(file));
    protocol.add(tiles);
    const created = new maplibregl.Map({ container: container.current, style: styleFor(tiles.source.getKey()), attributionControl: { compact: true } });
    instance.current = created;
    let alive = true;
    void tiles.getHeader().then((h) => {
      if (!alive) return;
      created.fitBounds([h.minLon, h.minLat, h.maxLon, h.maxLat], { padding: 20, animate: false });
      setReady(true);
    });
    created.on('click', async (event: maplibregl.MapMouseEvent) => {
      const current = latest.current;
      if (!current.placing) return;
      const choice = await current.askName();
      if (!choice) return;
      const pin = await placePin(current.map, choice.name, 0, 0, choice.sheetId);
      await updatePin(pin.id, { lat: event.lngLat.lat, lng: event.lngLat.lng });
      current.onPlaced();
    });
    return () => {
      alive = false;
      created.remove();
      instance.current = null;
      setReady(false);
    };
  }, [asset?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const target = instance.current;
    if (!target || !ready) return;
    markers.current.forEach((m) => m.remove());
    markers.current = pins
      .filter((p) => p.lat !== undefined && p.lng !== undefined)
      .map((pin) => {
        const element = document.createElement('button');
        element.type = 'button';
        element.className = 'real-pin';
        element.textContent = placeNames[pin.sheetId] ?? '';
        element.addEventListener('click', (e) => {
          e.stopPropagation();
          onSelect(pin);
        });
        const marker = new maplibregl.Marker({ element, draggable: true }).setLngLat([pin.lng!, pin.lat!]).addTo(target);
        marker.on('dragend', () => {
          const { lat, lng } = marker.getLngLat();
          void updatePin(pin.id, { lat, lng });
        });
        return marker;
      });
  }, [pins, placeNames, ready, onSelect]);

  if (!map.imageAssetId) {
    return (
      <div className="page real-map__setup">
        <p>{t('map.realHelp')}</p>
        <Button onClick={() => input.current?.click()}>{t('map.realImport')}</Button>
        <input
          ref={input}
          type="file"
          hidden
          accept=".pmtiles"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            await attachRegion(map, file).catch(() => toast(t('map.realUnavailable')));
          }}
        />
      </div>
    );
  }

  return (
    <div className="real-map">
      <div ref={container} className="real-map__canvas" aria-label={map.name} />
      <p className="real-map__note muted">{t('map.realOffline')}</p>
    </div>
  );
}
