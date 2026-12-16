import { useSyncExternalStore } from 'react';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'offline';

let status: SyncStatus = 'local';
const listeners = new Set<() => void>();

export function setSyncStatus(next: SyncStatus): void {
  if (next === status) return;
  status = next;
  listeners.forEach((listener) => listener());
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => status,
    () => 'local',
  );
}
