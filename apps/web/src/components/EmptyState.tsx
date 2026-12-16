import type { ReactNode } from 'react';

/** État vide : éventail de lignes ambre, titre, phrase d'aide, action (UX-DR11). */
export function EmptyState({ title, help, action }: { title: string; help: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <svg width="120" height="64" viewBox="-60 0 120 64" aria-hidden="true" focusable="false">
        <path d="M0 0L-56 64M0 0L-28 64M0 0V64M0 0L28 64M0 0L56 64" />
        <path d="M-40 0A40 40 0 0 0 40 0" />
        <path d="M-24 0A24 24 0 0 0 24 0" />
      </svg>
      <h2>{title}</h2>
      <p>{help}</p>
      {action}
    </div>
  );
}
