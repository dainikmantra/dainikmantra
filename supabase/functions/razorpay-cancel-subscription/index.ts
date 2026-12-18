// Supabase Edge Function Scaffold: Cancel Razorpay Subscription Safely
// Uses cancel_at_cycle_end:false during 'authenticated' (trial) state per Razorpay API rules.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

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

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: subRow } = await adminClient
    .from('subscriptions')
    .select('*')
    .eq('user_id', userData.user.id)
    .maybeSingle();

  if (!subRow?.razorpay_subscription_id) {
    return Response.json({ error: 'No Razorpay subscription found' }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const isInTrial = subRow.subscription_status === 'trial';
  // Razorpay returns 400 if cancel_at_cycle_end=true when subscription is in 'authenticated' (trial)
  const cancelAtCycleEnd = isInTrial ? false : Boolean(body.cancelAtCycleEnd ?? true);

  const authBasic = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);
  const rzpRes = await fetch(
    `https://api.razorpay.com/v1/subscriptions/${subRow.razorpay_subscription_id}/cancel`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authBasic}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ cancel_at_cycle_end: cancelAtCycleEnd }),
    }
  );
  const rzpJson = await rzpRes.json();
  if (!rzpRes.ok) {
    return Response.json(
      { error: rzpJson?.error?.description ?? 'Razorpay cancel failed' },
      { status: 502 }
    );
  }

  const { data: updated } = await adminClient
    .from('subscriptions')
    .update({
      subscription_status: cancelAtCycleEnd ? subRow.subscription_status : 'cancelled',
      cancel_at_cycle_end: cancelAtCycleEnd,
      cancelled_at: new Date().toISOString(),
      cancellation_reason: 'user_requested',
    })
    .eq('id', subRow.id)
    .select('*')
    .single();

  return Response.json({ subscription: updated });
});
