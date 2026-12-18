import type { FactionRelation, FogReveal, MapDoc, MapGroup, MapTile, Pin, Presence, Sheet } from '@moonbook/shared';
import { db } from '../../db/db';
import { createSheet, deleteSheet } from '../../db/sheets';
import { newId, now } from '../../lib/id';
import { AssetError, imageSize, MAX_IMAGE_PIXELS, prepareImage, storeAsset } from '../export/assets';
import type { DrawItem, Point, Region } from './drawingTypes';
import { generateWorld, type GeneratedPlace, type MapShape } from './generateMap';

export const DEFAULT_LAYER_ORDER: MapGroup[] = ['terrain', 'stamps', 'routes', 'regions', 'labels', 'places'];
export const DRAWN_SIZE = { width: 2400, height: 1600 };
const TILE_THRESHOLD = 4096;
const TILE_SIZE = 2048;
const MAX_FOG_REVEALS = 2000;

function baseMap(bookId: string, name: string, kind: MapDoc['kind'], width: number, height: number): MapDoc {
  const time = now();
  return { id: newId(), bookId, name, kind, width, height, hiddenGroups: [], layerOrder: DEFAULT_LAYER_ORDER, fogEnabled: false, fogStyle: 'cloud', fogReveals: [], createdAt: time, updatedAt: time };
}

/** Découpe une grande image en tuiles pour limiter la mémoire sur téléphone (Story 4.1). */
async function tileImage(bookId: string, blob: Blob, width: number, height: number): Promise<MapTile[]> {
  const bitmap = await createImageBitmap(blob);
  const tiles: MapTile[] = [];
  for (let y = 0; y < height; y += TILE_SIZE) {
    for (let x = 0; x < width; x += TILE_SIZE) {
      const w = Math.min(TILE_SIZE, width - x);
      const h = Math.min(TILE_SIZE, height - y);
      const canvas = new OffscreenCanvas(w, h);
      canvas.getContext('2d')!.drawImage(bitmap, x, y, w, h, 0, 0, w, h);
      const tile = await canvas.convertToBlob({ type: 'image/webp', quality: 0.92 });
      const asset = await storeAsset(bookId, `tile-${x}-${y}`, 'image/webp', 'image', tile);
      tiles.push({ x, y, width: w, height: h, assetId: asset.id });
    }
  }
  bitmap.close();
  return tiles;
}

export async function createImageMap(bookId: string, file: File, name: string): Promise<MapDoc> {
  const { blob, mime } = await prepareImage(file);
  const size = await imageSize(blob).catch(() => {
    throw new AssetError('unreadable');
  });
  if (size.width > MAX_IMAGE_PIXELS || size.height > MAX_IMAGE_PIXELS) throw new AssetError('tooBig');
  const asset = await storeAsset(bookId, file.name, mime, 'image', blob);
  const map = baseMap(bookId, name, 'image', size.width, size.height);
  map.imageAssetId = asset.id;
  try {
    if (mime !== 'image/svg+xml' && (size.width > TILE_THRESHOLD || size.height > TILE_THRESHOLD)) {
      map.tiles = await tileImage(bookId, blob, size.width, size.height).catch(() => undefined);
    }
    await db.maps.add(map);
    return map;
  } catch (error) {
    await db.assets.bulkDelete([asset.id, ...(map.tiles ?? []).map((t) => t.assetId)]);
    throw error;
  }
}

const isUntouched = (sheet: Sheet, pin: Pin) =>
  !sheet.role && !sheet.description && sheet.fields.length === 0 && !sheet.imageAssetId && !sheet.imageAssetIds?.length && pin.presences.length === 0 && !pin.childMapId;

/** Les lieux d'une génération précédente s'en vont ; une fiche où l'on a écrit est gardée, seulement détachée de la carte. */
async function removeGeneratedPlaces(map: MapDoc): Promise<void> {
  const pins = await db.pins.where('mapId').equals(map.id).filter((pin) => Boolean(pin.generated)).toArray();
  for (const pin of pins) {
    const sheet = await db.sheets.get(pin.sheetId);
    if (sheet && isUntouched(sheet, pin)) await deleteSheet(sheet.id);
    else await db.pins.delete(pin.id);
  }
}

async function addGeneratedPlaces(map: MapDoc, places: GeneratedPlace[]): Promise<void> {
  for (const place of places) {
    const pin = await placePin(map, place.name, place.x / map.width, place.y / map.height);
    await db.pins.update(pin.id, { icon: place.icon, generated: true });
  }
}

/** Tire une nouvelle carte de la même forme, avec de nouveaux lieux. Seul le dessin se retrouve par « Annuler ». */
export async function regenerate(map: MapDoc, chosenSeed?: number): Promise<{ items: DrawItem[]; generated: NonNullable<MapDoc['generated']> } | undefined> {
  if (!map.generated) return undefined;
  const seed = chosenSeed ?? Math.floor(Math.random() * 1e9);
  const world = generateWorld(seed, map.generated.shape);
  await removeGeneratedPlaces(map);
  await addGeneratedPlaces(map, world.places);
  return { items: world.items, generated: { shape: map.generated.shape, seed } };
}

export async function createGeneratedMap(bookId: string, name: string, shape: MapShape): Promise<MapDoc> {
  const seed = Math.floor(Math.random() * 1e9);
  const world = generateWorld(seed, shape);
  const map = await createDrawnMap(bookId, name, world.items, { shape, seed });
  await addGeneratedPlaces(map, world.places);
  return map;
}

export async function createDrawnMap(bookId: string, name: string, items: DrawItem[] = [], generated?: MapDoc['generated']): Promise<MapDoc> {
  const map = { ...baseMap(bookId, name, 'drawn', DRAWN_SIZE.width, DRAWN_SIZE.height), legend: true, style: generated ? ('weathered' as const) : ('parchment' as const), ...(generated ? { generated } : {}) };
  await db.transaction('rw', db.maps, db.drawings, async () => {
    await db.maps.add(map);
    await db.drawings.add({ mapId: map.id, bookId, items, updatedAt: now() });
  });
  return map;
}

export async function updateMap(id: string, changes: Partial<Omit<MapDoc, 'id' | 'bookId' | 'createdAt'>>): Promise<void> {
  await db.maps.update(id, { ...changes, updatedAt: now() });
}

/** Ajout atomique au brouillard ; les cercles trop nombreux sont regroupés pour garder un rendu fluide. */
export async function addFogReveals(id: string, reveals: FogReveal[]): Promise<void> {
  await db.maps
    .where('id')
    .equals(id)
    .modify((map) => {
      map.fogReveals = [...map.fogReveals, ...reveals].slice(-MAX_FOG_REVEALS);
      map.updatedAt = now();
    });
}

export async function deleteMap(id: string): Promise<void> {
  const map = await db.maps.get(id);
  if (!map) return;
  const assetIds = [map.imageAssetId, ...(map.tiles ?? []).map((t) => t.assetId)].filter((x): x is string => Boolean(x));
  await db.transaction('rw', [db.maps, db.pins, db.drawings, db.regions, db.assets], async () => {
    await db.maps.delete(id);
    await db.pins.where('mapId').equals(id).delete();
    await db.pins.where('childMapId').equals(id).modify((pin) => {
      delete pin.childMapId;
    });
    await db.drawings.delete(id);
    await db.regions.where('mapId').equals(id).delete();
    await db.assets.bulkDelete(assetIds);
  });
}

/** Cartes qui ne sont ouvertes depuis aucune épingle : les points d'entrée. */
export async function rootMaps(bookId: string): Promise<MapDoc[]> {
  const [maps, pins] = await Promise.all([db.maps.where('bookId').equals(bookId).toArray(), db.pins.where('bookId').equals(bookId).toArray()]);
  const children = new Set(pins.map((p) => p.childMapId).filter(Boolean));
  return maps.filter((m) => !children.has(m.id)).sort((a, b) => a.createdAt - b.createdAt);
}

/** Chemin des cartes jusqu'à celle-ci (fil d'Ariane), en remontant les épingles parentes. */
export async function breadcrumb(mapId: string): Promise<MapDoc[]> {
  const path: MapDoc[] = [];
  const seen = new Set<string>();
  let current = await db.maps.get(mapId);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    path.unshift(current);
    const parentPin = await db.pins.where('childMapId').equals(current.id).first();
    current = parentPin ? await db.maps.get(parentPin.mapId) : undefined;
  }
  return path;
}

/** Vrai si relier `childMapId` à une épingle de `hostMapId` créerait une boucle. */
export async function wouldLoop(hostMapId: string, childMapId: string): Promise<boolean> {
  if (hostMapId === childMapId) return true;
  const stack = [childMapId];
  const seen = new Set<string>();
  while (stack.length) {
    const mapId = stack.pop()!;
    if (mapId === hostMapId) return true;
    if (seen.has(mapId)) continue;
    seen.add(mapId);
    const pins = await db.pins.where('mapId').equals(mapId).toArray();
    pins.forEach((p) => p.childMapId && stack.push(p.childMapId));
  }
  return false;
}

export async function placePin(map: MapDoc, name: string, x: number, y: number, existingSheetId?: string): Promise<Pin> {
  const sheet = existingSheetId ? { id: existingSheetId } : await createSheet(map.bookId, 'place', name);
  const time = now();
  const pin: Pin = {
    id: newId(),
    bookId: map.bookId,
    mapId: map.id,
    sheetId: sheet.id,
    x: Math.min(1, Math.max(0, x)),
    y: Math.min(1, Math.max(0, y)),
    icon: 'city',
    category: '',
    secret: false,
    presences: [],
    createdAt: time,
    updatedAt: time,
  };
  await db.pins.add(pin);
  return pin;
}

export async function updatePin(id: string, changes: Partial<Omit<Pin, 'id' | 'bookId' | 'createdAt'>>): Promise<void> {
  await db.pins.update(id, { ...changes, updatedAt: now() });
}

export async function linkChildMap(pin: Pin, childMapId: string | undefined): Promise<'ok' | 'loop'> {
  if (childMapId && (await wouldLoop(pin.mapId, childMapId))) return 'loop';
  await db.pins.update(pin.id, { childMapId, updatedAt: now() });
  return 'ok';
}

export async function removePin(pin: Pin, deleteSheetToo: boolean): Promise<void> {
  await db.pins.delete(pin.id);
  if (deleteSheetToo) await deleteSheet(pin.sheetId);
}

export async function setPresence(pin: Pin, presence: Presence): Promise<void> {
  const presences = [...pin.presences.filter((p) => p.sheetId !== presence.sheetId), presence];
  await updatePin(pin.id, { presences });
}

export async function removePresence(pin: Pin, sheetId: string): Promise<void> {
  await updatePin(pin.id, { presences: pin.presences.filter((p) => p.sheetId !== sheetId) });
}

export async function addRegion(map: MapDoc, factionId: string, name: string, points: Point[]): Promise<Region> {
  const time = now();
  const region: Region = { id: newId(), bookId: map.bookId, mapId: map.id, factionId, name, points, createdAt: time, updatedAt: time };
  await db.regions.add(region);
  return region;
}

export async function deleteRegion(id: string): Promise<void> {
  await db.regions.delete(id);
}

export async function setFactionRelation(bookId: string, a: string, b: string, relation: FactionRelation): Promise<void> {
  const [first, second] = [a, b].sort() as [string, string];
  const existing = await db.factionRelations.where('a').equals(first).filter((r) => r.b === second).first();
  if (existing) await db.factionRelations.update(existing.id, { relation, updatedAt: now() });
  else await db.factionRelations.add({ id: newId(), bookId, a: first, b: second, relation, updatedAt: now() });
}
