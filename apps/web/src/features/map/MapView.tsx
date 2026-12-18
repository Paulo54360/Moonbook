import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { MapDoc, Pin } from '@moonbook/shared';
import { db } from '../../db/db';
import { findMentioned } from '../../lib/names';
import { Button, IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { ConfirmDialog } from '../../components/Dialog';
import { breadcrumb, deleteMap, placePin, regenerate, updateMap, updatePin } from './maps';
import { MapScene } from './MapScene';
import { useBaseUrls, useMapData } from './useMapData';
import { useViewport } from './useViewport';
import { useDrawing } from './useDrawing';
import { DRAW_TOOLS, useMapTools, type Tool, type ToolSettings } from './useMapTools';
import { PinSheet } from './PinSheet';
import { ExportDialog, FactionsPanel, FogPanel, LayersPanel } from './MapPanels';
import { MapToolbar } from './MapToolbar';
import { MapSelection } from './MapSelection';
import { contentArea, hitItem, itemBounds, moveItem } from './selection';
import { distanceOf, formatDistance } from './mapScale';
import { LabelDialog, NameDialog, RegionDialog, type PlaceChoice } from './MapDialogs';
import { RealMapView } from './RealMapView';
import { hamletAt, smoothPath } from './drawingOps';
import { colors } from '../../design/tokens';
import type { DrawItem, Point } from './drawingTypes';

const WIDE_SCREEN = '(min-width: 900px)';
const NO_ITEMS: DrawItem[] = [];
const HIT_TOLERANCE_PX = 8;
const DUPLICATE_OFFSET = 30;

const DEFAULT_SCREEN = { width: 1000, height: 600 };

function screenSize(element: HTMLElement | null): { width: number; height: number } {
  const rect = element?.getBoundingClientRect();
  return rect && rect.width > 0 ? { width: rect.width, height: rect.height } : DEFAULT_SCREEN;
}

function SelectionFrame({ item, scale }: { item: DrawItem; scale: number }) {
  const { x, y, width, height } = itemBounds(item);
  const pad = 4 / scale;
  return <rect x={x - pad} y={y - pad} width={width + pad * 2} height={height + pad * 2} fill="none" stroke={colors.accent} strokeWidth={2 / scale} strokeDasharray={`${6 / scale}`} pointerEvents="none" />;
}

function MeasureLine({ points, scale }: { points: Point[]; scale: number }) {
  return (
    <g pointerEvents="none">
      <path d={`M${points.map((p) => p.join(' ')).join('L')}`} fill="none" stroke={colors.accent} strokeWidth={2.5 / scale} />
      {points.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={4 / scale} fill={colors.accent} stroke="#fff" strokeWidth={1.5 / scale} />
      ))}
    </g>
  );
}

function MeasureBar({ map, points, onClear, onUndo }: { map: MapDoc; points: Point[]; onClear: () => void; onUndo: () => void }) {
  const { t } = useTranslation();
  const distance = distanceOf(points, map);
  const labels = { km: t('map.units.km'), mi: t('map.units.mi'), league: t('map.units.league') };
  return (
    <div className="map-options">
      <p className="map-hint">
        {!map.scale ? t('map.measureNoScale') : points.length < 2 ? t('map.measureHint') : t('map.measureResult', { distance: formatDistance(distance ?? 0, map.scale.unit, labels) })}
      </p>
      <Button variant="quiet" disabled={points.length === 0} onClick={onUndo}>
        {t('map.measureUndo')}
      </Button>
      <Button variant="quiet" disabled={points.length === 0} onClick={onClear}>
        {t('map.measureClear')}
      </Button>
    </div>
  );
}

function useWideScreen(): boolean {
  const [wide, setWide] = useState(() => window.matchMedia?.(WIDE_SCREEN).matches ?? true);
  useEffect(() => {
    const query = window.matchMedia?.(WIDE_SCREEN);
    if (!query) return;
    const update = () => setWide(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return wide;
}

/** Lieu du chapitre en cours : le dernier lieu cité dans le dernier chapitre ouvert. */
function useCurrentPlace(bookId: string, pins: Pin[] | undefined) {
  return useLiveQuery(async () => {
    const book = await db.books.get(bookId);
    const chapter = book?.lastChapterId ? await db.chapters.get(book.lastChapterId) : undefined;
    if (!chapter || !pins?.length) return undefined;
    const places = (await db.sheets.bulkGet(pins.map((p) => p.sheetId))).filter((s) => s !== undefined);
    const mentioned = findMentioned(chapter.plainText ?? '', places);
    const last = mentioned[mentioned.length - 1];
    return last ? pins.find((p) => p.sheetId === last.id)?.id : undefined;
  }, [bookId, pins]);
}

export function MapView({ bookId, mapId }: { bookId: string; mapId: string }) {
  const map = useLiveQuery(async () => (await db.maps.get(mapId)) ?? null, [mapId]);
  if (map === null || (map && map.bookId !== bookId)) return <Navigate to="../map" replace />;
  if (!map) return null;
  return <MapEditor key={map.id} map={map} bookId={map.bookId} />;
}

const TOOL_HINTS: Tool[] = ['brush', 'sculpt', 'fill', 'eraser', 'stamp', 'path', 'label', 'region'];

type Prompt = { kind: 'name'; resolve: (choice: PlaceChoice | undefined) => void } | { kind: 'label'; points: Point[] } | { kind: 'region'; points: Point[] };

function MapEditor({ map, bookId }: { map: MapDoc; bookId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const wide = useWideScreen();
  const data = useMapData(map);
  const baseUrls = useBaseUrls(map);
  const path = useLiveQuery(() => breadcrumb(map.id), [map.id]);
  const allMaps = useLiveQuery(() => db.maps.where('bookId').equals(bookId).toArray(), [bookId]);
  const currentPinId = useCurrentPlace(bookId, data?.pins);
  const container = useRef<HTMLDivElement>(null);
  const downAt = useRef<Point>([0, 0]);
  const [tool, setTool] = useState<Tool>('pan');
  const [settings, setSettings] = useState<ToolSettings>({ terrain: 'land', size: 40, opacity: 1, stamp: 'mountain', pathStyle: 'river', sculpt: 'raise' });
  const [selected, setSelected] = useState<Pin>();
  const [moving, setMoving] = useState<Pin>();
  const [prompt, setPrompt] = useState<Prompt>();
  const [selectedIndex, setSelectedIndex] = useState<number>();
  const [dragDelta, setDragDelta] = useState<Point | null>(null);
  const [measure, setMeasure] = useState<Point[]>([]);
  const drag = useRef<{ start: Point; delta: Point } | null>(null);
  const [panel, setPanel] = useState<'layers' | 'factions' | 'export' | 'delete' | 'fog'>();
  const [showSecrets, setShowSecrets] = useState(true);
  const area = useMemo(() => (map.kind === 'drawn' ? contentArea(data?.items ?? NO_ITEMS, map.width, map.height, (Math.max(map.width, map.height) / 1000) * 60) : { x: 0, y: 0, width: map.width, height: map.height }), [data?.items, map.kind, map.width, map.height]);
  const viewport = useViewport(container, area, tool === 'pan' || tool === 'select' || tool === 'measure' || tool === 'place' || tool === 'move' || tool === 'stamp');
  const drawing = useDrawing(map.id, bookId, data?.items ?? NO_ITEMS);
  const shownItems = useMemo(() => {
    const items = data?.items ?? NO_ITEMS;
    if (!dragDelta || selectedIndex === undefined) return items;
    return items.map((item, i) => (i === selectedIndex ? moveItem(item, dragDelta[0], dragDelta[1]) : item));
  }, [data?.items, dragDelta, selectedIndex]);

  const resetTool = useCallback(() => setTool('pan'), []);
  useEffect(() => {
    if (tool !== 'select') setSelectedIndex(undefined);
    if (tool !== 'measure') setMeasure([]);
  }, [tool]);
  const askName = useCallback(() => new Promise<PlaceChoice | undefined>((resolve) => setPrompt({ kind: 'name', resolve })), []);

  const onTap = useCallback(
    async (active: Tool, point: Point) => {
      if (!data) return;
      const inside = point[0] >= 0 && point[1] >= 0 && point[0] <= map.width && point[1] <= map.height;
      if (!inside && map.kind !== 'drawn') return;
      if (moving) {
        await updatePin(moving.id, { x: point[0] / map.width, y: point[1] / map.height });
        setMoving(undefined);
        setTool('pan');
      } else if (active === 'place') {
        const choice = await askName();
        if (choice) await placePin(map, choice.name, point[0] / map.width, point[1] / map.height, choice.sheetId);
        setTool('pan');
      } else if (active === 'measure') {
        setMeasure((points) => [...points, point]);
      } else if (active === 'select') {
        setSelectedIndex(hitItem(data.items, point, HIT_TOLERANCE_PX / viewport.view.scale));
      } else if (active === 'stamp') {
        const scale = (settings.size / 40) * (Math.max(map.width, map.height) / 1000);
        drawing.commit((items) => [...items, { kind: 'stamp', id: crypto.randomUUID(), stamp: settings.stamp, x: point[0], y: point[1], scale, rotation: 0, layer: 'front' }]);
      }
    },
    [data, map, moving, askName, settings, drawing, viewport.view.scale],
  );

  const hint = moving ? t('map.moving') : tool === 'place' ? t('map.placing') : TOOL_HINTS.includes(tool) ? t(`map.hints.${tool}`) : undefined;
  const tools = useMapTools(map, moving ? 'move' : tool, settings, {
    commit: drawing.commit,
    onTap: (active, point) => void onTap(active, point),
    onLabel: (points) => setPrompt({ kind: 'label', points }),
    onRegion: (points) => setPrompt({ kind: 'region', points }),
  });

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return;
      if ((event.target as HTMLElement).closest('input, textarea')) return;
      event.preventDefault();
      setSelectedIndex(undefined);
      if (event.shiftKey) drawing.redo();
      else drawing.undo();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawing]);

  if (!data || !allMaps) return null;
  const selectedItem = selectedIndex === undefined ? undefined : data.items[selectedIndex];
  const hamlet = selectedIndex === undefined ? undefined : hamletAt(data.items, selectedIndex);
  const reroll = async (seed?: number) => {
    const next = await regenerate(map, seed);
    if (!next) return;
    drawing.commit(() => next.items);
    void updateMap(map.id, { generated: next.generated });
  };
  const makePlace = async (found: NonNullable<typeof hamlet>) => {
    const pin = await placePin(map, found.name, found.x / map.width, found.y / map.height);
    await updatePin(pin.id, { icon: 'camp' });
    drawing.commit((items) => items.filter((_, i) => !found.indices.includes(i)));
    setSelectedIndex(undefined);
  };
  const placeNames = data.placeNames;
  const selectPin = (pin: Pin) => {
    setSelected(pin);
    viewport.focusOn([pin.x * map.width, pin.y * map.height]);
  };
  const livePin = selected && data.pins.find((p) => p.id === selected.id);
  const scene = { map, items: shownItems, regions: data.regions, territories: data.territories, pins: data.pins, placeNames, currentPinId, showSecrets };

  return (
    <div className="map-view">
      <header className="map-view__header">
        <nav aria-label={t('map.breadcrumb')} className="map-crumbs">
          {(path ?? [map]).map((m, i, all) =>
            i < all.length - 1 ? (
              <span key={m.id}>
                <Link to={`../map/${m.id}`}>{m.name}</Link>
                <span aria-hidden="true"> › </span>
              </span>
            ) : (
              <input key={m.id} className="map-crumbs__current" aria-label={t('map.renameMap')} defaultValue={m.name} onBlur={(e) => e.target.value.trim() && void updateMap(map.id, { name: e.target.value.trim() })} />
            ),
          )}
        </nav>
        <div className="map-view__actions">
          {map.generated && (
            <Button
              variant="quiet"
              onClick={() => void reroll()}
            >
              <Icon name="history" size={18} /> {t('map.regenerate')}
            </Button>
          )}
          <Button variant="quiet" onClick={() => setPanel('layers')}>
            <Icon name="layers" size={18} /> {t('map.layers')}
          </Button>
          {data.factions.length > 1 && (
            <IconButton label={t('map.relations')} onClick={() => setPanel('factions')}>
              <Icon name="web" />
            </IconButton>
          )}
          {map.kind !== 'real' && (
            <Button variant="quiet" onClick={() => setPanel('export')}>
              <Icon name="export" size={18} /> {t('map.exportShort')}
            </Button>
          )}
          <IconButton className="map-view__danger" label={t('map.deleteMap')} onClick={() => setPanel('delete')}>
            <Icon name="trash" />
          </IconButton>
        </div>
      </header>

      {map.kind === 'real' ? (
        <RealMapView map={map} pins={data.pins} placeNames={placeNames} placing={tool === 'place'} onPlaced={resetTool} onSelect={setSelected} askName={askName} />
      ) : (
        <>
          <MapToolbar
            tool={tool}
            onTool={setTool}
            wide={wide}
            settings={settings}
            onSettings={setSettings}
            canUndo={drawing.canUndo}
            canRedo={drawing.canRedo}
            onUndo={() => {
              setSelectedIndex(undefined);
              drawing.undo();
            }}
            onRedo={() => {
              setSelectedIndex(undefined);
              drawing.redo();
            }}
            fogOpen={panel === 'fog'}
            onFog={() => setPanel(panel === 'fog' ? undefined : 'fog')}
          />
          {tool === 'measure' && <MeasureBar map={map} points={measure} onClear={() => setMeasure([])} onUndo={() => setMeasure((points) => points.slice(0, -1))} />}
          {tool === 'select' && (
            <MapSelection
              item={selectedItem}
              unit={Math.max(map.width, map.height) / 1000}
              onChange={(next, merge) => selectedIndex !== undefined && drawing.commit((items) => items.map((item, i) => (i === selectedIndex ? next : item)), `${selectedIndex}-${merge}`)}
              onDuplicate={() => {
                if (selectedIndex === undefined) return;
                const offset = DUPLICATE_OFFSET * (Math.max(map.width, map.height) / 1000);
                drawing.commit((items) => [...items, { ...moveItem(items[selectedIndex]!, offset, offset), ...(items[selectedIndex]!.kind === 'stamp' ? { id: crypto.randomUUID() } : {}) }]);
                setSelectedIndex(data.items.length);
              }}
              onMakePlace={hamlet ? () => void makePlace(hamlet) : undefined}
              onDelete={() => {
                if (selectedIndex === undefined) return;
                drawing.commit((items) => items.filter((_, i) => i !== selectedIndex));
                setSelectedIndex(undefined);
              }}
            />
          )}
          {panel === 'fog' && (
            <div className="map-float">
              <FogPanel map={map} tool={tool} onTool={setTool} />
            </div>
          )}
          {!wide && <p className="map-hint muted">{t('map.drawOnDesktop')}</p>}
          <div
            ref={container}
            className={`map-canvas map-canvas--${moving ? 'move' : tool}`}
            onWheel={viewport.handlers.onWheel}
            onPointerDown={(e) => {
              if (tool === 'select' && selectedIndex !== undefined && e.button === 0) {
                const start = viewport.toMap(e.clientX, e.clientY);
                if (hitItem(data.items, start, HIT_TOLERANCE_PX / viewport.view.scale) === selectedIndex) {
                  drag.current = { start, delta: [0, 0] };
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  return;
                }
              }
              viewport.handlers.onPointerDown(e);
              downAt.current = [e.clientX, e.clientY];
              if (e.button !== 0 || (e.target as Element).closest('.map-pin, .map-canvas__zoom')) return;
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              tools.start(viewport.toMap(e.clientX, e.clientY));
            }}
            onPointerMove={(e) => {
              if (drag.current) {
                const point = viewport.toMap(e.clientX, e.clientY);
                drag.current.delta = [point[0] - drag.current.start[0], point[1] - drag.current.start[1]];
                setDragDelta(drag.current.delta);
                return;
              }
              const panned = viewport.handlers.onPointerMove(e);
              if (viewport.multiTouch()) return tools.cancel();
              if (!panned) tools.extend(viewport.toMap(e.clientX, e.clientY));
            }}
            onPointerUp={(e) => {
              if (drag.current) {
                const [dx, dy] = drag.current.delta;
                drag.current = null;
                setDragDelta(null);
                const index = selectedIndex;
                if ((dx !== 0 || dy !== 0) && index !== undefined) drawing.commit((items) => items.map((item, i) => (i === index ? moveItem(item, dx, dy) : item)));
                return;
              }
              const wasMulti = viewport.multiTouch();
              viewport.handlers.onPointerUp(e);
              if (wasMulti || (e.target as Element).closest('.map-pin, .map-canvas__zoom')) return;
              const territory = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-territory]')?.getAttribute('data-territory');
              if (territory && tool === 'pan' && !moving && !tools.freehand && Math.hypot(e.clientX - downAt.current[0], e.clientY - downAt.current[1]) <= 6) return navigate(`../sheets/${territory}`);
              if (tool === 'pan' && !moving) return;
              const dragged = Math.hypot(e.clientX - downAt.current[0], e.clientY - downAt.current[1]) > 6;
              if (dragged && !tools.freehand) return;
              tools.finish(viewport.toMap(e.clientX, e.clientY));
            }}
            onPointerCancel={(e) => {
              viewport.handlers.onPointerUp(e);
              tools.cancel();
            }}
          >
            <svg className="map-canvas__svg" role="img" aria-label={map.name}>
              <g className={viewport.view.animate ? 'map-canvas__layer map-canvas__layer--animate' : 'map-canvas__layer'} transform={`translate(${viewport.view.x} ${viewport.view.y}) scale(${viewport.view.scale})`}>
                <MapScene
                  {...scene}
                  screenView={{ ...viewport.view, ...screenSize(container.current) }}
                  baseUrls={baseUrls}
                  selectedPinId={selected?.id}
                  fogOpacityFactor={DRAW_TOOLS.includes(tool) || tool.startsWith('fog') ? 0.55 : undefined}
                  onPinSelect={selectPin}
                  overlay={
                    <>
                      {tools.draft && tools.draft.length > 1 ? <path d={smoothPath(tools.draft)} fill="none" stroke={colors.accent} strokeWidth={2 / viewport.view.scale} strokeDasharray={`${6 / viewport.view.scale}`} /> : null}
                      {measure.length > 0 && <MeasureLine points={measure} scale={viewport.view.scale} />}
                      {selectedItem ? <SelectionFrame item={dragDelta ? moveItem(selectedItem, dragDelta[0], dragDelta[1]) : selectedItem} scale={viewport.view.scale} /> : null}
                    </>
                  }
                />
              </g>
            </svg>
            {hint && <p className="map-canvas__hint">{hint}</p>}
            <div className="map-canvas__zoom">
              <IconButton label={t('map.zoomIn')} onClick={() => viewport.zoomAt(1.4)}>
                <Icon name="plus" />
              </IconButton>
              <IconButton label={t('map.zoomOut')} onClick={() => viewport.zoomAt(1 / 1.4)}>
                <span aria-hidden="true" className="toolbar-glyph">−</span>
              </IconButton>
              <IconButton label={t('map.resetView')} onClick={() => viewport.fit(true)}>
                <Icon name="focus" />
              </IconButton>
            </div>
          </div>
        </>
      )}

      <section className="map-places" aria-label={t('map.places')}>
        <div className="row">
          <h2 className="section-label">{t('map.places')}</h2>
          <Button variant="quiet" onClick={() => setTool(tool === 'place' ? 'pan' : 'place')} aria-pressed={tool === 'place'}>
            <Icon name="pin" size={18} /> {t('map.placePin')}
          </Button>
        </div>
        <ul className="list">
          {data.pins
            .filter((pin) => showSecrets || !pin.secret)
            .map((pin) => (
              <li key={pin.id} className="list-row">
                <button type="button" className="list-row__body" onClick={() => (map.kind === 'real' ? setSelected(pin) : selectPin(pin))}>
                  <span className="list-row__main">
                    <span className="list-row__title">{placeNames[pin.sheetId]}</span>
                    {pin.id === currentPinId ? <small className="list-row__subtitle accent">{t('map.currentPlace')}</small> : null}
                  </span>
                </button>
              </li>
            ))}
        </ul>
      </section>

      {livePin && (
        <PinSheet
          pin={livePin}
          place={data.sheets.find((s) => s.id === livePin.sheetId)}
          characters={data.characters}
          maps={allMaps}
          onClose={() => setSelected(undefined)}
          onMove={() => {
            setMoving(livePin);
            setSelected(undefined);
          }}
        />
      )}

      {prompt?.kind === 'name' && (
        <NameDialog
          places={data.sheets.filter((s) => s.kind === 'place' && !data.pins.some((p) => p.sheetId === s.id))}
          onDone={(choice) => {
            prompt.resolve(choice);
            setPrompt(undefined);
          }}
        />
      )}
      {prompt?.kind === 'label' && <LabelDialog points={prompt.points} commit={drawing.commit} onClose={() => setPrompt(undefined)} />}
      {prompt?.kind === 'region' && <RegionDialog map={map} points={prompt.points} sheets={data.sheets} onClose={() => setPrompt(undefined)} />}

      <LayersPanel map={map} onReseed={(seed) => void reroll(seed)} open={panel === 'layers'} onOpenChange={(open) => setPanel(open ? 'layers' : undefined)} showSecrets={showSecrets} onShowSecrets={setShowSecrets} />
      <FactionsPanel bookId={bookId} factions={data.factions} relations={data.relations} open={panel === 'factions'} onOpenChange={(open) => setPanel(open ? 'factions' : undefined)} />
      {panel === 'export' && <ExportDialog scene={scene} open onOpenChange={(open) => !open && setPanel(undefined)} />}
      <ConfirmDialog
        open={panel === 'delete'}
        onOpenChange={(open) => setPanel(open ? 'delete' : undefined)}
        title={t('map.deleteMapTitle', { name: map.name })}
        description={t('map.deleteMapBody')}
        confirmLabel={t('common.delete')}
        onConfirm={async () => {
          await deleteMap(map.id);
          navigate('../map', { replace: true });
        }}
      />
    </div>
  );
}
