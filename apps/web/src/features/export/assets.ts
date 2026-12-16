import DOMPurify from 'dompurify';
import type { Asset } from '@moonbook/shared';
import { db } from '../../db/db';
import { newId, now } from '../../lib/id';

export const MAX_IMAGE_PIXELS = 14_000;
export const MAX_IMAGE_BYTES = 100 * 1024 * 1024;
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/heic', 'image/heif'];
const FONT_EXTENSIONS = /\.(ttf|otf|woff2?)$/i;

export class AssetError extends Error {
  constructor(public readonly reason: 'unsupported' | 'tooBig' | 'unreadable') {
    super(reason);
  }
}

function isHeic(file: File): boolean {
  return /image\/hei[cf]/.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

export function isSvg(file: { type: string; name: string }): boolean {
  return file.type === 'image/svg+xml' || /\.svg$/i.test(file.name);
}

/** Retire tout script et gestionnaire d'événement d'un SVG importé. */
export async function sanitizeSvg(file: Blob): Promise<Blob> {
  const clean = DOMPurify.sanitize(await file.text(), { USE_PROFILES: { svg: true, svgFilters: true } });
  if (!/<svg[\s>]/i.test(clean)) throw new AssetError('unsupported');
  return new Blob([clean], { type: 'image/svg+xml' });
}

/** Les images HEIC sont converties en JPEG quand le navigateur sait les décoder. */
async function heicToJpeg(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
    bitmap.close();
    return await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
  } catch {
    throw new AssetError('unsupported');
  }
}

export async function imageSize(blob: Blob): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { width: image.naturalWidth || 1000, height: image.naturalHeight || 1000 };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepareImage(file: File): Promise<{ blob: Blob; mime: string }> {
  if (file.size > MAX_IMAGE_BYTES) throw new AssetError('tooBig');
  if (isSvg(file)) return { blob: await sanitizeSvg(file), mime: 'image/svg+xml' };
  if (isHeic(file)) return { blob: await heicToJpeg(file), mime: 'image/jpeg' };
  if (!IMAGE_TYPES.includes(file.type)) throw new AssetError('unsupported');
  return { blob: file, mime: file.type };
}

export async function storeAsset(bookId: string, name: string, mime: string, kind: Asset['kind'], blob: Blob): Promise<Asset> {
  const time = now();
  const asset: Asset = { id: newId(), bookId, name, mime, kind, blob, createdAt: time, updatedAt: time };
  await db.assets.add(asset);
  return asset;
}

export async function storeImage(bookId: string, file: File): Promise<Asset> {
  const { blob, mime } = await prepareImage(file);
  return storeAsset(bookId, file.name, mime, 'image', blob);
}

export function isFont(file: { name: string }): boolean {
  return FONT_EXTENSIONS.test(file.name);
}

export function fontNameOf(fileName: string): string {
  return fileName.replace(FONT_EXTENSIONS, '').replace(/[-_]+/g, ' ').trim();
}

export async function storeFont(bookId: string, file: File): Promise<Asset> {
  if (!isFont(file)) throw new AssetError('unsupported');
  const asset = await storeAsset(bookId, fontNameOf(file.name), file.type || 'font/ttf', 'font', file);
  await registerFont(asset);
  return asset;
}

const registered = new Set<string>();

/** Rend une police importée disponible pour l'aperçu et l'export PDF. */
export async function registerFont(asset: Asset): Promise<void> {
  if (registered.has(asset.id) || typeof FontFace === 'undefined') return;
  registered.add(asset.id);
  try {
    const face = new FontFace(asset.name, await asset.blob.arrayBuffer());
    await face.load();
    document.fonts.add(face);
  } catch (error) {
    registered.delete(asset.id);
    throw error;
  }
}

export async function registerBookFonts(bookId: string): Promise<void> {
  const fonts = await db.assets.where('bookId').equals(bookId).filter((a) => a.kind === 'font').toArray();
  await Promise.all(fonts.map((font) => registerFont(font).catch(() => undefined)));
}
