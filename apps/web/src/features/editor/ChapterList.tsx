import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Chapter } from '@moonbook/shared';
import { addChapter, deleteChapter, moveChapter, renameChapter } from '../../db/chapters';
import { Button, IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { ConfirmDialog, Dialog } from '../../components/Dialog';

export function ChapterList({ bookId, chapters, onNavigate }: { bookId: string; chapters: Chapter[]; onNavigate?: () => void }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState<Chapter | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Chapter | null>(null);
  const [title, setTitle] = useState('');

  return (
    <nav className="chapters" aria-label={t('editor.chapters')}>
      <h2 className="section-label">{t('editor.chapters')}</h2>
      <ol className="chapters__list">
        {chapters.map((chapter, index) => (
          <li key={chapter.id} className="chapters__item">
            <NavLink to={`../write/${chapter.id}`} className="chapters__link" onClick={onNavigate}>
              <span>{chapter.title || t('common.untitled')}</span>
              <small>{t('common.words', { count: chapter.wordCount ?? 0 })}</small>
            </NavLink>
            <span className="chapters__tools">
              <IconButton label={t('common.moveUp')} disabled={index === 0} onClick={() => void moveChapter(bookId, chapter.id, -1)}>
                <Icon name="up" size={16} />
              </IconButton>
              <IconButton label={t('common.moveDown')} disabled={index === chapters.length - 1} onClick={() => void moveChapter(bookId, chapter.id, 1)}>
                <Icon name="down" size={16} />
              </IconButton>
              <IconButton
                label={t('common.rename')}
                onClick={() => {
                  setTitle(chapter.title);
                  setEditing(chapter);
                }}
              >
                <Icon name="write" size={16} />
              </IconButton>
              <IconButton label={t('common.delete')} onClick={() => setDeleting(chapter)}>
                <Icon name="trash" size={16} />
              </IconButton>
            </span>
          </li>
        ))}
      </ol>
      <Button
        variant="secondary"
        onClick={() => {
          setTitle('');
          setEditing('new');
        }}
      >
        {t('editor.addChapter')}
      </Button>

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editing === 'new' ? t('editor.addChapter') : t('common.rename')}
        footer={
          <Button
            onClick={async () => {
              const value = title.trim() || t('common.untitled');
              if (editing === 'new') await addChapter(bookId, value);
              else if (editing) await renameChapter(editing.id, value);
              setEditing(null);
            }}
          >
            {t('common.save')}
          </Button>
        }
      >
        <input className="input" aria-label={t('editor.chapterTitle')} value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t('editor.deleteChapterTitle', { title: deleting?.title ?? '' })}
        description={t('editor.deleteChapterBody')}
        confirmLabel={t('common.delete')}
        onConfirm={async () => {
          if (deleting) await deleteChapter(deleting.id);
        }}
      />
    </nav>
  );
}
