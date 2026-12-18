import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { SheetKind } from '@moonbook/shared';
import { db } from '../../db/db';
import { createSheet } from '../../db/sheets';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ListRow } from '../../components/ListRow';
import { Dialog } from '../../components/Dialog';
import { useBookId } from '../book/useBook';
import { LinkWeb } from './LinkWeb';
import { FamilyTree } from './FamilyTree';
import { CharacterAiDialog } from '../ai/CharacterAiDialog';
import { loadAiConfig } from '../ai/aiConfig';
import { useAiEnabled } from '../ai/aiGate';

const KINDS: SheetKind[] = ['character', 'place', 'faction'];

export function SheetsPage() {
  const { t } = useTranslation();
  const bookId = useBookId();
  const navigate = useNavigate();
  const [kind, setKind] = useState<SheetKind>('character');
  const [view, setView] = useState<'list' | 'web' | 'tree'>('list');
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [generating, setGenerating] = useState(false);
  const aiEnabled = useAiEnabled();
  const sheets = useLiveQuery(() => db.sheets.where('bookId').equals(bookId).toArray(), [bookId]);

  if (!sheets) return null;
  const visible = sheets.filter((s) => s.kind === kind).sort((a, b) => a.name.localeCompare(b.name));

  async function create() {
    if (!name.trim()) return;
    const sheet = await createSheet(bookId, kind, name);
    setCreating(false);
    setName('');
    navigate(`../sheets/${sheet.id}`);
  }

  return (
    <div className="page">
      <h1 className="page-title">{t('sheets.title')}</h1>
      <div className="row sheets__filters">
        <div className="choices" role="radiogroup" aria-label={t('sheets.title')}>
          {KINDS.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={kind === k} className="choice" onClick={() => setKind(k)}>
              {t(`sheets.kindsPlural.${k}`)}
            </button>
          ))}
        </div>
        {kind === 'character' && (
          <div className="choices" role="radiogroup" aria-label={t('sheets.web')}>
            <button type="button" role="radio" aria-checked={view === 'list'} className="choice" onClick={() => setView('list')}>
              {t('sheets.list')}
            </button>
            <button type="button" role="radio" aria-checked={view === 'web'} className="choice" onClick={() => setView('web')}>
              {t('sheets.web')}
            </button>
            <button type="button" role="radio" aria-checked={view === 'tree'} className="choice" onClick={() => setView('tree')}>
              {t('sheets.tree')}
            </button>
          </div>
        )}
      </div>

      {kind === 'character' && view === 'web' ? (
        <LinkWeb bookId={bookId} />
      ) : kind === 'character' && view === 'tree' ? (
        <FamilyTree bookId={bookId} />
      ) : visible.length === 0 ? (
        <EmptyState
          title={t('sheets.emptyTitle')}
          help={t('sheets.emptyHelp')}
          action={<Button onClick={() => setCreating(true)}>{kind === 'character' ? t('sheets.createCharacter') : t('sheets.create')}</Button>}
        />
      ) : (
        <>
          <ul className="list">
            {visible.map((sheet) => (
              <ListRow key={sheet.id} title={sheet.name} subtitle={sheet.role} to={`../sheets/${sheet.id}`} />
            ))}
          </ul>
          <div className="library__actions">
            <Button onClick={() => setCreating(true)}>{t('sheets.create')}</Button>
            {kind === 'character' && aiEnabled && loadAiConfig() && (
              <Button variant="secondary" onClick={() => setGenerating(true)}>
                {t('ai.generateCharacter')}
              </Button>
            )}
          </div>
        </>
      )}

      {generating && (
        <CharacterAiDialog
          bookId={bookId}
          sheets={sheets}
          onClose={() => setGenerating(false)}
          onCreated={(sheet) => {
            setGenerating(false);
            navigate(`../sheets/${sheet.id}`);
          }}
        />
      )}

      <Dialog
        open={creating}
        onOpenChange={setCreating}
        title={t(`sheets.kinds.${kind}`)}
        footer={
          <Button onClick={() => void create()} disabled={!name.trim()}>
            {t('common.save')}
          </Button>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void create();
          }}
        >
          <label className="field">
            <span>{t('sheets.name')}</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </label>
        </form>
      </Dialog>
    </div>
  );
}
