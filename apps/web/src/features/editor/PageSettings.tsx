import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import type { Book, BookFormat } from '@moonbook/shared';
import { db } from '../../db/db';
import { updateBook } from '../../db/books';
import { BUILTIN_FONTS } from '../preview/pageFormats';

const FORMAT_KEYS: BookFormat[] = ['pocket', 'a5', 'large'];

/** Police, format, marges, taille : chaque changement recompose l'aperçu (FR6). */
export function PageSettings({ book }: { book: Book }) {
  const { t } = useTranslation();
  const customFonts = useLiveQuery(() => db.assets.where('bookId').equals(book.id).filter((a) => a.kind === 'font').toArray(), [book.id]);
  const fonts = [...BUILTIN_FONTS, ...(customFonts ?? []).map((f) => f.name)];
  const update = (changes: Partial<Book['page']>) => void updateBook(book.id, { page: { ...book.page, ...changes } });

  return (
    <div className="page-settings">
      <label className="field">
        <span>{t('editor.font')}</span>
        <select className="input" value={book.page.font} onChange={(e) => update({ font: e.target.value })}>
          {fonts.map((font) => (
            <option key={font} value={font}>
              {font}
            </option>
          ))}
        </select>
      </label>
      <div className="field">
        <span id="format-label">{t('editor.format')}</span>
        <div className="choices" role="radiogroup" aria-labelledby="format-label">
          {FORMAT_KEYS.map((format) => (
            <button key={format} type="button" role="radio" aria-checked={book.page.format === format} className="choice" onClick={() => update({ format })}>
              {t(`editor.formats.${format}`)}
            </button>
          ))}
        </div>
      </div>
      <label className="field">
        <span>
          {t('editor.margins')} — {book.page.marginMm} mm
        </span>
        <input type="range" min={10} max={30} value={book.page.marginMm} onChange={(e) => update({ marginMm: Number(e.target.value) })} />
      </label>
      <label className="field">
        <span>
          {t('editor.fontSize')} — {book.page.fontSizePt} pt
        </span>
        <input type="range" min={9} max={14} step={0.5} value={book.page.fontSizePt} onChange={(e) => update({ fontSizePt: Number(e.target.value) })} />
      </label>
    </div>
  );
}
