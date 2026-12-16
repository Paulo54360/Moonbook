import type { ReactNode } from 'react';

/** Folio de reprise éditorial. Une seule carte de reprise par écran. */
export function ResumeCard({ eyebrow, title, quote, action, secondary }: { eyebrow: string; title: string; quote?: string; action: ReactNode; secondary?: ReactNode }) {
  return (
    <section className="resume" aria-label={eyebrow}>
      <div className="resume__inner">
        <div className="resume__meta">
          <span className="resume__detent" aria-hidden="true" />
          <span className="resume__eyebrow">{eyebrow}</span>
        </div>
        <h2 className="resume__title">{title}</h2>
        {quote ? <blockquote className="resume__quote">{quote}</blockquote> : null}
        <div className="resume__actions">
          {action}
          {secondary}
        </div>
      </div>
    </section>
  );
}
