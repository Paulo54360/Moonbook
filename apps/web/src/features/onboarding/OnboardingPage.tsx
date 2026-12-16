import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { createBook, updateBook } from '../../db/books';
import { Logo } from '../../components/Logo';
import { Button } from '../../components/Button';
import { LanguageSwitch } from '../../components/LanguageSwitch';
import { ThemeToggle } from '../../components/ThemeToggle';
import { prefs } from '../../lib/prefs';

const STYLES = ['fantasy', 'scifi', 'thriller', 'romance', 'literary', 'other'] as const;
const STEPS = ['pitch', 'style', 'title'] as const;
type Step = (typeof STEPS)[number];

/** Premier lancement : une question par écran, chaque étape peut être passée (FR2). */
export function OnboardingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('pitch');
  const [pitch, setPitch] = useState('');
  const [style, setStyle] = useState('');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [bookId, setBookId] = useState<string | null>(null);

  const stepIndex = STEPS.indexOf(step);

  /** Le livre est créé dès la première réponse : quitter en cours de route ne perd rien. */
  async function leavePitch() {
    if (busy) return;
    setBusy(true);
    const book = await createBook({
      title: t('onboarding.titlePlaceholder'),
      pitch,
      style: '',
      actTitle: (n) => t('onboarding.act', { n }),
      mainCharacterName: t('onboarding.mainCharacter'),
    });
    prefs.setLastBook(book.id);
    setBookId(book.id);
    setBusy(false);
    setStep('style');
  }

  async function leaveStyle() {
    if (bookId && style) await updateBook(bookId, { style });
    setStep('title');
  }

  async function finish() {
    if (!bookId || busy) return;
    setBusy(true);
    if (title.trim()) await updateBook(bookId, { title: title.trim() });
    navigate(`/book/${bookId}/home`, { replace: true });
  }

  return (
    <main className="page onboarding">
      <header className="onboarding__top">
        <Logo compact />
        <div className="onboarding__controls">
          <ThemeToggle />
          <LanguageSwitch compact />
        </div>
      </header>

      <div className="onboarding__card">
        <div className="onboarding__progress" aria-hidden="true">
          {STEPS.map((s, idx) => (
            <span key={s} className={`onboarding__bar${idx <= stepIndex ? ' onboarding__bar--active' : ''}`} />
          ))}
        </div>

        {step === 'pitch' && (
          <form
            className="onboarding__step"
            onSubmit={(e) => {
              e.preventDefault();
              void leavePitch();
            }}
          >
            <label className="onboarding__question" htmlFor="pitch">
              {t('onboarding.pitchLabel')}
            </label>
            <textarea
              id="pitch"
              className="input onboarding__input"
              rows={3}
              value={pitch}
              placeholder={t('onboarding.pitchPlaceholder')}
              onChange={(e) => setPitch(e.target.value)}
              autoFocus
            />
            <div className="onboarding__actions">
              <Button variant="secondary" onClick={() => void leavePitch()} disabled={busy}>
                {t('common.skip')}
              </Button>
              <Button type="submit" disabled={busy}>
                {t('common.next')}
              </Button>
            </div>
          </form>
        )}

        {step === 'style' && (
          <div className="onboarding__step">
            <p className="onboarding__question" id="style-q">
              {t('onboarding.styleLabel')}
            </p>
            <div className="choices" role="radiogroup" aria-labelledby="style-q">
              {STYLES.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={style === s} className="choice" onClick={() => setStyle(s)}>
                  {t(`onboarding.styles.${s}`)}
                </button>
              ))}
            </div>
            <div className="onboarding__actions">
              <Button variant="secondary" onClick={() => setStep('title')}>
                {t('common.skip')}
              </Button>
              <Button onClick={() => void leaveStyle()}>{t('common.next')}</Button>
            </div>
          </div>
        )}

        {step === 'title' && (
          <form
            className="onboarding__step"
            onSubmit={(e) => {
              e.preventDefault();
              void finish();
            }}
          >
            <label className="onboarding__question" htmlFor="title">
              {t('onboarding.titleLabel')}
            </label>
            <input
              id="title"
              className="input onboarding__input"
              value={title}
              placeholder={t('onboarding.titlePlaceholder')}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
            <div className="onboarding__actions">
              <Button type="submit" disabled={busy}>
                {t('onboarding.start')}
              </Button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
