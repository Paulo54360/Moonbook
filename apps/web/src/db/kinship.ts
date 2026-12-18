import type { Kinship, Link } from '@moonbook/shared';
import { db } from './db';
import { newId, now } from '../lib/id';

export class KinshipError extends Error {
  constructor(readonly reason: 'self' | 'cycle') {
    super(reason);
  }
}

function isAncestor(links: Link[], ancestorId: string, personId: string): boolean {
  const parentsOf = (id: string) => links.filter((l) => l.kinship === 'parent' && l.toId === id).map((l) => l.fromId);
  const seen = new Set<string>();
  const stack = [personId];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (current === ancestorId) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    stack.push(...parentsOf(current));
  }
  return false;
}

/** Relie deux fiches par filiation (`fromId` est le parent de `toId`), conjoint ou fratrie. */
export async function setKinship(bookId: string, fromId: string, toId: string, kinship: Kinship): Promise<void> {
  if (fromId === toId) throw new KinshipError('self');
  const links = await db.links.where('bookId').equals(bookId).toArray();
  if (kinship === 'parent' && isAncestor(links, toId, fromId)) throw new KinshipError('cycle');
  const existing = links.find((l) => (l.fromId === fromId && l.toId === toId) || (l.fromId === toId && l.toId === fromId));
  if (existing) {
    await db.links.update(existing.id, { fromId, toId, kinship, updatedAt: now() });
    return;
  }
  const time = now();
  await db.links.add({ id: newId(), bookId, fromId, toId, value: 0, kinship, createdAt: time, updatedAt: time });
}

/** Retire la parenté ; le lien reste s'il porte aussi une relation d'amitié ou d'inimitié. */
export async function removeKinship(link: Link): Promise<void> {
  if (link.value === 0) await db.links.delete(link.id);
  else await db.links.update(link.id, { kinship: undefined, updatedAt: now() });
}
