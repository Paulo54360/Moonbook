import { useEffect, useState } from 'react';
import { Extension } from '@tiptap/core';
import { yCursorPlugin } from '@tiptap/y-tiptap';
import type { HocuspocusProvider } from '@hocuspocus/provider';
import { getSession } from '../account/session';

export interface PresenceUser {
  clientId: number;
  name: string;
  color: string;
  symbol: string;
}

/** Couleurs de curseurs distinctes + symboles géométriques (UX-DR16 : jamais la couleur seule). */
const PALETTE = [
  { color: 'var(--color-accent)', symbol: '◆' },
  { color: 'var(--color-text-primary)', symbol: '▲' },
  { color: 'var(--color-text-secondary)', symbol: '●' },
  { color: 'var(--color-text-subtle)', symbol: '■' },
] as const;

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h;
}

export function presenceIdentity(email: string): { name: string; color: string; symbol: string } {
  const slot = PALETTE[hashString(email) % PALETTE.length]!;
  return { name: email.split('@')[0] || email, color: slot.color, symbol: slot.symbol };
}

/** Extension Tiptap de présence collaborative (Story 8.3). Masquée automatiquement en mode concentration via CSS. */
export function createPresenceExtension(provider: HocuspocusProvider | undefined) {
  if (!provider?.awareness) return null;
  const awareness = provider.awareness;
  const session = getSession();
  if (session?.email) {
    awareness.setLocalStateField('user', presenceIdentity(session.email));
  }

  return Extension.create({
    name: 'moonbookPresence',
    addProseMirrorPlugins() {
      return [
        yCursorPlugin(awareness, {
          cursorBuilder: (user: { name?: string; color?: string; symbol?: string }) => {
            const caret = document.createElement('span');
            caret.className = 'collab-cursor';
            caret.style.borderColor = user.color ?? 'var(--color-accent)';
            const label = document.createElement('span');
            label.className = 'collab-cursor__label';
            label.style.borderColor = user.color ?? 'var(--color-accent)';
            label.textContent = `${user.symbol ?? '◆'} ${user.name ?? ''}`.trim();
            caret.appendChild(label);
            return caret;
          },
        }),
      ];
    },
  });
}

/** Retourne la liste des autres auteurs présents dans le même chapitre. */
export function useRemoteAuthors(provider: HocuspocusProvider | undefined): PresenceUser[] {
  const [authors, setAuthors] = useState<PresenceUser[]>([]);
  useEffect(() => {
    const awareness = provider?.awareness;
    if (!awareness) return;
    const update = () => {
      const localId = awareness.clientID;
      const list: PresenceUser[] = [];
      awareness.getStates().forEach((state, clientId) => {
        if (clientId === localId) return;
        const user = (state as { user?: { name?: string; color?: string; symbol?: string } } | undefined)?.user;
        if (user?.name) list.push({ clientId, name: user.name, color: user.color ?? 'var(--color-accent)', symbol: user.symbol ?? '◆' });
      });
      setAuthors(list);
    };
    awareness.on('change', update);
    return () => awareness.off('change', update);
  }, [provider]);
  return provider?.awareness ? authors : [];
}
