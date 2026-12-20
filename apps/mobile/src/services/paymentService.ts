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
      message:
        'भुगतान सेवा अभी कनेक्टेड नहीं है। "अभी स्किप करें" चुनें या डेवलपमेंट सिमुलेशन मोड में परीक्षण करें।',
    };
  }

  return {
    ok: false,
    razorpayNotConnected: true,
    message:
      'Razorpay टेस्ट मोड अभी कनेक्टेड नहीं है — ₹1 UPI AutoPay मैंडेट और वास्तविक भुगतान अभी निष्क्रिय हैं। परीक्षण के लिए कृपया डेवलपमेंट सिमुलेशन या "अभी स्किप करें" का उपयोग करें।',
  };
}

export async function cancelUserSubscription(): Promise<PaymentActionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      razorpayNotConnected: true,
      message: 'Razorpay बैकएंड अभी कनेक्टेड नहीं है।',
    };
  }

  return {
    ok: false,
    razorpayNotConnected: true,
    message:
      'Razorpay टेस्ट मोड अभी कनेक्टेड नहीं है। डेवलपमेंट सिमुलेशन में सदस्यता रद्दीकरण का परीक्षण प्रोफ़ाइल/सदस्यता स्क्रीन से किया जा सकता है।',
  };
}
