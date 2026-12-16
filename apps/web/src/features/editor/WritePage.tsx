import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import type { Editor } from '@tiptap/react';
import { plotStatus, type Plot, type PlotStep, type Sheet } from '@moonbook/shared';
import { db } from '../../db/db';
import { chaptersOf } from '../../db/chapters';
import { rememberPosition } from '../../db/books';
import { nextStep } from '../../db/plots';
import { findMentioned, nameEndingAt } from '../../lib/names';
import { countWords, plainText } from '../../lib/chapterContent';
import { IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Dialog } from '../../components/Dialog';
import { useBook, useBookId } from '../book/useBook';
import { PagePreview } from '../preview/PagePreview';
import { ChapterEditor } from './ChapterEditor';
import { ChapterList } from './ChapterList';
import { PageSettings } from './PageSettings';
import { MentionBubble } from './MentionBubble';
import { PlotSuggestion } from './PlotSuggestion';
import { useChapterDoc } from './useChapterDoc';
import { useSyncStatus } from '../sync/status';
import { useRemoteAuthors } from '../collab/presence';
import { ChapterHistoryDialog } from '../collab/ChapterHistoryDialog';
import { apiUrl, useSession } from '../account/session';

const CURSOR_SAVE_MS = 500;

function usePlotSuggestion(bookId: string | undefined, text: string) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const candidates = useLiveQuery(async () => {
    if (!bookId) return [];
    const [plots, sheets] = await Promise.all([db.plots.where('bookId').equals(bookId).toArray(), db.sheets.where('bookId').equals(bookId).toArray()]);
    return plots
      .filter((p) => plotStatus(p) === 'open' && p.sheetIds.length > 0)
      .map((plot) => ({ plot, sheets: sheets.filter((s) => plot.sheetIds.includes(s.id)) }));
  }, [bookId]);

  let suggestion: { plot: Plot; step: PlotStep } | undefined;
  for (const { plot, sheets } of candidates ?? []) {
    const step = nextStep(plot);
    if (!step || dismissed.has(`${plot.id}:${step}`)) continue;
    if (findMentioned(text, sheets).length > 0) {
      suggestion = { plot, step };
      break;
    }
  }

  const dismiss = useCallback((plot: Plot, step: PlotStep) => setDismissed((d) => new Set(d).add(`${plot.id}:${step}`)), []);
  return { suggestion, dismiss };
}

export default function WritePage() {
  const { t } = useTranslation();
  const { chapterId } = useParams();
  const [params, setParams] = useSearchParams();
  const book = useBook();
  const chapters = useLiveQuery(() => (book ? chaptersOf(book.id) : []), [book?.id]);
  const sheets = useLiveQuery(() => (book ? db.sheets.where('bookId').equals(book.id).toArray() : []), [book?.id]);
  const bookId = useBookId();
  const syncStatus = useSyncStatus();
  const session = useSession();
  const roleRecord = useLiveQuery(() => db.bookRoles.get(bookId), [bookId]);
  const readOnly = roleRecord?.role === 'reader';
  const { doc, blocks, provider } = useChapterDoc(chapterId, bookId);
  const remoteAuthors = useRemoteAuthors(provider);
  const [showPreview, setShowPreview] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [bubble, setBubble] = useState<Sheet | null>(null);
  const [paragraphText, setParagraphText] = useState('');
  const [editor, setEditor] = useState<Editor | null>(null);
  const cursorTimer = useRef<number | undefined>(undefined);
  const focus = params.get('focus') === '1';
  const resume = params.get('resume') === '1';
  const find = params.get('find') ?? undefined;

  const chapter = chapters?.find((c) => c.id === chapterId);
  const { suggestion, dismiss } = usePlotSuggestion(book?.id, paragraphText);

  const onCursor = useCallback(
    (position: number, textBefore: string) => {
      if (!book || !chapterId) return;
      window.clearTimeout(cursorTimer.current);
      cursorTimer.current = window.setTimeout(() => void rememberPosition(book.id, chapterId, position), CURSOR_SAVE_MS);
      setBubble(nameEndingAt(textBefore, sheets ?? []) ?? null);
      setParagraphText(textBefore);
    },
    [book, chapterId, sheets],
  );
  const onReady = useCallback((ready: Editor) => setEditor(ready), []);

  useEffect(() => {
    const exit = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && focus) {
        params.delete('focus');
        setParams(params, { replace: true });
      }
    };
    window.addEventListener('keydown', exit);
    return () => window.removeEventListener('keydown', exit);
  }, [focus, params, setParams]);

  if (!book || !chapters) return null;
  if (!chapterId) {
    const target = chapters.find((c) => c.id === book.lastChapterId) ?? chapters[0];
    return target ? <Navigate to={target.id} replace /> : <div className="page"><p className="muted">{t('editor.noChapter')}</p><ChapterList bookId={book.id} chapters={chapters} /></div>;
  }
  if (!chapter) return <Navigate to=".." replace />;

  const setFocus = (value: boolean) => {
    if (value) params.set('focus', '1');
    else params.delete('focus');
    setParams(params, { replace: true });
  };
  const words = countWords(plainText(blocks));

  return (
    <div className={`write${focus ? ' write--focus' : ''}${showPreview ? ' write--preview' : ''}`}>
      {!focus && (
        <aside className="write__chapters">
          <ChapterList bookId={book.id} chapters={chapters} />
        </aside>
      )}

      <section className="write__main">
        {!focus && (
          <div className="write__toolbar" role="toolbar" aria-label={t('editor.toolbar')}>
            <IconButton className="write__chapters-toggle" label={t('editor.chapters')} onClick={() => setShowChapters(true)}>
              <Icon name="list" />
            </IconButton>
            <IconButton label={t('editor.bold')} aria-pressed={editor?.isActive('bold') ?? false} onClick={() => editor?.chain().focus().toggleBold().run()}>
              <b className="toolbar-glyph">B</b>
            </IconButton>
            <IconButton label={t('editor.italic')} aria-pressed={editor?.isActive('italic') ?? false} onClick={() => editor?.chain().focus().toggleItalic().run()}>
              <i className="toolbar-glyph">I</i>
            </IconButton>
            <IconButton label={t('editor.heading')} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>
              <span className="toolbar-glyph">¶</span>
            </IconButton>
            <span className="write__spacer" />
            {apiUrl() && session ? (
              <IconButton label={t('history.title')} onClick={() => setShowHistory(true)}>
                <Icon name="history" />
              </IconButton>
            ) : null}
            <IconButton label={t('editor.pageSettings')} onClick={() => setShowSettings(true)}>
              <Icon name="settings" />
            </IconButton>
            <IconButton label={showPreview ? t('editor.hidePreview') : t('editor.preview')} aria-pressed={showPreview} onClick={() => setShowPreview((v) => !v)}>
              <Icon name="eye" />
            </IconButton>
            <IconButton label={t('editor.focus')} onClick={() => setFocus(true)}>
              <Icon name="focus" />
            </IconButton>
          </div>
        )}

        {focus && (
          <>
            <button type="button" className="focus-edge focus-edge--left" aria-label={t('editor.exitFocus')} onClick={() => setFocus(false)} />
            <button type="button" className="focus-edge focus-edge--right" aria-label={t('editor.exitFocus')} onClick={() => setFocus(false)} />
          </>
        )}

        <article className="write__paper">
          <h1 className="write__title">{chapter.title}</h1>
          {readOnly ? <p className="notice" role="status">{t('editor.readOnlyReason')}</p> : null}
          {!focus && remoteAuthors.length > 0 ? (
            <div className="collab-presence" aria-live="polite">
              {remoteAuthors.map((author) => (
                <span key={author.clientId} className="collab-presence__tag" style={{ borderColor: author.color }}>
                  <span aria-hidden="true">{author.symbol}</span> {author.name}
                </span>
              ))}
            </div>
          ) : null}
          {doc ? (
            <ChapterEditor
              key={chapter.id}
              doc={doc}
              provider={provider}
              readOnly={readOnly}
              initialCursor={resume && book.lastChapterId === chapter.id ? book.lastCursor : undefined}
              find={find}
              onReady={onReady}
              onCursor={onCursor}
            />
          ) : (
            <p className="muted">{t('common.loading')}</p>
          )}
        </article>

        {!focus && (
          <footer className="write__footer status-line">
            <span>{syncStatus === 'synced' ? t('account.status.synced') : t('common.savedLocally')}</span>
            <span>{t('common.words', { count: words })}</span>
          </footer>
        )}

        {bubble && !focus && <MentionBubble sheet={bubble} onClose={() => setBubble(null)} />}
        {suggestion && !focus && !bubble && <PlotSuggestion plot={suggestion.plot} step={suggestion.step} onDone={() => dismiss(suggestion.plot, suggestion.step)} />}
      </section>

      {showPreview && !focus && (
        <aside className="write__preview">
          <PagePreview title={chapter.title} blocks={blocks} page={book.page} />
        </aside>
      )}

      <Dialog open={showSettings} onOpenChange={setShowSettings} title={t('editor.pageSettings')} variant="sheet">
        <PageSettings book={book} />
      </Dialog>
      <Dialog open={showChapters} onOpenChange={setShowChapters} title={t('editor.chapters')} variant="sheet">
        <ChapterList bookId={book.id} chapters={chapters} onNavigate={() => setShowChapters(false)} />
      </Dialog>
      <ChapterHistoryDialog
        open={showHistory}
        onOpenChange={setShowHistory}
        bookId={book.id}
        chapterId={chapter.id}
        doc={doc}
        readOnly={readOnly}
      />
    </div>
  );
}
