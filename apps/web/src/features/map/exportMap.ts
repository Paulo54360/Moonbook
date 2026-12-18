import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import type { Asset } from '@moonbook/shared';
import { MapScene, type SceneProps } from './MapScene';
import { contentArea, type Bounds } from './selection';

import cormorantItalic from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2?url';
import cormorant from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2?url';
import poiret from '@fontsource/poiret-one/files/poiret-one-latin-400-normal.woff2?url';
import uncial from '@fontsource/uncial-antiqua/files/uncial-antiqua-latin-400-normal.woff2?url';

const EMBEDDED_FONTS = [
  { family: 'Cormorant Garamond', style: 'normal', url: cormorant },
  { family: 'Cormorant Garamond', style: 'italic', url: cormorantItalic },
  { family: 'Poiret One', style: 'normal', url: poiret },
  { family: 'Uncial Antiqua', style: 'normal', url: uncial },
];

/** Une image SVG ne charge pas les polices de la page : on les embarque pour un export fidèle à l'écran. */
async function embeddedFontCss(): Promise<string> {
  const rules = await Promise.all(
    EMBEDDED_FONTS.map(async ({ family, style, url }) => {
      const data = await blobToDataUrl(await (await fetch(url)).blob());
      return `@font-face{font-family:'${family}';font-style:${style};font-weight:400;src:url(${data}) format('woff2');}`;
    }),
  );
  return rules.join('');
}

export const RESOLUTIONS = [1, 2, 4] as const;
const MAX_CANVAS_SIDE = 16_384;
/** Safari (iPhone, iPad) refuse les canvas de plus de 16,7 millions de pixels. */
const MAX_CANVAS_AREA = /iP(hone|ad|od)|Macintosh.*Mobile/.test(globalThis.navigator?.userAgent ?? '') ? 16_777_216 : 16_384 * 16_384;

export class MapExportError extends Error {}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Zone exportée : la carte entière, y compris ce qui dépasse du cadre de départ. */
export function exportArea(scene: Pick<SceneProps, 'map' | 'items'>): Bounds {
  const { map } = scene;
  if (map.kind !== 'drawn') return { x: 0, y: 0, width: map.width, height: map.height };
  return contentArea(scene.items, map.width, map.height, (Math.max(map.width, map.height) / 1000) * 30);
}

export function exportSize(width: number, height: number, factor: number): { width: number; height: number } {
  return { width: Math.round(width * factor), height: Math.round(height * factor) };
}

export function exportFits(width: number, height: number): boolean {
  return width <= MAX_CANVAS_SIDE && height <= MAX_CANVAS_SIDE && width * height <= MAX_CANVAS_AREA;
}

/** Export PNG entièrement sur l'appareil (Story 4.11). */
export async function exportMapPng(scene: Omit<SceneProps, 'baseUrls'>, assets: { image?: Asset; tiles: { x: number; y: number; width: number; height: number; asset: Asset }[] }, factor: number): Promise<Blob> {
  const area = exportArea(scene);
  const { width, height } = exportSize(area.width, area.height, factor);
  if (!exportFits(width, height)) throw new MapExportError('tooBig');
  const baseUrls = {
    imageUrl: assets.image ? await blobToDataUrl(assets.image.blob) : undefined,
    tiles: await Promise.all(assets.tiles.map(async (t) => ({ x: t.x, y: t.y, width: t.width, height: t.height, url: await blobToDataUrl(t.asset.blob) }))),
  };
  const markup = renderToStaticMarkup(createElement(MapScene, { ...scene, baseUrls }));
  const fonts = await embeddedFontCss();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="${area.x} ${area.y} ${area.width} ${area.height}"><style>${fonts}</style>${markup}</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new MapExportError('tooBig');
    context.drawImage(image, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new MapExportError('tooBig');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
