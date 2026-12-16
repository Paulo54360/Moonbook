import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Sheet } from '@moonbook/shared';

/** Rappel de fiche quand l'auteur tape un nom (FR8). Ne bloque jamais la saisie. */
export function MentionBubble({ sheet, onClose }: { sheet: Sheet; onClose: () => void }) {
  const { t } = useTranslation();
  return (
    <aside className="mention" role="status" aria-live="polite">
      <p className="deco-label mention__kind">{t(`sheets.kinds.${sheet.kind}`)}</p>
      <p className="mention__name">{sheet.name}</p>
      {sheet.role ? <p className="mention__role">{sheet.role}</p> : null}
      {sheet.description ? <p className="mention__desc">{sheet.description.slice(0, 160)}</p> : null}
      <Link to={`../sheets/${sheet.id}`} onMouseDown={onClose} className="mention__open">
        {t('editor.sheetHint')}
      </Link>
    </aside>
  );
}
