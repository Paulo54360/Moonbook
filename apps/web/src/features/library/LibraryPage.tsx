import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Book } from '@moonbook/shared';
import { db } from '../../db/db';
import { deleteBook, updateBook } from '../../db/books';
import { Logo } from '../../components/Logo';
import { Button, IconButton } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ListRow } from '../../components/ListRow';
import { ConfirmDialog, Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { LanguageSwitch } from '../../components/LanguageSwitch';
import { ThemeToggle } from '../../components/ThemeToggle';
import { prefs } from '../../lib/prefs';
import { ArchiveImportButton } from '../export/ArchiveImportButton';

export function LibraryPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const books = useLiveQuery(() => db.books.orderBy('updatedAt').reverse().toArray(), []);
  const chapterCounts = useLiveQuery(async () => {
    const chapters = await db.chapters.toArray();
    return chapters.reduce<Record<string, number>>((acc, c) => ({ ...acc, [c.bookId]: (acc[c.bookId] ?? 0) + 1 }), {});
  }, []);
  const [renaming, setRenaming] = useState<Book | null>(null);
  const [deleting, setDeleting] = useState<Book | null>(null);
  const [title, setTitle] = useState('');

  if (!books) return null;

  return (
    <main className="page library">
      <header className="library__header">
        <Logo />
        <div className="library__header-actions">
          <ThemeToggle />
          <LanguageSwitch compact />
          <Link to="/settings" className="icon-btn" aria-label={t('nav.settings')} title={t('nav.settings')}>
            <Icon name="settings" />
          </Link>
        </div>
      </header>
      <div className="library__heading-row">
        <h1 className="page-title">{t('library.title')}</h1>
        {books.length > 0 ? <Button onClick={() => navigate('/welcome')}>{t('library.create')}</Button> : null}
      </div>
      {books.length === 0 ? (
        <EmptyState
          title={t('library.emptyTitle')}
          help={t('library.emptyHelp')}
          action={<Button onClick={() => navigate('/welcome')}>{t('library.create')}</Button>}
        />
      ) : (
        <>
          <ul className="list">
            {books.map((book) => (
              <ListRow
                key={book.id}
                title={book.title || t('common.untitled')}
                subtitle={book.pitch}
                meta={t('library.chapters', { count: chapterCounts?.[book.id] ?? 0 })}
                to={`/book/${book.id}/home`}
                actions={
                  <>
                    <IconButton
                      label={t('common.rename')}
                      onClick={() => {
                        setTitle(book.title);
                        setRenaming(book);
                      }}
                    >
                      <Icon name="write" size={18} />
                    </IconButton>
                    <IconButton label={t('common.delete')} onClick={() => setDeleting(book)}>
                      <Icon name="trash" size={18} />
                    </IconButton>
                  </>
                }
              />
            ))}
          </ul>
          <div className="library__actions">
            <ArchiveImportButton />
          </div>
        </>
      )}
      {books.length === 0 ? (
        <div className="library__actions">
          <ArchiveImportButton />
        </div>
      ) : null}

      <Dialog
        open={renaming !== null}
        onOpenChange={(open) => !open && setRenaming(null)}
        title={t('library.renameTitle')}
        footer={
          <Button
            onClick={async () => {
              if (renaming && title.trim()) await updateBook(renaming.id, { title: title.trim() });
              setRenaming(null);
            }}
          >
            {t('common.save')}
          </Button>
        }
      >
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} aria-label={t('library.renameTitle')} autoFocus />
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t('library.deleteTitle', { title: deleting?.title ?? '' })}
        description={t('library.deleteBody')}
        confirmLabel={t('library.deleteAction')}
        extra={
          deleting ? (
            <Button variant="secondary" onClick={() => navigate(`/book/${deleting.id}/settings`)}>
              {t('library.exportFirst')}
            </Button>
          ) : null
        }
        onConfirm={async () => {
          if (!deleting) return;
          if (prefs.lastBook() === deleting.id) prefs.setLastBook(null);
          await deleteBook(deleting.id);
        }}
      />
    </main>
  );
}
