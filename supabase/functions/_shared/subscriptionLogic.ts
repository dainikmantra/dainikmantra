// Pure, side-effect-free subscription rules shared by the Razorpay Edge Functions.
// Kept free of Deno/Supabase imports so it can be unit-tested with Node
// (see supabase/functions/tests/subscriptionLogic.test.mjs).

export type SubscriptionStatus =
  | 'free'
  | 'pending'
  | 'trial'
  | 'active'
  | 'expired'
  | 'cancelled'
  | 'halted';

export type RazorpayEnvironment = 'test' | 'live';

/**
 * The configured mode must match the key type. Test mode never accepts a live key,
 * so real money can never move while the system believes it is in Test Mode.
 */
export function validateRazorpayMode(
  mode: string,
  keyId: string
): { ok: true; environment: RazorpayEnvironment } | { ok: false; reason: string } {
  if (mode === 'test') {
    return keyId.startsWith('rzp_test_')
      ? { ok: true, environment: 'test' }
      : { ok: false, reason: 'RAZORPAY_MODE=test requires an rzp_test_ key id.' };
  }
  if (mode === 'live') {
    return keyId.startsWith('rzp_live_')
      ? { ok: true, environment: 'live' }
      : { ok: false, reason: 'RAZORPAY_MODE=live requires an rzp_live_ key id.' };
  }
  return { ok: false, reason: `Unknown RAZORPAY_MODE "${mode}" (expected "test" or "live").` };
}

/**
 * A new Razorpay subscription may only be created when the user has no live
 * entitlement; otherwise a second checkout would overwrite a paying user's row.
 */
export function canStartNewSubscription(
  row: {
    subscription_status: string;
    trial_end_date?: string | null;
    subscription_end_date?: string | null;
  } | null,
  nowMs = Date.now()
): { ok: boolean; reason?: string } {
  if (!row) return { ok: true };
  const notExpired = (iso?: string | null) => {
    if (!iso) return true;
    const ms = Date.parse(iso);
    return !Number.isFinite(ms) || ms > nowMs;
  };
  if (row.subscription_status === 'active' && notExpired(row.subscription_end_date)) {
    return { ok: false, reason: 'Subscription already active.' };
  }
  if (row.subscription_status === 'trial' && notExpired(row.trial_end_date)) {
    return { ok: false, reason: 'Free trial already in progress.' };
  }
  return { ok: true };
}

/** The free trial is offered once per account; `trial_start_date` survives cancellation and expiry. */
export function isTrialAvailable(row: { trial_start_date?: string | null } | null): boolean {
  return !row?.trial_start_date;
}

/** True while Razorpay could still charge the user for this subscription. */
export function hasBillableSubscription(
  row: { subscription_status: string; razorpay_subscription_id?: string | null } | null
): boolean {
  if (!row?.razorpay_subscription_id) return false;
  return ['pending', 'trial', 'active', 'halted'].includes(row.subscription_status);
}

/**
 * Maps a Razorpay subscription webhook event to the next local status.
 * Returns null when the event must not change the status (unknown event, or an
 * out-of-order delivery that would wrongly downgrade the subscription).
 */
export function nextStatusForWebhookEvent(
  eventType: string,
  current: SubscriptionStatus | null
): SubscriptionStatus | null {
  switch (eventType) {
    case 'subscription.authenticated':
      // Late 'authenticated' after 'activated'/'cancelled' must not re-open a trial.
      return current === null || current === 'free' || current === 'pending' ? 'trial' : null;
    case 'subscription.activated':
    case 'subscription.charged':
      return current === 'cancelled' || current === 'expired' ? null : 'active';
    case 'subscription.resumed':
      return 'active';
    case 'subscription.halted':
      return 'halted';
    case 'subscription.cancelled':
      return 'cancelled';
    case 'subscription.completed':
      return 'expired';
    default:
      return null;
  }
}

/**
 * Webhook idempotency: decide what to do when an event id was already recorded.
 * Failed or stale-pending events are re-processed so a transient DB error does
 * not lose a payment event forever; in-flight events ask Razorpay to retry later.
 */
export function duplicateWebhookAction(
  existing: { processing_status: string; received_at: string } | null,
  nowMs = Date.now(),
  stalePendingMs = 5 * 60 * 1000
): 'skip' | 'reprocess' | 'retry_later' {
  if (!existing) return 'reprocess';
  if (existing.processing_status === 'processed' || existing.processing_status === 'ignored') {
    return 'skip';
  }
  if (existing.processing_status === 'failed') return 'reprocess';
  const receivedMs = Date.parse(existing.received_at);
  if (Number.isFinite(receivedMs) && nowMs - receivedMs > stalePendingMs) return 'reprocess';
  return 'retry_later';
}

/** Stable event id: prefer Razorpay's header; never fall back to a random value. */
export function resolveWebhookEventId(
  headerEventId: string | null,
  payload: {
    event?: string;
    created_at?: number;
    payload?: {
      subscription?: { entity?: { id?: string } };
      payment?: { entity?: { id?: string } };
      refund?: { entity?: { id?: string } };
    };
  }
): string | null {
  if (headerEventId) return headerEventId;
  const entityId =
    payload.payload?.payment?.entity?.id ??
    payload.payload?.refund?.entity?.id ??
    payload.payload?.subscription?.entity?.id;
  if (!payload.event || !entityId || !payload.created_at) return null;
  return `${payload.event}:${entityId}:${payload.created_at}`;
}

/** Rejects cross-environment webhook mutations (test webhook cannot touch live subscription). */
export function validateWebhookEnvironment(
  configuredMode: string,
  subscriptionEnv?: string | null
): boolean {
  if (configuredMode !== 'test' && configuredMode !== 'live') return false;
  if (!subscriptionEnv) return true;
  return configuredMode === subscriptionEnv;
}

/** Ensures refund.processed webhooks only mark the ₹1 INR authorization refund as processed. */
export function isEligibleAuthRefundWebhook(
  refund?: { id?: string; amount?: number; currency?: string } | null
): boolean {
  if (!refund?.id) return false;
  if (typeof refund.amount === 'number' && refund.amount !== 100) return false;
  if (refund.currency && refund.currency !== 'INR') return false;
  return true;
}

/** Validates verified Send SMS Hook payloads before invoking MSG91. */
export function validateSmsHookPayload(
  verified?: { user?: { phone?: unknown }; sms?: { otp?: unknown } } | null
): { ok: true; mobileNo: string; otp: string } | { ok: false; reason: string } {
  // Supabase Auth stores numbers without the leading '+', so accept both forms.
  const phone =
    typeof verified?.user?.phone === 'string' ? verified.user.phone.trim().replace(/^\+/, '') : '';
  const otp = typeof verified?.sms?.otp === 'string' ? verified.sms.otp.trim() : '';
  if (!/^[1-9]\d{7,14}$/.test(phone)) {
    return { ok: false, reason: 'Invalid destination phone number.' };
  }
  if (!/^\d{4,8}$/.test(otp)) {
    return { ok: false, reason: 'Invalid OTP payload.' };
  }
  return { ok: true, mobileNo: phone, otp };
}
