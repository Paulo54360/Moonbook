import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { eraseEverything } from '../../db/books';
import { Button, IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { ConfirmDialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { prefs } from '../../lib/prefs';
import { useSession } from '../account/session';
import { useAiEnabled } from '../ai/aiGate';

/** « Où sont mes données ? » : tout est sur l'appareil, export et suppression réelle (FR29). */
export function DataPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const session = useSession();
  const aiEnabled = useAiEnabled();
  const [erasing, setErasing] = useState(false);
  const books = useLiveQuery(() => db.books.toArray(), []);

  return (
    <main className="page data">
      <div className="row">
        <IconButton label={t('common.back')} onClick={() => navigate(-1)}>
          <Icon name="back" />
        </IconButton>
      </div>
      <h1 className="page-title">{t('data.title')}</h1>
      <p className="data__lead">{t('data.body')}</p>
      <p className="muted">{session ? t('data.withAccount') : t('data.noAccount')}</p>
      {aiEnabled && <p className="muted">{t('ai.dataNotice')}</p>}

      {books && books.length > 0 && (
        <>
          <h2 className="section-label">{t('data.export')}</h2>
          <ul className="list">
            {books.map((book) => (
              <li key={book.id} className="list-row">
                <button type="button" className="list-row__body" onClick={() => navigate(`/book/${book.id}/settings`)}>
                  <span className="list-row__title">{book.title}</span>
                  <Icon name="export" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="library__actions">
        <Button variant="secondary" onClick={() => setErasing(true)}>
          {t('data.eraseAll')}
        </Button>
      </div>
      <ConfirmDialog
        open={erasing}
        onOpenChange={setErasing}
        title={t('data.eraseTitle')}
        description={t('data.eraseBody')}
        confirmLabel={t('data.eraseAll')}
        onConfirm={async () => {
          await eraseEverything();
          prefs.setLastBook(null);
          toast(t('data.erased'));
          navigate('/', { replace: true });
        }}
      />
    </main>
  );
}
