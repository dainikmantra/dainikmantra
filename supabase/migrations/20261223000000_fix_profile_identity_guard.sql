-- =============================================================================
-- Fix: private.guard_profile_identity_columns() never ran its check.
-- The function is SECURITY DEFINER, so inside it `current_user` is the function owner
-- (postgres) and the early return always applied. Any signed-in user could therefore set
-- profiles.email / profiles.phone_number to someone else's value.
--
-- The caller is now identified by the JWT role, and both columns are always copied from
-- auth.users for client writes. Client upserts keep working: a stale or missing value is
-- corrected instead of failing the whole save.
-- =============================================================================
CREATE OR REPLACE FUNCTION private.guard_profile_identity_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Only API clients are restricted. Dashboard SQL, auth triggers and service_role are not.
  IF COALESCE((SELECT auth.role()), '') NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(u.email, ''), NULLIF(TRIM(COALESCE(u.phone, '')), '')
  INTO NEW.email, NEW.phone_number
  FROM auth.users u
  WHERE u.id = NEW.id;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.guard_profile_identity_columns() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_profiles_guard_identity ON public.profiles;
CREATE TRIGGER trg_profiles_guard_identity
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.guard_profile_identity_columns();

-- Repair any profile whose identity columns no longer match the verified account.
UPDATE public.profiles p
SET email = COALESCE(u.email, ''),
    phone_number = NULLIF(TRIM(COALESCE(u.phone, '')), '')
FROM auth.users u
WHERE u.id = p.id
  AND (
    p.email IS DISTINCT FROM COALESCE(u.email, '')
    OR p.phone_number IS DISTINCT FROM NULLIF(TRIM(COALESCE(u.phone, '')), '')
  );
