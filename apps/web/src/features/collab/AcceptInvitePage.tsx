import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { useSession } from '../account/session';
import { authConfigured, signIn } from '../account/oidc';
import { acceptBookInvitation, ApiError } from '../sync/api';
import { syncNow } from '../sync/engine';

/** Page d'acceptation d'un lien d'invitation (Story 8.1). */
export function AcceptInvitePage() {
  const { t } = useTranslation();
  const { token } = useParams();
  const navigate = useNavigate();
  const session = useSession();
  const [status, setStatus] = useState<'working' | 'expired' | 'error'>('working');

  useEffect(() => {
    if (!token || !session) return;
    let alive = true;
    void acceptBookInvitation(token)
      .then(async (outcome) => {
        await syncNow();
        if (alive) navigate(`/book/${outcome.bookId}/home`, { replace: true });
      })
      .catch((error) => {
        if (!alive) return;
        setStatus(error instanceof ApiError && error.status === 410 ? 'expired' : 'error');
      });
    return () => {
      alive = false;
    };
  }, [token, session, navigate]);

  return (
    <main className="page">
      <h1 className="page-title">{t('sharing.acceptTitle')}</h1>
      {!session ? (
        <>
          <p className="muted">{t('sharing.signInToAccept')}</p>
          {authConfigured() ? (
            <Button onClick={() => void signIn()}>{t('account.signIn')}</Button>
          ) : (
            <p className="muted">{t('sharing.syncRequired')}</p>
          )}
        </>
      ) : status === 'working' ? (
        <p className="muted">{t('common.loading')}</p>
      ) : status === 'expired' ? (
        <>
          <p>{t('sharing.inviteExpired')}</p>
          <p>
            <Link to="/library">{t('nav.library')}</Link>
          </p>
        </>
      ) : (
        <>
          <p role="alert">{t('common.error')}</p>
          <p>
            <Link to="/library">{t('nav.library')}</Link>
          </p>
        </>
      )}
    </main>
  );
}
