import type { Note } from '@moonbook/shared';
import { db } from './db';
import { newId, now } from '../lib/id';
import { getSession } from '../features/account/session';

/** Enregistre une note ; une note vide n'est pas gardée. */
export async function saveQuickNote(bookId: string, text: string): Promise<Note | undefined> {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  const time = now();
  const authorName = getSession()?.email;
  const note: Note = { id: newId(), bookId, text: trimmed, ...(authorName ? { authorName } : {}), createdAt: time, updatedAt: time };
  await db.notes.add(note);
  return note;
}

export async function inboxOf(bookId: string): Promise<Note[]> {
  const notes = await db.notes.where('bookId').equals(bookId).toArray();
  return notes.filter((n) => !n.filedTo).sort((a, b) => b.createdAt - a.createdAt);
}

export async function fileNote(id: string, destination: NonNullable<Note['filedTo']>): Promise<void> {
  await db.notes.update(id, { filedTo: destination, updatedAt: now() });
}

export async function notesFiledIn(targetId: string): Promise<Note[]> {
  const notes = await db.notes.filter((n) => n.filedTo?.id === targetId).toArray();
  return notes.sort((a, b) => a.createdAt - b.createdAt);
}

export async function deleteNote(id: string): Promise<void> {
  await db.notes.delete(id);
}
