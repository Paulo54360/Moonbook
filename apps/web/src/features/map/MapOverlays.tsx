import { useTranslation } from 'react-i18next';
import type { MapDoc } from '@moonbook/shared';
import type { DrawItem, PathStyle, Terrain } from './drawingTypes';
import { niceDistance, formatDistance, scaleBar } from './mapScale';
import { dashFor } from './mapPalette';
import { usePalette } from './paletteContext';
import { stampById } from './stamps';

const GRID_CELLS = 20;
const GRID_DIVISIONS = 10;
const MARGIN = 24;
const LEGEND_MAX_ROWS = 14;

const unitOf = (map: Pick<MapDoc, 'width' | 'height'>) => Math.max(map.width, map.height) / 1000;

/** Quadrillage : une maille ronde en distance réelle si l'échelle est réglée, sinon 20 mailles. */
export function Grid({ map, area }: { map: MapDoc; area: { x: number; y: number; width: number; height: number } }) {
  const { ink } = usePalette();
  const unit = unitOf(map);
  const step = map.scale ? (niceDistance(map.scale.distance / GRID_DIVISIONS) / map.scale.distance) * map.width : Math.max(map.width, map.height) / GRID_CELLS;
  const lines = (from: number, length: number) => Array.from({ length: Math.floor(length / step) + 1 }, (_, i) => (Math.floor(from / step) + 1 + i) * step).filter((at) => at < from + length);
  const verticals = lines(area.x, area.width).map((x) => `M${x} ${area.y}V${area.y + area.height}`);
  const horizontals = lines(area.y, area.height).map((y) => `M${area.x} ${y}H${area.x + area.width}`);
  return <path d={[...verticals, ...horizontals].join('')} fill="none" stroke={ink} strokeOpacity={0.22} strokeWidth={unit} pointerEvents="none" data-grid />;
}

/** Barre d'échelle en bas à gauche, avec une longueur réelle ronde. */
export function ScaleBar({ map }: { map: MapDoc }) {
  const { t } = useTranslation();
  const { ink, halo } = usePalette();
  if (!map.scale) return null;
  const unit = unitOf(map);
  const bar = scaleBar(map.scale, map.width);
  const x = MARGIN * unit;
  const y = map.height - MARGIN * unit;
  const tick = 6 * unit;
  const labels = { km: t('map.units.km'), mi: t('map.units.mi'), league: t('map.units.league') };
  return (
    <g pointerEvents="none" data-scale-bar>
      <path d={`M${x} ${y - tick}V${y}H${x + bar.width}V${y - tick}`} fill="none" stroke={halo} strokeWidth={4 * unit} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${x} ${y - tick}V${y}H${x + bar.width}V${y - tick}`} fill="none" stroke={ink} strokeWidth={1.8 * unit} strokeLinecap="round" strokeLinejoin="round" />
      <text x={x + bar.width / 2} y={y - tick - 3 * unit} textAnchor="middle" fontSize={13 * unit} fill={ink} stroke={halo} strokeWidth={3 * unit} paintOrder="stroke" fontFamily="Cormorant Garamond, serif" fontStyle="italic">
        {formatDistance(bar.distance, map.scale.unit, labels)}
      </text>
    </g>
  );
}

/** Rose des vents en haut à droite : quatre branches, le nord en pointe pleine. */
export function Compass({ map }: { map: MapDoc }) {
  const { ink, halo, terrain } = usePalette();
  const unit = unitOf(map);
  const radius = 46 * unit;
  const inner = radius * 0.22;
  const cx = map.width - MARGIN * unit - radius - 8 * unit;
  const cy = MARGIN * unit + radius + 12 * unit;
  const branch = (angle: number) => {
    const [dx, dy] = [Math.sin(angle), -Math.cos(angle)];
    const [sx, sy] = [Math.cos(angle), Math.sin(angle)];
    return `M${cx + dx * radius} ${cy + dy * radius}L${cx + sx * inner} ${cy + sy * inner}L${cx - dx * inner * 0.4} ${cy - dy * inner * 0.4}L${cx - sx * inner} ${cy - sy * inner}Z`;
  };
  const diagonal = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].map((angle) => {
    const [dx, dy] = [Math.sin(angle), -Math.cos(angle)];
    return `M${cx} ${cy}L${cx + dx * radius * 0.62} ${cy + dy * radius * 0.62}`;
  });
  return (
    <g pointerEvents="none" data-compass>
      <circle cx={cx} cy={cy} r={radius * 0.7} fill={halo} fillOpacity={0.6} stroke={ink} strokeOpacity={0.5} strokeWidth={unit} />
      <path d={diagonal.join('')} stroke={ink} strokeWidth={1.2 * unit} strokeLinecap="round" />
      <path d={branch(Math.PI / 2) + branch(Math.PI) + branch((3 * Math.PI) / 2)} fill={terrain.land} stroke={ink} strokeWidth={1.4 * unit} strokeLinejoin="round" />
      <path d={branch(0)} fill={ink} stroke={ink} strokeWidth={1.4 * unit} strokeLinejoin="round" />
      <text x={cx} y={cy - radius - 6 * unit} textAnchor="middle" fontSize={16 * unit} fontWeight={700} fill={ink} stroke={halo} strokeWidth={3 * unit} paintOrder="stroke" fontFamily="Cormorant Garamond, serif">
        N
      </text>
    </g>
  );
}

interface LegendRow {
  key: string;
  label: string;
  swatch: { kind: 'terrain'; terrain: Terrain } | { kind: 'path'; style: PathStyle } | { kind: 'stamp'; path: string };
}

function legendRows(items: DrawItem[], t: (key: string) => string, lang: 'fr' | 'en'): LegendRow[] {
  const terrains = [
    ...new Set(
      items.flatMap((i): Terrain[] => {
        if (i.kind === 'fill') return [i.terrain];
        return i.kind === 'brush' && i.terrain !== 'erase' ? [i.terrain] : [];
      }),
    ),
  ];
  const paths = [...new Set(items.flatMap((i) => (i.kind === 'path' ? [i.style] : [])))];
  const stamps = [...new Set(items.flatMap((i) => (i.kind === 'stamp' ? [i.stamp] : [])))].flatMap((id) => {
    const def = stampById(id);
    return def ? [{ id, def }] : [];
  });
  const rows = [
    ...terrains.map((terrain): LegendRow => ({ key: `t-${terrain}`, label: t(`map.terrains.${terrain}`), swatch: { kind: 'terrain', terrain } })),
    ...paths.map((style): LegendRow => ({ key: `p-${style}`, label: t(`map.pathStyles.${style}`), swatch: { kind: 'path', style } })),
    ...stamps.map(({ id, def }): LegendRow => ({ key: `s-${id}`, label: def.label[lang], swatch: { kind: 'stamp', path: def.path } })),
  ];
  const seen = new Set<string>();
  return rows.filter((row) => !seen.has(row.label) && seen.add(row.label)).slice(0, LEGEND_MAX_ROWS);
}

/** Légende établie d'après ce qui est dessiné : terrains, chemins et symboles utilisés. */
export function Legend({ map, items, unitOverride }: { map: MapDoc; items: DrawItem[]; unitOverride?: number }) {
  const { t, i18n } = useTranslation();
  const palette = usePalette();
  const rows = legendRows(items, t, i18n.language.startsWith('en') ? 'en' : 'fr');
  if (rows.length === 0) return null;
  const unit = unitOverride ?? unitOf(map);
  const rowHeight = 22 * unit;
  const width = 170 * unit;
  const height = rowHeight * rows.length + 16 * unit;
  const x = map.width - MARGIN * unit - width;
  const y = map.height - MARGIN * unit - height;
  const icon = 16 * unit;
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none" data-legend>
      <rect width={width} height={height} rx={4 * unit} fill={palette.halo} fillOpacity={0.88} stroke={palette.ink} strokeOpacity={0.6} strokeWidth={unit} />
      {rows.map((row, index) => {
        const cy = 8 * unit + rowHeight * index + rowHeight / 2;
        const swatch = row.swatch;
        return (
          <g key={row.key}>
            {swatch.kind === 'terrain' && <rect x={10 * unit} y={cy - icon / 2} width={icon} height={icon} rx={3 * unit} fill={palette.terrain[swatch.terrain]} stroke={palette.ink} strokeOpacity={0.5} strokeWidth={unit * 0.8} />}
            {swatch.kind === 'path' && <line x1={8 * unit} x2={8 * unit + icon * 1.4} y1={cy} y2={cy} stroke={palette.paths[swatch.style].color} strokeWidth={3.5 * unit} strokeDasharray={dashFor(palette.paths[swatch.style], 3.5 * unit)} strokeLinecap={palette.paths[swatch.style].cap} />}
            {swatch.kind === 'stamp' && (
              <g transform={`translate(${10 * unit} ${cy - icon / 2}) scale(${icon / 40})`}>
                <path d={swatch.path} fill={palette.terrain.land} stroke={palette.ink} strokeWidth={2} strokeLinejoin="round" />
              </g>
            )}
            <text x={36 * unit} y={cy + 4.5 * unit} fontSize={13 * unit} fill={palette.ink} fontFamily="Cormorant Garamond, serif">
              {row.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}
