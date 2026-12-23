/**
 * Launch switches shared by the website and the Android app.
 *
 * - `paidSubscriptions`: while false the whole app is free. No paywall, price or trial is shown.
 *   Turn on only once Razorpay checkout is connected end to end.
 * - `rashifal`: while false the Rashifal pages and links are hidden. Turn on only once real daily
 *   Rashifal is published; the bundled entries are demo text.
 */
export interface FeatureFlags {
  paidSubscriptions: boolean;
  rashifal: boolean;
}

export const FEATURES: Readonly<FeatureFlags> = {
  paidSubscriptions: false,
  rashifal: false,
};
