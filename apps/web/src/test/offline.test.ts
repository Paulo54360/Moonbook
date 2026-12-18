import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
/** Seuls ces modules parlent au réseau, avec un compte, ou avec l'IA activée par l'auteur (FR30). */
const NETWORK_ALLOWED = ['features/account/', 'features/sync/', 'features/collab/', 'features/billing/', 'features/ai/'];
/** Lecture de fichiers de l'application elle-même (polices embarquées dans l'export de carte). */
const SAME_ORIGIN_READS = ['features/map/exportMap.ts'];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

describe('sans compte, aucun appel réseau', () => {
  it('n’appelle le réseau que depuis les modules liés au compte', () => {
    const offenders = sourceFiles(ROOT)
      .map((file) => relative(ROOT, file))
      .filter((file) => !NETWORK_ALLOWED.some((allowed) => file.startsWith(allowed)) && !SAME_ORIGIN_READS.includes(file))
      .filter((file) => /\bfetch\(|XMLHttpRequest|new WebSocket|new EventSource|sendBeacon|(?:src|href)=["']https?:|url\(["']?https?:/.test(readFileSync(join(ROOT, file), 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('ne charge aucune police ni carte depuis un service externe', () => {
    const html = readFileSync(join(ROOT, '..', 'index.html'), 'utf8');
    expect(html).not.toMatch(/fonts\.googleapis|unpkg|cdn\./);
  });
});
