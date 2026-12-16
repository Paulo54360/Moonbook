import type { MapDoc } from '@moonbook/shared';
import { db } from '../../db/db';
import { newId, now } from '../../lib/id';
import { storeAsset } from '../export/assets';
import { DEFAULT_LAYER_ORDER } from './maps';

export const PMTILES_MAX_BYTES = 500 * 1024 * 1024;

export async function createRealMap(bookId: string, name: string): Promise<MapDoc> {
  const time = now();
  const map: MapDoc = { id: newId(), bookId, name, kind: 'real', width: 1, height: 1, hiddenGroups: [], layerOrder: DEFAULT_LAYER_ORDER, fogEnabled: false, fogReveals: [], createdAt: time, updatedAt: time };
  await db.maps.add(map);
  return map;
}

/** Fond de carte hors ligne : un extrait PMTiles de la région, gardé sur l'appareil (Story 4.12). */
export async function attachRegion(map: MapDoc, file: File): Promise<void> {
  if (!file.name.toLowerCase().endsWith('.pmtiles') || file.size > PMTILES_MAX_BYTES) throw new Error('unsupported');
  const magic = new TextDecoder().decode(await file.slice(0, 7).arrayBuffer());
  if (magic !== 'PMTiles') throw new Error('unsupported');
  const asset = await storeAsset(map.bookId, file.name, 'application/vnd.pmtiles', 'document', file);
  await db.maps.update(map.id, { imageAssetId: asset.id, region: file.name.replace(/\.pmtiles$/i, ''), updatedAt: now() });
  if (map.imageAssetId) await db.assets.delete(map.imageAssetId);
}
