/** Correspondance de noms locale, sans service externe ni IA (FR11, AD-6). */

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function mentions(text: string, name: string): boolean {
  const target = normalize(name.trim());
  if (target.length < 2) return false;
  const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(target)}(?=$|[^\\p{L}\\p{N}])`, 'u');
  return pattern.test(normalize(text));
}

/** Noms cités dans un texte, du plus long au plus court pour préférer « Kael Voss » à « Kael ». */
export function findMentioned<T extends { name: string }>(text: string, items: T[]): T[] {
  return [...items].sort((a, b) => b.name.length - a.name.length).filter((item) => mentions(text, item.name));
}

/** Nom qui se termine au curseur (pour la bulle de rappel). */
export function nameEndingAt<T extends { name: string }>(textBeforeCursor: string, items: T[]): T | undefined {
  const tail = normalize(textBeforeCursor.slice(-80));
  return [...items]
    .sort((a, b) => b.name.length - a.name.length)
    .find((item) => {
      const name = normalize(item.name.trim());
      if (name.length < 2 || !tail.endsWith(name)) return false;
      const before = tail.charAt(tail.length - name.length - 1);
      return before === '' || !/[\p{L}\p{N}]/u.test(before);
    });
}
