// Supabase Edge Function Scaffold: Verify Razorpay Signature, Grant 2-Day Trial & Trigger Safe ₹1 Refund
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  AUTH_AUTHORIZATION_AMOUNT_PAISE,
  isEligibleOneRupeeAuthPayment,
  mapRazorpayRefundStatus,
  verifyRazorpayPaymentSignature,
} from '../_shared/razorpay.ts';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
  const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';

  if (!razorpayKeyId || !razorpayKeySecret) {
    return Response.json({ error: 'Razorpay credentials not configured' }, { status: 503 });
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData } = await userClient.auth.getUser();
  if (!userData.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const paymentId = String(body.razorpay_payment_id ?? '');
  const subscriptionId = String(body.razorpay_subscription_id ?? '');
  const signature = String(body.razorpay_signature ?? '');

  if (!paymentId || !subscriptionId || !signature) {
    return Response.json({ error: 'Missing Razorpay verification payload' }, { status: 400 });
  }

  const signatureOk = await verifyRazorpayPaymentSignature({
    paymentId,
    subscriptionId,
    signature,
    keySecret: razorpayKeySecret,
  });
  if (!signatureOk) {
    return Response.json({ error: 'Invalid payment signature' }, { status: 400 });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: subRow } = await adminClient
    .from('subscriptions')
    .select('*')
    .eq('user_id', userData.user.id)
    .eq('razorpay_subscription_id', subscriptionId)
    .maybeSingle();

  if (!subRow) {
    return Response.json({ error: 'Subscription does not belong to user' }, { status: 403 });
  }

  const authBasic = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);
  const [rzpSubRes, rzpPayRes] = await Promise.all([
    fetch(`https://api.razorpay.com/v1/subscriptions/${subscriptionId}`, {
      headers: { Authorization: `Basic ${authBasic}` },
    }),
    fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Basic ${authBasic}` },
    }),
  ]);
  const rzpSub = await rzpSubRes.json();
  const rzpPay = await rzpPayRes.json();

  if (!rzpSubRes.ok || !rzpPayRes.ok) {
    return Response.json({ error: 'Failed to verify subscription with Razorpay' }, { status: 502 });
  }

  if (rzpSub.status !== 'authenticated' && rzpSub.status !== 'active') {
    return Response.json(
      { error: `Mandate not authenticated yet (status=${rzpSub.status ?? 'unknown'})` },
      { status: 409 }
    );
  }

  const nowIso = new Date().toISOString();
  const trialEndIso = rzpSub.start_at
    ? new Date(rzpSub.start_at * 1000).toISOString()
    : new Date(Date.now() + 48 * 3600 * 1000).toISOString();

  // Grant trial status strictly after server-side Razorpay confirmation
  await adminClient
    .from('subscriptions')
    .update({
      subscription_status: rzpSub.status === 'active' ? 'active' : 'trial',
      trial_start_date: subRow.trial_start_date ?? nowIso,
      trial_end_date: trialEndIso,
      next_billing_date: trialEndIso,
      auth_payment_id: paymentId,
      payment_reference: paymentId,
      mandate_id: rzpPay.token_id ?? subRow.mandate_id,
    })
    .eq('id', subRow.id);

  // Trigger Option B ₹1 refund ONLY if payment strictly matches ₹1 auth guard and not already refunded
  const guard = isEligibleOneRupeeAuthPayment(rzpPay, Number(rzpSub.paid_count ?? 0));
  if (guard.ok && !subRow.auth_refund_id && subRow.auth_refund_status !== 'processed') {
    const refundRes = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}/refund`, {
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
    });
    const refundJson = await refundRes.json();
    if (refundRes.ok && refundJson.id) {
      const mappedStatus = mapRazorpayRefundStatus(refundJson.status);
      await adminClient
        .from('subscriptions')
        .update({
          auth_refund_id: refundJson.id,
          auth_refund_amount_paise: refundJson.amount ?? AUTH_AUTHORIZATION_AMOUNT_PAISE,
          auth_refund_status: mappedStatus,
          auth_refunded_at: mappedStatus === 'processed' ? new Date().toISOString() : null,
          auth_refund_error: null,
        })
        .eq('id', subRow.id);
    } else {
      await adminClient
        .from('subscriptions')
        .update({
          auth_refund_status: 'failed',
          auth_refund_error: refundJson?.error?.description ?? 'Razorpay refund initiation failed',
        })
        .eq('id', subRow.id);
    }
  } else if (!guard.ok && !subRow.auth_refund_id) {
    await adminClient
      .from('subscriptions')
      .update({
        auth_refund_status: 'failed',
        auth_refund_error: guard.reason ?? 'Refund safety guard rejected payment',
      })
      .eq('id', subRow.id);
  }

  const { data: updated } = await adminClient
    .from('subscriptions')
    .select('*')
    .eq('id', subRow.id)
    .single();

  return Response.json({ subscription: updated });
});
