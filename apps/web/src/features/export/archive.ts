import JSZip from 'jszip';
import { ARCHIVE_FORMAT_VERSION, type Asset, type Book } from '@moonbook/shared';
import { BOOK_TABLES, db, type BookTable } from '../../db/db';
import { writeChapterUpdate } from '../../db/chapterDoc';
import { deleteBook } from '../../db/books';
import { newId } from '../../lib/id';
import { loadBookContent } from './bookData';
import { sanitizeSvg } from './assets';
import { blocksToMarkdown } from './formats';

/**
 * Archive Moonbook (AD-9) : un ZIP ouvert et documenté.
 * - moonbook.json : métadonnées et toutes les tables du livre
 * - chapters/NN-titre.md : texte lisible
 * - chapters/<id>.yjs : état Yjs exact, pour un aller-retour identique
 * - assets/<id>-<nom> : fichiers d'origine
 */
export const ARCHIVE_README = `Archive Moonbook (format ${ARCHIVE_FORMAT_VERSION})

moonbook.json      Métadonnées du livre et de toutes ses fiches, notes, intrigues, cartes (JSON).
chapters/*.md      Texte de chaque chapitre en Markdown, lisible avec n'importe quel éditeur.
chapters/*.yjs     État exact de chaque chapitre (format Yjs), utilisé pour réimporter à l'identique.
assets/            Images, polices et documents d'origine.

Ce format est ouvert : vos textes vous appartiennent.
`;

type AssetEntry = Omit<Asset, 'blob'> & { path: string };

interface ArchiveManifest {
  format: 'moonbook-archive';
  version: number;
  exportedAt: string;
  book: Book;
  tables: Partial<Record<BookTable, unknown[]>>;
  assets: AssetEntry[];
}

export class ArchiveError extends Error {
  constructor(public readonly reason: 'unreadable' | 'tooNew') {
    super(reason);
  }
}

const MAX_ARCHIVE_ENTRIES = 20_000;
const MAX_ASSET_BYTES = 500 * 1024 * 1024;
const SAFE_MIME: Record<Asset['kind'], RegExp> = { image: /^image\/(png|jpeg|webp|gif|svg\+xml)$/, font: /^(font\/|application\/(font|x-font))/, document: /^[\w.+-]+\/[\w.+-]+$/ };

/** Refuse toute archive dont la forme ne correspond pas au format documenté. */
function validManifest(manifest: ArchiveManifest, entries: number): boolean {
  if (manifest.format !== 'moonbook-archive' || typeof manifest.book?.id !== 'string') return false;
  if (!manifest.tables || typeof manifest.tables !== 'object' || !Array.isArray(manifest.assets)) return false;
  if (entries > MAX_ARCHIVE_ENTRIES) return false;
  const known = new Set<string>(BOOK_TABLES);
  return Object.entries(manifest.tables).every(([table, rows]) => known.has(table) && table !== 'assets' && Array.isArray(rows) && rows.every((row) => row !== null && typeof row === 'object'));
}

function slug(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'item';
}

export async function exportArchive(bookId: string): Promise<Blob> {
  const content = await loadBookContent(bookId);
  const zip = new JSZip();
  const tables: ArchiveManifest['tables'] = {};
  for (const table of BOOK_TABLES) {
    if (table === 'assets') continue;
    tables[table] = await db.table(table).where('bookId').equals(bookId).toArray();
  }
  const assets = await db.assets.where('bookId').equals(bookId).toArray();
  const assetEntries: AssetEntry[] = assets.map(({ blob, ...meta }) => {
    const path = `assets/${meta.id}-${slug(meta.name)}`;
    zip.file(path, blob);
    return { ...meta, path };
  });
  content.chapters.forEach(({ chapter, blocks, update }, index) => {
    zip.file(`chapters/${String(index + 1).padStart(2, '0')}-${slug(chapter.title)}.md`, `# ${chapter.title}\n\n${blocksToMarkdown(blocks)}\n`);
    zip.file(`chapters/${chapter.id}.yjs`, update);
  });
  const manifest: ArchiveManifest = {
    format: 'moonbook-archive',
    version: ARCHIVE_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    book: content.book,
    tables,
    assets: assetEntries,
  };
  zip.file('moonbook.json', JSON.stringify(manifest, null, 2));
  zip.file('README.txt', ARCHIVE_README);
  return zip.generateAsync({ type: 'blob', mimeType: 'application/zip', compression: 'DEFLATE' });
}

export interface ParsedArchive {
  manifest: ArchiveManifest;
  zip: JSZip;
}

export async function readArchive(file: Blob): Promise<ParsedArchive> {
  let zip: JSZip;
  let manifest: ArchiveManifest;
  try {
    zip = await JSZip.loadAsync(file);
    manifest = JSON.parse(await zip.file('moonbook.json')!.async('string')) as ArchiveManifest;
  } catch {
    throw new ArchiveError('unreadable');
  }
  if (typeof manifest?.version === 'number' && manifest.version > ARCHIVE_FORMAT_VERSION) throw new ArchiveError('tooNew');
  if (!validManifest(manifest, Object.keys(zip.files).length)) throw new ArchiveError('unreadable');
  return { manifest, zip };
}

/** Remplace chaque identifiant du livre par un nouveau (option « garder les deux »). */
function remapIds(manifest: ArchiveManifest): { manifest: ArchiveManifest; chapterIds: Map<string, string> } {
  const ids = new Map<string, string>([[manifest.book.id, newId()]]);
  for (const rows of Object.values(manifest.tables)) {
    for (const row of rows ?? []) {
      const record = row as { id?: string; mapId?: string };
      const key = record.id ?? record.mapId;
      if (key && !ids.has(key)) ids.set(key, newId());
    }
  }
  manifest.assets.forEach((asset) => ids.set(asset.id, newId()));
  const replaced = JSON.parse(JSON.stringify(manifest), (_key, value: unknown) => (typeof value === 'string' && ids.has(value) ? ids.get(value) : value)) as ArchiveManifest;
  const chapterIds = new Map<string, string>();
  for (const chapter of (manifest.tables.chapters ?? []) as { id: string }[]) chapterIds.set(chapter.id, ids.get(chapter.id)!);
  replaced.assets = replaced.assets.map((asset, i) => ({ ...asset, path: manifest.assets[i]!.path }));
  return { manifest: replaced, chapterIds };
}

export type ImportMode = 'replace' | 'keepBoth';

/** Étanchéité des livres (AD-5) : une archive ne peut pas écraser un élément d'un autre livre. */
async function assertNoForeignIds(bookId: string, tables: { table: string; rows: Record<string, unknown>[] }[], assets: Asset[]): Promise<void> {
  const checks = [...tables, { table: 'assets', rows: assets as unknown as Record<string, unknown>[] }];
  for (const { table, rows } of checks) {
    const keys = rows.map((row) => row.id ?? row.mapId).filter((key): key is string => typeof key === 'string');
    const existing = (await db.table(table).bulkGet(keys)) as ({ bookId: string } | undefined)[];
    if (existing.some((row) => row && row.bookId !== bookId)) throw new ArchiveError('unreadable');
  }
}

export async function bookExists(archive: ParsedArchive): Promise<boolean> {
  return (await db.books.get(archive.manifest.book.id)) !== undefined;
}

export async function importArchive(archive: ParsedArchive, mode: ImportMode = 'replace'): Promise<Book> {
  const original = archive.manifest;
  const { manifest, chapterIds } = mode === 'keepBoth' ? remapIds(original) : { manifest: original, chapterIds: new Map<string, string>() };
  const updates = await Promise.all(
    ((original.tables.chapters ?? []) as { id: string }[]).map(async (chapter) => {
      const file = archive.zip.file(`chapters/${chapter.id}.yjs`);
      return { id: chapterIds.get(chapter.id) ?? chapter.id, update: file ? await file.async('uint8array') : undefined };
    }),
  );
  const bookId = manifest.book.id;
  const assets: Asset[] = await Promise.all(
    manifest.assets.map(async ({ path, ...meta }) => {
      const file = archive.zip.file(path);
      if (!file || !SAFE_MIME[meta.kind]?.test(meta.mime)) throw new ArchiveError('unreadable');
      const raw = new Blob([await file.async('arraybuffer')], { type: meta.mime });
      if (raw.size > MAX_ASSET_BYTES) throw new ArchiveError('unreadable');
      const blob = meta.mime === 'image/svg+xml' ? await sanitizeSvg(raw) : raw;
      return { ...meta, bookId, blob } as Asset;
    }),
  );
  const withYjs = new Set(updates.filter((u) => u.update).map((u) => u.id));
  const tables = Object.entries(manifest.tables).map(([table, rows]) => ({
    table,
    rows: (rows as Record<string, unknown>[]).map((row) => {
      const owned = { ...row, bookId };
      return table === 'chapters' && !withYjs.has(String(row.id)) ? { ...owned, plainText: '', wordCount: 0, lastSentence: '' } : owned;
    }),
  }));
  await assertNoForeignIds(bookId, tables, assets);
  if (mode === 'replace' && (await db.books.get(bookId))) await deleteBook(bookId);
  await db.transaction('rw', [db.books, ...BOOK_TABLES.map((t) => db.table(t))], async () => {
    await db.books.put(manifest.book);
    for (const { table, rows } of tables) {
      if (rows.length) await db.table(table).bulkPut(rows);
    }
    if (assets.length) await db.assets.bulkPut(assets);
  });
  for (const { id, update } of updates) {
    if (update) await writeChapterUpdate(id, update);
  }
  return manifest.book;
}
