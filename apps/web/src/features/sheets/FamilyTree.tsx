import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Link } from '@moonbook/shared';
import { db } from '../../db/db';
import { EmptyState } from '../../components/EmptyState';
import { familyGroups, layoutFamily, type FamilyGroup } from './familyLayout';

const MIN_NODE_W = 100;
const CHAR_W = 9;
const PADDING_X = 32;
const NODE_H = 40;
const GAP_X = 40;
const GAP_Y = 70;
const MARGIN = 40;

/** Largeur de la boîte, proportionnelle au nom. */
function boxWidth(name: string): number {
  return Math.max(MIN_NODE_W, name.length * CHAR_W + PADDING_X);
}

/** Arbre généalogique : placement automatique par génération, liste textuelle en alternative (Story 3.6). */
export function FamilyTree({ bookId }: { bookId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const data = useLiveQuery(async () => {
    const [characters, links] = await Promise.all([
      db.sheets.where('[bookId+kind]').equals([bookId, 'character']).toArray(),
      db.links.where('bookId').equals(bookId).toArray(),
    ]);
    return { characters, links: links.filter((l) => l.kinship) };
  }, [bookId]);
  if (!data) return null;
  if (data.links.length === 0) return <EmptyState title={t('links.treeEmptyTitle')} help={t('links.treeEmptyHelp')} />;

  const placed = layoutFamily(data.characters, data.links);
  const nameOf = (id: string) => data.characters.find((c) => c.id === id)?.name ?? '';
  const columns = Math.max(...[...placed.values()].map((p) => p.column)) + 1;
  const generations = Math.max(...[...placed.values()].map((p) => p.generation)) + 1;
  const widthOf = (id: string) => boxWidth(nameOf(id));
  const columnWidths = Array.from({ length: columns }, (_, column) => Math.max(0, ...[...placed].filter(([, p]) => p.column === column).map(([id]) => widthOf(id))));
  const columnStart = columnWidths.map((_, column) => MARGIN + columnWidths.slice(0, column).reduce((sum, w) => sum + w + GAP_X, 0));
  const width = MARGIN * 2 + columnWidths.reduce((sum, w) => sum + w, 0) + (columns - 1) * GAP_X;
  const height = MARGIN * 2 + generations * NODE_H + (generations - 1) * GAP_Y;
  const left = (id: string) => columnStart[placed.get(id)!.column]! + (columnWidths[placed.get(id)!.column]! - widthOf(id)) / 2;
  const top = (id: string) => MARGIN + placed.get(id)!.generation * (NODE_H + GAP_Y);

  const groups = familyGroups(data.links).filter((g) => [...g.parents, ...g.children].every((id) => placed.has(id)));
  const groupsPerGeneration = new Map<number, number>();
  for (const g of groups) {
    const generation = placed.get(g.parents[0]!)!.generation;
    groupsPerGeneration.set(generation, (groupsPerGeneration.get(generation) ?? 0) + 1);
  }
  const seen = new Map<number, number>();
  const familyEdge = (group: FamilyGroup) => {
    const generation = placed.get(group.parents[0]!)!.generation;
    const index = seen.get(generation) ?? 0;
    seen.set(generation, index + 1);
    const barY = MARGIN + generation * (NODE_H + GAP_Y) + NODE_H + (GAP_Y * (index + 1)) / ((groupsPerGeneration.get(generation) ?? 1) + 1);
    const centre = (id: string) => left(id) + widthOf(id) / 2;
    const xs = [...group.parents, ...group.children].map(centre);
    const drops = group.parents.map((id) => `M${centre(id)} ${top(id) + NODE_H} V${barY}`);
    const rises = group.children.map((id) => `M${centre(id)} ${barY} V${top(id)}`);
    const d = [...drops, `M${Math.min(...xs)} ${barY} H${Math.max(...xs)}`, ...rises].join(' ');
    return <path key={group.parents.join('|')} className="tree__edge" d={d} />;
  };

  const edge = (link: Link) => {
    const from = link.fromId;
    const to = link.toId;
    if (!placed.has(from) || !placed.has(to)) return null;
    const [a, b] = left(from) < left(to) ? [from, to] : [to, from];
    const className = `tree__edge tree__edge--${link.kinship}`;
    if (placed.get(b)!.column - placed.get(a)!.column === 1) {
      const y = top(a) + NODE_H / 2;
      return <line key={link.id} className={className} x1={left(a) + widthOf(a)} y1={y} x2={left(b)} y2={y} />;
    }
    const x1 = left(a) + widthOf(a) / 2;
    const x2 = left(b) + widthOf(b) / 2;
    const y = top(a);
    return <path key={link.id} className={className} d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y - GAP_Y * 0.8} ${x2} ${y}`} />;
  };

  return (
    <div className="web">
      <div className="tree__scroll">
      <svg className="tree__svg" style={{ minWidth: width }} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={t('sheets.tree')}>
        {groups.map(familyEdge)}
        {data.links.filter((link) => link.kinship !== 'parent').map(edge)}
        {[...placed.keys()].map((id) => (
          <g key={id} className="tree__node" tabIndex={0} role="link" aria-label={nameOf(id)} onClick={() => navigate(`../sheets/${id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`../sheets/${id}`)}>
            <rect x={left(id)} y={top(id)} width={widthOf(id)} height={NODE_H} rx={6} />
            <text x={left(id) + widthOf(id) / 2} y={top(id) + NODE_H / 2 + 5}>
              {nameOf(id)}
            </text>
          </g>
        ))}
      </svg>
      </div>
      <ul className="tree__legend" aria-hidden="true">
        <li>
          <svg width="40" height="12"><path className="tree__edge" d="M2 6 H38" /></svg>
          {t('links.legendParent')}
        </li>
        <li>
          <svg width="40" height="12"><path className="tree__edge tree__edge--spouse" d="M2 6 H38" /></svg>
          {t('links.legendSpouse')}
        </li>
        <li>
          <svg width="40" height="12"><path className="tree__edge tree__edge--sibling" d="M2 10 Q20 -4 38 10" /></svg>
          {t('links.legendSibling')}
        </li>
      </ul>
      <div className="visually-hidden">
        <h2>{t('links.textAlternative')}</h2>
        <ul>
          {data.links.map((link) => (
            <li key={link.id}>{t('links.kinshipSentence', { from: nameOf(link.fromId), label: t(`links.kinship.${link.kinship}`), to: nameOf(link.toId) })}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
