/**
 * Launch switches shared by the website and the Android app.
 *
 * - `paidSubscriptions`: while false the whole app is free. No paywall, price or trial is shown.
 *   Turn on only once Razorpay checkout is connected end to end.
 * - `onboardingFlow`: while false the Android app opens straight on Home. When true, signed-out
 *   users go through the step-by-step onboarding (welcome, mobile number, OTP, then the free trial
 *   when `paidSubscriptions` is on). Turn on only once MSG91 OTP SMS is live, otherwise nobody can
 *   get past the OTP step.
 * - `rashifal`: while false the Rashifal pages and links are hidden. Turn on only once real daily
 *   Rashifal is published; the bundled entries are demo text.
 */
export interface FeatureFlags {
  paidSubscriptions: boolean;
  onboardingFlow: boolean;
  rashifal: boolean;
}

export const FEATURES: Readonly<FeatureFlags> = {
  paidSubscriptions: false,
  onboardingFlow: false,
  rashifal: true,
};

/**
 * The subscription offer shown in the app's onboarding trial step. The Play Console subscription
 * (product id + base plan + free-trial offer) must be created with the same values.
 */
export const SUBSCRIPTION_OFFER = {
  trialDays: 2,
  monthlyPriceInr: 499,
  playProductId: 'dainikmantra_premium',
  playBasePlanId: 'monthly',
} as const;
