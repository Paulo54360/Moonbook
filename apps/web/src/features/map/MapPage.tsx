import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { db } from '../../db/db';
import { useBook } from '../book/useBook';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ListRow } from '../../components/ListRow';
import { useToast } from '../../components/Toast';
import { AssetError } from '../export/assets';
import { MAP_SHAPES, generateMap } from './generateMap';
import { createDrawnMap, createImageMap, rootMaps } from './maps';
import { createRealMap } from './realMap';
import { MapView } from './MapView';

function MapCreateActions({ bookId }: { bookId: string }) {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function importImage(file: File) {
    setBusy(true);
    try {
      const map = await createImageMap(bookId, file, file.name.replace(/\.[^.]+$/, '') || t('map.newMapName'));
      navigate(map.id);
    } catch (error) {
      toast(error instanceof AssetError && error.message === 'tooBig' ? t('map.tooBig') : t('map.unsupported'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="map-create">
      <Button disabled={busy} onClick={() => input.current?.click()}>
        {t('map.import')}
      </Button>
      <Button variant="secondary" onClick={async () => navigate((await createDrawnMap(bookId, t('map.newMapName'))).id)}>
        {t('map.draw')}
      </Button>
      <div className="map-generate" role="group" aria-label={t('map.generate')}>
        <span>{t('map.generate')}</span>
        {MAP_SHAPES.map((shape) => (
          <Button key={shape} variant="secondary" onClick={async () => navigate((await createDrawnMap(bookId, t('map.newMapName'), generateMap(Math.floor(Math.random() * 1e9), shape))).id)}>
            {t(`map.shapes.${shape}`)}
          </Button>
        ))}
      </div>
      <Button variant="quiet" onClick={async () => navigate((await createRealMap(bookId, t('map.real'))).id)}>
        {t('map.real')}
      </Button>
      <input
        ref={input}
        type="file"
        hidden
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/heic,.heic"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void importImage(file);
        }}
      />
    </div>
  );
}

function MapList({ bookId }: { bookId: string }) {
  const { t } = useTranslation();
  const maps = useLiveQuery(() => rootMaps(bookId), [bookId]);
  const all = useLiveQuery(() => db.maps.where('bookId').equals(bookId).count(), [bookId]);
  if (!maps || all === undefined) return null;

  if (all === 0) {
    return (
      <div className="page">
        <EmptyState title={t('map.emptyTitle')} help={t('map.emptyHelp')} />
        <MapCreateActions bookId={bookId} />
      </div>
    );
  }
  if (maps.length === 1 && all === 1) return <Navigate to={maps[0]!.id} replace />;

  return (
    <div className="page">
      <h1 className="page-title">{t('map.maps')}</h1>
      <ul className="list">
        {maps.map((map) => (
          <ListRow key={map.id} to={map.id} title={map.name} subtitle={t(`map.kinds.${map.kind}`)} />
        ))}
      </ul>
      <MapCreateActions bookId={bookId} />
    </div>
  );
}

export default function MapPage() {
  const book = useBook();
  const { mapId } = useParams();
  if (!book) return null;
  return mapId ? <MapView key={mapId} bookId={book.id} mapId={mapId} /> : <MapList bookId={book.id} />;
}
