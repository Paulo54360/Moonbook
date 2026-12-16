import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { useToast } from '../../components/Toast';
import { apiUrl, useSession } from '../account/session';
import { cancelSubscription, changeSubscriptionTier, listInvoices, startCheckout } from '../sync/api';
import { setSubscriptionState, useSubscription } from './subscription';

interface Invoice {
  id: string;
  date: string;
  amountEur: number;
  status: string;
  downloadUrl?: string;
}

/** Section Mon abonnement dans les réglages (Stories 9.1 à 9.5). Jamais en pop-up pendant l'écriture. */
export function SubscriptionSection() {
  const { t } = useTranslation();
  const toast = useToast();
  const session = useSession();
  const sub = useSubscription();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session || !apiUrl()) return;
    void listInvoices()
      .then(setInvoices)
      .catch(() => setInvoices([]));
  }, [session]);

  if (!apiUrl() || !session || !sub) return null;

  const isPaid = sub.tier === 'young_writers' || sub.tier === 'experienced_writers';

  async function subscribe(tier: 'young_writers' | 'experienced_writers') {
    setBusy(true);
    try {
      const result = await startCheckout(tier, `${window.location.origin}/settings`);
      if (result.url) window.location.assign(result.url);
    } catch {
      toast(t('billing.checkoutUnavailable'));
    } finally {
      setBusy(false);
    }
  }

  async function switchTier(tier: 'young_writers' | 'experienced_writers') {
    setBusy(true);
    try {
      const updated = await changeSubscriptionTier(tier);
      setSubscriptionState(updated);
      toast(t('billing.tierUpdated'));
    } catch {
      toast(t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  async function onCancel() {
    setBusy(true);
    try {
      const updated = await cancelSubscription();
      setSubscriptionState(updated);
      setConfirmCancel(false);
      toast(t('billing.canceledNotice'));
    } catch {
      toast(t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="billing">
      <h2 className="section-label">{t('billing.title')}</h2>
      <p>
        <strong>{t(`billing.tiers.${sub.tier}`)}</strong>
        {sub.limits.monthlyPriceEur > 0 ? ` · ${t('billing.pricePerMonth', { price: sub.limits.monthlyPriceEur.toFixed(2) })}` : null}
      </p>
      {sub.tier === 'trial' && sub.trialDaysRemaining !== null ? (
        <p className="muted">{t('billing.trialRemaining', { count: sub.trialDaysRemaining })}</p>
      ) : null}
      {isPaid && sub.currentPeriodEnd ? (
        <p className="muted">
          {sub.cancelAtPeriodEnd
            ? t('billing.endsOn', { date: new Date(sub.currentPeriodEnd).toLocaleDateString() })
            : t('billing.renewsOn', { date: new Date(sub.currentPeriodEnd).toLocaleDateString() })}
        </p>
      ) : null}
      {sub.tier === 'expired' ? <p className="muted">{t('billing.expiredNoHostage')}</p> : null}

      <div className="row">
        {sub.tier !== 'young_writers' ? (
          <Button variant={isPaid ? 'secondary' : 'primary'} disabled={busy} onClick={() => void (isPaid ? switchTier('young_writers') : subscribe('young_writers'))}>
            {t('billing.chooseYoung')}
          </Button>
        ) : null}
        {sub.tier !== 'experienced_writers' ? (
          <Button variant={isPaid ? 'secondary' : 'primary'} disabled={busy} onClick={() => void (isPaid ? switchTier('experienced_writers') : subscribe('experienced_writers'))}>
            {t('billing.chooseExperienced')}
          </Button>
        ) : null}
        {isPaid && !sub.cancelAtPeriodEnd ? (
          <Button variant="quiet" disabled={busy} onClick={() => setConfirmCancel(true)}>
            {t('billing.cancel')}
          </Button>
        ) : null}
      </div>

      {invoices.length > 0 ? (
        <>
          <h3 className="section-label">{t('billing.invoices')}</h3>
          <ul className="list">
            {invoices.map((inv) => (
              <li key={inv.id} className="list-row">
                <span className="list-row__body">
                  <span className="list-row__title">{new Date(inv.date).toLocaleDateString()}</span>
                  <span className="list-row__sub">{inv.amountEur.toFixed(2)} €</span>
                </span>
                {inv.downloadUrl ? (
                  <a href={inv.downloadUrl} target="_blank" rel="noreferrer">
                    {t('billing.downloadInvoice')}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <Dialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title={t('billing.cancelTitle')}
        description={t('billing.cancelBody')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmCancel(false)}>
              {t('common.cancel')}
            </Button>
            <Button disabled={busy} onClick={() => void onCancel()}>
              {t('billing.confirmCancel')}
            </Button>
          </>
        }
      />
    </section>
  );
}
