import type { ReactNode } from 'react';

/** Carte de reprise à double cadre (UX-DR8). Une seule par écran. */
export function ResumeCard({ eyebrow, title, quote, action, secondary }: { eyebrow: string; title: string; quote?: string; action: ReactNode; secondary?: ReactNode }) {
  return (
    <section className="resume" aria-label={eyebrow}>
      <div className="resume__inner">
        <p className="resume__eyebrow deco-label">{eyebrow}</p>
        <h2 className="resume__title">{title}</h2>
        {quote ? <p className="resume__quote">{quote}</p> : null}
        {action}
        {secondary}
      </div>
    </section>
  );
}
