import { PLOT_STEPS, plotStatus, type Plot, type PlotStep } from '@moonbook/shared';
import { db } from './db';
import { newId, now } from '../lib/id';

export async function createPlot(bookId: string, title: string): Promise<Plot> {
  const time = now();
  const plot: Plot = { id: newId(), bookId, title: title.trim(), steps: [], sheetIds: [], createdAt: time, updatedAt: time };
  await db.plots.add(plot);
  return plot;
}

export async function toggleStep(id: string, step: PlotStep): Promise<void> {
  const plot = await db.plots.get(id);
  if (!plot) return;
  const steps = plot.steps.includes(step) ? plot.steps.filter((s) => s !== step) : [...plot.steps, step];
  await db.plots.update(id, { steps: PLOT_STEPS.filter((s) => steps.includes(s)), updatedAt: now() });
}

export function nextStep(plot: Plot): PlotStep | undefined {
  return PLOT_STEPS.find((step) => !plot.steps.includes(step));
}

export async function associateSheet(id: string, sheetId: string, linked: boolean): Promise<void> {
  const plot = await db.plots.get(id);
  if (!plot) return;
  const sheetIds = linked ? [...new Set([...plot.sheetIds, sheetId])] : plot.sheetIds.filter((s) => s !== sheetId);
  await db.plots.update(id, { sheetIds, updatedAt: now() });
}

export async function updatePlot(id: string, changes: Partial<Pick<Plot, 'title'>>): Promise<void> {
  await db.plots.update(id, { ...changes, updatedAt: now() });
}

export async function deletePlot(id: string): Promise<void> {
  await db.plots.delete(id);
}

export async function openPlotsOf(bookId: string): Promise<Plot[]> {
  const plots = await db.plots.where('bookId').equals(bookId).toArray();
  return plots.filter((p) => plotStatus(p) === 'open');
}
