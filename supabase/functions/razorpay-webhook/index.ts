// Supabase Edge Function Scaffold: Idempotent Razorpay Webhook Handler
// Records every event with processing_status='pending' first, verifies signature,
// updates subscriptions atomically, and marks 'processed' only after completion.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import {
  AUTH_AUTHORIZATION_AMOUNT_PAISE,
  isEligibleOneRupeeAuthPayment,
  mapRazorpayRefundStatus,
  verifyRazorpayWebhookSignature,
} from '../_shared/razorpay.ts';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') ?? '';
  const razorpayKeyId = Deno.env.get('RAZORPAY_KEY_ID') ?? '';
  const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? '';

  if (!webhookSecret) {
    return Response.json({ error: 'Webhook secret not configured' }, { status: 503 });
  }

  const signature = req.headers.get('x-razorpay-signature') ?? '';
  const rawBody = await req.text();
  const valid = await verifyRazorpayWebhookSignature({ rawBody, signature, webhookSecret });
  if (!valid) {
    return Response.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  const payload = JSON.parse(rawBody);
  const eventType = String(payload.event ?? '');
  const subEntity = payload?.payload?.subscription?.entity;
  const payEntity = payload?.payload?.payment?.entity;
  const refundEntity = payload?.payload?.refund?.entity;
  const eventId =
    req.headers.get('x-razorpay-event-id') ??
    `${eventType}:${subEntity?.id ?? refundEntity?.id ?? payEntity?.id ?? crypto.randomUUID()}`;

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  // Insert as 'pending' first; unique constraint on event_id rejects duplicate deliveries safely
  const { error: insertErr } = await adminClient.from('subscription_webhook_events').insert({
    provider: 'razorpay',
    event_id: eventId,
    event_type: eventType,
    razorpay_subscription_id: subEntity?.id ?? null,
    razorpay_payment_id: payEntity?.id ?? refundEntity?.payment_id ?? null,
    razorpay_refund_id: refundEntity?.id ?? null,
    payload,
    processing_status: 'pending',
  });

  if (insertErr) {
    if (insertErr.code === '23505') {
      return Response.json({ ok: true, duplicate: true });
    }
    return Response.json({ error: insertErr.message }, { status: 500 });
  }

  try {
    let finalStatus: 'processed' | 'ignored' = 'processed';

    if (eventType === 'subscription.authenticated' && subEntity?.id) {
      const trialEndIso = subEntity.start_at
        ? new Date(subEntity.start_at * 1000).toISOString()
        : null;
      await adminClient
        .from('subscriptions')
        .update({
          subscription_status: 'trial',
          trial_start_date: new Date().toISOString(),
          trial_end_date: trialEndIso,
          next_billing_date: trialEndIso,
          auth_payment_id: payEntity?.id ?? undefined,
          payment_reference: payEntity?.id ?? undefined,
        })
        .eq('razorpay_subscription_id', subEntity.id);

      // Backup ₹1 refund trigger if client verify step didn't initiate it yet
      if (payEntity?.id && razorpayKeyId && razorpayKeySecret) {
        const { data: subRow } = await adminClient
          .from('subscriptions')
          .select('id, auth_refund_id, auth_refund_status')
          .eq('razorpay_subscription_id', subEntity.id)
          .maybeSingle();
        const guard = isEligibleOneRupeeAuthPayment(payEntity, Number(subEntity.paid_count ?? 0));
        if (subRow && guard.ok && !subRow.auth_refund_id && subRow.auth_refund_status === 'pending') {
          const authBasic = btoa(`${razorpayKeyId}:${razorpayKeySecret}`);
          const rRes = await fetch(`https://api.razorpay.com/v1/payments/${payEntity.id}/refund`, {
            method: 'POST',
            headers: {
              Authorization: `Basic ${authBasic}`,
              'Content-Type': 'application/json',
              'X-Refund-Idempotency': `wh-refund-${subEntity.id}-${payEntity.id}`.slice(0, 60),
            },
            body: JSON.stringify({ amount: AUTH_AUTHORIZATION_AMOUNT_PAISE, speed: 'normal' }),
          });
          const rJson = await rRes.json();
          if (rRes.ok && rJson.id) {
            const st = mapRazorpayRefundStatus(rJson.status);
            await adminClient
              .from('subscriptions')
              .update({
                auth_refund_id: rJson.id,
                auth_refund_amount_paise: rJson.amount ?? AUTH_AUTHORIZATION_AMOUNT_PAISE,
                auth_refund_status: st,
                auth_refunded_at: st === 'processed' ? new Date().toISOString() : null,
              })
              .eq('id', subRow.id);
          }
        }
      }
    } else if ((eventType === 'subscription.activated' || eventType === 'subscription.charged') && subEntity?.id) {
      await adminClient
        .from('subscriptions')
        .update({
          subscription_status: 'active',
          subscription_start_date: subEntity.current_start
            ? new Date(subEntity.current_start * 1000).toISOString()
            : new Date().toISOString(),
          subscription_end_date: subEntity.current_end
            ? new Date(subEntity.current_end * 1000).toISOString()
            : null,
          next_billing_date: subEntity.charge_at
            ? new Date(subEntity.charge_at * 1000).toISOString()
            : null,
          payment_reference: payEntity?.id ?? undefined,
        })
        .eq('razorpay_subscription_id', subEntity.id);
    } else if (eventType === 'subscription.halted' && subEntity?.id) {
      await adminClient
        .from('subscriptions')
        .update({ subscription_status: 'halted' })
        .eq('razorpay_subscription_id', subEntity.id);
    } else if (eventType === 'subscription.cancelled' && subEntity?.id) {
      await adminClient
        .from('subscriptions')
        .update({
          subscription_status: 'cancelled',
          cancelled_at: new Date().toISOString(),
        })
        .eq('razorpay_subscription_id', subEntity.id);
    } else if (eventType === 'subscription.completed' && subEntity?.id) {
      await adminClient
        .from('subscriptions')
        .update({ subscription_status: 'expired' })
        .eq('razorpay_subscription_id', subEntity.id);
    } else if (eventType === 'refund.processed' && refundEntity?.payment_id) {
      await adminClient
        .from('subscriptions')
        .update({
          auth_refund_id: refundEntity.id,
          auth_refund_status: 'processed',
          auth_refunded_at: new Date().toISOString(),
          auth_refund_error: null,
        })
        .eq('auth_payment_id', refundEntity.payment_id);
    } else if (eventType === 'refund.failed' && refundEntity?.payment_id) {
      await adminClient
        .from('subscriptions')
        .update({
          auth_refund_status: 'failed',
          auth_refund_error: 'Razorpay reported refund.failed',
        })
        .eq('auth_payment_id', refundEntity.payment_id);
    } else {
      finalStatus = 'ignored';
    }

    await adminClient
      .from('subscription_webhook_events')
      .update({
        processing_status: finalStatus,
        processed_at: new Date().toISOString(),
      })
      .eq('event_id', eventId);

    return Response.json({ ok: true, status: finalStatus });
  } catch (err) {
    await adminClient
      .from('subscription_webhook_events')
      .update({
        processing_status: 'failed',
        error_message: err instanceof Error ? err.message : 'Unknown error',
      })
      .eq('event_id', eventId);
    return Response.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
});
