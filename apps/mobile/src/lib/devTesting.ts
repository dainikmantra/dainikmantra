import Constants from 'expo-constants';
import type {
  AuthRefundStatus,
  DevSubscriptionSimulationState,
  SubscriptionRecord,
  SubscriptionStatus,
} from '@dainikmantra/shared';

/**
 * Developer / QA Simulation Panel is strictly enabled in `__DEV__` or internal `preview`
 * builds (`EXPO_PUBLIC_ENABLE_DEV_TESTING=true`). Production builds always return false.
 */
export function isDevTestingEnabled(): boolean {
  if (__DEV__) return true;
  const extraFlag = (Constants.expoConfig?.extra as { enableDevTestPanel?: boolean } | undefined)
    ?.enableDevTestPanel;
  return extraFlag === true || process.env.EXPO_PUBLIC_ENABLE_DEV_TESTING === 'true';
}

export const DEV_SIMULATION_OPTIONS: Array<{
  key: DevSubscriptionSimulationState;
  label: string;
  hint: string;
}> = [
  { key: 'real', label: 'वास्तविक बैकएंड (Real)', hint: 'Supabase RLS व Auth से वास्तविक स्थिति' },
  { key: 'unauthenticated', label: '1. अनधिकृत (Unauth)', hint: 'लॉगिन स्क्रीन व अतिथि सीमा परीक्षण' },
  { key: 'free', label: '2. Free यूज़र', hint: 'Skip + Blur Paywall व लॉक कार्ड' },
  { key: 'pending', label: '3. Pending मैंडेट', hint: 'प्रतीक्षारत भुगतान अवस्था' },
  { key: 'trial', label: '4. 2-Day Trial', hint: 'पूर्ण एक्सेस + ₹1 रिफ़ंड परीक्षण' },
  { key: 'active', label: '5. Active (₹999)', hint: 'सक्रिय मासिक सदस्यता, शून्य ब्लर' },
  { key: 'expired', label: '6. Expired', hint: 'समाप्त ट्रायल/योजना — Paywall सक्रिय' },
  { key: 'cancelled', label: '7. Cancelled', hint: 'निरस्त सदस्यता — अनलॉक विकल्प' },
  { key: 'halted', label: '8. Halted', hint: 'असफल आवर्ती भुगतान / पुनः प्रयास' },
];

export function buildSimulatedSubscription(params: {
  userId: string;
  phoneNumber?: string | null;
  status: SubscriptionStatus;
  refundStatus?: AuthRefundStatus;
}): SubscriptionRecord {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const twoDaysLaterIso = new Date(nowMs + 48 * 60 * 60 * 1000).toISOString();
  const thirtyDaysLaterIso = new Date(nowMs + 30 * 24 * 60 * 60 * 1000).toISOString();
  const twoDaysAgoIso = new Date(nowMs - 48 * 60 * 60 * 1000).toISOString();

  const effectiveRefund: AuthRefundStatus =
    params.refundStatus ??
    (params.status === 'trial' || params.status === 'active'
      ? 'processed'
      : params.status === 'pending'
        ? 'pending'
        : 'not_applicable');

  return {
    id: `dev-sim-${params.status}`,
    userId: params.userId,
    phoneNumber: params.phoneNumber ?? '+919876543210',
    subscriptionStatus: params.status,
    planCode: 'monthly_999',
    recurringAmountPaise: 99900,
    authAmountPaise: params.status === 'free' ? null : 100,
    authPaymentId: params.status === 'free' ? null : 'pay_dev_sim_auth_100',
    authRefundId: effectiveRefund === 'processed' ? 'rfnd_dev_sim_100' : null,
    authRefundAmountPaise: effectiveRefund === 'processed' ? 100 : null,
    authRefundStatus: effectiveRefund,
    authRefundError:
      effectiveRefund === 'failed'
        ? 'Dev Simulation: रिफ़ंड गेटवे अस्थायी रूप से विफल'
        : null,
    authRefundedAt: effectiveRefund === 'processed' ? nowIso : null,
    trialStartDate: params.status === 'trial' || params.status === 'active' ? nowIso : null,
    trialEndDate:
      params.status === 'trial'
        ? twoDaysLaterIso
        : params.status === 'expired'
          ? twoDaysAgoIso
          : null,
    subscriptionStartDate: params.status === 'active' ? nowIso : null,
    subscriptionEndDate: params.status === 'active' ? thirtyDaysLaterIso : null,
    nextBillingDate:
      params.status === 'trial'
        ? twoDaysLaterIso
        : params.status === 'active'
          ? thirtyDaysLaterIso
          : null,
    cancelAtCycleEnd: false,
    cancelledAt: params.status === 'cancelled' ? nowIso : null,
    cancellationReason: params.status === 'cancelled' ? 'dev_simulation' : null,
    environment: 'test',
    razorpayCustomerId: 'cust_dev_sim',
    razorpaySubscriptionId:
      params.status === 'free' ? null : `sub_dev_sim_${params.status}`,
    mandateId:
      params.status === 'trial' || params.status === 'active' ? 'tok_dev_sim_upi' : null,
    paymentReference: params.status === 'free' ? null : 'pay_dev_sim_auth_100',
    createdAt: nowIso,
    updatedAt: nowIso,
    isSimulated: true,
  };
}
