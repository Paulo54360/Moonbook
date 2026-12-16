import { useTranslation } from 'react-i18next';
import type { Plot, PlotStep } from '@moonbook/shared';
import { toggleStep } from '../../db/plots';
import { Button } from '../../components/Button';

/** Proposition discrète d'étape : jamais cochée sans confirmation (Story 3.5). */
export function PlotSuggestion({ plot, step, onDone }: { plot: Plot; step: PlotStep; onDone: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="plot-suggestion" role="status">
      <span>{t('plots.suggest', { plot: plot.title, step: t(`plots.steps.${step}`) })}</span>
      <Button variant="secondary" onClick={onDone}>
        {t('plots.dismiss')}
      </Button>
      <Button
        variant="quiet"
        onClick={async () => {
          await toggleStep(plot.id, step);
          onDone();
        }}
      >
        {t('plots.accept')}
      </Button>
    </div>
  );
}
