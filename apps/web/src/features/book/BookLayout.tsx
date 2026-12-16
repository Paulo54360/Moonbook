import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { TabBar } from '../../components/TabBar';
import { Icon } from '../../components/Icon';
import { prefs } from '../../lib/prefs';
import { QuickNoteDialog } from '../notes/QuickNoteDialog';
import { ConflictDialog } from '../sync/ConflictDialog';
import { Button } from '../../components/Button';
import { LanguageToggle } from '../../components/LanguageSwitch';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useBookId } from './useBook';

export function BookLayout() {
  const { t } = useTranslation();
  const bookId = useBookId();
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const book = useLiveQuery(async () => (await db.books.get(bookId)) ?? null, [bookId]);
  const conflicts = useLiveQuery(() => db.conflicts.where('bookId').equals(bookId).toArray(), [bookId]) ?? [];
  const [noteOpen, setNoteOpen] = useState(params.get('note') === '1');
  const [conflictOpen, setConflictOpen] = useState(false);
  const focusMode = location.pathname.includes('/write') && params.get('focus') === '1';

  useEffect(() => {
    if (book) prefs.setLastBook(book.id);
    if (book === null) navigate('/library', { replace: true });
  }, [book, navigate]);

  if (!book) return null;

  return (
    <div className={`book-shell${focusMode ? ' book-shell--focus' : ''}`}>
      <a href="#main" className="visually-hidden">
        {t('app.skipToContent')}
      </a>
      {!focusMode && (
        <header className="topbar">
          <div className="topbar__side">
            <Link to="/library" className="icon-btn" aria-label={t('nav.library')} title={t('nav.library')}>
              <Icon name="library" />
            </Link>
          </div>
          <div className="topbar__title">
            <span className="topbar__book">{book.title}</span>
          </div>
          <div className="topbar__side topbar__side--end">
            <ThemeToggle />
            <LanguageToggle />
            <Link to="search" className="icon-btn" aria-label={t('common.search')} title={t('common.search')}>
              <Icon name="search" />
            </Link>
            <Link to="settings" className="icon-btn" aria-label={t('settings.bookSettings')} title={t('settings.bookSettings')}>
              <Icon name="settings" />
            </Link>
          </div>
        </header>
      )}
      <main id="main" className="book-main">
        {!focusMode && conflicts.length > 0 ? (
          <div className="conflict-banner" role="status">
            <span>{t('conflicts.banner', { count: conflicts.length })}</span>
            <Button variant="secondary" onClick={() => setConflictOpen(true)}>
              {t('conflicts.review')}
            </Button>
          </div>
        ) : null}
        <Outlet />
      </main>
      <ConflictDialog open={conflictOpen} onOpenChange={setConflictOpen} conflicts={conflicts} />
      {!focusMode && (
        <>
          <button type="button" className="fab" aria-label={t('notes.quick')} title={t('notes.quick')} onClick={() => setNoteOpen(true)}>
            <Icon name="note" size={24} />
          </button>
          <TabBar />
        </>
      )}
      <QuickNoteDialog
        bookId={book.id}
        open={noteOpen}
        onOpenChange={(open) => {
          setNoteOpen(open);
          if (!open && params.get('note')) {
            params.delete('note');
            setParams(params, { replace: true });
          }
        }}
      />
    </div>
  );
}
