// Supabase Edge Function Scaffold: Razorpay Subscription Creation (Test Mode Guarded)
// Deploy only after configuring RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_PLAN_ID secrets.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { AUTH_AUTHORIZATION_AMOUNT_PAISE, TWO_DAY_TRIAL_SECONDS } from '../_shared/razorpay.ts';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
  const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';
  const razorpayPlanId = Deno.env.get('RAZORPAY_PLAN_ID') ?? '';
  const razorpayMode = Deno.env.get('RAZORPAY_MODE') ?? 'test';

  if (!razorpayKeyId || !razorpayKeySecret || !razorpayPlanId) {
    return Response.json(
      { error: 'Razorpay credentials not configured on server yet.' },
      { status: 503 }
    );
  }
  if (razorpayMode !== 'test' && !razorpayKeyId.startsWith('rzp_live_')) {
    return Response.json({ error: 'Invalid Razorpay mode configuration.' }, { status: 500 });
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const startAt = Math.floor(Date.now() / 1000) + TWO_DAY_TRIAL_SECONDS;
  const authBasic = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);

  // Create Razorpay Subscription with 48-hour trial (start_at) + ₹1 authorization addon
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
      notes: {
        user_id: userData.user.id,
        environment: razorpayMode,
        purpose: '1_rupee_mandate_auth_2_day_trial',
      },
    }),
  });

  const subJson = await subRes.json();
  if (!subRes.ok || !subJson.id) {
    return Response.json(
      { error: subJson?.error?.description ?? 'Unable to create Razorpay subscription' },
      { status: 502 }
    );
  }

  await adminClient
    .from('subscriptions')
    .upsert(
      {
        user_id: userData.user.id,
        phone_number: userData.user.phone ?? null,
        subscription_status: 'pending',
        plan_code: 'monthly_999',
        recurring_amount_paise: 99900,
        auth_amount_paise: AUTH_AUTHORIZATION_AMOUNT_PAISE,
        auth_refund_status: 'pending',
        environment: razorpayMode === 'live' ? 'live' : 'test',
        razorpay_subscription_id: subJson.id,
      },
      { onConflict: 'user_id' }
    );

  return Response.json({
    subscriptionId: subJson.id,
    razorpayKeyId,
    trialStartAtUnix: startAt,
    authAmountPaise: AUTH_AUTHORIZATION_AMOUNT_PAISE,
    mode: razorpayMode,
  });
});
