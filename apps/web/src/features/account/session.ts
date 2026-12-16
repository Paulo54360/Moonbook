import { useSyncExternalStore } from 'react';

export interface Session {
  userId: string;
  email: string;
  name: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

const KEY = 'moonbook.session';
const listeners = new Set<() => void>();
let cached: Session | null | undefined;

function read(): Session | null {
  if (cached !== undefined) return cached;
  try {
    cached = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null;
  } catch {
    cached = null;
  }
  return cached;
}

export function getSession(): Session | null {
  return read();
}

export function setSession(session: Session | null): void {
  cached = session;
  if (session) localStorage.setItem(KEY, JSON.stringify(session));
  else localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

export function useSession(): Session | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => null,
  );
}

/** L'URL de l'API n'existe qu'une fois le serveur déployé ; sans elle, l'app reste 100 % locale. */
export function apiUrl(): string | undefined {
  return import.meta.env.VITE_API_URL || undefined;
}

export function collabUrl(): string | undefined {
  return import.meta.env.VITE_COLLAB_URL || undefined;
}
