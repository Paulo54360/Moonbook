import Dexie, { type EntityTable } from 'dexie';
import type { Asset, Book, BookRole, Chapter, Link, MapDoc, Note, Pin, Plot, Sheet, SyncChange, SyncTable } from '@moonbook/shared';
import type { Drawing, FactionRelationRecord, Region } from '../features/map/drawingTypes';

/** Modification locale en attente d'envoi au serveur (Story 7.4). */
export interface OutboxEntry extends SyncChange {
  seq?: number;
  bookId: string;
}

export interface FieldClocks {
  key: string;
  clocks: Record<string, number>;
}

export interface SyncState {
  bookId: string;
  seq: number;
}

export interface BookRoleRecord {
  bookId: string;
  role: BookRole;
}

export interface SyncConflict {
  id: string;
  bookId: string;
  table: SyncTable;
  recordId: string;
  field: string;
  recordLabel: string;
  localValue: unknown;
  remoteValue: unknown;
  localAt: number;
  remoteAt: number;
  createdAt: number;
}

export interface ConflictHistoryEntry {
  id: string;
  bookId: string;
  table: SyncTable;
  recordId: string;
  field: string;
  discardedValue: unknown;
  resolvedAt: number;
  expiresAt: number;
}

/** Asset connu du serveur dont le fichier n'est pas encore téléchargé. */
export type PendingAsset = Omit<Asset, 'blob'>;

export interface PendingUpload {
  id: string;
  bookId: string;
}

export class MoonbookDb extends Dexie {
  books!: EntityTable<Book, 'id'>;
  chapters!: EntityTable<Chapter, 'id'>;
  sheets!: EntityTable<Sheet, 'id'>;
  notes!: EntityTable<Note, 'id'>;
  links!: EntityTable<Link, 'id'>;
  plots!: EntityTable<Plot, 'id'>;
  maps!: EntityTable<MapDoc, 'id'>;
  pins!: EntityTable<Pin, 'id'>;
  assets!: EntityTable<Asset, 'id'>;
  drawings!: EntityTable<Drawing, 'mapId'>;
  regions!: EntityTable<Region, 'id'>;
  factionRelations!: EntityTable<FactionRelationRecord, 'id'>;
  outbox!: EntityTable<OutboxEntry, 'seq'>;
  fieldClocks!: EntityTable<FieldClocks, 'key'>;
  syncState!: EntityTable<SyncState, 'bookId'>;
  pendingAssets!: EntityTable<PendingAsset, 'id'>;
  pendingUploads!: EntityTable<PendingUpload, 'id'>;
  bookRoles!: EntityTable<BookRoleRecord, 'bookId'>;
  conflicts!: EntityTable<SyncConflict, 'id'>;
  conflictHistory!: EntityTable<ConflictHistoryEntry, 'id'>;

  constructor(name = 'moonbook') {
    super(name);
    this.version(1).stores({
      books: 'id, updatedAt',
      chapters: 'id, bookId, [bookId+order]',
      sheets: 'id, bookId, [bookId+kind], name',
      notes: 'id, bookId, createdAt',
      links: 'id, bookId, fromId, toId',
      plots: 'id, bookId, *sheetIds',
      maps: 'id, bookId',
      pins: 'id, bookId, mapId, sheetId, childMapId',
      assets: 'id, bookId, kind',
      drawings: 'mapId, bookId',
      regions: 'id, bookId, mapId, factionId',
      factionRelations: 'id, bookId, a, b',
    });
    this.version(2).stores({
      outbox: '++seq, bookId',
      fieldClocks: 'key',
      syncState: 'bookId',
      pendingAssets: 'id, bookId, createdAt',
      pendingUploads: 'id, bookId',
    });
    this.version(3).stores({
      bookRoles: 'bookId',
      conflicts: 'id, bookId, [table+recordId]',
      conflictHistory: 'id, bookId, expiresAt',
    });
  }
}

export const db = new MoonbookDb();

/** Tables rattachées à un livre (étanchéité, suppression, archive). */
export const BOOK_TABLES = [
  'chapters',
  'sheets',
  'notes',
  'links',
  'plots',
  'maps',
  'pins',
  'assets',
  'drawings',
  'regions',
  'factionRelations',
] as const;

export type BookTable = (typeof BOOK_TABLES)[number];
