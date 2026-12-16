import type { ReactNode } from 'react';

/** État vide éditorial : repère de folio minimal, titre, phrase d'aide, action. */
export function EmptyState({ title, help, action }: { title: string; help: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <svg className="empty__mark" width="56" height="56" viewBox="0 0 56 56" aria-hidden="true" focusable="false">
        <rect x="8" y="6" width="40" height="44" rx="2" />
        <path d="M16 18h24M16 26h18M16 34h12" />
        <circle cx="38" cy="36" r="3" className="empty__dot" />
      </svg>
      <h2>{title}</h2>
      <p>{help}</p>
      {action ? <div className="empty__action">{action}</div> : null}
    </div>
  );
}
