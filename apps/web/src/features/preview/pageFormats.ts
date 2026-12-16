import type { BookFormat, PageStyle } from '@moonbook/shared';

export const FORMATS: Record<BookFormat, { widthMm: number; heightMm: number }> = {
  pocket: { widthMm: 110, heightMm: 178 },
  a5: { widthMm: 148, heightMm: 210 },
  large: { widthMm: 156, heightMm: 234 },
};

export const BUILTIN_FONTS = ['Literata', 'Cormorant Garamond', 'Atkinson Hyperlegible Next'] as const;

export function fontStack(font: string): string {
  return `'${font.replace(/'/g, '')}', Georgia, serif`;
}

export const MM = 3.7795;

export function pageBox(page: PageStyle) {
  const format = FORMATS[page.format];
  return {
    width: format.widthMm * MM,
    height: format.heightMm * MM,
    margin: page.marginMm * MM,
  };
}
