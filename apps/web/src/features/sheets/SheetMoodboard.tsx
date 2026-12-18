import { useEffect, useMemo, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import type { Sheet } from '@moonbook/shared';
import { db } from '../../db/db';
import { addToMoodboard, moodboardOf, removeFromMoodboard } from '../../db/sheets';
import { storeImage } from '../export/assets';
import { Button } from '../../components/Button';
import { useToast } from '../../components/Toast';

function useMoodboardImages(sheet: Sheet) {
  const ids = moodboardOf(sheet);
  const assets = useLiveQuery(() => db.assets.bulkGet(ids), [ids.join(',')]);
  const images = useMemo(
    () => (assets ?? []).flatMap((asset) => (asset ? [{ id: asset.id, url: URL.createObjectURL(asset.blob) }] : [])),
    [assets],
  );
  useEffect(() => () => images.forEach((image) => URL.revokeObjectURL(image.url)), [images]);
  return images;
}

/** Tableau d'images d'une fiche en lecture seule, par exemple sous une épingle. */
export function MoodboardGallery({ sheet }: { sheet: Sheet }) {
  const { t } = useTranslation();
  const images = useMoodboardImages(sheet);
  if (images.length === 0) return null;
  return (
    <ul className="moodboard" aria-label={t('sheets.moodboard')}>
      {images.map((image) => (
        <li key={image.id} className="moodboard__item">
          <img src={image.url} alt={sheet.name} />
        </li>
      ))}
    </ul>
  );
}

/** Tableau d'images d'une fiche, sans lecture automatique de leur contenu (AD-6). */
export function SheetMoodboard({ sheet }: { sheet: Sheet }) {
  const { t } = useTranslation();
  const toast = useToast();
  const images = useMoodboardImages(sheet);
  const input = useRef<HTMLInputElement>(null);

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    try {
      const stored = await Promise.all([...files].map((file) => storeImage(sheet.bookId, file)));
      await addToMoodboard(sheet.id, stored.map((asset) => asset.id));
      toast(t('errors.imageAdded'));
    } catch {
      toast(t('errors.fileUnreadable'));
    }
  }

  return (
    <div className="field">
      <span>{t('sheets.moodboard')}</span>
      {images.length > 0 && (
        <ul className="moodboard" aria-label={t('sheets.moodboard')}>
          {images.map((image) => (
            <li key={image.id} className="moodboard__item">
              <img src={image.url} alt={sheet.name} />
              <button type="button" className="btn" onClick={() => removeFromMoodboard(sheet.id, image.id)}>
                {t('sheets.removeImage')}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button variant="secondary" onClick={() => input.current?.click()}>
        {t('sheets.addImages')}
      </Button>
      <input
        ref={input}
        type="file"
        hidden
        multiple
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/heic,.heic"
        onChange={(e) => {
          void addFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}
