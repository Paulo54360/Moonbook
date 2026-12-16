import { useEffect } from 'react';
import { useSession } from '../account/session';
import { startSync } from './engine';

/** Lance la synchro tant qu'un auteur est connecté ; sinon aucun appel réseau. */
export function SyncRunner() {
  const session = useSession();
  const signedIn = session !== null;
  useEffect(() => (signedIn ? startSync() : undefined), [signedIn]);
  return null;
}
