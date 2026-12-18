// Shared Razorpay signature verification & Option B ₹1 refund safety helpers (Deno Edge Functions)
export const AUTH_AUTHORIZATION_AMOUNT_PAISE = 100; // ₹1.00
export const MONTHLY_SUBSCRIPTION_PAISE = 99900; // ₹999.00
export const TWO_DAY_TRIAL_SECONDS = 48 * 60 * 60;

export async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyRazorpayPaymentSignature(params: {
  paymentId: string;
  subscriptionId: string;
  signature: string;
  keySecret: string;
}): Promise<boolean> {
  const expected = await hmacSha256Hex(
    params.keySecret,
    `${params.paymentId}|${params.subscriptionId}`
  );
  return timingSafeEqualHex(expected, params.signature);
}

export async function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string;
  webhookSecret: string;
}): Promise<boolean> {
  const expected = await hmacSha256Hex(params.webhookSecret, params.rawBody);
  return timingSafeEqualHex(expected, params.signature);
}

export function isEligibleOneRupeeAuthPayment(payment: {
  id?: string;
  amount?: number;
  currency?: string;
  status?: string;
  refund_status?: string | null;
}, paidCycleCount: number): { ok: boolean; reason?: string } {
  if (!payment.id) return { ok: false, reason: 'Missing Razorpay payment ID' };
  if (payment.status !== 'captured') {
    return { ok: false, reason: `Payment not captured (status=${payment.status ?? 'unknown'})` };
  }
  if (payment.currency !== 'INR') {
    return { ok: false, reason: `Unexpected currency (${payment.currency ?? 'unknown'})` };
  }
  if (payment.amount !== AUTH_AUTHORIZATION_AMOUNT_PAISE) {
    return {
      ok: false,
      reason: `Refusing refund: payment amount ${payment.amount} paise !== 100 paise authorization`,
    };
  }
  if (paidCycleCount > 0) {
    return {
      ok: false,
      reason: `Refusing refund: paid_count=${paidCycleCount} indicates recurring cycle already started`,
    };
  }
  if (payment.refund_status === 'full') {
    return { ok: false, reason: 'Payment already fully refunded' };
  }
  return { ok: true };
}

export function mapRazorpayRefundStatus(
  status?: string | null
): 'initiated' | 'processed' | 'failed' {
  if (status === 'processed') return 'processed';
  if (status === 'failed') return 'failed';
  return 'initiated';
}
