import type { Link, Sheet } from '@moonbook/shared';

type Position = { x: number; y: number };

/** Placement par forces, déterministe : les alliés se rapprochent, les ennemis s'éloignent. */
export function layoutWeb(sheets: Sheet[], links: Link[], size: number, iterations = 200): Map<string, Position> {
  const ids = sheets.filter((s) => links.some((l) => l.fromId === s.id || l.toId === s.id)).map((s) => s.id);
  const center = size / 2;
  const radius = size * 0.35;
  const positions = new Map<string, Position>(
    ids.map((id, i) => {
      const angle = (2 * Math.PI * i) / Math.max(ids.length, 1);
      return [id, { x: center + radius * Math.cos(angle), y: center + radius * Math.sin(angle) }];
    }),
  );
  const ideal = size / Math.max(3, Math.sqrt(ids.length) * 2);

  for (let step = 0; step < iterations; step += 1) {
    const forces = new Map<string, Position>(ids.map((id) => [id, { x: 0, y: 0 }]));
    for (const a of ids) {
      for (const b of ids) {
        if (a === b) continue;
        const pa = positions.get(a)!;
        const pb = positions.get(b)!;
        const dx = pa.x - pb.x || 0.01;
        const dy = pa.y - pb.y || 0.01;
        const distance = Math.hypot(dx, dy);
        const repulse = (ideal * ideal) / distance;
        forces.get(a)!.x += (dx / distance) * repulse;
        forces.get(a)!.y += (dy / distance) * repulse;
      }
    }
    for (const link of links) {
      const pa = positions.get(link.fromId);
      const pb = positions.get(link.toId);
      if (!pa || !pb) continue;
      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const distance = Math.hypot(dx, dy) || 0.01;
      const target = ideal * (1.6 - link.value * 0.8);
      const pull = (distance - target) * 0.1;
      forces.get(link.fromId)!.x += (dx / distance) * pull;
      forces.get(link.fromId)!.y += (dy / distance) * pull;
      forces.get(link.toId)!.x -= (dx / distance) * pull;
      forces.get(link.toId)!.y -= (dy / distance) * pull;
    }
    const cooling = 1 - step / iterations;
    for (const id of ids) {
      const p = positions.get(id)!;
      const f = forces.get(id)!;
      const length = Math.hypot(f.x, f.y) || 1;
      const move = Math.min(length, 10 * cooling);
      p.x = Math.min(size - 60, Math.max(60, p.x + (f.x / length) * move));
      p.y = Math.min(size - 40, Math.max(40, p.y + (f.y / length) * move));
    }
  }
  return positions;
}
