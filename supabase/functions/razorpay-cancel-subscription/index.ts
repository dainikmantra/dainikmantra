// Edge Function: cancel the caller's Razorpay subscription.
// Uses cancel_at_cycle_end:false during the 'authenticated' (trial) state per Razorpay API rules.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { extractBearerToken, json, mustSucceed, preflight, readJsonBody } from '../_shared/http.ts';

const CANCELLABLE = new Set(['pending', 'trial', 'active', 'halted']);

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

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  try {
    const { data: subRow } = mustSucceed(
      await adminClient.from('subscriptions').select('*').eq('user_id', userData.user.id).maybeSingle(),
      'load subscription'
    );

    if (!subRow?.razorpay_subscription_id) {
      return json({ error: 'No Razorpay subscription found' }, 404);
    }
    if (!CANCELLABLE.has(subRow.subscription_status) || subRow.cancel_at_cycle_end) {
      return json({ error: 'Subscription is not in a cancellable state' }, 409);
    }

    const body = (await readJsonBody(req)) ?? {};
    const isInTrial = subRow.subscription_status === 'trial' || subRow.subscription_status === 'pending';
    // Razorpay rejects cancel_at_cycle_end=true while the subscription is 'authenticated' (trial).
    const cancelAtCycleEnd = isInTrial ? false : Boolean(body.cancelAtCycleEnd ?? true);

    const authBasic = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);
    const rzpRes = await fetch(
      `https://api.razorpay.com/v1/subscriptions/${encodeURIComponent(subRow.razorpay_subscription_id)}/cancel`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authBasic}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cancel_at_cycle_end: cancelAtCycleEnd }),
      }
    );
    const rzpJson = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok) {
      console.error('razorpay-cancel-subscription: Razorpay cancel failed', rzpRes.status, rzpJson?.error?.code);
      return json({ error: 'Unable to cancel subscription with payment provider' }, 502);
    }

    const { data: updated } = mustSucceed(
      await adminClient
        .from('subscriptions')
        .update({
          subscription_status: cancelAtCycleEnd ? subRow.subscription_status : 'cancelled',
          cancel_at_cycle_end: cancelAtCycleEnd,
          cancelled_at: new Date().toISOString(),
          cancellation_reason: 'user_requested',
        })
        .eq('id', subRow.id)
        .select('*')
        .single(),
      'record cancellation'
    );

    return json({ subscription: updated });
  } catch (err) {
    console.error('razorpay-cancel-subscription failed', err instanceof Error ? err.message : err);
    return json({ error: 'Cancellation failed. Please try again.' }, 500);
  }
});
