import type { Link } from '@moonbook/shared';
import { db } from './db';
import { newId, now } from '../lib/id';

function samePair(link: Link, a: string, b: string): boolean {
  return (link.fromId === a && link.toId === b) || (link.fromId === b && link.toId === a);
}

/** Crée ou remplace le lien entre deux fiches (jamais de doublon). */
export async function setLink(bookId: string, fromId: string, toId: string, value: number): Promise<Link> {
  const clamped = Math.max(-1, Math.min(1, value));
  const existing = (await db.links.where('bookId').equals(bookId).toArray()).find((l) => samePair(l, fromId, toId));
  if (existing) {
    await db.links.update(existing.id, { value: clamped, updatedAt: now() });
    return { ...existing, value: clamped };
  }
  const time = now();
  const link: Link = { id: newId(), bookId, fromId, toId, value: clamped, createdAt: time, updatedAt: time };
  await db.links.add(link);
  return link;
}

export async function linksOf(sheetId: string): Promise<Link[]> {
  const [from, to] = await Promise.all([
    db.links.where('fromId').equals(sheetId).toArray(),
    db.links.where('toId').equals(sheetId).toArray(),
  ]);
  return [...from, ...to];
}

export async function removeLink(id: string): Promise<void> {
  await db.links.delete(id);
}
