// Edge Function: Razorpay Subscription Creation (Test Mode guarded).
// Deploy only after configuring RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_PLAN_ID, RAZORPAY_MODE.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { AUTH_AUTHORIZATION_AMOUNT_PAISE, TWO_DAY_TRIAL_SECONDS } from '../_shared/razorpay.ts';
import { canStartNewSubscription, isTrialAvailable, validateRazorpayMode } from '../_shared/subscriptionLogic.ts';
import { extractBearerToken, json, mustSucceed, preflight } from '../_shared/http.ts';

Deno.serve(async (req: Request) => {
  const early = preflight(req);
  if (early) return early;

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
  const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';
  const razorpayPlanId = Deno.env.get('RAZORPAY_PLAN_ID') ?? '';
  const razorpayMode = Deno.env.get('RAZORPAY_MODE') ?? 'test';

  if (!razorpayKeyId || !razorpayKeySecret || !razorpayPlanId) {
    return json({ error: 'Razorpay credentials not configured on server yet.' }, 503);
  }
  const mode = validateRazorpayMode(razorpayMode, razorpayKeyId);
  if (!mode.ok) {
    console.error('razorpay-create-subscription: invalid mode configuration', mode.reason);
    return json({ error: 'Payment configuration error.' }, 500);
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
  const userId = userData.user.id;
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  try {
    // Never overwrite a paying or trialling user's subscription with a new checkout.
    const { data: existing } = mustSucceed(
      await adminClient
        .from('subscriptions')
        .select('subscription_status, trial_start_date, trial_end_date, subscription_end_date')
        .eq('user_id', userId)
        .maybeSingle(),
      'load existing subscription'
    );
    const guard = canStartNewSubscription(existing);
    if (!guard.ok) {
      return json({ error: guard.reason }, 409);
    }

    // Returning users pay from day one: no second trial and no ₹1 authorization to refund.
    const withTrial = isTrialAvailable(existing);
    const startAt = Math.floor(Date.now() / 1000) + TWO_DAY_TRIAL_SECONDS;
    const authBasic = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);

    // Razorpay subscription with a 48-hour deferred start (trial) + ₹1 upfront authorization addon.
    const subRes = await fetch('https://api.razorpay.com/v1/subscriptions', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authBasic}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        plan_id: razorpayPlanId,
        total_count: 120,
        quantity: 1,
        customer_notify: 1,
        ...(withTrial
          ? {
              start_at: startAt,
              addons: [
                {
                  item: {
                    name: 'UPI AutoPay Mandate Authorization (Auto-Refunded After Verification)',
                    amount: AUTH_AUTHORIZATION_AMOUNT_PAISE,
                    currency: 'INR',
                  },
                },
              ],
            }
          : {}),
        notes: {
          user_id: userId,
          environment: mode.environment,
          purpose: withTrial ? '1_rupee_mandate_auth_2_day_trial' : 'monthly_without_trial',
        },
      }),
    });

    const subJson = await subRes.json().catch(() => ({}));
    if (!subRes.ok || !subJson.id) {
      console.error('razorpay-create-subscription: Razorpay error', subRes.status, subJson?.error?.code);
      return json({ error: 'Unable to create subscription with payment provider' }, 502);
    }

    mustSucceed(
      await adminClient.from('subscriptions').upsert(
        {
          user_id: userId,
          phone_number: userData.user.phone ?? null,
          subscription_status: 'pending',
          plan_code: 'monthly_999',
          recurring_amount_paise: 99900,
          auth_amount_paise: withTrial ? AUTH_AUTHORIZATION_AMOUNT_PAISE : null,
          auth_refund_status: withTrial ? 'pending' : 'not_applicable',
          auth_refund_id: null,
          auth_refund_error: null,
          environment: mode.environment,
          razorpay_subscription_id: subJson.id,
        },
        { onConflict: 'user_id' }
      ),
      'store pending subscription'
    );

    return json({
      subscriptionId: subJson.id,
      razorpayKeyId,
      trialIncluded: withTrial,
      trialStartAtUnix: withTrial ? startAt : null,
      authAmountPaise: withTrial ? AUTH_AUTHORIZATION_AMOUNT_PAISE : null,
      mode: mode.environment,
    });
  } catch (err) {
    console.error('razorpay-create-subscription failed', err instanceof Error ? err.message : err);
    return json({ error: 'Unable to start subscription. Please try again.' }, 500);
  }
});
