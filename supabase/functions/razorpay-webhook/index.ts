// Edge Function: idempotent Razorpay webhook handler.
// Verifies the HMAC signature on the raw body, records each event as 'pending' first,
// applies subscription changes, and marks 'processed' only after every DB write succeeded.
// Failed or stale events are re-processed on Razorpay's retry instead of being dropped.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  AUTH_AUTHORIZATION_AMOUNT_PAISE,
  isEligibleOneRupeeAuthPayment,
  mapRazorpayRefundStatus,
  verifyRazorpayWebhookSignature,
} from '../_shared/razorpay.ts';
import {
  duplicateWebhookAction,
  isEligibleAuthRefundWebhook,
  nextStatusForWebhookEvent,
  resolveWebhookEventId,
  validateWebhookEnvironment,
  type SubscriptionStatus,
} from '../_shared/subscriptionLogic.ts';
import { mustSucceed, sanitizeServerError } from '../_shared/http.ts';

const toIso = (unix?: number | null) => (unix ? new Date(unix * 1000).toISOString() : null);

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') ?? '';
  const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
  const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';
  const razorpayMode = Deno.env.get('RAZORPAY_MODE') === 'live' ? 'live' : 'test';

  if (!webhookSecret) {
    return Response.json({ error: 'Webhook secret not configured' }, { status: 503 });
  }

  const signature = req.headers.get('x-razorpay-signature') ?? '';
  const rawBody = await req.text();
  const valid = signature
    ? await verifyRazorpayWebhookSignature({ rawBody, signature, webhookSecret })
    : false;
  if (!valid) {
    return Response.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  // deno-lint-ignore no-explicit-any
  let payload: any;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const eventType = String(payload.event ?? '');
  const subEntity = payload?.payload?.subscription?.entity;
  const payEntity = payload?.payload?.payment?.entity;
  const refundEntity = payload?.payload?.refund?.entity;
  const eventId = resolveWebhookEventId(req.headers.get('x-razorpay-event-id'), payload);
  if (!eventId) {
    return Response.json({ error: 'Missing event identifier' }, { status: 400 });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  // Insert as 'pending' first; the unique event_id makes duplicate deliveries detectable.
  const { error: insertErr } = await adminClient.from('subscription_webhook_events').insert({
    provider: 'razorpay',
    event_id: eventId,
    event_type: eventType,
    environment: razorpayMode,
    razorpay_subscription_id: subEntity?.id ?? null,
    razorpay_payment_id: payEntity?.id ?? refundEntity?.payment_id ?? null,
    razorpay_refund_id: refundEntity?.id ?? null,
    payload,
    processing_status: 'pending',
  });

  if (insertErr) {
    if (insertErr.code !== '23505') {
      console.error('razorpay-webhook: could not record event', insertErr.message);
      return Response.json({ error: 'Could not record event' }, { status: 500 });
    }
    const { data: existing } = await adminClient
      .from('subscription_webhook_events')
      .select('processing_status, received_at')
      .eq('event_id', eventId)
      .maybeSingle();
    const action = duplicateWebhookAction(existing);
    if (action === 'skip') return Response.json({ ok: true, duplicate: true });
    if (action === 'retry_later') {
      // Another delivery is processing right now; ask Razorpay to retry later.
      return Response.json({ error: 'Event is being processed' }, { status: 409 });
    }
    // 'reprocess': fall through and apply the event again (all writes are idempotent).
  }

  try {
    let finalStatus: 'processed' | 'ignored' = 'processed';

    if (eventType.startsWith('subscription.') && subEntity?.id) {
      const { data: current } = mustSucceed(
        await adminClient
          .from('subscriptions')
          .select('id, environment, subscription_status, auth_amount_paise, auth_refund_id, auth_refund_status')
          .eq('razorpay_subscription_id', subEntity.id)
          .maybeSingle(),
        'load subscription'
      );

      if (!current || !validateWebhookEnvironment(razorpayMode, current.environment)) {
        // Unknown or cross-environment subscription. Record and ignore.
        finalStatus = 'ignored';
      } else {
        const nextStatus = nextStatusForWebhookEvent(
          eventType,
          current.subscription_status as SubscriptionStatus
        );
        const update: Record<string, unknown> = {};

        if (eventType === 'subscription.authenticated' && current.auth_amount_paise === null) {
          // Checkout without a trial: wait for 'activated' or 'charged' before granting access.
        } else if (eventType === 'subscription.authenticated' && nextStatus === 'trial') {
          const trialEndIso = toIso(subEntity.start_at);
          Object.assign(update, {
            subscription_status: 'trial',
            trial_start_date: new Date().toISOString(),
            trial_end_date: trialEndIso,
            next_billing_date: trialEndIso,
          });
          if (payEntity?.id) {
            update.auth_payment_id = payEntity.id;
            update.payment_reference = payEntity.id;
          }
        } else if (
          (eventType === 'subscription.activated' ||
            eventType === 'subscription.charged' ||
            eventType === 'subscription.resumed') &&
          nextStatus === 'active'
        ) {
          Object.assign(update, {
            subscription_status: 'active',
            subscription_start_date: toIso(subEntity.current_start) ?? new Date().toISOString(),
            subscription_end_date: toIso(subEntity.current_end),
            next_billing_date: toIso(subEntity.charge_at),
          });
          if (payEntity?.id) update.payment_reference = payEntity.id;
        } else if (eventType === 'subscription.cancelled' && nextStatus) {
          Object.assign(update, {
            subscription_status: 'cancelled',
            cancelled_at: new Date().toISOString(),
          });
        } else if (nextStatus) {
          update.subscription_status = nextStatus;
        }

        if (Object.keys(update).length === 0) {
          finalStatus = 'ignored';
        } else {
          mustSucceed(
            await adminClient.from('subscriptions').update(update).eq('id', current.id),
            `apply ${eventType}`
          );
        }

        // Backup ₹1 refund if the client verify step did not initiate it.
        if (
          eventType === 'subscription.authenticated' &&
          payEntity?.id &&
          razorpayKeyId &&
          razorpayKeySecret &&
          !current.auth_refund_id &&
          current.auth_refund_status === 'pending'
        ) {
          const guard = isEligibleOneRupeeAuthPayment(payEntity, Number(subEntity.paid_count ?? 0));
          if (guard.ok) {
            const authBasic = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);
            const rRes = await fetch(
              `https://api.razorpay.com/v1/payments/${encodeURIComponent(payEntity.id)}/refund`,
              {
                method: 'POST',
                headers: {
                  Authorization: `Basic ${authBasic}`,
                  'Content-Type': 'application/json',
                  'X-Refund-Idempotency': `wh-refund-${subEntity.id}-${payEntity.id}`.slice(0, 60),
                },
                body: JSON.stringify({ amount: AUTH_AUTHORIZATION_AMOUNT_PAISE, speed: 'normal' }),
              }
            );
            const rJson = await rRes.json().catch(() => ({}));
            if (rRes.ok && rJson.id) {
              const st = mapRazorpayRefundStatus(rJson.status);
              mustSucceed(
                await adminClient
                  .from('subscriptions')
                  .update({
                    auth_refund_id: rJson.id,
                    auth_refund_amount_paise: rJson.amount ?? AUTH_AUTHORIZATION_AMOUNT_PAISE,
                    auth_refund_status: st,
                    auth_refunded_at: st === 'processed' ? new Date().toISOString() : null,
                  })
                  .eq('id', current.id),
                'record backup refund'
              );
            }
          }
        }
      }
    } else if (
      eventType === 'refund.processed' &&
      refundEntity?.payment_id &&
      isEligibleAuthRefundWebhook(refundEntity)
    ) {
      mustSucceed(
        await adminClient
          .from('subscriptions')
          .update({
            auth_refund_id: refundEntity.id,
            auth_refund_status: 'processed',
            auth_refunded_at: new Date().toISOString(),
            auth_refund_error: null,
          })
          .eq('auth_payment_id', refundEntity.payment_id)
          .eq('environment', razorpayMode),
        'apply refund.processed'
      );
    } else if (eventType === 'refund.failed' && refundEntity?.payment_id) {
      mustSucceed(
        await adminClient
          .from('subscriptions')
          .update({
            auth_refund_status: 'failed',
            auth_refund_error: 'Razorpay reported refund.failed',
          })
          .eq('auth_payment_id', refundEntity.payment_id)
          .eq('environment', razorpayMode),
        'apply refund.failed'
      );
    } else {
      finalStatus = 'ignored';
    }

    mustSucceed(
      await adminClient
        .from('subscription_webhook_events')
        .update({
          processing_status: finalStatus,
          processed_at: new Date().toISOString(),
          error_message: null,
        })
        .eq('event_id', eventId),
      'mark event processed'
    );

    return Response.json({ ok: true, status: finalStatus });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('razorpay-webhook processing failed', eventType, message);
    await adminClient
      .from('subscription_webhook_events')
      .update({
        processing_status: 'failed',
        error_message: sanitizeServerError(message, 'Webhook processing failed'),
      })
      .eq('event_id', eventId);
    // Non-2xx makes Razorpay retry; the retry is re-processed because status is 'failed'.
    return Response.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
});
