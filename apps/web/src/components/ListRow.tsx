import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface ListRowProps {
  title: string;
  subtitle?: string;
  meta?: ReactNode;
  to?: string;
  onClick?: () => void;
  actions?: ReactNode;
}

export function ListRow({ title, subtitle, meta, to, onClick, actions }: ListRowProps) {
  const body = (
    <>
      <span className="list-row__main">
        <span className="list-row__title">{title}</span>
        {subtitle ? <small className="list-row__subtitle">{subtitle}</small> : null}
      </span>
      {meta !== undefined ? <span className="list-row__meta">{meta}</span> : null}
    </>
  );
  return (
    <li className="list-row">
      {to ? (
        <Link className="list-row__body" to={to}>
          {body}
        </Link>
      ) : onClick ? (
        <button type="button" className="list-row__body" onClick={onClick}>
          {body}
        </button>
      ) : (
        <div className="list-row__body">{body}</div>
      )}
      {actions ? <span className="list-row__actions">{actions}</span> : null}
    </li>
  );
}
