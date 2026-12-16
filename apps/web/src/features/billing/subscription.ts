import { useEffect, useSyncExternalStore } from 'react';
import type { SubscriptionStatus } from '@moonbook/shared';
import { apiUrl, useSession } from '../account/session';
import { fetchSubscription } from '../sync/api';

const REMINDER_KEY = 'moonbook.trial.remindedOn';

let current: SubscriptionStatus | null = null;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

export function getSubscription(): SubscriptionStatus | null {
  return current;
}

export function setSubscriptionState(next: SubscriptionStatus | null): void {
  current = next;
  notify();
}

export async function refreshSubscription(): Promise<SubscriptionStatus | null> {
  if (!apiUrl()) return null;
  try {
    const sub = await fetchSubscription();
    setSubscriptionState(sub);
    return sub;
  } catch {
    return current;
  }
}

export function useSubscription(): SubscriptionStatus | null {
  const session = useSession();
  const sub = useSyncExternalStore(
    (onStoreChange) => {
      listeners.add(onStoreChange);
      return () => listeners.delete(onStoreChange);
    },
    () => current,
  );

  useEffect(() => {
    if (!session) {
      if (current !== null) setSubscriptionState(null);
      return;
    }
    void refreshSubscription();
  }, [session]);

  return sub;
}

/** Rappel discret à J-3 une seule fois par jour, jamais pendant l'écriture (Story 9.2, UX-DR19). */
export function shouldShowDailyTrialReminder(sub: SubscriptionStatus | null): boolean {
  if (!sub || sub.tier !== 'trial' || sub.trialDaysRemaining === null || sub.trialDaysRemaining > 3) return false;
  const today = new Date().toISOString().slice(0, 10);
  try {
    const last = window.localStorage.getItem(REMINDER_KEY);
    if (last === today) return false;
    window.localStorage.setItem(REMINDER_KEY, today);
    return true;
  } catch {
    return true;
  }
}
