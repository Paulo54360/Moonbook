import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import { db } from '../../db/db';
import { ListRow } from '../../components/ListRow';
import { useBookId } from '../book/useBook';
import { searchBook } from './searchBook';

/** Recherche unique dans le livre ouvert (FR4). */
export function SearchPage() {
  const { t } = useTranslation();
  const bookId = useBookId();
  const [query, setQuery] = useState('');
  const results = useLiveQuery(async () => {
    if (query.trim().length < 2) return undefined;
    const [chapters, sheets, notes, plots] = await Promise.all([
      db.chapters.where('bookId').equals(bookId).sortBy('order'),
      db.sheets.where('bookId').equals(bookId).toArray(),
      db.notes.where('bookId').equals(bookId).toArray(),
      db.plots.where('bookId').equals(bookId).toArray(),
    ]);
    return searchBook(query, { chapters, sheets, notes, plots });
  }, [bookId, query]);

  const total = results ? results.chapters.length + results.sheets.length + results.notes.length + results.plots.length : 0;

  return (
    <div className="page">
      <label className="field">
        <span className="visually-hidden">{t('search.label')}</span>
        <input className="input" type="search" value={query} placeholder={t('search.placeholder')} onChange={(e) => setQuery(e.target.value)} autoFocus aria-label={t('search.label')} />
      </label>
      {!results ? (
        <p className="muted">{t('search.hint')}</p>
      ) : total === 0 ? (
        <p className="muted" role="status">
          {t('search.empty', { q: query })}
        </p>
      ) : (
        <div role="status">
          {results.chapters.length > 0 && (
            <>
              <h2 className="section-label">{t('search.groups.chapters')}</h2>
              <ul className="list">
                {results.chapters.map((hit) => (
                  <ListRow key={hit.chapter.id} title={hit.chapter.title} subtitle={hit.excerpt} to={`../write/${hit.chapter.id}?find=${encodeURIComponent(query)}`} />
                ))}
              </ul>
            </>
          )}
          {results.sheets.length > 0 && (
            <>
              <h2 className="section-label">{t('search.groups.sheets')}</h2>
              <ul className="list">
                {results.sheets.map((sheet) => (
                  <ListRow key={sheet.id} title={sheet.name} subtitle={sheet.role} to={`../sheets/${sheet.id}`} />
                ))}
              </ul>
            </>
          )}
          {results.plots.length > 0 && (
            <>
              <h2 className="section-label">{t('search.groups.plots')}</h2>
              <ul className="list">
                {results.plots.map((plot) => (
                  <ListRow key={plot.id} title={plot.title} to={`../plots/${plot.id}`} />
                ))}
              </ul>
            </>
          )}
          {results.notes.length > 0 && (
            <>
              <h2 className="section-label">{t('search.groups.notes')}</h2>
              <ul className="list">
                {results.notes.map((note) => (
                  <ListRow key={note.id} title={note.text.slice(0, 90)} to={note.filedTo?.kind === 'sheet' ? `../sheets/${note.filedTo.id}` : '../inbox'} />
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
