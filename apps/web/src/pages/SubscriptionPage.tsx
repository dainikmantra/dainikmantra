import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { FEATURES, formatSubscriptionStatus, getIstDateContext, type AppLanguage } from '@dainikmantra/shared';
import { useAppState } from '../context/AppStateContext';
import { useTranslation } from '../i18n';
import {
  cancelMySubscription,
  fetchMySubscription,
  hasPremium,
  startSubscriptionCheckout,
  type WebSubscription,
} from '../services/paymentService';

function formatIstDate(iso: string | null | undefined, language: AppLanguage): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const ctx = getIstDateContext(d);
  return language === 'en' ? ctx.formattedDateEnglish : ctx.formattedDateHindi;
}

type Feedback = { variant: 'success' | 'warning' | 'error'; message: string } | null;

/** Subscription page. Mirrors the Android app's subscription screen. */
export function SubscriptionPage() {
  const { language, t } = useTranslation();
  const { user } = useAppState();
  const [subscription, setSubscription] = useState<WebSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const res = await fetchMySubscription(user.id);
    setSubscription(res.subscription);
    if (res.error) setFeedback({ variant: 'warning', message: res.error });
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const status = subscription?.status ?? 'free';
  const premium = hasPremium(subscription);

  const firstDebitDate = useMemo(() => {
    if (subscription?.nextBillingDate) return formatIstDate(subscription.nextBillingDate, language);
    return formatIstDate(new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), language);
  }, [language, subscription?.nextBillingDate]);

  const refundLabel = (value?: string): string => {
    switch (value) {
      case 'processed':
        return t('subRefundProcessed');
      case 'initiated':
        return t('subRefundInitiated');
      case 'pending':
        return t('subRefundPending');
      case 'failed':
        return t('subRefundFailed');
      default:
        return t('subRefundNotApplicable');
    }
  };

  const handleSubscribe = async () => {
    setFeedback(null);
    setBusy(true);
    const res = await startSubscriptionCheckout({
      fullName: user?.fullName,
      email: user?.email || undefined,
      phoneNumber: user?.phoneNumber,
      language,
    });
    setBusy(false);
    setFeedback({ variant: res.ok ? 'success' : res.dismissed || res.notConfigured ? 'warning' : 'error', message: res.message });
    if (res.ok) await refresh();
  };

  const handleCancel = async () => {
    const confirmText =
      language === 'en'
        ? 'Cancel your subscription? Premium access ends at the end of the current period.'
        : 'क्या आप सदस्यता रद्द करना चाहते हैं? प्रीमियम सुविधा वर्तमान अवधि के अंत में समाप्त हो जाएगी।';
    if (!window.confirm(confirmText)) return;
    setFeedback(null);
    setBusy(true);
    const res = await cancelMySubscription(language);
    setBusy(false);
    setFeedback({ variant: res.ok ? 'success' : 'warning', message: res.message });
    if (res.ok) await refresh();
  };

  if (!FEATURES.paidSubscriptions) {
    return (
      <div className="container" style={{ maxWidth: 640 }}>
        <div className="app-stack">
          <section className="app-card-highlight" style={{ textAlign: 'center' }}>
            <h1 className="app-title">{t('subHeadline')}</h1>
            <p className="app-muted font-hindi" style={{ marginTop: 8 }}>
              {language === 'en'
                ? 'DainikMantra is completely free right now. Enjoy every feature without a subscription.'
                : 'DainikMantra अभी पूरी तरह निःशुल्क है। सभी सुविधाओं का बिना सदस्यता आनंद लें।'}
            </p>
            <Link to="/" className="btn btn-primary" style={{ marginTop: 14 }}>
              <Home size={18} /> {t('paywallBackHome')}
            </Link>
          </section>
        </div>
      </div>
    );
  }

  const noticeStyle = (variant: NonNullable<Feedback>['variant']) => ({
    marginTop: 12,
    padding: '10px 14px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.92rem',
    backgroundColor: variant === 'success' ? '#E8F5E9' : variant === 'error' ? '#FDECEA' : '#FFF3E0',
    border: `1px solid ${variant === 'success' ? '#2E7D32' : variant === 'error' ? 'var(--color-error)' : 'var(--color-accent)'}`,
    color: variant === 'success' ? '#1B5E20' : variant === 'error' ? 'var(--color-error)' : 'var(--color-secondary)',
  });

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="app-stack" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <section className="app-card-highlight">
          <div style={{ textAlign: 'center' }}>
            <img src="/images/icon-192.png" alt="" width={64} height={64} style={{ marginInline: 'auto', borderRadius: 14 }} />
            <span className="badge" style={{ marginTop: 8 }}>
              {subscription?.environment === 'test' && status !== 'free' ? 'TEST • ' : ''}
              {formatSubscriptionStatus(status, language)}
            </span>
            <h1 className="app-title" style={{ marginTop: 10, fontSize: 21 }}>
              {t('subHeadline')}
            </h1>
            <p className="font-hindi" style={{ margin: '6px 0 0', fontWeight: 700, color: 'var(--color-primary)' }}>
              {t('subTrialLine')}
            </p>
            <p className="app-muted font-hindi" style={{ marginTop: 4 }}>
              {t('subCancelAnytime')}
            </p>
          </div>

          {status === 'pending' && <div className="notice-box" style={{ marginTop: 12 }}>{t('subPendingNotice')}</div>}
          {status === 'halted' && <div className="notice-box" style={{ marginTop: 12 }}>{t('subHaltedNotice')}</div>}

          <div className="notice-box font-hindi" style={{ marginTop: 14 }}>
            <strong>{t('subTermsTitle')}</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              <li>{t('subTermPurpose')}</li>
              <li>{t('subTermRefund')}</li>
              <li>{t('subTermTrial')}</li>
              <li>{t('subTermFirstBilling', { date: firstDebitDate })}</li>
              <li>{t('subTermCancellation')}</li>
            </ul>
          </div>

          {feedback && (
            <div role="alert" style={noticeStyle(feedback.variant)}>
              {feedback.message}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
            {!premium ? (
              <button type="button" className="btn btn-primary" onClick={() => void handleSubscribe()} disabled={busy || loading}>
                {busy ? <Loader2 size={18} /> : <ShieldCheck size={18} />}
                {t('subPayTrialBtn')}
              </button>
            ) : (
              <>
                <div role="status" style={noticeStyle('success')}>
                  {t('subActiveNotice', { status: formatSubscriptionStatus(status, language) })}
                </div>
                <Link to="/" className="btn btn-primary">
                  <Home size={18} /> {t('paywallBackHome')}
                </Link>
                {!subscription?.cancelAtCycleEnd && (
                  <button type="button" className="btn btn-outline" onClick={() => void handleCancel()} disabled={busy}>
                    {t('subCancelBtn')}
                  </button>
                )}
              </>
            )}
          </div>
        </section>

        {subscription && (
          <section className="app-card">
            <div className="app-row">
              <h2 className="app-title">{t('subDetailsTitle')}</h2>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => void refresh()} disabled={loading}>
                <RefreshCw size={15} /> {t('subRefreshBtn')}
              </button>
            </div>
            <div className="app-body font-hindi" style={{ marginTop: 10, display: 'grid', gap: 6 }}>
              <div><strong>{t('subPlanLabel')}</strong> {t('subPlanName')}</div>
              <div><strong>{t('subStatusLabel')}</strong> {formatSubscriptionStatus(status, language)}</div>
              <div><strong>{t('subTrialEndLabel')}</strong> {formatIstDate(subscription.trialEndDate, language)}</div>
              <div><strong>{t('subNextBillingLabel')}</strong> {formatIstDate(subscription.nextBillingDate, language)}</div>
              <div><strong>{t('subRefundLabel')}</strong> {refundLabel(subscription.authRefundStatus)}</div>
              {subscription.authRefundError && (
                <div style={{ fontSize: '0.85rem', color: 'var(--color-error)' }}>{subscription.authRefundError}</div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
