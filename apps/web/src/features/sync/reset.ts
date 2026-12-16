import { db } from '../../db/db';
import { setSyncStatus } from './status';

/** Déconnexion : les données locales restent, seul l'état de synchro est oublié. */
export async function resetSyncState(): Promise<void> {
  await Promise.all([
    db.outbox.clear(),
    db.fieldClocks.clear(),
    db.syncState.clear(),
    db.pendingAssets.clear(),
    db.pendingUploads.clear(),
    db.bookRoles.clear(),
    db.conflicts.clear(),
    db.conflictHistory.clear(),
  ]);
  setSyncStatus('local');
}
