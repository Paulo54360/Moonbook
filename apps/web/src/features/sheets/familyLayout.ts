import type { Link, Sheet } from '@moonbook/shared';

export interface FamilyPlacement {
  generation: number;
  column: number;
}

function generationsOf(ids: string[], kin: Link[]): Map<string, number> {
  const generation = new Map(ids.map((id) => [id, 0]));
  for (let pass = 0; pass <= ids.length; pass += 1) {
    for (const link of kin) {
      const a = generation.get(link.fromId)!;
      const b = generation.get(link.toId)!;
      if (link.kinship === 'parent') generation.set(link.toId, Math.max(b, a + 1));
      else generation.set(link.fromId, Math.max(a, b)).set(link.toId, Math.max(a, b));
    }
  }
  return generation;
}

/** Place chaque personnage par génération, les conjoints côte à côte, les enfants sous leurs parents. */
export function layoutFamily(sheets: Sheet[], links: Link[]): Map<string, FamilyPlacement> {
  const kin = links.filter((l) => l.kinship);
  const people = sheets.filter((s) => kin.some((l) => l.fromId === s.id || l.toId === s.id));
  const generation = generationsOf(people.map((p) => p.id), kin);
  const column = new Map<string, number>();
  const placed = new Map<string, FamilyPlacement>();
  const depth = Math.max(-1, ...generation.values());

  for (let level = 0; level <= depth; level += 1) {
    const row = people.filter((p) => generation.get(p.id) === level);
    const average = (id: string) => {
      const parents = kin.filter((l) => l.kinship === 'parent' && l.toId === id).map((l) => column.get(l.fromId) ?? 0);
      return parents.length ? parents.reduce((sum, c) => sum + c, 0) / parents.length : Number.MAX_SAFE_INTEGER;
    };
    row.sort((a, b) => average(a.id) - average(b.id) || a.name.localeCompare(b.name));
    const ordered: string[] = [];
    for (const person of row) {
      if (ordered.includes(person.id)) continue;
      ordered.push(person.id);
      for (const l of kin) {
        const partner = l.fromId === person.id ? l.toId : l.toId === person.id ? l.fromId : undefined;
        if (l.kinship === 'spouse' && partner && generation.get(partner) === level && !ordered.includes(partner)) ordered.push(partner);
      }
    }
    let next = 0;
    for (const id of ordered) {
      const wanted = average(id);
      const index = Math.max(next, wanted === Number.MAX_SAFE_INTEGER ? next : Math.floor(wanted));
      column.set(id, index);
      placed.set(id, { generation: level, column: index });
      next = index + 1;
    }
  }
  return placed;
}

export interface FamilyGroup {
  parents: string[];
  children: string[];
}

/** Regroupe les enfants qui ont exactement les mêmes parents : un groupe = un trait commun. */
export function familyGroups(links: Link[]): FamilyGroup[] {
  const parentsOf = new Map<string, string[]>();
  for (const link of links) {
    if (link.kinship === 'parent') parentsOf.set(link.toId, [...(parentsOf.get(link.toId) ?? []), link.fromId]);
  }
  const groups = new Map<string, FamilyGroup>();
  for (const [child, parents] of parentsOf) {
    const key = [...parents].sort().join('|');
    const group = groups.get(key) ?? { parents, children: [] };
    group.children.push(child);
    groups.set(key, group);
  }
  return [...groups.values()];
}
