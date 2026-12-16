import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/db';
import { createSheet } from '../../db/sheets';
import { findDuplicates, guessMapping, parseCsv, parseJsonSheets, rowsToSheets, saveImportedSheets } from './importSheets';
import { parseMarkdown, parseRtf, parseText } from './importDocument';
import { makeBook, resetDb } from '../../test/helpers';

beforeEach(resetDb);

describe('import de fiches', () => {
  it('lit un CSV avec guillemets, virgules et retours à la ligne', () => {
    const rows = parseCsv('Nom;Rôle;Notes\n"Lina";"sœur ; aînée";"ligne 1\nligne 2"\nOren;frère;');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ Nom: 'Lina', Rôle: 'sœur ; aînée' });
  });

  it('devine les colonnes usuelles', () => {
    const mapping = guessMapping(['Name', 'Rôle', 'Description', 'Âge']);
    expect(mapping).toMatchObject({ Name: 'name', Rôle: 'role', Description: 'description', Âge: 'field' });
  });

  it('lit un tableau JSON et gère les doublons', async () => {
    const book = await makeBook();
    await createSheet(book.id, 'character', 'Lina');
    const rows = parseJsonSheets(JSON.stringify([{ name: 'lina', role: 'sœur' }, { name: 'Oren' }]));
    const sheets = rowsToSheets(book.id, rows, guessMapping(Object.keys(rows[0]!)));
    expect(await findDuplicates(book.id, sheets)).toHaveLength(1);
    await saveImportedSheets(book.id, sheets, 'merge');
    const all = await db.sheets.where('bookId').equals(book.id).toArray();
    expect(all.filter((s) => s.name.toLowerCase() === 'lina')).toHaveLength(1);
    expect(all.find((s) => s.name === 'Lina')?.role).toBe('sœur');
  });
});

describe('import de manuscrit', () => {
  it('découpe un Markdown en chapitres sur les titres', () => {
    const pieces = parseMarkdown('# Un\n\nTexte *en italique*.\n\n# Deux\n\nSuite.');
    const headings = pieces.filter((p) => p.level === 1);
    expect(headings.length).toBeGreaterThanOrEqual(2);
  });

  it('lit du texte brut et du RTF simple', () => {
    expect(parseText('Premier paragraphe.\n\nSecond.').length).toBeGreaterThan(0);
    const rtf = parseRtf('{\\rtf1\\ansi {\\b Gras} et normal\\par Suite\\par}');
    expect(JSON.stringify(rtf)).toContain('Gras');
  });
});
