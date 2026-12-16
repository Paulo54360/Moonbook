import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { plotStatus } from '@moonbook/shared';
import { db } from '../../db/db';
import { chaptersOf } from '../../db/chapters';
import { ResumeCard } from '../../components/ResumeCard';
import { Button } from '../../components/Button';
import { ListRow } from '../../components/ListRow';
import { useBook } from '../book/useBook';
import { shouldShowDailyTrialReminder, useSubscription } from '../billing/subscription';

/** Accueil « Reprendre / Autre chose » (FR3, UX-DR8). */
export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const book = useBook();
  const subscription = useSubscription();
  const [showOther, setShowOther] = useState(false);
  const [showTrialReminder] = useState(() => shouldShowDailyTrialReminder(subscription));
  const data = useLiveQuery(async () => {
    if (!book) return undefined;
    const [chapters, notes, plots] = await Promise.all([
      chaptersOf(book.id),
      db.notes.where('bookId').equals(book.id).filter((n) => !n.filedTo).toArray(),
      db.plots.where('bookId').equals(book.id).toArray(),
    ]);
    return { chapters, notes, openPlots: plots.filter((p) => plotStatus(p) === 'open') };
  }, [book?.id]);

  if (!book || !data) return null;

  const written = data.chapters.filter((c) => (c.wordCount ?? 0) > 0);
  const last = data.chapters.find((c) => c.id === book.lastChapterId) ?? written.at(-1);
  const first = data.chapters[0];

  return (
    <div className="page home">
      {last && (last.wordCount ?? 0) > 0 ? (
        <ResumeCard
          eyebrow={t('home.eyebrow')}
          title={t('home.resumeTitle', { chapter: last.title })}
          quote={last.lastSentence ? `« ${last.lastSentence} »` : undefined}
          action={<Button onClick={() => navigate(`../write/${last.id}?resume=1`)}>{t('home.resume')}</Button>}
          secondary={
            <Button variant="secondary" aria-expanded={showOther} onClick={() => setShowOther((v) => !v)}>
              {t('home.other')}
            </Button>
          }
        />
      ) : (
        <ResumeCard
          eyebrow={t('home.firstEyebrow')}
          title={t('home.firstTitle')}
          quote={book.pitch ? `« ${book.pitch} »` : undefined}
          action={<Button onClick={() => navigate(first ? `../write/${first.id}` : '../write')}>{t('home.firstAction')}</Button>}
          secondary={
            <Button variant="secondary" aria-expanded={showOther} onClick={() => setShowOther((v) => !v)}>
              {t('home.other')}
            </Button>
          }
        />
      )}

      <p className="status-line home__counts">
        <Link to="../inbox">{t('home.notesToFile', { count: data.notes.length })}</Link>
        {' · '}
        <Link to="../plots">{t('home.openPlots', { count: data.openPlots.length })}</Link>
      </p>

      {subscription?.tier === 'trial' && subscription.trialDaysRemaining !== null ? (
        <p className="status-line home__trial">
          <Link to="/settings">
            {showTrialReminder || subscription.trialDaysRemaining <= 3
              ? t('billing.trialEndingSoon', { count: subscription.trialDaysRemaining })
              : t('billing.trialRemaining', { count: subscription.trialDaysRemaining })}
          </Link>
        </p>
      ) : null}

      {showOther && (
        <section aria-label={t('home.other')}>
          {data.notes.length === 0 && data.openPlots.length === 0 ? <p className="muted">{t('home.nothingWaiting')}</p> : null}
          {data.notes.length > 0 && (
            <>
              <h2 className="section-label">{t('notes.inbox')}</h2>
              <ul className="list">
                {data.notes.slice(0, 5).map((note) => (
                  <ListRow key={note.id} title={note.text.slice(0, 80)} to="../inbox" />
                ))}
              </ul>
            </>
          )}
          {data.openPlots.length > 0 && (
            <>
              <h2 className="section-label">{t('plots.title')}</h2>
              <ul className="list">
                {data.openPlots.map((plot) => (
                  <ListRow key={plot.id} title={plot.title} meta={t('plots.progress', { count: plot.steps.length })} to={`../plots/${plot.id}`} />
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </div>
  );
}
