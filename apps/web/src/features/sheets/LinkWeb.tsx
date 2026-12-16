import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { linkLabel, type Link, type Sheet } from '@moonbook/shared';
import { db } from '../../db/db';
import { EmptyState } from '../../components/EmptyState';
import { layoutWeb } from './webLayout';

const SIZE = 600;

/** Toile des liens : placement automatique, liste textuelle en alternative (Story 3.2). */
export function LinkWeb({ bookId }: { bookId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const data = useLiveQuery(async () => {
    const [characters, links] = await Promise.all([
      db.sheets.where('[bookId+kind]').equals([bookId, 'character']).toArray(),
      db.links.where('bookId').equals(bookId).toArray(),
    ]);
    return { characters, links };
  }, [bookId]);
  const positions = useMemo(() => (data ? layoutWeb(data.characters, data.links, SIZE) : new Map<string, { x: number; y: number }>()), [data]);

  if (!data) return null;
  if (data.links.length === 0) return <EmptyState title={t('links.emptyTitle')} help={t('links.emptyHelp')} />;

  const linked = data.characters.filter((c) => data.links.some((l) => l.fromId === c.id || l.toId === c.id));
  const nameOf = (id: string) => data.characters.find((c) => c.id === id)?.name ?? '';

  return (
    <div className="web">
      <svg className="web__svg" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={t('sheets.web')}>
        {data.links.map((link: Link) => {
          const a = positions.get(link.fromId);
          const b = positions.get(link.toId);
          if (!a || !b) return null;
          const label = linkLabel(link.value);
          return (
            <g key={link.id} className={`web__link relation--${label}`}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeDasharray={link.value < -0.2 ? '6 6' : undefined} />
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6} textAnchor="middle">
                {t(`links.${label}`)}
              </text>
            </g>
          );
        })}
        {linked.map((sheet: Sheet) => {
          const p = positions.get(sheet.id);
          if (!p) return null;
          return (
            <g key={sheet.id} className="web__node" tabIndex={0} role="link" aria-label={sheet.name} onClick={() => navigate(`../sheets/${sheet.id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`../sheets/${sheet.id}`)}>
              <rect x={p.x - 7} y={p.y - 7} width={14} height={14} transform={`rotate(45 ${p.x} ${p.y})`} />
              <text x={p.x} y={p.y + 28} textAnchor="middle">
                {sheet.name}
              </text>
            </g>
          );
        })}
      </svg>
      <h2 className="section-label">{t('links.textAlternative')}</h2>
      <ul className="web__text">
        {data.links.map((link) => (
          <li key={link.id}>{t('links.sentence', { from: nameOf(link.fromId), label: t(`links.${linkLabel(link.value)}`), to: nameOf(link.toId) })}</li>
        ))}
      </ul>
    </div>
  );
}
