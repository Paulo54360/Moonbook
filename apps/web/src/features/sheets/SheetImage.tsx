import { useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import type { Sheet } from '@moonbook/shared';
import { db } from '../../db/db';
import { updateSheet } from '../../db/sheets';
import { storeImage } from '../export/assets';
import { useToast } from '../../components/Toast';

/** Image attachée à une fiche, sans lecture automatique de son contenu (AD-6). */
export function SheetImage({ sheet }: { sheet: Sheet }) {
  const { t } = useTranslation();
  const toast = useToast();
  const asset = useLiveQuery(() => (sheet.imageAssetId ? db.assets.get(sheet.imageAssetId) : undefined), [sheet.imageAssetId]);
  const url = useMemo(() => (asset ? URL.createObjectURL(asset.blob) : undefined), [asset]);
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);

  return (
    <div className="field">
      <span>{t('sheets.image')}</span>
      {url ? <img className="sheet__image" src={url} alt={sheet.name} /> : null}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/heic,.heic"
        aria-label={t('sheets.image')}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            const stored = await storeImage(sheet.bookId, file);
            await updateSheet(sheet.id, { imageAssetId: stored.id });
            toast(t('errors.imageAdded'));
          } catch {
            toast(t('errors.fileUnreadable'));
          }
        }}
      />
    </div>
  );
}
