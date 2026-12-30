import { translateActive } from '@dainikmantra/shared';

export interface PlayTrialResult {
  ok: boolean;
  /** True while Google Play Billing is not wired up yet (no Play Console product / native module). */
  notConnected?: boolean;
  message: string;
}

/**
 * Google Play Billing is the payment path for the Android app (free trial + monthly autopay).
 *
 * Still to do before this can take real payments:
 * 1. Upload the app to a Play Console testing track and create the subscription
 *    `SUBSCRIPTION_OFFER.playProductId` with base plan `playBasePlanId` and a free-trial offer.
 * 2. Add the native billing module (expo-iap) and build a new APK.
 * 3. Verify each purchase token on the server (Edge Function with a Google Play service account)
 *    and write the entitlement to `subscriptions`; the app must never grant access on its own.
 *
 * Until then this reports `notConnected` and never charges anyone.
 */
export const PLAY_BILLING_CONNECTED = false;

/** Starts the free-trial subscription for `SUBSCRIPTION_OFFER.playProductId`. */
export async function startPlayTrial(): Promise<PlayTrialResult> {
  // Not connected yet (see the steps above), so nothing is charged.
  return { ok: false, notConnected: true, message: translateActive('onbBillingNotReady') };
}
