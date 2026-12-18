import type { FactionRelation } from '@moonbook/shared';

export type Terrain = 'sea' | 'land' | 'mountain' | 'forest' | 'desert' | 'snow';
export type PathStyle = 'river' | 'road' | 'trail' | 'border';
export type Point = [number, number];

export interface BrushStroke {
  kind: 'brush';
  terrain: Terrain | 'erase';
  size: number;
  opacity: number;
  points: Point[];
}

export interface StampItem {
  kind: 'stamp';
  id: string;
  stamp: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  layer: 'back' | 'front';
}

export interface PathItem {
  kind: 'path';
  id: string;
  style: PathStyle;
  width: number;
  points: Point[];
  seed: number;
}

export interface LabelItem {
  kind: 'label';
  id: string;
  text: string;
  points: Point[];
  size: number;
  font: 'display' | 'deco';
}

/** Zone fermée remplie d'un terrain (île, lac, plaine). */
export interface FillItem {
  kind: 'fill';
  terrain: Terrain;
  opacity: number;
  points: Point[];
}

export type SculptMode = 'raise' | 'lower';

/** Coup de pinceau d'altitude : l'altitude s'additionne, et le terrain (mer, plaine, montagne, neige) en découle. */
export interface HeightStroke {
  kind: 'height';
  mode: SculptMode;
  size: number;
  points: Point[];
}

export type DrawItem = BrushStroke | StampItem | PathItem | LabelItem | FillItem | HeightStroke;

/** Dessin d'une carte, en coordonnées d'image (pixels de la carte). */
export interface Drawing {
  mapId: string;
  bookId: string;
  items: DrawItem[];
  updatedAt: number;
}

export interface Region {
  id: string;
  bookId: string;
  mapId: string;
  /** Fiche liée à la zone : une faction ou un lieu (le nom historique du champ est conservé pour les données existantes). */
  factionId: string;
  name: string;
  points: Point[];
  createdAt: number;
  updatedAt: number;
}

export interface FactionRelationRecord {
  id: string;
  bookId: string;
  a: string;
  b: string;
  relation: FactionRelation;
  updatedAt: number;
}
