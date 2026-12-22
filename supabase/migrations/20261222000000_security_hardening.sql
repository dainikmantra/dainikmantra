-- =============================================================================
-- DainikMantra Security Hardening Migration (Non-Destructive / Defense-in-Depth)
-- Applied to live Supabase project hgiddmhaiplombjfodzz.
-- =============================================================================

-- 1. Least-privilege table ACLs:
--    - `anon` may ONLY SELECT on public content tables (RLS still enforces PUBLISHED/APPROVED).
--    - `anon` has ZERO privileges on user-private, subscription, and webhook tables.
--    - Public content RLS policies reference `public.user_roles` in an admin fallback check,
--      so Postgres requires `SELECT` privilege on `user_roles` at plan time; RLS on `user_roles`
--      strictly limits SELECT rows to authenticated users matching `auth.uid() = user_id`.
--    - `authenticated` has ZERO write privileges on `user_roles` and no TRUNCATE/TRIGGER/REFERENCES.
REVOKE ALL ON TABLE
  public.profiles,
  public.user_preferences,
  public.user_favourites,
  public.jaap_sessions,
  public.user_roles,
  public.subscriptions,
  public.subscription_webhook_events
FROM PUBLIC, anon;

GRANT SELECT ON TABLE public.user_roles TO anon, authenticated;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE
  public.deities,
  public.weekday_deities,
  public.mantras,
  public.pooja_guides,
  public.audio_tracks,
  public.darshan_images,
  public.rashifal
FROM PUBLIC, anon;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE
  public.user_roles
FROM authenticated;

REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLE
  public.deities,
  public.weekday_deities,
  public.mantras,
  public.pooja_guides,
  public.audio_tracks,
  public.darshan_images,
  public.rashifal,
  public.profiles,
  public.user_preferences,
  public.user_favourites,
  public.jaap_sessions
FROM authenticated;

-- 2. Prevent authenticated clients from spoofing verified identity columns
--    (`profiles.email` and `profiles.phone_number`) to arbitrary values while
--    preserving `.upsert()` compatibility when values match `OLD` or `auth.users`.
CREATE OR REPLACE FUNCTION private.guard_profile_identity_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_auth_email TEXT;
  v_auth_phone TEXT;
BEGIN
  IF current_user IN ('postgres', 'service_role', 'supabase_admin') THEN
    RETURN NEW;
  END IF;

  IF NEW.email IS DISTINCT FROM OLD.email OR NEW.phone_number IS DISTINCT FROM OLD.phone_number THEN
    SELECT COALESCE(u.email, ''), NULLIF(TRIM(COALESCE(u.phone, '')), '')
    INTO v_auth_email, v_auth_phone
    FROM auth.users u
    WHERE u.id = NEW.id;

    IF NEW.email IS DISTINCT FROM OLD.email AND NEW.email IS DISTINCT FROM COALESCE(v_auth_email, '') THEN
      RAISE EXCEPTION 'Unauthorized modification of verified email' USING ERRCODE = '42501';
    END IF;

    IF NEW.phone_number IS DISTINCT FROM OLD.phone_number AND NEW.phone_number IS DISTINCT FROM v_auth_phone THEN
      RAISE EXCEPTION 'Unauthorized modification of verified phone_number' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.guard_profile_identity_columns() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_profiles_guard_identity ON public.profiles;
CREATE TRIGGER trg_profiles_guard_identity
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.guard_profile_identity_columns();

-- 3. Non-destructive integrity bounds on jaap_sessions & subscription date windows
ALTER TABLE public.jaap_sessions
  DROP CONSTRAINT IF EXISTS jaap_sessions_bounds_check,
  ADD CONSTRAINT jaap_sessions_bounds_check
    CHECK (completed_count <= target_count AND target_count <= 100000);

ALTER TABLE public.subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_trial_dates_check,
  ADD CONSTRAINT subscriptions_trial_dates_check
    CHECK (trial_end_date IS NULL OR trial_start_date IS NULL OR trial_end_date >= trial_start_date),
  DROP CONSTRAINT IF EXISTS subscriptions_period_dates_check,
  ADD CONSTRAINT subscriptions_period_dates_check
    CHECK (subscription_end_date IS NULL OR subscription_start_date IS NULL OR subscription_end_date >= subscription_start_date);
