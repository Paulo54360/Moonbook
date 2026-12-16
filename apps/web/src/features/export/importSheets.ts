import type { Sheet, SheetKind } from '@moonbook/shared';
import { db } from '../../db/db';
import { blankSheet } from '../../db/sheets';
import { normalize } from '../../lib/names';
import { now } from '../../lib/id';

export type Row = Record<string, string>;
export type Target = 'name' | 'role' | 'description' | 'kind' | 'field' | 'ignore';
export type DuplicateChoice = 'merge' | 'skip' | 'keepBoth';

export class SheetImportError extends Error {
  constructor(public readonly line: number) {
    super(`line ${line}`);
  }
}

/** CSV RFC 4180 : guillemets, virgules ou points-virgules. */
export function parseCsv(source: string): Row[] {
  const text = source.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const separator = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';
  const records: string[][] = [];
  let field = '';
  let record: string[] = [];
  let quoted = false;
  let line = 1;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]!;
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else {
        if (char === '\n') line += 1;
        field += char;
      }
    } else if (char === '"') {
      if (field) throw new SheetImportError(line);
      quoted = true;
    } else if (char === separator) {
      record.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      record.push(field);
      records.push(record);
      record = [];
      field = '';
      line += 1;
    } else field += char;
  }
  if (quoted) throw new SheetImportError(line);
  if (field || record.length) {
    record.push(field);
    records.push(record);
  }
  const [header, ...rows] = records.filter((r) => r.some((cell) => cell.trim()));
  if (!header) return [];
  return rows.map((cells, index) => {
    if (cells.length > header.length) throw new SheetImportError(index + 2);
    return Object.fromEntries(header.map((key, i) => [key.trim(), (cells[i] ?? '').trim()]));
  });
}

export function parseJsonSheets(source: string): Row[] {
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch {
    throw new SheetImportError(1);
  }
  const list = Array.isArray(data) ? data : (data as { sheets?: unknown; characters?: unknown }).sheets ?? (data as { characters?: unknown }).characters;
  if (!Array.isArray(list)) throw new SheetImportError(1);
  return list.map((item, index) => {
    if (typeof item !== 'object' || item === null) throw new SheetImportError(index + 1);
    return Object.fromEntries(
      Object.entries(item).map(([key, value]) => [key, typeof value === 'string' ? value : value === null || value === undefined ? '' : JSON.stringify(value)]),
    );
  });
}

/** Texte : un paragraphe par fiche, première ligne = nom, reste = description. */
export function parseTextSheets(source: string): Row[] {
  return source
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const [name, ...rest] = block.split('\n');
      return { name: name!.trim(), description: rest.join('\n').trim() };
    });
}

export async function parseSheetFile(file: File): Promise<Row[]> {
  const text = await file.text();
  if (/\.json$/i.test(file.name)) return parseJsonSheets(text);
  if (/\.csv$/i.test(file.name)) return parseCsv(text);
  return parseTextSheets(text);
}

const GUESSES: Record<Exclude<Target, 'field' | 'ignore'>, string[]> = {
  name: ['name', 'nom', 'personnage', 'character', 'prenom', 'titre', 'title'],
  role: ['role', 'fonction', 'occupation', 'metier', 'job'],
  description: ['description', 'desc', 'bio', 'biographie', 'notes', 'resume', 'summary'],
  kind: ['kind', 'type', 'categorie', 'category'],
};

export function guessMapping(columns: string[]): Record<string, Target> {
  const used = new Set<Target>();
  return Object.fromEntries(
    columns.map((column) => {
      const key = normalize(column).replace(/[^a-z]/g, '');
      const found = (Object.keys(GUESSES) as (keyof typeof GUESSES)[]).find((target) => !used.has(target) && GUESSES[target].includes(key));
      if (found) used.add(found);
      return [column, found ?? 'field'];
    }),
  );
}

function kindOf(value: string | undefined): SheetKind {
  const key = normalize(value ?? '');
  if (['place', 'lieu', 'location'].includes(key)) return 'place';
  if (['faction', 'groupe', 'group', 'organisation', 'organization'].includes(key)) return 'faction';
  return 'character';
}

export function rowsToSheets(bookId: string, rows: Row[], mapping: Record<string, Target>): Sheet[] {
  const nameColumn = Object.keys(mapping).find((c) => mapping[c] === 'name');
  return rows.map((row, index) => {
    const name = nameColumn ? row[nameColumn]?.trim() : '';
    if (!name) throw new SheetImportError(index + 2);
    const column = (target: Target) => Object.keys(mapping).find((c) => mapping[c] === target);
    const sheet = blankSheet(bookId, kindOf(row[column('kind') ?? '']), name);
    sheet.role = row[column('role') ?? ''] ?? '';
    sheet.description = row[column('description') ?? ''] ?? '';
    sheet.fields = Object.keys(mapping)
      .filter((c) => mapping[c] === 'field' && row[c])
      .map((c) => ({ label: c, value: row[c]! }));
    return sheet;
  });
}

export async function findDuplicates(bookId: string, sheets: Sheet[]): Promise<Sheet[]> {
  const existing = await db.sheets.where('bookId').equals(bookId).toArray();
  const names = new Set(existing.map((s) => normalize(s.name)));
  return sheets.filter((s) => names.has(normalize(s.name)));
}

export async function saveImportedSheets(bookId: string, sheets: Sheet[], choice: DuplicateChoice): Promise<number> {
  const existing = await db.sheets.where('bookId').equals(bookId).toArray();
  const byName = new Map(existing.map((s) => [normalize(s.name), s]));
  let count = 0;
  await db.transaction('rw', db.sheets, async () => {
    for (const sheet of sheets) {
      const duplicate = byName.get(normalize(sheet.name));
      if (duplicate && choice === 'skip') continue;
      if (duplicate && choice === 'merge') {
        await db.sheets.update(duplicate.id, {
          role: duplicate.role || sheet.role,
          description: [duplicate.description, sheet.description].filter(Boolean).join('\n\n'),
          fields: [...duplicate.fields, ...sheet.fields.filter((f) => !duplicate.fields.some((d) => d.label === f.label))],
          updatedAt: now(),
        });
      } else {
        await db.sheets.add(sheet);
      }
      count += 1;
    }
  });
  return count;
}
