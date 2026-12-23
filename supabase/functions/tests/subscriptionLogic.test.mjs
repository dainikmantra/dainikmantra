// Unit tests for the pure Edge Function payment rules. Run: npm run test:functions
// (Node >= 22.18 / 23.6 strips TypeScript types natively.)
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canStartNewSubscription,
  duplicateWebhookAction,
  hasBillableSubscription,
  isEligibleAuthRefundWebhook,
  isTrialAvailable,
  nextStatusForWebhookEvent,
  resolveWebhookEventId,
  validateRazorpayMode,
  validateSmsHookPayload,
  validateWebhookEnvironment,
} from '../_shared/subscriptionLogic.ts';
import {
  hmacSha256Hex,
  isEligibleOneRupeeAuthPayment,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../_shared/razorpay.ts';

test('test mode never accepts a live key, and live mode requires a live key', () => {
  assert.equal(validateRazorpayMode('test', 'rzp_test_abc').ok, true);
  assert.equal(validateRazorpayMode('test', 'rzp_live_abc').ok, false);
  assert.equal(validateRazorpayMode('live', 'rzp_live_abc').ok, true);
  assert.equal(validateRazorpayMode('live', 'rzp_test_abc').ok, false);
  assert.equal(validateRazorpayMode('sandbox', 'rzp_test_abc').ok, false);
});

test('a new checkout cannot overwrite an active or running-trial subscription', () => {
  const now = Date.parse('2026-12-21T00:00:00Z');
  assert.equal(canStartNewSubscription(null, now).ok, true);
  assert.equal(canStartNewSubscription({ subscription_status: 'free' }, now).ok, true);
  assert.equal(canStartNewSubscription({ subscription_status: 'pending' }, now).ok, true);
  assert.equal(canStartNewSubscription({ subscription_status: 'cancelled' }, now).ok, true);
  assert.equal(canStartNewSubscription({ subscription_status: 'active' }, now).ok, false);
  assert.equal(
    canStartNewSubscription({ subscription_status: 'active', subscription_end_date: '2026-12-01T00:00:00Z' }, now).ok,
    true
  );
  assert.equal(
    canStartNewSubscription({ subscription_status: 'trial', trial_end_date: '2026-12-22T00:00:00Z' }, now).ok,
    false
  );
  assert.equal(
    canStartNewSubscription({ subscription_status: 'trial', trial_end_date: '2026-12-20T00:00:00Z' }, now).ok,
    true
  );
});

test('webhook status transitions never downgrade on out-of-order delivery', () => {
  assert.equal(nextStatusForWebhookEvent('subscription.authenticated', 'pending'), 'trial');
  assert.equal(nextStatusForWebhookEvent('subscription.authenticated', 'active'), null);
  assert.equal(nextStatusForWebhookEvent('subscription.authenticated', 'cancelled'), null);
  assert.equal(nextStatusForWebhookEvent('subscription.activated', 'trial'), 'active');
  assert.equal(nextStatusForWebhookEvent('subscription.charged', 'active'), 'active');
  assert.equal(nextStatusForWebhookEvent('subscription.charged', 'cancelled'), null);
  assert.equal(nextStatusForWebhookEvent('subscription.halted', 'active'), 'halted');
  assert.equal(nextStatusForWebhookEvent('subscription.cancelled', 'active'), 'cancelled');
  assert.equal(nextStatusForWebhookEvent('subscription.completed', 'active'), 'expired');
  assert.equal(nextStatusForWebhookEvent('payment.failed', 'active'), null);
});

test('duplicate webhook deliveries: skip done events, retry failed or stale ones', () => {
  const now = Date.parse('2026-12-21T00:10:00Z');
  assert.equal(duplicateWebhookAction({ processing_status: 'processed', received_at: '2026-12-21T00:00:00Z' }, now), 'skip');
  assert.equal(duplicateWebhookAction({ processing_status: 'ignored', received_at: '2026-12-21T00:00:00Z' }, now), 'skip');
  assert.equal(duplicateWebhookAction({ processing_status: 'failed', received_at: '2026-12-21T00:09:59Z' }, now), 'reprocess');
  assert.equal(duplicateWebhookAction({ processing_status: 'pending', received_at: '2026-12-21T00:00:00Z' }, now), 'reprocess');
  assert.equal(duplicateWebhookAction({ processing_status: 'pending', received_at: '2026-12-21T00:09:00Z' }, now), 'retry_later');
});

test('webhook event id is stable and never random', () => {
  assert.equal(resolveWebhookEventId('evt_1', {}), 'evt_1');
  const payload = {
    event: 'subscription.charged',
    created_at: 1766275200,
    payload: { subscription: { entity: { id: 'sub_1' } }, payment: { entity: { id: 'pay_9' } } },
  };
  assert.equal(resolveWebhookEventId(null, payload), 'subscription.charged:pay_9:1766275200');
  assert.equal(resolveWebhookEventId(null, payload), resolveWebhookEventId(null, payload));
  assert.equal(resolveWebhookEventId(null, { event: 'x' }), null);
});

test('Razorpay HMAC signatures verify correctly and reject tampering', async () => {
  const secret = 'test_secret';
  const sig = await hmacSha256Hex(secret, 'pay_1|sub_1');
  assert.equal(await verifyRazorpayPaymentSignature({ paymentId: 'pay_1', subscriptionId: 'sub_1', signature: sig, keySecret: secret }), true);
  assert.equal(await verifyRazorpayPaymentSignature({ paymentId: 'pay_2', subscriptionId: 'sub_1', signature: sig, keySecret: secret }), false);
  const body = '{"event":"subscription.charged"}';
  const whSig = await hmacSha256Hex('wh', body);
  assert.equal(await verifyRazorpayWebhookSignature({ rawBody: body, signature: whSig, webhookSecret: 'wh' }), true);
  assert.equal(await verifyRazorpayWebhookSignature({ rawBody: body + ' ', signature: whSig, webhookSecret: 'wh' }), false);
});

test('₹1 refund guard only refunds a captured ₹1 INR authorization before any paid cycle', () => {
  const ok = { id: 'pay_1', amount: 100, currency: 'INR', status: 'captured', refund_status: null };
  assert.equal(isEligibleOneRupeeAuthPayment(ok, 0).ok, true);
  assert.equal(isEligibleOneRupeeAuthPayment({ ...ok, amount: 99900 }, 0).ok, false);
  assert.equal(isEligibleOneRupeeAuthPayment({ ...ok, status: 'authorized' }, 0).ok, false);
  assert.equal(isEligibleOneRupeeAuthPayment({ ...ok, currency: 'USD' }, 0).ok, false);
  assert.equal(isEligibleOneRupeeAuthPayment(ok, 1).ok, false);
  assert.equal(isEligibleOneRupeeAuthPayment({ ...ok, refund_status: 'full' }, 0).ok, false);
});

test('webhook environment isolation, ₹1 refund webhook guard, and SMS payload validation', () => {
  assert.equal(validateWebhookEnvironment('test', 'test'), true);
  assert.equal(validateWebhookEnvironment('test', 'live'), false);
  assert.equal(validateWebhookEnvironment('live', 'test'), false);
  assert.equal(validateWebhookEnvironment('invalid', 'test'), false);

  assert.equal(isEligibleAuthRefundWebhook({ id: 'rfnd_1', amount: 100, currency: 'INR' }), true);
  assert.equal(isEligibleAuthRefundWebhook({ id: 'rfnd_2', amount: 99900, currency: 'INR' }), false);
  assert.equal(isEligibleAuthRefundWebhook({ id: 'rfnd_3', amount: 100, currency: 'USD' }), false);
  assert.equal(isEligibleAuthRefundWebhook(null), false);

  const validSms = validateSmsHookPayload({ user: { phone: '+919876543210' }, sms: { otp: '123456' } });
  assert.equal(validSms.ok, true);
  if (validSms.ok) {
    assert.equal(validSms.mobileNo, '919876543210');
    assert.equal(validSms.otp, '123456');
  }
  assert.equal(validateSmsHookPayload({ user: { phone: 'not-a-phone' }, sms: { otp: '123456' } }).ok, false);
  assert.equal(validateSmsHookPayload({ user: { phone: '+919876543210' }, sms: { otp: 'abc' } }).ok, false);
});

test('the free trial is offered only once per account', () => {
  assert.equal(isTrialAvailable(null), true);
  assert.equal(isTrialAvailable({ trial_start_date: null }), true);
  assert.equal(isTrialAvailable({ trial_start_date: '2026-12-01T00:00:00Z' }), false);
});

test('account deletion is blocked only while Razorpay could still charge', () => {
  const row = (subscription_status, razorpay_subscription_id = 'sub_1') => ({
    subscription_status,
    razorpay_subscription_id,
  });
  assert.equal(hasBillableSubscription(null), false);
  assert.equal(hasBillableSubscription(row('active')), true);
  assert.equal(hasBillableSubscription(row('trial')), true);
  assert.equal(hasBillableSubscription(row('pending')), true);
  assert.equal(hasBillableSubscription(row('cancelled')), false);
  assert.equal(hasBillableSubscription(row('free', null)), false);
});

test('SMS hook accepts numbers with or without the leading plus', () => {
  const sms = { otp: '123456' };
  for (const phone of ['919876543210', '+919876543210']) {
    assert.deepEqual(validateSmsHookPayload({ user: { phone }, sms }), {
      ok: true,
      mobileNo: '919876543210',
      otp: '123456',
    });
  }
  assert.equal(validateSmsHookPayload({ user: { phone: '0987' }, sms }).ok, false);
});
