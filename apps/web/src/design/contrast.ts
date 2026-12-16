function channel(hex: string, index: number): number {
  const value = parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return 0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 1) + 0.0722 * channel(hex, 2);
}

/** Ratio de contraste WCAG entre deux couleurs opaques #rrggbb. */
export function contrastRatio(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Mélange une couleur #rrggbbaa sur un fond opaque. */
export function flatten(colorWithAlpha: string, background: string): string {
  const alpha = colorWithAlpha.length === 9 ? parseInt(colorWithAlpha.slice(7, 9), 16) / 255 : 1;
  const mix = (i: number) => {
    const fg = parseInt(colorWithAlpha.slice(1 + i * 2, 3 + i * 2), 16);
    const bg = parseInt(background.slice(1 + i * 2, 3 + i * 2), 16);
    return Math.round(fg * alpha + bg * (1 - alpha)).toString(16).padStart(2, '0');
  };
  return `#${mix(0)}${mix(1)}${mix(2)}`;
}
