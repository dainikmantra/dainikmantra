-- DainikMantra Advisor Security & Performance Fixes
-- 1. Restrict public.rls_auto_enable() execution from anon/authenticated
-- Guarded: the function exists only in projects created with dashboard auto-RLS, so a fresh
-- database (supabase db reset, branches, disaster recovery) must not fail here.
DO $$
BEGIN
  IF to_regprocedure('public.rls_auto_enable()') IS NOT NULL THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated';
  END IF;
END $$;

-- 2. Add covering indexes for foreign keys
CREATE INDEX IF NOT EXISTS idx_jaap_sessions_deity ON public.jaap_sessions (deity_id);
CREATE INDEX IF NOT EXISTS idx_jaap_sessions_mantra ON public.jaap_sessions (mantra_id);
CREATE INDEX IF NOT EXISTS idx_user_favourites_mantra ON public.user_favourites (mantra_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_deity ON public.user_preferences (preferred_deity_id);

-- 3. Split admin FOR ALL policies into INSERT/UPDATE/DELETE so there is only ONE permissive SELECT policy per role/action

-- deities
DROP POLICY IF EXISTS "Admins can manage deities" ON public.deities;
CREATE POLICY "Admins can insert deities" ON public.deities FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can update deities" ON public.deities FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can delete deities" ON public.deities FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- weekday_deities
DROP POLICY IF EXISTS "Admins can manage weekday deities" ON public.weekday_deities;
CREATE POLICY "Admins can insert weekday deities" ON public.weekday_deities FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can update weekday deities" ON public.weekday_deities FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can delete weekday deities" ON public.weekday_deities FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- mantras
DROP POLICY IF EXISTS "Admins can manage mantras" ON public.mantras;
CREATE POLICY "Admins can insert mantras" ON public.mantras FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can update mantras" ON public.mantras FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can delete mantras" ON public.mantras FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- pooja_guides
DROP POLICY IF EXISTS "Admins can manage pooja guides" ON public.pooja_guides;
CREATE POLICY "Admins can insert pooja guides" ON public.pooja_guides FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can update pooja guides" ON public.pooja_guides FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can delete pooja guides" ON public.pooja_guides FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- audio_tracks
DROP POLICY IF EXISTS "Admins can manage audio tracks" ON public.audio_tracks;
CREATE POLICY "Admins can insert audio tracks" ON public.audio_tracks FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can update audio tracks" ON public.audio_tracks FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can delete audio tracks" ON public.audio_tracks FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- darshan_images
DROP POLICY IF EXISTS "Admins can manage darshan images" ON public.darshan_images;
CREATE POLICY "Admins can insert darshan images" ON public.darshan_images FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can update darshan images" ON public.darshan_images FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can delete darshan images" ON public.darshan_images FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- rashifal
DROP POLICY IF EXISTS "Admins can manage rashifal" ON public.rashifal;
CREATE POLICY "Admins can insert rashifal" ON public.rashifal FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can update rashifal" ON public.rashifal FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
CREATE POLICY "Admins can delete rashifal" ON public.rashifal FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));
