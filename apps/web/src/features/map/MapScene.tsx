import type { ReactNode } from 'react';
import type { MapDoc, MapGroup, Pin, Sheet } from '@moonbook/shared';
import type { DrawItem, FactionRelationRecord, LabelItem, PathItem, Region, StampItem } from './drawingTypes';
import { centroid, naturalPath, smoothPath } from './drawingOps';
import { stampById } from './stamps';
import { FOG_FILLS, LINE_ART, MAP_BACKGROUND, MAP_HALO, PIN_COLOR, PATH_STYLES, REGION_COLORS, TERRAIN_COLORS } from './mapPalette';
import { isRevealed } from './fog';
import { DEFAULT_LAYER_ORDER } from './maps';
import { colors, darkColors } from '../../design/tokens';

export interface SceneProps {
  map: MapDoc;
  baseUrls: { imageUrl?: string; tiles: { x: number; y: number; width: number; height: number; url: string }[] };
  items: DrawItem[];
  regions: Region[];
  factions: Sheet[];
  pins: Pin[];
  placeNames: Record<string, string>;
  currentPinId?: string;
  selectedPinId?: string;
  showSecrets: boolean;
  showLabels?: boolean;
  transparent?: boolean;
  fogOpacityFactor?: number;
  overlay?: ReactNode;
  onPinSelect?: (pin: Pin) => void;
}

export const PIN_ICONS = ['city', 'fort', 'port', 'ruin', 'forest', 'mountain', 'temple', 'camp'] as const;
const PIN_ICON_STAMP: Record<string, string> = { city: 'city', fort: 'castle', port: 'port', ruin: 'ruin', forest: 'pine', mountain: 'mountain', temple: 'temple', camp: 'house' };

export function factionColor(factions: Sheet[], factionId: string): string {
  const index = factions.findIndex((f) => f.id === factionId);
  return REGION_COLORS[(index >= 0 ? index : 0) % REGION_COLORS.length]!;
}

function Stamp({ item }: { item: StampItem }) {
  const def = stampById(item.stamp);
  if (!def) return null;
  return (
    <g transform={`translate(${item.x} ${item.y}) rotate(${item.rotation}) scale(${item.scale}) translate(-20 -20)`} data-stamp={item.id}>
      <path d={def.path} fill={TERRAIN_COLORS.land} stroke={LINE_ART} strokeWidth={1.4 / Math.max(item.scale, 0.3)} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
}

function PathShape({ item }: { item: PathItem }) {
  const style = PATH_STYLES[item.style];
  return <path d={naturalPath(item.points, item.seed)} fill="none" stroke={style.color} strokeWidth={item.width * style.widthFactor} strokeDasharray={style.dash} strokeLinecap="round" data-path={item.id} />;
}

function Label({ item }: { item: LabelItem }) {
  const id = `label-${item.id}`;
  return (
    <g data-label={item.id}>
      <path id={id} d={smoothPath(item.points)} fill="none" stroke="none" />
      <text fill={LINE_ART} stroke={MAP_HALO} strokeWidth={item.size * 0.18} strokeLinejoin="round" paintOrder="stroke" fontSize={item.size} fontFamily={item.font === 'deco' ? 'Poiret One, sans-serif' : 'Cormorant Garamond, serif'} fontStyle={item.font === 'display' ? 'italic' : undefined} letterSpacing={item.font === 'deco' ? item.size * 0.2 : undefined}>
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {item.text}
        </textPath>
      </text>
    </g>
  );
}

function Terrain({ items, mapId }: { items: DrawItem[]; mapId: string }) {
  const strokes = items.filter((i) => i.kind === 'brush' || i.kind === 'fill');
  return (
    <g>
      {strokes.map((stroke, index) => {
        if (stroke.kind === 'fill') return <path key={`${mapId}-${index}`} d={`${smoothPath(stroke.points)} Z`} fill={TERRAIN_COLORS[stroke.terrain]} fillOpacity={stroke.opacity} />;
        const d = smoothPath(stroke.points.length === 1 ? [stroke.points[0]!, [stroke.points[0]![0] + 0.1, stroke.points[0]![1]]] : stroke.points);
        const color = stroke.terrain === 'erase' ? TERRAIN_COLORS.sea : TERRAIN_COLORS[stroke.terrain];
        return <path key={`${mapId}-${index}`} d={d} fill="none" stroke={color} strokeOpacity={stroke.opacity} strokeWidth={stroke.size} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
}

function Pins({ pins, props }: { pins: Pin[]; props: SceneProps }) {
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
            <rect x={x - s / 2} y={y - s / 2} width={s} height={s} transform={`rotate(45 ${x} ${y})`} fill={current || selected ? darkColors.accent : PIN_COLOR} stroke={MAP_HALO} strokeWidth={s / 8} />
            {icon && (
              <g transform={`translate(${x + s * 0.9} ${y - s * 1.9}) scale(${s / 28})`}>
                <path d={icon.path} fill="none" stroke={LINE_ART} strokeWidth={2} />
              </g>
            )}
            {props.showLabels !== false && (
              <text x={x} y={y + s * 2.2} textAnchor="middle" fontSize={s * 1.5} fill={LINE_ART} fontFamily="Cormorant Garamond, serif" fontStyle="italic" stroke={MAP_HALO} strokeWidth={s * 0.25} paintOrder="stroke">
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

function Regions({ regions, factions, showLabels }: { regions: Region[]; factions: Sheet[]; showLabels: boolean }) {
  return (
    <g>
      {regions.map((region) => {
        const color = factionColor(factions, region.factionId);
        const [cx, cy] = centroid(region.points);
        const faction = factions.find((f) => f.id === region.factionId)?.name ?? '';
        return (
          <g key={region.id} data-region={region.id}>
            <path d={`${smoothPath([...region.points, region.points[0]!])}Z`} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={3} strokeDasharray="12 6" />
            {showLabels && (
              <text x={cx} y={cy} textAnchor="middle" fill={color} fontSize={28} fontFamily="Poiret One, sans-serif" letterSpacing={5}>
                {(region.name || faction).toUpperCase()}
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
  const order = map.layerOrder ?? DEFAULT_LAYER_ORDER;

  const layers: Record<MapGroup, ReactNode> = {
    terrain: <Terrain key="terrain" items={items} mapId={map.id} />,
    stamps: (
      <g key="stamps">
        {items
          .filter((i): i is StampItem => i.kind === 'stamp')
          .sort((a, b) => Number(a.layer === 'front') - Number(b.layer === 'front'))
          .map((item) => (
            <Stamp key={item.id} item={item} />
          ))}
      </g>
    ),
    routes: (
      <g key="routes">
        {items
          .filter((i): i is PathItem => i.kind === 'path')
          .map((item) => (
            <PathShape key={item.id} item={item} />
          ))}
      </g>
    ),
    regions: <Regions key="regions" regions={props.regions} factions={props.factions} showLabels={showLabels} />,
    labels: (
      <g key="labels">
        {items
          .filter((i): i is LabelItem => i.kind === 'label')
          .map((item) => (
            <Label key={item.id} item={item} />
          ))}
      </g>
    ),
    places: <Pins key="places" pins={visiblePins} props={{ ...props, showLabels }} />,
  };

  return (
    <>
      <defs>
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
      <g clipPath={`url(#clip-${map.id})`}>
        {!props.transparent && map.kind === 'drawn' && <rect width={map.width} height={map.height} fill={MAP_BACKGROUND} />}
        {!props.transparent && props.baseUrls.imageUrl && !props.baseUrls.tiles.length && <image href={props.baseUrls.imageUrl} width={map.width} height={map.height} preserveAspectRatio="none" />}
        {!props.transparent && props.baseUrls.tiles.map((tile) => <image key={`${tile.x}-${tile.y}`} href={tile.url} x={tile.x} y={tile.y} width={tile.width} height={tile.height} preserveAspectRatio="none" />)}
        {order.filter((group) => !hidden.has(group)).map((group) => layers[group])}
        {fogActive && <rect width={map.width} height={map.height} fill={fog.color} opacity={fog.opacity * (props.fogOpacityFactor ?? 1)} mask={`url(#fog-${map.id})`} pointerEvents="none" />}
        {props.overlay}
      </g>
    </>
  );
}

export function relationOf(relations: FactionRelationRecord[], a: string, b: string): FactionRelationRecord | undefined {
  const [first, second] = [a, b].sort();
  return relations.find((r) => r.a === first && r.b === second);
}
