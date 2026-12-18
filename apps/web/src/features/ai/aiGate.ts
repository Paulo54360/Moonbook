import { useSyncExternalStore } from 'react';
import { prefs } from '../../lib/prefs';

const CHANGE_EVENT = 'moonbook:ai-enabled';

export class AiDisabledError extends Error {
  constructor() {
    super('ai-disabled');
  }
}

export function setAiEnabled(value: boolean): void {
  prefs.setAiEnabled(value);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Tout appel à un service d'IA passe par ici : désactivée par défaut, rien ne part sans activation (FR30). */
export function requireAiEnabled(): void {
  if (!prefs.aiEnabled()) throw new AiDisabledError();
}

export function useAiEnabled(): boolean {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener(CHANGE_EVENT, notify);
      return () => window.removeEventListener(CHANGE_EVENT, notify);
    },
    () => prefs.aiEnabled(),
  );
}
