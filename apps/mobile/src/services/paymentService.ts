import { translateActive } from '@dainikmantra/shared';
import type { SubscriptionRecord } from '@dainikmantra/shared';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface PaymentActionResult {
  ok: boolean;
  razorpayNotConnected?: boolean;
  message: string;
  subscription?: SubscriptionRecord;
}

/**
 * PaymentService prepares the future Razorpay Subscriptions (Test Mode) flow via
 * Supabase Edge Functions (`razorpay-create-subscription`, `razorpay-verify-payment`,
 * `razorpay-cancel-subscription`).
 *
 * IMPORTANT: Razorpay is intentionally NOT connected yet. Live/real payments and
 * real refunds will remain disabled until Razorpay Test Mode keys and Edge Functions
 * are configured and explicitly approved.
 */
export async function initiateOneRupeeMandateTrial(): Promise<PaymentActionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      razorpayNotConnected: true,
      message: translateActive('paymentServiceNotConnected'),
    };
  }

  return {
    ok: false,
    razorpayNotConnected: true,
    message: translateActive('paymentMandateNotConnected'),
  };
}

export async function cancelUserSubscription(): Promise<PaymentActionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      razorpayNotConnected: true,
      message: translateActive('paymentBackendNotConnected'),
    };
  }

  return {
    ok: false,
    razorpayNotConnected: true,
    message: translateActive('paymentCancelNotConnected'),
  };
}
