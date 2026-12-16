import type { Chapter, Note, Plot, Sheet } from '@moonbook/shared';
import { normalize } from '../../lib/names';

export interface SearchSources {
  chapters: Chapter[];
  sheets: Sheet[];
  notes: Note[];
  plots: Plot[];
}

function excerpt(text: string, index: number, length: number): string {
  const start = Math.max(0, index - 40);
  const end = Math.min(text.length, index + length + 60);
  return `${start > 0 ? '…' : ''}${text.slice(start, end).replace(/\s+/g, ' ')}${end < text.length ? '…' : ''}`;
}

/** Recherche insensible aux accents et à la casse, limitée au livre fourni. */
export function searchBook(query: string, sources: SearchSources) {
  const q = normalize(query.trim());
  const has = (text: string | undefined) => normalize(text ?? '').includes(q);
  return {
    chapters: sources.chapters
      .filter((c) => has(c.title) || has(c.plainText))
      .map((chapter) => {
        const text = chapter.plainText ?? '';
        const index = normalize(text).indexOf(q);
        return { chapter, excerpt: index >= 0 ? excerpt(text, index, q.length) : '' };
      }),
    sheets: sources.sheets.filter((s) => has(s.name) || has(s.role) || has(s.description) || s.fields.some((f) => has(f.value))),
    notes: sources.notes.filter((n) => has(n.text)),
    plots: sources.plots.filter((p) => has(p.title)),
  };
}
