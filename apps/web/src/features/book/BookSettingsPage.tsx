import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { updateBook } from '../../db/books';
import { Button } from '../../components/Button';
import { LanguageSwitch } from '../../components/LanguageSwitch';
import { useToast } from '../../components/Toast';
import { safeFileName, saveFile } from '../../lib/files';
import { PageSettings } from '../editor/PageSettings';
import { loadBookContent, hasText } from '../export/bookData';
import { bookToDocx, bookToEpub, bookToMarkdown } from '../export/formats';
import { exportArchive } from '../export/archive';
import { importChapters, parseDocument, TEXT_EXTENSIONS } from '../export/importDocument';
import { AssetError, isFont, storeAsset, storeFont, storeImage } from '../export/assets';
import { parseSheetFile, SheetImportError, type Row } from '../export/importSheets';
import { SheetImportDialog } from '../export/SheetImportDialog';
import { BookSharingSection } from '../collab/BookSharingSection';
import { useBook } from './useBook';

type ExportKind = 'markdown' | 'docx' | 'epub';

export function BookSettingsPage() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const book = useBook();
  const [title, setTitle] = useState('');
  const [sheetRows, setSheetRows] = useState<Row[] | null>(null);
  const documentInput = useRef<HTMLInputElement>(null);
  const assetInput = useRef<HTMLInputElement>(null);
  const sheetInput = useRef<HTMLInputElement>(null);
  if (!book) return null;

  async function exportAs(kind: ExportKind) {
    if (!book) return;
    const content = await loadBookContent(book.id);
    if (!hasText(content)) return toast(t('export.nothing'));
    const base = safeFileName(book.title);
    if (kind === 'markdown') await saveFile(new Blob([bookToMarkdown(content)], { type: 'text/markdown' }), `${base}.md`);
    if (kind === 'docx') await saveFile(await bookToDocx(content), `${base}.docx`);
    if (kind === 'epub') await saveFile(await bookToEpub(content, i18n.language), `${base}.epub`);
  }

  async function exportPdf() {
    if (!book) return;
    if (!hasText(await loadBookContent(book.id))) return toast(t('export.nothing'));
    navigate(`/book/${book.id}/print`);
  }

  async function importDocumentFile(file: File) {
    if (!book) return;
    try {
      if (/\.pdf$/i.test(file.name)) {
        await storeAsset(book.id, file.name, 'application/pdf', 'document', file);
        return toast(t('errors.pdfStored'));
      }
      if (!TEXT_EXTENSIONS.test(file.name)) return toast(t('errors.fileUnreadable'));
      const count = await importChapters(book.id, await parseDocument(file));
      toast(t('errors.importedChapters', { count }));
    } catch {
      toast(t('errors.fileUnreadable'));
    }
  }

  async function importAssetFile(file: File) {
    if (!book) return;
    try {
      if (isFont(file)) {
        const font = await storeFont(book.id, file);
        return toast(t('errors.fontAdded', { name: font.name }));
      }
      await storeImage(book.id, file);
      toast(t('errors.imageAdded'));
    } catch (error) {
      toast(error instanceof AssetError && error.reason === 'tooBig' ? t('map.tooBig') : t('errors.fileUnreadable'));
    }
  }

  return (
    <div className="page">
      <h1 className="page-title">{t('settings.bookSettings')}</h1>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) void updateBook(book.id, { title: title.trim() });
        }}
      >
        <input className="input settings__title" aria-label={t('library.renameTitle')} defaultValue={book.title} onChange={(e) => setTitle(e.target.value)} />
        <Button type="submit" variant="quiet">
          {t('common.rename')}
        </Button>
      </form>

      <h2 className="section-label">{t('editor.pageSettings')}</h2>
      <PageSettings book={book} />

      <BookSharingSection bookId={book.id} />

      <h2 className="section-label">{t('export.title')}</h2>
      <div className="settings__grid">
        <Button onClick={() => void exportPdf()}>{t('export.pdf')}</Button>
        <Button variant="quiet" onClick={() => void exportAs('markdown')}>
          {t('export.markdown')}
        </Button>
        <Button variant="quiet" onClick={() => void exportAs('docx')}>
          {t('export.docx')}
        </Button>
        <Button variant="quiet" onClick={() => void exportAs('epub')}>
          {t('export.epub')}
        </Button>
        <Button variant="quiet" onClick={async () => saveFile(await exportArchive(book.id), `${safeFileName(book.title)}.moonbook.zip`)}>
          {t('export.archive')}
        </Button>
      </div>

      <h2 className="section-label">{t('export.importDocument')}</h2>
      <div className="settings__grid">
        <Button variant="quiet" onClick={() => documentInput.current?.click()}>
          {t('export.importDocument')}
        </Button>
        <Button variant="quiet" onClick={() => sheetInput.current?.click()}>
          {t('export.importSheets')}
        </Button>
        <Button variant="quiet" onClick={() => assetInput.current?.click()}>
          {t('export.importAsset')}
        </Button>
      </div>
      <input
        ref={documentInput}
        type="file"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        accept=".docx,.odt,.rtf,.txt,.md,.markdown,.epub,.pdf"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void importDocumentFile(file);
        }}
      />
      <input
        ref={assetInput}
        type="file"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,.heic,.ttf,.otf,.woff,.woff2"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void importAssetFile(file);
        }}
      />
      <input
        ref={sheetInput}
        type="file"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        accept=".json,.csv,.txt"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            const rows = await parseSheetFile(file);
            if (rows.length) setSheetRows(rows);
            else toast(t('errors.fileUnreadable'));
          } catch (error) {
            toast(error instanceof SheetImportError ? t('errors.sheetImportLine', { line: error.line }) : t('errors.fileUnreadable'));
          }
        }}
      />
      <h2 className="section-label">{t('settings.language')}</h2>
      <LanguageSwitch />

      <ul className="list settings__links">
        <li className="list-row">
          <Link className="list-row__body" to="/settings">
            <span className="list-row__title">{t('nav.settings')}</span>
          </Link>
        </li>
      </ul>

      {sheetRows && <SheetImportDialog bookId={book.id} rows={sheetRows} onClose={() => setSheetRows(null)} />}
    </div>
  );
}
