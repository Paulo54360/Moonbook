import { memo, useMemo, type ReactNode } from 'react';
import type { MapDoc, MapGroup, Pin, Sheet } from '@moonbook/shared';
import type { DrawItem, FactionRelationRecord, HeightStroke, LabelItem, PathItem, Region, StampItem } from './drawingTypes';
import { centroid, clusterOffsets, naturalPath, naturalPoints, riverSegments, smoothPath, smoothPoints, wobbledPoints } from './drawingOps';
import { stampById } from './stamps';
import { FOG_FILLS, REGION_COLORS, dashFor, paletteOf } from './mapPalette';
import { PaletteContext, usePalette } from './paletteContext';
import { Compass, Grid, Legend, ScaleBar } from './MapOverlays';
import { GrainPattern, HeightFilter, StainPattern, TerrainFilter } from './MapEffects';
import { contentArea, type Bounds } from './selection';
import { isRevealed } from './fog';
import { DEFAULT_LAYER_ORDER } from './maps';
import { colors, darkColors } from '../../design/tokens';

export interface SceneProps {
  map: MapDoc;
  baseUrls: { imageUrl?: string; tiles: { x: number; y: number; width: number; height: number; url: string }[] };
  items: DrawItem[];
  regions: Region[];
  territories: Sheet[];
  pins: Pin[];
  placeNames: Record<string, string>;
  currentPinId?: string;
  selectedPinId?: string;
  showSecrets: boolean;
  showLabels?: boolean;
  transparent?: boolean;
  fogOpacityFactor?: number;
  overlay?: ReactNode;
  /** Fenêtre visible, en pixels écran : la légende reste alors dans son coin, où que l'on soit sur la carte. */
  screenView?: { x: number; y: number; scale: number; width: number; height: number };
  onPinSelect?: (pin: Pin) => void;
}

export const PIN_ICONS = ['city', 'fort', 'port', 'ruin', 'forest', 'mountain', 'temple', 'camp'] as const;
const PIN_ICON_STAMP: Record<string, string> = { city: 'city', fort: 'castle', port: 'port', ruin: 'ruin', forest: 'pine', mountain: 'mountain', temple: 'temple', camp: 'house' };

export function territoryColor(territories: Sheet[], sheetId: string): string {
  const index = territories.findIndex((s) => s.id === sheetId);
  return REGION_COLORS[(index >= 0 ? index : 0) % REGION_COLORS.length]!;
}

const Stamp = memo(function Stamp({ item }: { item: StampItem }) {
  const palette = usePalette();
  const def = stampById(item.stamp);
  if (!def) return null;
  if (palette.effects.cluster > 1 && def.category === 'relief') return <RangeGlyphs item={item} count={palette.effects.cluster} hatched={def.id !== 'hill'} />;
  return (
    <g transform={`translate(${item.x} ${item.y}) rotate(${item.rotation}) scale(${item.scale}) translate(-20 -20)`} data-stamp={item.id}>
      <path d={def.path} fill={def.id === 'dot' ? palette.ink : palette.terrain.land} stroke={palette.ink} strokeWidth={1.4 / Math.max(item.scale, 0.3)} strokeLinejoin="round" strokeLinecap="round" />
      {def.category === 'relief' && def.id !== 'hill' && <path d={def.path} fill={`url(#${hatchId(palette.ink)})`} clipPath={`url(#${SHADE_CLIP_ID})`} />}
    </g>
  );
});

function ScreenLegend({ map, items, view }: { map: MapDoc; items: DrawItem[]; view: NonNullable<SceneProps['screenView']> }) {
  if (view.width < SCREEN_LEGEND_MIN_WIDTH) return null;
  const frame = { ...map, width: view.width - SCREEN_LEGEND_INSET, height: view.height };
  return (
    <g transform={`translate(${-view.x / view.scale} ${-view.y / view.scale}) scale(${1 / view.scale})`}>
      <Legend map={frame} items={items} unitOverride={SCREEN_LEGEND_UNIT} />
    </g>
  );
}

const SCREEN_LEGEND_INSET = 70;
/** Sous cette largeur d'écran la légende prendrait trop de place : elle reste dans l'export. */
const SCREEN_LEGEND_MIN_WIDTH = 900;
/** Taille de la légende fixe à l'écran : discrète, quelle que soit la taille de la fenêtre. */
const SCREEN_LEGEND_UNIT = 0.7;

/** Un massif : plusieurs symboles serrés, bruns, d'encre fine, à la façon des cartes gravées. */
function RangeGlyphs({ item, count, hatched }: { item: StampItem; count: number; hatched: boolean }) {
  const palette = usePalette();
  const offsets = useMemo(() => clusterOffsets(item.id, count), [item.id, count]);
  return (
    <g transform={`translate(${item.x} ${item.y}) rotate(${item.rotation}) scale(${item.scale})`} data-stamp={item.id}>
      {offsets.map((o, i) => (
        <g key={i} transform={`translate(${o.dx} ${o.dy}) scale(${o.scale}) translate(-20 -20)`}>
          <path d={RANGE_SHAPES[i % RANGE_SHAPES.length]!} fill={palette.glyph ?? palette.terrain.land} stroke={palette.ink} strokeWidth={1.2 / o.scale} strokeLinejoin="round" strokeLinecap="round" />
          {hatched && <path d={RANGE_SHAPES[i % RANGE_SHAPES.length]!} fill={`url(#${hatchId(palette.ink)})`} clipPath={`url(#${SHADE_CLIP_ID})`} />}
        </g>
      ))}
    </g>
  );
}

/** Silhouettes en « M » façon gravure : deux ou trois sommets et un trait d'arête côté ombre. */
const RANGE_SHAPES = [
  'M2 34L9 19l4 4L20 7l7 15 4-5 7 17zM20 7l2 27M27 22l-1 12',
  'M3 34L12 14l5 8 6-14 6 14 6-3 2 15zM23 8l1 26M12 14l1 20',
  'M2 34L10 22l4 3 8-16 8 17 3-4 5 12zM22 9l3 25M14 25l1 9',
];

const SHADE_CLIP_ID = 'moonbook-stamp-shade';
const hatchId = (ink: string) => `moonbook-hatch-${ink.replace('#', '')}`;

/** Hachures du côté ombré des reliefs : une même définition sert tous les symboles de la scène. */
function StampShading({ ink }: { ink: string }) {
  return (
    <>
      <clipPath id={SHADE_CLIP_ID} clipPathUnits="userSpaceOnUse">
        <rect x={20} y={0} width={20} height={40} />
      </clipPath>
      <pattern id={hatchId(ink)} width={3} height={3} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1={0} y1={0} x2={0} y2={3} stroke={ink} strokeWidth={1.1} strokeOpacity={0.7} />
      </pattern>
    </>
  );
}

/** Part de l'irrégularité de palette appliquée aux tracés (le reste vient du lissage du filtre). */
const WOBBLE_SHARE = 0.3;
/** Étendue de la mer : assez grande pour qu'on n'en voie jamais le bord. */
const SEA_EXTENT = 1_000_000;
const AREA_MARGIN = 60;
const SLOPE_SHIFT = 14;
const SLOPE_SPACING = 5;
const SLOPE_OPACITY = 0.4;
const PATH_CASING = 3;
const RIVER_PARTS = 8;
const RIVER_SAMPLES = 5;
const RIVER_MIN_WIDTH = 0.4;
const RIVER_GROWTH = 0.9;
const RIVER_BANK = 1.6;

const PathShape = memo(function PathShape({ item }: { item: PathItem }) {
  const { ink, halo, paths } = usePalette();
  const style = paths[item.style];
  const width = item.width * style.widthFactor;
  if (item.style === 'river' && item.points.length >= RIVER_PARTS) {
    const course = smoothPoints(naturalPoints(item.points, item.seed, 0.06), RIVER_SAMPLES);
    const segments = riverSegments(course, RIVER_PARTS).map((segment) => ({ d: `M${segment.points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`, width: width * (RIVER_MIN_WIDTH + RIVER_GROWTH * segment.progress) }));
    return (
      <g data-path={item.id} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {segments.map((segment, index) => (
          <path key={`bank-${index}`} d={segment.d} stroke={ink} strokeOpacity={0.4} strokeWidth={segment.width + RIVER_BANK} />
        ))}
        {segments.map((segment, index) => (
          <path key={index} d={segment.d} stroke={style.color} strokeWidth={segment.width} />
        ))}
      </g>
    );
  }
  const d = naturalPath(item.points, item.seed);
  return (
    <g data-path={item.id} fill="none" strokeLinejoin="round">
      {!style.dash && <path d={d} stroke={halo} strokeOpacity={0.65} strokeWidth={width + PATH_CASING} strokeLinecap="round" />}
      <path d={d} stroke={style.color} strokeWidth={width} strokeDasharray={dashFor(style, width)} strokeLinecap={style.cap} />
    </g>
  );
});

const Label = memo(function Label({ item }: { item: LabelItem }) {
  const palette = usePalette();
  const id = `label-${item.id}`;
  return (
    <g data-label={item.id}>
      <path id={id} d={smoothPath(item.points)} fill="none" stroke="none" />
      <text fill={palette.ink} stroke={palette.halo} strokeWidth={item.size * 0.18} strokeLinejoin="round" paintOrder="stroke" fontSize={item.size} fontFamily={item.font === 'deco' ? 'Poiret One, sans-serif' : (palette.labelFont ?? 'Cormorant Garamond, serif')} fontStyle={item.font === 'display' && !palette.labelFont ? 'italic' : undefined} letterSpacing={item.font === 'deco' || item.size >= 50 ? item.size * 0.2 : undefined}>
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {item.text}
        </textPath>
      </text>
    </g>
  );
});

type TerrainItem = Extract<DrawItem, { kind: 'brush' | 'fill' }>;

function TerrainPath({ stroke, mapId, index, wobble, paint, grow = 0 }: { stroke: TerrainItem; mapId: string; index: number; wobble: number; paint?: string; grow?: number }) {
  const { terrain } = usePalette();
  const key = `${mapId}-${index}`;
  if (stroke.kind === 'fill') return <path key={key} d={`${smoothPath(wobbledPoints(stroke.points, wobble))} Z`} fill={paint ?? terrain[stroke.terrain]} fillOpacity={paint ? 1 : stroke.opacity} stroke={grow ? paint : undefined} strokeWidth={grow || undefined} strokeLinejoin="round" />;
  const d = smoothPath(wobbledPoints(stroke.points.length === 1 ? [stroke.points[0]!, [stroke.points[0]![0] + 0.1, stroke.points[0]![1]]] : stroke.points, wobble));
  const color = paint ?? (stroke.terrain === 'erase' ? terrain.sea : terrain[stroke.terrain]);
  return <path key={key} d={d} fill="none" stroke={color} strokeOpacity={paint ? 1 : stroke.opacity} strokeWidth={stroke.size + grow} strokeLinecap="round" strokeLinejoin="round" />;
}

/** Avec `filterId`, les traits opaques reçoivent les effets ; les traits translucides restent au-dessus, intacts. */
const Terrain = memo(function Terrain({ items, mapId, filterId, wobble, size, unit, hatch }: { items: DrawItem[]; mapId: string; filterId?: string; wobble: number; size: Bounds; unit: number; hatch: number }) {
  const strokes = items.filter((i): i is TerrainItem => i.kind === 'brush' || i.kind === 'fill').map((stroke, index) => ({ stroke, index }));
  const solid = filterId ? strokes.filter(({ stroke }) => stroke.opacity === 1) : strokes;
  const faint = filterId ? strokes.filter(({ stroke }) => stroke.opacity !== 1) : [];
  return (
    <g>
      <g filter={filterId ? `url(#${filterId})` : undefined}>
        {solid.map(({ stroke, index }) => (
          <TerrainPath key={index} stroke={stroke} mapId={mapId} index={index} wobble={wobble} />
        ))}
        {filterId && <HeightLayer items={items} mapId={mapId} wobble={wobble} size={size} />}
      </g>
      {faint.map(({ stroke, index }) => (
        <TerrainPath key={index} stroke={stroke} mapId={mapId} index={index} wobble={wobble} />
      ))}
      {filterId && hatch > 0 && <CoastHatch strokes={solid} mapId={mapId} wobble={wobble} size={size} unit={unit} opacity={hatch} />}
      {filterId && <SlopeShading strokes={solid} mapId={mapId} wobble={wobble} size={size} unit={unit} />}
    </g>
  );
});

const HEIGHT_RAISE_OPACITY = 0.4;
const HEIGHT_LOWER_OPACITY = 0.5;

/** Les coups d'altitude s'accumulent sur fond noir ; le filtre en tire le terrain. */
function HeightLayer({ items, mapId, wobble, size }: { items: DrawItem[]; mapId: string; wobble: number; size: Bounds }) {
  const strokes = items.filter((i): i is HeightStroke => i.kind === 'height');
  if (strokes.length === 0) return null;
  return (
    <g filter={`url(#height-fx-${mapId})`}>
      <rect x={size.x} y={size.y} width={size.width} height={size.height} fill="black" />
      {strokes.map((stroke, index) => (
        <path
          key={index}
          d={smoothPath(wobbledPoints(stroke.points.length === 1 ? [stroke.points[0]!, [stroke.points[0]![0] + 0.1, stroke.points[0]![1]]] : stroke.points, wobble))}
          fill="none"
          stroke={stroke.mode === 'raise' ? 'white' : 'black'}
          strokeOpacity={stroke.mode === 'raise' ? HEIGHT_RAISE_OPACITY : HEIGHT_LOWER_OPACITY}
          strokeWidth={stroke.size}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
}

const COAST_BAND = 22;
const COAST_FADE = 5;
const COAST_SPACING = 3;

/** Hachures d'encre côté mer : le terrain épaissi moins le terrain lui-même, adouci, rempli de traits fins. */
function CoastHatch({ strokes, mapId, wobble, size, unit, opacity }: { strokes: { stroke: TerrainItem; index: number }[]; mapId: string; wobble: number; size: Bounds; unit: number; opacity: number }) {
  const { ink } = usePalette();
  const maskId = `coast-mask-${mapId}`;
  const patternId = `coast-hatch-${mapId}`;
  const fadeId = `coast-fade-${mapId}`;
  const band = COAST_BAND * unit;
  return (
    <>
      <defs>
        <filter id={fadeId} x={size.x} y={size.y} width={size.width} height={size.height} filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation={COAST_FADE * unit} />
        </filter>
        <pattern id={patternId} width={COAST_SPACING * unit} height={COAST_SPACING * unit} patternUnits="userSpaceOnUse" patternTransform="rotate(60)">
          <line x1={0} y1={0} x2={0} y2={COAST_SPACING * unit} stroke={ink} strokeWidth={unit * 0.9} />
        </pattern>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={size.x} y={size.y} width={size.width} height={size.height}>
          <g filter={`url(#${fadeId})`}>
            {strokes
              .filter(({ stroke }) => stroke.terrain !== 'sea' && stroke.terrain !== 'erase')
              .map(({ stroke, index }) => (
                <TerrainPath key={`band-${index}`} stroke={stroke} mapId={mapId} index={index} wobble={wobble} paint="white" grow={band * 2} />
              ))}
            {strokes.map(({ stroke, index }) => (
              <TerrainPath key={index} stroke={stroke} mapId={mapId} index={index} wobble={wobble} paint="black" />
            ))}
          </g>
        </mask>
      </defs>
      <rect x={size.x} y={size.y} width={size.width} height={size.height} fill={`url(#${patternId})`} opacity={opacity} mask={`url(#${maskId})`} pointerEvents="none" />
    </>
  );
}

/** Hachures du versant ombré des massifs : le massif moins sa copie décalée vers la lumière. */
function SlopeShading({ strokes, mapId, wobble, size, unit }: { strokes: { stroke: TerrainItem; index: number }[]; mapId: string; wobble: number; size: Bounds; unit: number }) {
  const { ink } = usePalette();
  if (!strokes.some(({ stroke }) => stroke.terrain === 'mountain')) return null;
  const maskId = `slope-mask-${mapId}`;
  const patternId = `slope-hatch-${mapId}`;
  const shift = SLOPE_SHIFT * unit;
  return (
    <>
      <defs>
        <pattern id={patternId} width={SLOPE_SPACING * unit} height={SLOPE_SPACING * unit} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={SLOPE_SPACING * unit} stroke={ink} strokeWidth={unit * 1.1} />
        </pattern>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={size.x} y={size.y} width={size.width} height={size.height}>
          {strokes.map(({ stroke, index }) =>
            stroke.terrain === 'mountain' ? (
              <g key={index}>
                <TerrainPath stroke={stroke} mapId={mapId} index={index} wobble={wobble} paint="white" />
                <g transform={`translate(${-shift} ${-shift})`}>
                  <TerrainPath stroke={stroke} mapId={mapId} index={index} wobble={wobble} paint="black" />
                </g>
              </g>
            ) : (
              <TerrainPath key={index} stroke={stroke} mapId={mapId} index={index} wobble={wobble} paint="black" />
            ),
          )}
        </mask>
      </defs>
      <rect x={size.x} y={size.y} width={size.width} height={size.height} fill={`url(#${patternId})`} opacity={SLOPE_OPACITY} mask={`url(#${maskId})`} pointerEvents="none" />
    </>
  );
}

const StampLayer = memo(function StampLayer({ items }: { items: DrawItem[] }) {
  const stamps = items.filter((i): i is StampItem => i.kind === 'stamp').sort((a, b) => Number(a.layer === 'front') - Number(b.layer === 'front'));
  return (
    <g>
      {stamps.map((item) => (
        <Stamp key={item.id} item={item} />
      ))}
    </g>
  );
});

const RouteLayer = memo(function RouteLayer({ items }: { items: DrawItem[] }) {
  return (
    <g>
      {items
        .filter((i): i is PathItem => i.kind === 'path')
        .map((item) => (
          <PathShape key={item.id} item={item} />
        ))}
    </g>
  );
});

const LabelLayer = memo(function LabelLayer({ items }: { items: DrawItem[] }) {
  return (
    <g>
      {items
        .filter((i): i is LabelItem => i.kind === 'label')
        .map((item) => (
          <Label key={item.id} item={item} />
        ))}
    </g>
  );
});

function Pins({ pins, props }: { pins: Pin[]; props: SceneProps }) {
  const palette = usePalette();
  const size = Math.max(props.map.width, props.map.height) / 90;
  return (
    <g>
      {pins.map((pin) => {
        const x = pin.x * props.map.width;
        const y = pin.y * props.map.height;
        const current = pin.id === props.currentPinId;
        const selected = pin.id === props.selectedPinId;
        const s = current ? size * 1.3 : size;
        const icon = stampById(PIN_ICON_STAMP[pin.icon] ?? 'city');
        const name = props.placeNames[pin.sheetId] ?? '';
        return (
          <g
            key={pin.id}
            className="map-pin"
            data-pin={pin.id}
            role={props.onPinSelect ? 'button' : undefined}
            tabIndex={props.onPinSelect ? 0 : undefined}
            aria-label={props.onPinSelect ? name : undefined}
            onClick={props.onPinSelect ? (e) => (e.stopPropagation(), props.onPinSelect!(pin)) : undefined}
            onKeyDown={props.onPinSelect ? (e) => e.key === 'Enter' && props.onPinSelect!(pin) : undefined}
          >
            {current && <circle cx={x} cy={y} r={s * 1.6} fill={colors['accent-wash']} />}
            <circle cx={x} cy={y} r={s * 0.85} fill={current || selected ? darkColors.accent : palette.pin} stroke={palette.halo} strokeWidth={s / 6} />
            {icon && (
              <g transform={`translate(${x - s * 0.55} ${y - s * 0.55}) scale(${(s * 1.1) / 40})`}>
                <path d={icon.path} fill="none" stroke={palette.halo} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            )}
            {props.showLabels !== false && (
              <text x={x} y={y + s * 2.2} textAnchor="middle" fontSize={s * 1.5} fill={palette.ink} fontFamily={palette.labelFont ?? 'Cormorant Garamond, serif'} fontStyle={palette.labelFont ? undefined : 'italic'} stroke={palette.halo} strokeWidth={s * 0.25} paintOrder="stroke">
                {name}
                {pin.secret ? ' ·' : ''}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Regions({ regions, territories, showLabels }: { regions: Region[]; territories: Sheet[]; showLabels: boolean }) {
  const { ink, halo, paths } = usePalette();
  return (
    <g>
      {regions.map((region) => {
        const color = territoryColor(territories, region.factionId);
        const [cx, cy] = centroid(region.points);
        const name = territories.find((s) => s.id === region.factionId)?.name ?? region.name;
        return (
          <g key={region.id} data-region={region.id} data-territory={region.factionId}>
            <path d={`${smoothPath([...region.points, region.points[0]!])}Z`} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={3.5} strokeDasharray={dashFor(paths.border, 3.5)} strokeLinecap="butt" />
            {showLabels && (
              <text x={cx} y={cy} textAnchor="middle" fill={ink} stroke={halo} strokeWidth={6} paintOrder="stroke" strokeLinejoin="round" fontSize={28} fontWeight={700} fontFamily="Cormorant Garamond, serif" letterSpacing={4}>
                {name.toUpperCase()}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Rendu SVG d'une carte, partagé par l'écran et l'export image (Story 4.11). */
export function MapScene(props: SceneProps) {
  const { map, items } = props;
  const hidden = new Set<MapGroup>(map.hiddenGroups);
  const showLabels = props.showLabels !== false && !hidden.has('labels');
  const fogActive = map.fogEnabled;
  const visiblePins = props.pins.filter(
    (pin) => (props.showSecrets || !pin.secret) && (!fogActive || props.fogOpacityFactor !== undefined || isRevealed([pin.x * map.width, pin.y * map.height], map.fogReveals)),
  );
  const fog = FOG_FILLS[map.fogStyle ?? 'cloud'];
  const palette = paletteOf(map.style);
  const unit = Math.max(map.width, map.height) / 1000;
  const styled = map.kind === 'drawn' && !props.transparent;
  const area = useMemo(() => (map.kind === 'drawn' ? contentArea(items, map.width, map.height, AREA_MARGIN * unit) : { x: 0, y: 0, width: map.width, height: map.height }), [items, map.kind, map.width, map.height, unit]);
  const terrainFilter = styled ? `terrain-fx-${map.id}` : undefined;
  const grainFilter = styled && palette.effects.grain > 0 ? `grain-fx-${map.id}` : undefined;
  const stainFilter = styled && palette.effects.stains > 0 ? `stain-fx-${map.id}` : undefined;
  const order = map.layerOrder ?? DEFAULT_LAYER_ORDER;

  const layers: Record<MapGroup, ReactNode> = {
    terrain: <Terrain key="terrain" items={items} mapId={map.id} filterId={terrainFilter} wobble={styled ? palette.effects.wobble * unit * WOBBLE_SHARE : 0} size={area} unit={unit} hatch={styled ? palette.effects.hatch : 0} />,
    stamps: <StampLayer key="stamps" items={items} />,
    routes: <RouteLayer key="routes" items={items} />,
    regions: <Regions key="regions" regions={props.regions} territories={props.territories} showLabels={showLabels} />,
    labels: <LabelLayer key="labels" items={items} />,
    places: <Pins key="places" pins={visiblePins} props={{ ...props, showLabels }} />,
  };

  return (
    <PaletteContext.Provider value={palette}>
      <defs>
        <StampShading ink={palette.ink} />
        {terrainFilter && <TerrainFilter id={terrainFilter} region={area} unit={unit} effects={palette.effects} />}
        {terrainFilter && <HeightFilter id={`height-fx-${map.id}`} region={area} unit={unit} terrain={palette.terrain} />}
        {grainFilter && <GrainPattern id={grainFilter} unit={unit} />}
        {stainFilter && <StainPattern id={stainFilter} unit={unit} />}
        <mask id={`fog-${map.id}`}>
          <rect width={map.width} height={map.height} fill="white" />
          {map.fogReveals.map((reveal, i) =>
            reveal.kind === 'circle' && reveal.points[0] ? (
              <circle key={i} cx={reveal.points[0][0]} cy={reveal.points[0][1]} r={reveal.radius} fill={reveal.hide ? 'white' : 'black'} />
            ) : (
              <path key={i} d={`M${reveal.points.map((p) => p.join(' ')).join('L')}Z`} fill={reveal.hide ? 'white' : 'black'} />
            ),
          )}
        </mask>
        <clipPath id={`clip-${map.id}`}>
          <rect width={map.width} height={map.height} />
        </clipPath>
      </defs>
      <g clipPath={map.kind === 'drawn' ? undefined : `url(#clip-${map.id})`}>
        {!props.transparent && map.kind === 'drawn' && <rect x={-SEA_EXTENT} y={-SEA_EXTENT} width={SEA_EXTENT * 2} height={SEA_EXTENT * 2} fill={palette.terrain.sea} />}
        {stainFilter && <rect x={-SEA_EXTENT} y={-SEA_EXTENT} width={SEA_EXTENT * 2} height={SEA_EXTENT * 2} fill={`url(#${stainFilter})`} opacity={palette.effects.stains} pointerEvents="none" />}
        {!props.transparent && props.baseUrls.imageUrl && !props.baseUrls.tiles.length && <image href={props.baseUrls.imageUrl} width={map.width} height={map.height} preserveAspectRatio="none" />}
        {!props.transparent && props.baseUrls.tiles.map((tile) => <image key={`${tile.x}-${tile.y}`} href={tile.url} x={tile.x} y={tile.y} width={tile.width} height={tile.height} preserveAspectRatio="none" />)}
        {order.filter((group) => !hidden.has(group)).map((group) => layers[group])}
        {map.grid && <Grid map={map} area={area} />}
        {grainFilter && <rect x={-SEA_EXTENT} y={-SEA_EXTENT} width={SEA_EXTENT * 2} height={SEA_EXTENT * 2} fill={`url(#${grainFilter})`} opacity={palette.effects.grain} pointerEvents="none" />}
        {fogActive && <rect width={map.width} height={map.height} fill={fog.color} opacity={fog.opacity * (props.fogOpacityFactor ?? 1)} mask={`url(#fog-${map.id})`} pointerEvents="none" />}
        {map.scale && (
          <g transform={`translate(${area.x} ${area.y + area.height - map.height})`}>
            <ScaleBar map={map} />
          </g>
        )}
        <g transform={`translate(${area.x} ${area.y})`}>
          {map.compass && <Compass map={{ ...map, width: area.width, height: area.height }} />}
          {map.legend && !props.screenView && <Legend map={{ ...map, width: area.width, height: area.height }} items={items} />}
        </g>
        {map.legend && props.screenView && <ScreenLegend map={map} items={items} view={props.screenView} />}
        {props.overlay}
      </g>
    </PaletteContext.Provider>
  );
}

export function relationOf(relations: FactionRelationRecord[], a: string, b: string): FactionRelationRecord | undefined {
  const [first, second] = [a, b].sort();
  return relations.find((r) => r.a === first && r.b === second);
}
