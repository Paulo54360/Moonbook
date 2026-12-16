/** Jetons de DESIGN.md (source unique). Les variables CSS sont générées depuis ces valeurs. */
export const colors = {
  'surface-base': '#171210',
  'surface-raised': '#1f1915',
  'surface-high': '#28211c',
  'surface-top': '#342b25',
  'text-primary': '#ece2d4',
  'text-secondary': '#b7a893',
  'text-subtle': '#a09280',
  line: '#ece2d41f',
  'line-strong': '#ece2d44d',
  accent: '#d9975b',
  'on-accent': '#1a120c',
  'accent-wash': '#d9975b26',
} as const;

export type ColorToken = keyof typeof colors;

export const surfaces: ColorToken[] = ['surface-base', 'surface-raised', 'surface-high', 'surface-top'];
export const textTokens: ColorToken[] = ['text-primary', 'text-secondary', 'text-subtle'];

export function cssVariables(): string {
  return Object.entries(colors)
    .map(([name, value]) => `--color-${name}: ${value};`)
    .join('\n');
}
