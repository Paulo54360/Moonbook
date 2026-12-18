export type Id = string;

export type SheetKind = 'character' | 'place' | 'faction';
export type PlotStatus = 'open' | 'resolved';
export type PlotStep = 'launched' | 'relaunched' | 'revealed' | 'resolved';
export type BookFormat = 'pocket' | 'a5' | 'large';
export type FactionRelation = 'alliance' | 'neutral' | 'war';

export interface Timestamps {
  createdAt: number;
  updatedAt: number;
}

export interface PageStyle {
  font: string;
  format: BookFormat;
  marginMm: number;
  fontSizePt: number;
}

export interface Book extends Timestamps {
  id: Id;
  title: string;
  pitch: string;
  style: string;
  page: PageStyle;
  lastChapterId?: Id;
  lastCursor?: number;
  fogEnabled?: boolean;
}

export interface Chapter extends Timestamps {
  id: Id;
  bookId: Id;
  title: string;
  order: number;
  /** Copie dérivée du document Yjs, pour la recherche et les mentions. Jamais modifiée à la main. */
  plainText?: string;
  wordCount?: number;
  lastSentence?: string;
}

export interface SheetField {
  label: string;
  value: string;
}

export interface Sheet extends Timestamps {
  id: Id;
  bookId: Id;
  kind: SheetKind;
  name: string;
  role: string;
  description: string;
  fields: SheetField[];
  imageAssetId?: Id;
  /** Tableau d'images (moodboard) ; s'ajoute à `imageAssetId`, qui reste la première image. */
  imageAssetIds?: Id[];
}

export interface Note extends Timestamps {
  id: Id;
  bookId: Id;
  text: string;
  authorName?: string;
  filedTo?: { kind: 'sheet' | 'chapter'; id: Id };
}

export type Kinship = 'parent' | 'spouse' | 'sibling';

/** -1 = ennemi, 0 = neutre, 1 = allié. Pour la filiation `parent`, `fromId` est le parent de `toId`. */
export interface Link extends Timestamps {
  id: Id;
  bookId: Id;
  fromId: Id;
  toId: Id;
  value: number;
  kinship?: Kinship;
}

export interface Plot extends Timestamps {
  id: Id;
  bookId: Id;
  title: string;
  steps: PlotStep[];
  sheetIds: Id[];
}

export interface Presence {
  sheetId: Id;
  doing: string;
}

export type FogStyle = 'cloud' | 'parchment' | 'night';
export type MapStyle = 'night' | 'parchment' | 'ancient' | 'weathered';
export type DistanceUnit = 'km' | 'mi' | 'league';

/** Échelle d'une carte : la largeur de la carte mesure `distance` `unit`. */
export interface MapScale {
  distance: number;
  unit: DistanceUnit;
}
export type MapGroup = 'terrain' | 'stamps' | 'routes' | 'regions' | 'labels' | 'places';

export interface MapTile {
  x: number;
  y: number;
  width: number;
  height: number;
  assetId: Id;
}

export interface MapDoc extends Timestamps {
  id: Id;
  bookId: Id;
  name: string;
  kind: 'image' | 'drawn' | 'real';
  imageAssetId?: Id;
  /** Grandes images découpées en tuiles pour un zoom fluide. */
  tiles?: MapTile[];
  width: number;
  height: number;
  hiddenGroups: MapGroup[];
  layerOrder?: MapGroup[];
  /** Style de rendu d'une carte dessinée ; nuit par défaut. */
  style?: MapStyle;
  scale?: MapScale;
  grid?: boolean;
  legend?: boolean;
  /** Carte générée : forme et graine, pour pouvoir en tirer une nouvelle version. */
  generated?: { shape: 'island' | 'continent' | 'archipelago'; seed: number };
  compass?: boolean;
  fogEnabled: boolean;
  fogStyle?: FogStyle;
  fogReveals: FogReveal[];
  region?: string;
}

export interface FogReveal {
  kind: 'circle' | 'polygon';
  points: [number, number][];
  radius?: number;
  hide?: boolean;
}

export interface Pin extends Timestamps {
  id: Id;
  bookId: Id;
  mapId: Id;
  sheetId: Id;
  x: number;
  y: number;
  icon: string;
  category: string;
  secret: boolean;
  childMapId?: Id;
  /** Posé par la génération de la carte : une nouvelle génération le remplace. */
  generated?: boolean;
  presences: Presence[];
  lat?: number;
  lng?: number;
}

export interface Asset extends Timestamps {
  id: Id;
  bookId: Id;
  name: string;
  mime: string;
  kind: 'image' | 'font' | 'document';
  blob: Blob;
}

export const PLOT_STEPS: readonly PlotStep[] = ['launched', 'relaunched', 'revealed', 'resolved'];

export function plotStatus(plot: Pick<Plot, 'steps'>): PlotStatus {
  return plot.steps.includes('resolved') ? 'resolved' : 'open';
}

export function linkLabel(value: number): 'enemy' | 'rival' | 'neutral' | 'friend' | 'ally' {
  if (value <= -0.6) return 'enemy';
  if (value < -0.2) return 'rival';
  if (value <= 0.2) return 'neutral';
  if (value < 0.6) return 'friend';
  return 'ally';
}

export const ARCHIVE_FORMAT_VERSION = 1;

/** Tables synchronisées enregistrement par enregistrement (Story 7.4). Le texte des chapitres passe par Yjs. */
export const SYNC_TABLES = ['books', 'chapters', 'sheets', 'notes', 'links', 'plots', 'maps', 'pins', 'assets', 'drawings', 'regions', 'factionRelations'] as const;
export type SyncTable = (typeof SYNC_TABLES)[number];

export interface SyncChange {
  table: SyncTable;
  id: string;
  /** Champs modifiés (hors blob des assets). */
  fields: Record<string, unknown>;
  /** Horodatage de chaque champ modifié, en millisecondes ; `_deleted` pour une suppression. */
  clocks: Record<string, number>;
}

export interface SyncRecord {
  table: SyncTable;
  id: string;
  data: Record<string, unknown>;
  clocks: Record<string, number>;
  deleted: boolean;
  seq: number;
}

export interface SyncResponse {
  seq: number;
  records: SyncRecord[];
}

export type BookRole = 'owner' | 'editor' | 'reader';

export interface BookMember {
  userId: string;
  email: string;
  name?: string;
  role: BookRole;
}

export interface BookInvitation {
  id: string;
  role: Exclude<BookRole, 'owner'>;
  email?: string | null;
  expiresAt: string;
}

export interface CreatedInvitation {
  id: string;
  token: string;
  role: Exclude<BookRole, 'owner'>;
  expiresAt: string;
}

export interface ChapterVersionMeta {
  id: string;
  author: string | null;
  createdAt: string;
}

export type PlanTier = 'free' | 'trial' | 'young_writers' | 'experienced_writers' | 'expired';

export interface PlanLimits {
  tier: PlanTier;
  monthlyPriceEur: number;
  maxBooks: number | null;
  maxStorageMb: number | null;
  maxCollaboratorsPerBook: number;
  syncEnabled: boolean;
  collabEnabled: boolean;
  advancedMapsEnabled: boolean;
}

export interface SubscriptionStatus {
  tier: PlanTier;
  effectiveTier: Exclude<PlanTier, 'trial'> | 'experienced_writers';
  trialStartedAt: string | null;
  trialEndsAt: string | null;
  trialDaysRemaining: number | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  provider: 'none' | 'stripe' | 'apple' | 'google';
  limits: PlanLimits;
}

/** Nom du document Yjs d'un chapitre sur le serveur de collaboration. */
export function chapterDocumentName(bookId: string, chapterId: string): string {
  return `book/${bookId}/chapter/${chapterId}`;
}

export function parseDocumentName(name: string): { bookId: string; chapterId: string } | undefined {
  const match = /^book\/([\w-]{1,64})\/chapter\/([\w-]{1,64})$/.exec(name);
  return match ? { bookId: match[1]!, chapterId: match[2]! } : undefined;
}

export interface MergedRecord {
  data: Record<string, unknown>;
  clocks: Record<string, number>;
  deleted: boolean;
}

/** Fusion champ par champ : la modification la plus récente gagne ; une suppression ne gagne que si elle est postérieure à toute modification. */
export function mergeRecord(stored: Pick<MergedRecord, 'data' | 'clocks'> | undefined, change: Pick<SyncChange, 'fields' | 'clocks'>): MergedRecord {
  const data = { ...(stored?.data ?? {}) };
  const clocks = { ...(stored?.clocks ?? {}) };
  for (const [field, at] of Object.entries(change.clocks)) {
    if (typeof at !== 'number' || at <= (clocks[field] ?? -Infinity)) continue;
    clocks[field] = at;
    if (field !== '_deleted') data[field] = change.fields[field];
  }
  const lastEdit = Math.max(-Infinity, ...Object.entries(clocks).filter(([field]) => field !== '_deleted').map(([, at]) => at));
  return { data, clocks, deleted: (clocks._deleted ?? -Infinity) > lastEdit };
}
