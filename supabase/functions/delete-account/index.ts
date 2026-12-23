// Edge Function: permanently delete the caller's own account.
// The user is identified from the access token only; the request body never names an account.
// Profile, preferences, favourites, Jaap sessions, role and subscription rows are removed by
// their ON DELETE CASCADE foreign keys to auth.users.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { hasBillableSubscription } from '../_shared/subscriptionLogic.ts';
import { extractBearerToken, json, mustSucceed, preflight, readJsonBody } from '../_shared/http.ts';

const AVATAR_BUCKET = 'user-profiles';
const PAGE_SIZE = 100;

Deno.serve(async (req: Request) => {
  const early = preflight(req);
  if (early) return early;

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  const bearer = extractBearerToken(req);
  if (!bearer) return json({ error: 'Unauthorized' }, 401);

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${bearer}` } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser(bearer);
  if (userErr || !userData.user) return json({ error: 'Unauthorized' }, 401);
  const userId = userData.user.id;

  const body = await readJsonBody(req);
  if (body?.confirm !== 'DELETE') return json({ error: 'Confirmation required' }, 400);

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  try {
    // Deleting the row would not stop Razorpay from charging, so billing must be cancelled first.
    const { data: subscription } = mustSucceed(
      await adminClient
        .from('subscriptions')
        .select('subscription_status, razorpay_subscription_id')
        .eq('user_id', userId)
        .maybeSingle(),
      'load subscription'
    );
    if (hasBillableSubscription(subscription)) {
      return json({ error: 'Cancel the active subscription first' }, 409);
    }

    // Storage files have no foreign key to the user, so remove the user's own folder explicitly.
    for (;;) {
      const { data: files } = mustSucceed(
        await adminClient.storage.from(AVATAR_BUCKET).list(userId, { limit: PAGE_SIZE }),
        'list profile files'
      );
      if (!files || files.length === 0) break;
      const { data: removed } = mustSucceed(
        await adminClient.storage
          .from(AVATAR_BUCKET)
          .remove(files.map((file) => `${userId}/${file.name}`)),
        'remove profile files'
      );
      if (!removed || removed.length === 0) break;
    }

    mustSucceed(await adminClient.auth.admin.deleteUser(userId), 'delete user');
    return json({ ok: true });
  } catch (err) {
    console.error('delete-account failed', err instanceof Error ? err.message : err);
    return json({ error: 'Account could not be deleted. Please try again.' }, 500);
  }
});
