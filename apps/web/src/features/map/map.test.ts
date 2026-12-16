import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/db';
import { breadcrumb, createDrawnMap, deleteMap, linkChildMap, placePin, rootMaps, setFactionRelation } from './maps';
import { fitLabel, History, naturalPath, pointInPolygon, scatterStamps } from './drawingOps';
import { isRevealed } from './fog';
import { makeBook, resetDb } from '../../test/helpers';
import { STAMPS } from './stamps';

beforeEach(resetDb);

describe('cartes imbriquées', () => {
  it('relie une carte à un lieu, construit le fil d’Ariane et refuse les boucles', async () => {
    const book = await makeBook();
    const world = await createDrawnMap(book.id, 'Monde');
    const city = await createDrawnMap(book.id, 'Cité');
    const pin = await placePin(world, 'Cité', 0.5, 0.5);
    expect(await linkChildMap(pin, city.id)).toBe('ok');
    expect((await breadcrumb(city.id)).map((m) => m.name)).toEqual(['Monde', 'Cité']);
    expect((await rootMaps(book.id)).map((m) => m.name)).toEqual(['Monde']);
    const back = await placePin(city, 'Retour', 0.1, 0.1);
    expect(await linkChildMap(back, world.id)).toBe('loop');
  });

  it('crée la fiche du lieu et nettoie tout à la suppression', async () => {
    const book = await makeBook();
    const map = await createDrawnMap(book.id, 'Monde');
    const pin = await placePin(map, 'Le phare', 1.4, -2);
    expect(pin.x).toBe(1);
    expect(pin.y).toBe(0);
    expect((await db.sheets.get(pin.sheetId))?.kind).toBe('place');
    await deleteMap(map.id);
    expect(await db.pins.count()).toBe(0);
    expect(await db.drawings.get(map.id)).toBeUndefined();
    expect(await db.sheets.get(pin.sheetId)).toBeDefined();
  });

  it('enregistre une seule relation par paire de factions', async () => {
    const book = await makeBook();
    await setFactionRelation(book.id, 'a', 'b', 'war');
    await setFactionRelation(book.id, 'b', 'a', 'alliance');
    const relations = await db.factionRelations.toArray();
    expect(relations).toHaveLength(1);
    expect(relations[0]?.relation).toBe('alliance');
  });
});

describe('dessin', () => {
  it('redessine un tracé naturel à l’identique', () => {
    const points: [number, number][] = [[0, 0], [200, 40], [400, 0]];
    expect(naturalPath(points, 42)).toBe(naturalPath(points, 42));
    expect(naturalPath(points, 42)).not.toBe(naturalPath(points, 43));
  });

  it('sème des montagnes le long du pinceau, pas sur la mer', () => {
    const line: [number, number][] = [[0, 0], [400, 0]];
    expect(scatterStamps('mountain', line, 40, 1).length).toBeGreaterThan(3);
    expect(scatterStamps('sea', line, 40, 1)).toHaveLength(0);
  });

  it('annule et rétablit au moins 50 gestes', () => {
    const history = new History(100);
    let items: never[][] = [[]];
    for (let i = 0; i < 60; i += 1) {
      history.push(items[items.length - 1]!);
      items = [...items, []];
    }
    let undone = 0;
    while (history.undo([])) undone += 1;
    expect(undone).toBe(60);
    expect(history.canRedo).toBe(true);
  });

  it('refuse une étiquette illisible sur une courbe trop courte', () => {
    expect(fitLabel('Royaume du Nord', 400, 48).fits).toBe(true);
    expect(fitLabel('Royaume du Nord', 40, 48).fits).toBe(false);
  });

  it('a des tampons au trait dans chaque catégorie', () => {
    const categories = new Set(STAMPS.map((s) => s.category));
    expect(categories.size).toBe(4);
    expect(STAMPS.length).toBeGreaterThanOrEqual(20);
  });
});

describe('brouillard', () => {
  it('révèle une zone puis la revoile', () => {
    const square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];
    expect(pointInPolygon([5, 5], square)).toBe(true);
    expect(isRevealed([5, 5], [])).toBe(false);
    expect(isRevealed([5, 5], [{ kind: 'polygon', points: square }])).toBe(true);
    expect(isRevealed([5, 5], [{ kind: 'polygon', points: square }, { kind: 'circle', points: [[5, 5]], radius: 2, hide: true }])).toBe(false);
  });
});
