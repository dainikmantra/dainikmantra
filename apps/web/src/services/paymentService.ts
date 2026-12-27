import { BRAND, getActiveLanguage, translate } from '@dainikmantra/shared';
import type { AppLanguage, AuthRefundStatus, Database, SubscriptionStatus } from '@dainikmantra/shared';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

/**
 * Website payments through Razorpay Subscriptions.
 *
 * The browser never sees a secret: the subscription is created, verified and cancelled by the
 * Supabase Edge Functions `razorpay-create-subscription`, `razorpay-verify-payment` and
 * `razorpay-cancel-subscription`. The browser only opens Razorpay Checkout with the public key
 * id and the subscription id those functions return.
 */

type SubscriptionRow = Database['public']['Tables']['subscriptions']['Row'];

export interface WebSubscription {
  status: SubscriptionStatus;
  trialEndDate: string | null;
  nextBillingDate: string | null;
  subscriptionEndDate: string | null;
  authRefundStatus: AuthRefundStatus;
  authRefundError: string | null;
  cancelAtCycleEnd: boolean;
  environment: 'test' | 'live';
}

export interface PaymentResult {
  ok: boolean;
  message: string;
  /** True when the user closed the checkout window without paying. */
  dismissed?: boolean;
  /** True when the server has no Razorpay keys yet. */
  notConfigured?: boolean;
}

interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', handler: (resp: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
let scriptPromise: Promise<boolean> | null = null;

function loadCheckoutScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = CHECKOUT_SCRIPT;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

function mapRow(row: SubscriptionRow): WebSubscription {
  return {
    status: row.subscription_status as SubscriptionStatus,
    trialEndDate: row.trial_end_date,
    nextBillingDate: row.next_billing_date,
    subscriptionEndDate: row.subscription_end_date,
    authRefundStatus: row.auth_refund_status as AuthRefundStatus,
    authRefundError: row.auth_refund_error,
    cancelAtCycleEnd: row.cancel_at_cycle_end,
    environment: row.environment === 'live' ? 'live' : 'test',
  };
}

/** Reads the signed-in user's own subscription row (read-only for clients under RLS). */
export async function fetchMySubscription(userId: string): Promise<{ subscription: WebSubscription | null; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { subscription: null, error: translate(getActiveLanguage(), 'subscriptionBackendUnreachable') };
  }
  const { data, error } = await supabase.from('subscriptions').select('*').eq('user_id', userId).maybeSingle();
  if (error) return { subscription: null, error: translate(getActiveLanguage(), 'subscriptionStatusFailed') };
  return { subscription: data ? mapRow(data) : null, error: null };
}

/** Premium access: a running trial or an active paid subscription. */
export function hasPremium(subscription: WebSubscription | null): boolean {
  return Boolean(subscription && ['trial', 'active'].includes(subscription.status));
}

async function functionError(error: unknown): Promise<{ status: number; message: string }> {
  const ctx = (error as { context?: Response } | null)?.context;
  if (ctx && typeof ctx.status === 'number') {
    const body = (await ctx.json().catch(() => null)) as { error?: string } | null;
    return { status: ctx.status, message: body?.error ?? '' };
  }
  return { status: 0, message: '' };
}

export async function startSubscriptionCheckout(params: {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  language?: AppLanguage;
}): Promise<PaymentResult> {
  const language = params.language ?? getActiveLanguage();
  const isEn = language === 'en';
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, notConfigured: true, message: translate(language, 'paymentServiceNotConnected') };
  }

  const created = await supabase.functions.invoke('razorpay-create-subscription', { body: {} });
  if (created.error || !created.data?.subscriptionId) {
    const { status, message } = await functionError(created.error);
    if (status === 503 || status === 404) {
      return { ok: false, notConfigured: true, message: translate(language, 'paymentServiceNotConnected') };
    }
    if (status === 409) {
      return { ok: false, message: message || (isEn ? 'You already have a subscription.' : 'आपकी सदस्यता पहले से मौजूद है।') };
    }
    return {
      ok: false,
      message: isEn ? 'Could not start the payment. Please try again.' : 'भुगतान शुरू नहीं हो सका। कृपया पुनः प्रयास करें।',
    };
  }

  const loaded = await loadCheckoutScript();
  if (!loaded || !window.Razorpay) {
    return {
      ok: false,
      message: isEn
        ? 'The payment window could not load. Please check your internet connection and try again.'
        : 'भुगतान विंडो लोड नहीं हो सकी। कृपया इंटरनेट जांचकर पुनः प्रयास करें।',
    };
  }

  const { subscriptionId, razorpayKeyId } = created.data as { subscriptionId: string; razorpayKeyId: string };
  const RazorpayCheckout = window.Razorpay;
  const contact = params.phoneNumber?.replace(/\D/g, '').slice(-10);

  return new Promise<PaymentResult>((resolve) => {
    const checkout = new RazorpayCheckout({
      key: razorpayKeyId,
      subscription_id: subscriptionId,
      name: 'DainikMantra',
      description: translate(language, 'subPlanName'),
      image: `${window.location.origin}/images/icon-192.png`,
      prefill: {
        name: params.fullName ?? '',
        email: params.email ?? '',
        contact: contact ? `+91${contact}` : '',
      },
      theme: { color: BRAND.colors.primary },
      modal: {
        ondismiss: () =>
          resolve({
            ok: false,
            dismissed: true,
            message: isEn ? 'Payment was cancelled. No money has been charged.' : 'भुगतान रद्द किया गया। कोई राशि नहीं कटी।',
          }),
      },
      handler: async (resp: RazorpaySuccess) => {
        const verified = await supabase!.functions.invoke('razorpay-verify-payment', {
          body: {
            razorpay_payment_id: resp.razorpay_payment_id,
            razorpay_subscription_id: resp.razorpay_subscription_id,
            razorpay_signature: resp.razorpay_signature,
          },
        });
        if (verified.error) {
          const { status } = await functionError(verified.error);
          resolve({
            ok: false,
            message:
              status === 409
                ? isEn
                  ? 'Your payment is being confirmed. Please refresh in a minute.'
                  : 'आपका भुगतान पुष्टि की प्रक्रिया में है। कृपया एक मिनट बाद रीफ़्रेश करें।'
                : isEn
                  ? 'Payment received but verification is pending. Your money is safe; please refresh shortly.'
                  : 'भुगतान मिल गया है, पर पुष्टि बाकी है। आपकी राशि सुरक्षित है; कृपया थोड़ी देर बाद रीफ़्रेश करें।',
          });
          return;
        }
        resolve({
          ok: true,
          message: isEn ? 'Subscription started. Thank you!' : 'सदस्यता शुरू हो गई। धन्यवाद!',
        });
      },
    });
    checkout.on('payment.failed', (resp) => {
      resolve({
        ok: false,
        message:
          resp.error?.description ||
          (isEn ? 'The payment failed. No money has been charged.' : 'भुगतान विफल रहा। कोई राशि नहीं कटी।'),
      });
    });
    checkout.open();
  });
}

export async function cancelMySubscription(language: AppLanguage = getActiveLanguage()): Promise<PaymentResult> {
  const isEn = language === 'en';
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, notConfigured: true, message: translate(language, 'paymentBackendNotConnected') };
  }
  const res = await supabase.functions.invoke('razorpay-cancel-subscription', { body: { cancelAtCycleEnd: true } });
  if (res.error) {
    const { status } = await functionError(res.error);
    if (status === 503 || status === 404) {
      return { ok: false, notConfigured: true, message: translate(language, 'paymentCancelNotConnected') };
    }
    return {
      ok: false,
      message: isEn ? 'Could not cancel the subscription. Please try again.' : 'सदस्यता रद्द नहीं हो सकी। कृपया पुनः प्रयास करें।',
    };
  }
  return {
    ok: true,
    message: isEn
      ? 'Your subscription has been cancelled. No further payments will be taken.'
      : 'आपकी सदस्यता रद्द कर दी गई है। आगे कोई भुगतान नहीं कटेगा।',
  };
}
