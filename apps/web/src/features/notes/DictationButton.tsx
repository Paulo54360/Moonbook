import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/Button';
import { ConfirmDialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { dictationAvailable, onDeviceDictation, startDictation, type DictationOptions, type DictationSession } from '../../lib/dictation';
import { prefs } from '../../lib/prefs';
import { isNative } from '../../native/platform';
import { startNativeDictation } from '../../native/dictation';

const CLOUD_CONSENT = 'moonbook.cloudDictationConsent';

/** Bouton micro (FR13) : reconnaissance sur l'appareil si possible, sinon avertissement avant d'utiliser le service système. */
export function DictationButton({ onText }: { onText: (text: string) => void }) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [listening, setListening] = useState(false);
  const [pending, setPending] = useState<DictationOptions>();
  const session = useRef<DictationSession | undefined>(undefined);

  if (!isNative() && !dictationAvailable()) return null;

  function begin(options: DictationOptions) {
    session.current = isNative() ? startNativeDictation(options) : startDictation(options);
    setListening(session.current !== undefined);
  }

  async function toggle() {
    if (listening) {
      session.current?.stop();
      return;
    }
    const lang = prefs.dictationLanguage() ?? (i18n.language.startsWith('fr') ? 'fr-FR' : 'en-US');
    const onDevice = !isNative() && (await onDeviceDictation(lang));
    const options: DictationOptions = {
      lang,
      onDevice,
      onText,
      onError: (error) => toast(error === 'denied' ? t('notes.micDenied') : t('notes.unavailable')),
      onEnd: () => setListening(false),
    };
    if (!onDevice && localStorage.getItem(CLOUD_CONSENT) !== 'true') setPending(options);
    else begin(options);
  }

  return (
    <>
      <IconButton label={listening ? t('notes.dictating') : t('notes.dictate')} aria-pressed={listening} onClick={() => void toggle()}>
        <Icon name="mic" />
      </IconButton>
      <ConfirmDialog
        open={pending !== undefined}
        onOpenChange={(open) => !open && setPending(undefined)}
        title={t('notes.dictate')}
        description={t('notes.cloudDictation')}
        confirmLabel={t('common.confirm')}
        onConfirm={() => {
          localStorage.setItem(CLOUD_CONSENT, 'true');
          if (pending) begin(pending);
          setPending(undefined);
        }}
      />
    </>
  );
}
