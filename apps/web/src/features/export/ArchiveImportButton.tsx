import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { ArchiveError, bookExists, importArchive, readArchive, type ImportMode, type ParsedArchive } from './archive';

/** Import d'une archive Moonbook : choix explicite si le livre existe déjà (Story 5.2). */
export function ArchiveImportButton() {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<ParsedArchive | null>(null);

  async function run(archive: ParsedArchive, mode: ImportMode) {
    const book = await importArchive(archive, mode);
    setPending(null);
    navigate(`/book/${book.id}/home`);
  }

  async function onFile(file: File) {
    try {
      const archive = await readArchive(file);
      if (await bookExists(archive)) setPending(archive);
      else await run(archive, 'replace');
    } catch (error) {
      toast(error instanceof ArchiveError && error.reason === 'tooNew' ? t('errors.archiveTooNew') : t('errors.fileUnreadable'));
    }
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept=".zip,.moonbook,application/zip"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void onFile(file);
        }}
      />
      <Button variant="secondary" onClick={() => input.current?.click()}>
        {t('library.importArchive')}
      </Button>
      <Dialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={t('errors.sameBook')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)}>
              {t('common.cancel')}
            </Button>
            <Button variant="quiet" onClick={() => pending && void run(pending, 'keepBoth')}>
              {t('errors.keepBoth')}
            </Button>
            <Button onClick={() => pending && void run(pending, 'replace')}>{t('errors.replace')}</Button>
          </>
        }
      />
    </>
  );
}
