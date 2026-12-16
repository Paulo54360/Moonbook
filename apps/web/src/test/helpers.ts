import { db } from '../db/db';
import { createBook } from '../db/books';

export async function resetDb(): Promise<void> {
  await Promise.all(db.tables.map((table) => table.clear()));
}

export function makeBook(title = 'Les Veilleurs', pitch = 'Une sœur cherche son frère disparu') {
  return createBook({ title, pitch, style: 'fantasy', actTitle: (n) => `Acte ${n}`, mainCharacterName: 'Personnage principal' });
}
