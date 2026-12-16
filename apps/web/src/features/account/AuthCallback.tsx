import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { completeSignIn } from './oidc';

/** Retour du fournisseur d'identité : la session est créée puis l'auteur revient où il était. */
export function AuthCallback() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    completeSignIn(window.location.search)
      .then((returnTo) => navigate(returnTo || '/settings', { replace: true }))
      .catch(() => setFailed(true));
  }, [navigate]);
  return <div className="page">{failed ? <p role="alert">{t('account.failed')}</p> : <p className="muted">{t('common.loading')}</p>}</div>;
}
