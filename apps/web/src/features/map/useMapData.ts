import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { MapDoc } from '@moonbook/shared';
import { db } from '../../db/db';

/** URLs locales (blob:) de l'image et des tuiles d'une carte, libérées au démontage. */
export function useBaseUrls(map: MapDoc | undefined) {
  const ids = useMemo(() => (map ? [map.imageAssetId, ...(map.tiles ?? []).map((t) => t.assetId)].filter((x): x is string => Boolean(x)) : []), [map]);
  const key = ids.join(',');
  const [urls, setUrls] = useState(new Map<string, string>());
  useEffect(() => {
    let alive = true;
    const created = new Map<string, string>();
    void db.assets.bulkGet(key ? key.split(',') : []).then((assets) => {
      if (!alive) return;
      assets.forEach((a) => a && created.set(a.id, URL.createObjectURL(a.blob)));
      setUrls(created);
    });
    return () => {
      alive = false;
      created.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [key]);
  return {
    imageUrl: map?.imageAssetId ? urls.get(map.imageAssetId) : undefined,
    tiles: (map?.tiles ?? []).flatMap((tile) => {
      const url = urls.get(tile.assetId);
      return url ? [{ ...tile, url }] : [];
    }),
  };
}

export function useMapData(map: MapDoc | undefined) {
  return useLiveQuery(async () => {
    if (!map) return undefined;
    const [pins, drawing, regions, sheets, relations] = await Promise.all([
      db.pins.where('mapId').equals(map.id).toArray(),
      db.drawings.get(map.id),
      db.regions.where('mapId').equals(map.id).toArray(),
      db.sheets.where('bookId').equals(map.bookId).toArray(),
      db.factionRelations.where('bookId').equals(map.bookId).toArray(),
    ]);
    return {
      pins,
      items: drawing?.items ?? [],
      regions,
      sheets,
      factions: sheets.filter((s) => s.kind === 'faction'),
      territories: sheets.filter((s) => s.kind === 'faction' || s.kind === 'place'),
      characters: sheets.filter((s) => s.kind === 'character'),
      placeNames: Object.fromEntries(sheets.map((s) => [s.id, s.name])),
      relations,
    };
  }, [map?.id, map?.bookId]);
}
