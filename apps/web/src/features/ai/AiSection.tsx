import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { useToast } from '../../components/Toast';
import { AiConfigError, clearAiConfig, loadAiConfig, saveAiConfig } from './aiConfig';
import { setAiEnabled, useAiEnabled } from './aiGate';

function AiConfigForm() {
  const { t } = useTranslation();
  const toast = useToast();
  const [saved, setSaved] = useState(loadAiConfig());
  const [baseUrl, setBaseUrl] = useState(saved?.baseUrl ?? '');
  const [model, setModel] = useState(saved?.model ?? '');
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState<string | null>(null);

  function save() {
    try {
      saveAiConfig({ baseUrl, model, apiKey: apiKey || saved?.apiKey || '' });
    } catch (e) {
      if (!(e instanceof AiConfigError)) throw e;
      setError(t(e.reason === 'url' ? 'ai.errorUrl' : 'ai.errorInsecure'));
      return;
    }
    setError(null);
    setApiKey('');
    setSaved(loadAiConfig());
    toast(t('ai.saved'));
  }

  function remove() {
    clearAiConfig();
    setSaved(null);
    setBaseUrl('');
    setModel('');
    setApiKey('');
    toast(t('ai.removed'));
  }

  return (
    <>
      <p className="muted">{t('ai.guide')}</p>
      <label className="field">
        <span>{t('ai.baseUrl')}</span>
        <input className="input" inputMode="url" autoComplete="off" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://api.openai.com/v1" />
        <small className="muted">{t('ai.baseUrlHelp')}</small>
      </label>
      <label className="field">
        <span>{t('ai.model')}</span>
        <input className="input" autoComplete="off" value={model} onChange={(e) => setModel(e.target.value)} />
      </label>
      <label className="field">
        <span>{t('ai.apiKey')}</span>
        <input className="input" type="password" autoComplete="off" value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
        <small className="muted">{saved?.apiKey ? t('ai.apiKeySaved') : t('ai.apiKeyHelp')}</small>
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="row">
        <Button disabled={!baseUrl.trim() || !model.trim()} onClick={save}>
          {t('ai.save')}
        </Button>
        {saved && (
          <Button variant="secondary" onClick={remove}>
            {t('ai.remove')}
          </Button>
        )}
      </div>
    </>
  );
}

export function AiSection() {
  const { t } = useTranslation();
  const enabled = useAiEnabled();
  return (
    <section>
      <h2 className="section-label">{t('ai.title')}</h2>
      <label className="toggle">
        <input type="checkbox" checked={enabled} onChange={(e) => setAiEnabled(e.target.checked)} />
        <span>{t('ai.toggle')}</span>
      </label>
      <p className="muted">{t(enabled ? 'ai.on' : 'ai.off')}</p>
      {enabled && <AiConfigForm />}
    </section>
  );
}
