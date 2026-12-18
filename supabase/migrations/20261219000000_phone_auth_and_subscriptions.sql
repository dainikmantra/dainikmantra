-- =============================================================================
-- DainikMantra: Phone Auth Profile Support + Razorpay Subscriptions & Webhooks
-- Safe, non-destructive additive migration (preserves existing email/web data)
-- =============================================================================

-- 1. Extend public.profiles safely for phone-first mobile users
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone_number TEXT;

CREATE INDEX IF NOT EXISTS idx_profiles_phone_number
  ON public.profiles (phone_number)
  WHERE phone_number IS NOT NULL;

-- Non-destructive backfill if any auth.users row already has a phone number
UPDATE public.profiles p
SET phone_number = NULLIF(TRIM(u.phone), '')
FROM auth.users u
WHERE u.id = p.id
  AND (p.phone_number IS NULL OR p.phone_number = '')
  AND NULLIF(TRIM(u.phone), '') IS NOT NULL;

-- =============================================================================
-- 2. Server-Controlled Subscriptions Table (zero client write policies)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  phone_number TEXT,
  subscription_status TEXT NOT NULL DEFAULT 'free'
    CHECK (subscription_status IN (
      'free',
      'pending',
      'trial',
      'active',
      'expired',
      'cancelled',
      'halted'
    )),
  plan_code TEXT NOT NULL DEFAULT 'monthly_999',
  recurring_amount_paise INTEGER NOT NULL DEFAULT 99900 CHECK (recurring_amount_paise > 0),

  -- Option B: ₹1 UPI AutoPay mandate authorization & refund lifecycle (not revenue)
  auth_amount_paise INTEGER CHECK (auth_amount_paise IS NULL OR auth_amount_paise >= 0),
  auth_payment_id TEXT UNIQUE,
  auth_refund_id TEXT UNIQUE,
  auth_refund_amount_paise INTEGER CHECK (auth_refund_amount_paise IS NULL OR auth_refund_amount_paise >= 0),
  auth_refund_status TEXT NOT NULL DEFAULT 'not_applicable'
    CHECK (auth_refund_status IN (
      'not_applicable',
      'pending',
      'initiated',
      'processed',
      'failed'
    )),
  auth_refund_error TEXT,
  auth_refunded_at TIMESTAMPTZ,

  -- Trial & billing window
  trial_start_date TIMESTAMPTZ,
  trial_end_date TIMESTAMPTZ,
  subscription_start_date TIMESTAMPTZ,
  subscription_end_date TIMESTAMPTZ,
  next_billing_date TIMESTAMPTZ,

  -- Cancellation & lifecycle metadata
  cancel_at_cycle_end BOOLEAN NOT NULL DEFAULT FALSE,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,

  -- Razorpay references (Test/Live isolated via environment)
  environment TEXT NOT NULL DEFAULT 'test' CHECK (environment IN ('test', 'live')),
  razorpay_customer_id TEXT,
  razorpay_subscription_id TEXT UNIQUE,
  mandate_id TEXT,
  payment_reference TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_subscriptions_status
  ON public.subscriptions (subscription_status);

DROP TRIGGER IF EXISTS trg_subscriptions_updated_at ON public.subscriptions;
CREATE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- Strict privilege & RLS separation: authenticated users can ONLY read own row;
-- service_role retains explicit table grants for trusted Edge Functions.
REVOKE ALL ON TABLE public.subscriptions FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.subscriptions TO authenticated;
GRANT ALL ON TABLE public.subscriptions TO service_role;

DROP POLICY IF EXISTS "Users can read own subscription" ON public.subscriptions;
CREATE POLICY "Users can read own subscription"
  ON public.subscriptions
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Non-destructive backfill: initialize a 'free' subscription row for existing users
INSERT INTO public.subscriptions (user_id, phone_number, subscription_status)
SELECT u.id, NULLIF(TRIM(COALESCE(u.phone, '')), ''), 'free'
FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;

-- =============================================================================
-- 3. Idempotent Webhook & Payment Audit Table (service_role only; zero client access)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.subscription_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL DEFAULT 'razorpay',
  event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  environment TEXT NOT NULL DEFAULT 'test' CHECK (environment IN ('test', 'live')),
  razorpay_subscription_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_refund_id TEXT,
  payload JSONB NOT NULL,
  processing_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (processing_status IN ('pending', 'processed', 'ignored', 'failed')),
  error_message TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

ALTER TABLE public.subscription_webhook_events ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_webhook_events_sub_id
  ON public.subscription_webhook_events (razorpay_subscription_id)
  WHERE razorpay_subscription_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_webhook_events_type_received
  ON public.subscription_webhook_events (event_type, received_at DESC);

-- Strictly service_role only (no client access or policies)
REVOKE ALL ON TABLE public.subscription_webhook_events FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.subscription_webhook_events TO service_role;

-- =============================================================================
-- 4. Preserve & Extend Auth Signup Trigger Safely
-- =============================================================================
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_phone TEXT;
BEGIN
  v_phone := NULLIF(TRIM(COALESCE(NEW.phone, '')), '');

  INSERT INTO public.profiles (id, full_name, email, phone_number)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), 'साधक'),
    COALESCE(NEW.email, ''),
    v_phone
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.subscriptions (user_id, phone_number, subscription_status)
  VALUES (NEW.id, v_phone, 'free')
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.handle_new_user() FROM PUBLIC;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();
