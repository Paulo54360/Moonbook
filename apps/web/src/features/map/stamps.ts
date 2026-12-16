/** Tampons au trait, dessinés pour Moonbook (usage commercial et export libres). Boîte 40 × 40. */
export interface StampDef {
  id: string;
  category: 'relief' | 'vegetation' | 'buildings' | 'marks';
  label: { fr: string; en: string };
  path: string;
  fill?: boolean;
}

export const STAMPS: StampDef[] = [
  { id: 'mountain', category: 'relief', label: { fr: 'Montagne', en: 'Mountain' }, path: 'M4 34L16 10l6 10 4-6 10 20zM16 10l-3 12 5-4M26 14l-2 8' },
  { id: 'peak', category: 'relief', label: { fr: 'Pic', en: 'Peak' }, path: 'M6 34L20 4l14 30zM20 4l-4 14 4-3 4 4' },
  { id: 'hill', category: 'relief', label: { fr: 'Colline', en: 'Hill' }, path: 'M4 30c6-12 26-12 32 0M12 26c3-4 7-5 10-4' },
  { id: 'volcano', category: 'relief', label: { fr: 'Volcan', en: 'Volcano' }, path: 'M4 34l12-20h8l12 20zM18 14l-2-8M22 14l3-9M20 14V4' },
  { id: 'pine', category: 'vegetation', label: { fr: 'Sapin', en: 'Pine' }, path: 'M20 4l-9 14h5l-7 10h22l-7-10h5zM20 28v8' },
  { id: 'tree', category: 'vegetation', label: { fr: 'Arbre', en: 'Tree' }, path: 'M20 36V24M20 24c-9 0-12-6-10-11 1-5 6-8 10-8s9 3 10 8c2 5-1 11-10 11z' },
  { id: 'bush', category: 'vegetation', label: { fr: 'Buisson', en: 'Bush' }, path: 'M6 32c-2-6 4-10 8-8 1-6 11-6 12 0 4-2 10 2 8 8z' },
  { id: 'swamp', category: 'vegetation', label: { fr: 'Marais', en: 'Swamp' }, path: 'M4 30h10M18 30h8M30 30h6M12 30V20M16 30V22M24 30V18M28 30v-8' },
  { id: 'city', category: 'buildings', label: { fr: 'Cité', en: 'City' }, path: 'M4 36V18h8v18M12 36V10h10v26M22 36V16h6v20M28 36V22h8v14M4 36h32M15 14h4M15 20h4' },
  { id: 'castle', category: 'buildings', label: { fr: 'Château', en: 'Castle' }, path: 'M6 36V14h4v4h4v-4h4v4h4v-4h4v4h4v-4h4v22zM17 36v-8h6v8M6 14l2-6 2 6M30 14l2-6 2 6' },
  { id: 'tower', category: 'buildings', label: { fr: 'Tour', en: 'Tower' }, path: 'M14 36V12h12v24zM12 12l8-8 8 8zM18 20h4v5h-4z' },
  { id: 'house', category: 'buildings', label: { fr: 'Village', en: 'Village' }, path: 'M6 36V22l8-8 8 8v14zM22 36V26l6-6 6 6v10M12 36v-6h4v6' },
  { id: 'temple', category: 'buildings', label: { fr: 'Temple', en: 'Temple' }, path: 'M4 14L20 4l16 10zM8 14v18M14 14v18M26 14v18M32 14v18M4 36h32M6 32h28' },
  { id: 'ruin', category: 'buildings', label: { fr: 'Ruine', en: 'Ruin' }, path: 'M6 36V18l4 2v-6l4 4v18M18 36V22h4v14M26 36V14l4 4 2-2 2 4v16M4 36h32' },
  { id: 'port', category: 'buildings', label: { fr: 'Port', en: 'Port' }, path: 'M20 6v26M14 12h12M10 24c0 8 20 8 20 0M10 24l-3 3M30 24l3 3M20 6a2 2 0 1 0 0 .1' },
  { id: 'compass', category: 'marks', label: { fr: 'Rose des vents', en: 'Compass rose' }, path: 'M20 2l4 14 14 4-14 4-4 14-4-14-14-4 14-4zM20 2v36M2 20h36' },
  { id: 'star', category: 'marks', label: { fr: 'Étoile', en: 'Star' }, path: 'M20 4l4 11h12l-10 7 4 12-10-7-10 7 4-12-10-7h12z' },
  { id: 'skull', category: 'marks', label: { fr: 'Danger', en: 'Danger' }, path: 'M10 18a10 10 0 1 1 20 0v6h-4v6h-12v-6h-4zM15 18a2 2 0 1 0 0 .1M25 18a2 2 0 1 0 0 .1M18 30v-4M22 30v-4' },
  { id: 'cave', category: 'marks', label: { fr: 'Grotte', en: 'Cave' }, path: 'M4 34c0-16 8-26 16-26s16 10 16 26zM14 34c0-8 3-12 6-12s6 4 6 12' },
  { id: 'battle', category: 'marks', label: { fr: 'Bataille', en: 'Battle' }, path: 'M8 8l24 24M32 8L8 32M6 12l6-6M28 6l6 6M6 28l6 6M34 28l-6 6' },
];

export function stampById(id: string): StampDef | undefined {
  return STAMPS.find((s) => s.id === id);
}
