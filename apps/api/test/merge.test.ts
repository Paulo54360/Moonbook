import { describe, expect, it } from 'vitest';
import { mergeRecord, validChange } from '../src/db/sync.ts';
import type { SyncChange } from '@moonbook/shared';

describe('fusion champ par champ', () => {
  it('garde la modification la plus récente de chaque champ', () => {
    const first = mergeRecord(undefined, { fields: { name: 'Lina', role: 'sœur' }, clocks: { name: 10, role: 10 } });
    const second = mergeRecord(first, { fields: { name: 'Lina Vale' }, clocks: { name: 20 } });
    const stale = mergeRecord(second, { fields: { name: 'Ancien', role: 'aînée' }, clocks: { name: 15, role: 30 } });
    expect(stale.data).toEqual({ name: 'Lina Vale', role: 'aînée' });
  });

  it('ne supprime pas une fiche modifiée après la suppression', () => {
    const edited = mergeRecord(undefined, { fields: { name: 'Lina' }, clocks: { name: 50 } });
    expect(mergeRecord(edited, { fields: {}, clocks: { _deleted: 40 } }).deleted).toBe(false);
    expect(mergeRecord(edited, { fields: {}, clocks: { _deleted: 60 } }).deleted).toBe(true);
  });

  it('refuse les tables inconnues et les blobs', () => {
    const base = { id: 'x', fields: {}, clocks: {} };
    expect(validChange({ ...base, table: 'sheets' } as SyncChange)).toBe(true);
    expect(validChange({ ...base, table: 'users' } as unknown as SyncChange)).toBe(false);
    expect(validChange({ ...base, table: 'assets', fields: { blob: 'x' } } as SyncChange)).toBe(false);
  });
});
