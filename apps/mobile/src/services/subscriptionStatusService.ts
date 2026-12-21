import { translateActive } from '@dainikmantra/shared';
import type {
  AuthRefundStatus,
  Database,
  SubscriptionRecord,
  SubscriptionStatus,
} from '@dainikmantra/shared';
import { humanizeBackendError } from '../lib/errorMessages';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type DbSubscriptionRow = Database['public']['Tables']['subscriptions']['Row'];

function mapRowToSubscription(row: DbSubscriptionRow): SubscriptionRecord {
  return {
    id: row.id,
    userId: row.user_id,
    phoneNumber: row.phone_number,
    subscriptionStatus: row.subscription_status as SubscriptionStatus,
    planCode: row.plan_code,
    recurringAmountPaise: row.recurring_amount_paise,
    authAmountPaise: row.auth_amount_paise,
    authPaymentId: row.auth_payment_id,
    authRefundId: row.auth_refund_id,
    authRefundAmountPaise: row.auth_refund_amount_paise,
    authRefundStatus: row.auth_refund_status as AuthRefundStatus,
    authRefundError: row.auth_refund_error,
    authRefundedAt: row.auth_refunded_at,
    trialStartDate: row.trial_start_date,
    trialEndDate: row.trial_end_date,
    subscriptionStartDate: row.subscription_start_date,
    subscriptionEndDate: row.subscription_end_date,
    nextBillingDate: row.next_billing_date,
    cancelAtCycleEnd: row.cancel_at_cycle_end,
    cancelledAt: row.cancelled_at,
    cancellationReason: row.cancellation_reason,
    environment: row.environment === 'live' ? 'live' : 'test',
    razorpayCustomerId: row.razorpay_customer_id,
    razorpaySubscriptionId: row.razorpay_subscription_id,
    mandateId: row.mandate_id,
    paymentReference: row.payment_reference,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isSimulated: false,
  };
}

export function buildDefaultFreeSubscription(
  userId: string,
  phoneNumber?: string | null
): SubscriptionRecord {
  const nowIso = new Date().toISOString();
  return {
    id: `local-free-${userId}`,
    userId,
    phoneNumber: phoneNumber ?? null,
    subscriptionStatus: 'free',
    planCode: 'monthly_999',
    recurringAmountPaise: 99900,
    authAmountPaise: null,
    authPaymentId: null,
    authRefundId: null,
    authRefundAmountPaise: null,
    authRefundStatus: 'not_applicable',
    authRefundError: null,
    authRefundedAt: null,
    trialStartDate: null,
    trialEndDate: null,
    subscriptionStartDate: null,
    subscriptionEndDate: null,
    nextBillingDate: null,
    cancelAtCycleEnd: false,
    cancelledAt: null,
    cancellationReason: null,
    environment: 'test',
    razorpayCustomerId: null,
    razorpaySubscriptionId: null,
    mandateId: null,
    paymentReference: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    isSimulated: false,
  };
}

/**
 * Retrieves the trusted backend subscription state for the signed-in user.
 * Enforces RLS (`(SELECT auth.uid()) = user_id` SELECT-only policy).
 */
export async function fetchUserSubscription(
  userId: string,
  fallbackPhone?: string | null
): Promise<{ subscription: SubscriptionRecord | null; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      subscription: buildDefaultFreeSubscription(userId, fallbackPhone),
      error: translateActive('subscriptionBackendUnreachable'),
    };
  }

  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      return { subscription: null, error: humanizeBackendError(error.message) };
    }

    if (!data) {
      return {
        subscription: buildDefaultFreeSubscription(userId, fallbackPhone),
        error: null,
      };
    }

    return { subscription: mapRowToSubscription(data), error: null };
  } catch (err) {
    return {
      subscription: null,
      error: humanizeBackendError(err, translateActive('subscriptionStatusFailed')),
    };
  }
}
