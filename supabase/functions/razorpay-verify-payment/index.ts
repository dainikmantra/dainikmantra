// Edge Function: verify Razorpay checkout signature server-side, confirm the mandate with
// Razorpay, grant the 2-day trial, and trigger the guarded ₹1 authorization refund.
// The client's "payment success" callback is never trusted on its own.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  AUTH_AUTHORIZATION_AMOUNT_PAISE,
  isEligibleOneRupeeAuthPayment,
  mapRazorpayRefundStatus,
  verifyRazorpayPaymentSignature,
} from '../_shared/razorpay.ts';
import { extractBearerToken, json, mustSucceed, preflight, readJsonBody, sanitizeServerError } from '../_shared/http.ts';

Deno.serve(async (req: Request) => {
  const early = preflight(req);
  if (early) return early;

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
  const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';

  if (!razorpayKeyId || !razorpayKeySecret) {
    return json({ error: 'Razorpay credentials not configured' }, 503);
  }

  const bearer = extractBearerToken(req);
  if (!bearer) {
    return json({ error: 'Unauthorized' }, 401);
  }
  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${bearer}` } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) {
    return json({ error: 'Unauthorized' }, 401);
  }

  const body = await readJsonBody(req);
  if (!body) return json({ error: 'Invalid JSON body' }, 400);
  const paymentId = String(body.razorpay_payment_id ?? '');
  const subscriptionId = String(body.razorpay_subscription_id ?? '');
  const signature = String(body.razorpay_signature ?? '');

  if (!paymentId || !subscriptionId || !signature) {
    return json({ error: 'Missing Razorpay verification payload' }, 400);
  }

  const signatureOk = await verifyRazorpayPaymentSignature({
    paymentId,
    subscriptionId,
    signature,
    keySecret: razorpayKeySecret,
  });
  if (!signatureOk) {
    return json({ error: 'Invalid payment signature' }, 400);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  try {
    const { data: subRow } = mustSucceed(
      await adminClient
        .from('subscriptions')
        .select('*')
        .eq('user_id', userData.user.id)
        .eq('razorpay_subscription_id', subscriptionId)
        .maybeSingle(),
      'load subscription'
    );

    if (!subRow) {
      return json({ error: 'Subscription does not belong to user' }, 403);
    }

    const authBasic = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);
    const [rzpSubRes, rzpPayRes] = await Promise.all([
      fetch(`https://api.razorpay.com/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, {
        headers: { Authorization: `Basic ${authBasic}` },
      }),
      fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
        headers: { Authorization: `Basic ${authBasic}` },
      }),
    ]);
    const rzpSub = await rzpSubRes.json().catch(() => ({}));
    const rzpPay = await rzpPayRes.json().catch(() => ({}));

    if (!rzpSubRes.ok || !rzpPayRes.ok) {
      return json({ error: 'Failed to verify subscription with Razorpay' }, 502);
    }

    if (rzpSub.status !== 'authenticated' && rzpSub.status !== 'active') {
      return json({ error: 'Mandate not authenticated yet' }, 409);
    }
    if (rzpSub.notes?.user_id && rzpSub.notes.user_id !== userData.user.id) {
      return json({ error: 'Subscription ownership mismatch' }, 403);
    }
    const configuredPlanId = Deno.env.get('RAZORPAY_PLAN_ID') ?? '';
    if (configuredPlanId && rzpSub.plan_id && rzpSub.plan_id !== configuredPlanId) {
      return json({ error: 'Subscription plan mismatch' }, 409);
    }
    if (
      (rzpPay.status !== 'captured' && rzpPay.status !== 'authorized') ||
      (rzpPay.currency && rzpPay.currency !== 'INR')
    ) {
      return json({ error: 'Authorization payment is not in a valid state' }, 409);
    }

    // A checkout without a trial has no ₹1 authorization. Access starts only once Razorpay has
    // charged the first month and marked the subscription active.
    if (subRow.auth_amount_paise === null) {
      if (rzpSub.status !== 'active') {
        return json({ error: 'First payment is still being confirmed' }, 409);
      }
      const { data: activated } = mustSucceed(
        await adminClient
          .from('subscriptions')
          .update({
            subscription_status: 'active',
            subscription_start_date: rzpSub.current_start
              ? new Date(rzpSub.current_start * 1000).toISOString()
              : new Date().toISOString(),
            subscription_end_date: rzpSub.current_end
              ? new Date(rzpSub.current_end * 1000).toISOString()
              : null,
            next_billing_date: rzpSub.charge_at
              ? new Date(rzpSub.charge_at * 1000).toISOString()
              : null,
            payment_reference: paymentId,
            razorpay_customer_id: rzpSub.customer_id ?? subRow.razorpay_customer_id,
            mandate_id: rzpPay.token_id ?? subRow.mandate_id,
          })
          .eq('id', subRow.id)
          .select('*')
          .single(),
        'activate subscription without trial'
      );
      return json({ subscription: activated });
    }

    const nowIso = new Date().toISOString();
    const trialEndIso = rzpSub.start_at
      ? new Date(rzpSub.start_at * 1000).toISOString()
      : new Date(Date.now() + 48 * 3600 * 1000).toISOString();

    // Grant access strictly after server-side Razorpay confirmation. Never downgrade an
    // already active row back to trial on a repeated verify call.
    const nextStatus =
      rzpSub.status === 'active' || subRow.subscription_status === 'active' ? 'active' : 'trial';
    mustSucceed(
      await adminClient
        .from('subscriptions')
        .update({
          subscription_status: nextStatus,
          trial_start_date: subRow.trial_start_date ?? nowIso,
          trial_end_date: trialEndIso,
          next_billing_date: trialEndIso,
          auth_payment_id: paymentId,
          payment_reference: paymentId,
          razorpay_customer_id: rzpSub.customer_id ?? subRow.razorpay_customer_id,
          mandate_id: rzpPay.token_id ?? subRow.mandate_id,
        })
        .eq('id', subRow.id),
      'grant trial'
    );

    // Option B ₹1 refund ONLY if the payment strictly matches the ₹1 auth guard and was not refunded.
    const guard = isEligibleOneRupeeAuthPayment(rzpPay, Number(rzpSub.paid_count ?? 0));
    if (guard.ok && !subRow.auth_refund_id && subRow.auth_refund_status !== 'processed') {
      const refundRes = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authBasic}`,
            'Content-Type': 'application/json',
            'X-Refund-Idempotency': `auth-refund-${subscriptionId}-${paymentId}`.slice(0, 60),
          },
          body: JSON.stringify({
            amount: AUTH_AUTHORIZATION_AMOUNT_PAISE,
            speed: 'normal',
            receipt: `dm_auth_${subscriptionId}`.slice(0, 40),
          }),
        }
      );
      const refundJson = await refundRes.json().catch(() => ({}));
      if (refundRes.ok && refundJson.id) {
        const mappedStatus = mapRazorpayRefundStatus(refundJson.status);
        mustSucceed(
          await adminClient
            .from('subscriptions')
            .update({
              auth_refund_id: refundJson.id,
              auth_refund_amount_paise: refundJson.amount ?? AUTH_AUTHORIZATION_AMOUNT_PAISE,
              auth_refund_status: mappedStatus,
              auth_refunded_at: mappedStatus === 'processed' ? new Date().toISOString() : null,
              auth_refund_error: null,
            })
            .eq('id', subRow.id),
          'record refund'
        );
      } else {
        mustSucceed(
          await adminClient
            .from('subscriptions')
            .update({
              auth_refund_status: 'failed',
              auth_refund_error: sanitizeServerError(
                refundJson?.error?.description,
                'Razorpay refund initiation failed'
              ),
            })
            .eq('id', subRow.id),
          'record refund failure'
        );
      }
    } else if (!guard.ok && !subRow.auth_refund_id) {
      mustSucceed(
        await adminClient
          .from('subscriptions')
          .update({
            auth_refund_status: 'failed',
            auth_refund_error: guard.reason ?? 'Refund safety guard rejected payment',
          })
          .eq('id', subRow.id),
        'record refund guard rejection'
      );
    }

    const { data: updated } = mustSucceed(
      await adminClient.from('subscriptions').select('*').eq('id', subRow.id).single(),
      'reload subscription'
    );

    return json({ subscription: updated });
  } catch (err) {
    console.error('razorpay-verify-payment failed', err instanceof Error ? err.message : err);
    return json({ error: 'Payment verification failed. Your payment is safe; please retry.' }, 500);
  }
});
