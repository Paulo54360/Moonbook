import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { apiUrl, useSession } from './session';
import { authConfigured, signIn, signOut } from './oidc';
import { api } from '../sync/api';
import { useSyncStatus } from '../sync/status';
import { syncNow } from '../sync/engine';
import { resetSyncState } from '../sync/reset';

function DeleteAccountDialog({ email, onClose }: { email: string; onClose: () => void }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const matches = typed.trim().toLowerCase() === email.toLowerCase();
  async function confirm() {
    setBusy(true);
    try {
      await api('/me', { method: 'DELETE', body: JSON.stringify({ confirmEmail: typed.trim() }) });
      signOut();
      await resetSyncState();
      toast(t('account.deleted'));
      onClose();
    } catch {
      toast(t('common.error'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('account.deleteTitle')}
      description={t('account.deleteBody')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button disabled={!matches || busy} onClick={() => void confirm()}>
            {t('account.deleteConfirm')}
          </Button>
        </>
      }
    >
      <p>
        <Link to="/settings/data">{t('account.exportFirst')}</Link>
      </p>
      <label className="field">
        <span>{t('account.typeEmail', { email })}</span>
        <input className="input" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </label>
    </Dialog>
  );
}

/** Section Compte des réglages. Sans serveur configuré, rien n'est proposé : l'app fonctionne sans compte (FR26). */
export function AccountSection() {
  const { t } = useTranslation();
  const session = useSession();
  const status = useSyncStatus();
  const [deleting, setDeleting] = useState(false);
  if (!apiUrl() || !authConfigured()) return null;
  return (
    <section className="account">
      <h2 className="section-label">{t('settings.account')}</h2>
      {session ? (
        <>
          <p>{t('account.signedInAs', { email: session.email })}</p>
          <p className="muted">{t(`account.status.${status}`)}</p>
          <div className="row">
            <Button variant="secondary" onClick={() => void syncNow()}>
              {t('account.syncNow')}
            </Button>
            <Button
              variant="quiet"
              onClick={async () => {
                signOut();
                await resetSyncState();
              }}
            >
              {t('account.signOut')}
            </Button>
          </div>
          <Button variant="quiet" onClick={() => setDeleting(true)}>
            {t('account.delete')}
          </Button>
          {deleting && <DeleteAccountDialog email={session.email} onClose={() => setDeleting(false)} />}
        </>
      ) : (
        <>
          <p className="muted">{t('account.why')}</p>
          <Button onClick={() => void signIn()}>{t('account.signIn')}</Button>
        </>
      )}
    </section>
  );
}
