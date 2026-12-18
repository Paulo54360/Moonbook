import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Sheet } from '@moonbook/shared';
import { createSheet, updateSheet } from '../../db/sheets';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { AiRequestError } from './aiClient';
import { buildCharacterMessages, requestCharacterDraft, type CharacterDraft } from './characterDraft';

interface Props {
  bookId: string;
  sheets: Sheet[];
  onClose: () => void;
  onCreated: (sheet: Sheet) => void;
}

type Step = 'compose' | 'preview' | 'draft';

/** Génère un brouillon de personnage : aperçu exact de l'envoi, confirmation, rien d'enregistré sans accord (FR44). */
export function CharacterAiDialog({ bookId, sheets, onClose, onCreated }: Props) {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>('compose');
  const [request, setRequest] = useState('');
  const [attached, setAttached] = useState<string[]>([]);
  const [draft, setDraft] = useState<CharacterDraft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const messages = buildCharacterMessages(request, sheets.filter((s) => attached.includes(s.id)));

  async function send() {
    setSending(true);
    setError(null);
    try {
      setDraft(await requestCharacterDraft(messages));
      setStep('draft');
    } catch (e) {
      setError(t(`ai.error.${e instanceof AiRequestError ? e.reason : 'response'}`));
      setStep('compose');
    } finally {
      setSending(false);
    }
  }

  async function accept() {
    if (!draft?.name.trim()) return;
    const sheet = await createSheet(bookId, 'character', draft.name);
    await updateSheet(sheet.id, { role: draft.role, description: draft.description, fields: draft.fields });
    onCreated(sheet);
  }

  const footer =
    step === 'compose' ? (
      <Button disabled={!request.trim()} onClick={() => setStep('preview')}>
        {t('ai.preview')}
      </Button>
    ) : step === 'preview' ? (
      <>
        <Button variant="secondary" onClick={() => setStep('compose')}>
          {t('common.back')}
        </Button>
        <Button disabled={sending} onClick={() => void send()}>
          {sending ? t('ai.sending') : t('ai.send')}
        </Button>
      </>
    ) : (
      <>
        <Button variant="secondary" onClick={onClose}>
          {t('ai.reject')}
        </Button>
        <Button disabled={!draft?.name.trim()} onClick={() => void accept()}>
          {t('ai.accept')}
        </Button>
      </>
    );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={t('ai.generateCharacter')} footer={footer}>
      {error && <p role="alert">{error}</p>}

      {step === 'compose' && (
        <>
          <label className="field">
            <span>{t('ai.request')}</span>
            <textarea className="input" rows={4} value={request} onChange={(e) => setRequest(e.target.value)} placeholder={t('ai.requestPlaceholder')} autoFocus />
          </label>
          {sheets.length > 0 && (
            <fieldset className="field">
              <legend>{t('ai.attach')}</legend>
              {sheets.map((sheet) => (
                <label key={sheet.id} className="toggle">
                  <input
                    type="checkbox"
                    checked={attached.includes(sheet.id)}
                    onChange={(e) => setAttached(e.target.checked ? [...attached, sheet.id] : attached.filter((id) => id !== sheet.id))}
                  />
                  <span>{sheet.name}</span>
                </label>
              ))}
            </fieldset>
          )}
        </>
      )}

      {step === 'preview' && (
        <>
          <p className="muted">{t('ai.previewHelp')}</p>
          <pre className="ai-preview">{messages.map((m) => m.content).join('\n\n---\n\n')}</pre>
        </>
      )}

      {step === 'draft' && draft && (
        <>
          <p className="muted">{t('ai.draftHelp')}</p>
          <label className="field">
            <span>{t('sheets.name')}</span>
            <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </label>
          <label className="field">
            <span>{t('sheets.role')}</span>
            <input className="input" value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} />
          </label>
          <label className="field">
            <span>{t('sheets.description')}</span>
            <textarea className="input" rows={5} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
          </label>
          <ul className="list">
            {draft.fields.map((field) => (
              <li key={field.label} className="list-row">
                <span className="list-row__title">{field.label}</span>
                <small>{field.value}</small>
              </li>
            ))}
          </ul>
        </>
      )}
    </Dialog>
  );
}
