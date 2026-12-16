-- DainikMantra Phase 5: Core Normalized Schema, Indexes, Triggers & Row Level Security
-- Safe, non-destructive migration for empty public schema.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;

-- Updated_at trigger helper in private schema
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- 0. Server-controlled Admin Roles (zero client write policies)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read own role"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- =============================================================================
-- A. profiles
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT 'साधक',
  email TEXT NOT NULL DEFAULT '',
  profile_image TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'hi' CHECK (preferred_language IN ('hi', 'en')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- =============================================================================
-- B. deities
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.deities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_hindi TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  theme TEXT NOT NULL,
  short_description TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  significance TEXT NOT NULL DEFAULT '',
  primary_image TEXT,
  source_reference TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'NEEDS_REVIEW'
    CHECK (verification_status IN ('DRAFT', 'NEEDS_REVIEW', 'VERIFIED', 'PUBLISHED')),
  publication_status TEXT NOT NULL DEFAULT 'PUBLISHED'
    CHECK (publication_status IN ('DRAFT', 'PUBLISHED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.deities ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_deities_pub_status ON public.deities (publication_status, slug);

CREATE TRIGGER trg_deities_updated_at
  BEFORE UPDATE ON public.deities
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

CREATE POLICY "Public can read published deities"
  ON public.deities FOR SELECT TO anon, authenticated
  USING (
    publication_status = 'PUBLISHED'
    OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

CREATE POLICY "Admins can manage deities"
  ON public.deities FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- =============================================================================
-- C. weekday_deities (Many-to-Many: 1 weekday -> multiple deities)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.weekday_deities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  weekday TEXT NOT NULL CHECK (weekday IN ('sunday','monday','tuesday','wednesday','thursday','friday','saturday')),
  deity_id UUID NOT NULL REFERENCES public.deities(id) ON DELETE CASCADE,
  association_type TEXT NOT NULL DEFAULT 'widespread_tradition',
  association_label TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 1,
  source_reference TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'NEEDS_REVIEW'
    CHECK (verification_status IN ('DRAFT', 'NEEDS_REVIEW', 'VERIFIED', 'PUBLISHED')),
  publication_status TEXT NOT NULL DEFAULT 'PUBLISHED'
    CHECK (publication_status IN ('DRAFT', 'PUBLISHED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (weekday, deity_id)
);

ALTER TABLE public.weekday_deities ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_weekday_deities_day ON public.weekday_deities (weekday, sort_order);
CREATE INDEX IF NOT EXISTS idx_weekday_deities_deity ON public.weekday_deities (deity_id);

CREATE POLICY "Public can read published weekday deities"
  ON public.weekday_deities FOR SELECT TO anon, authenticated
  USING (
    publication_status = 'PUBLISHED'
    OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

CREATE POLICY "Admins can manage weekday deities"
  ON public.weekday_deities FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- =============================================================================
-- D. mantras
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.mantras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  deity_id UUID NOT NULL REFERENCES public.deities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  title_english TEXT NOT NULL DEFAULT '',
  sanskrit_text TEXT NOT NULL,
  hindi_pronunciation TEXT NOT NULL,
  hindi_meaning TEXT NOT NULL,
  word_by_word_meaning JSONB NOT NULL DEFAULT '[]'::jsonb,
  detailed_explanation TEXT NOT NULL DEFAULT '',
  traditional_context TEXT NOT NULL DEFAULT '',
  audio_url TEXT,
  category TEXT NOT NULL,
  recommended_repetitions INTEGER NOT NULL DEFAULT 108 CHECK (recommended_repetitions > 0),
  repetition_guidance_note TEXT NOT NULL DEFAULT '',
  source_title TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL DEFAULT 'Traditional',
  source_reference TEXT NOT NULL DEFAULT '',
  tradition_notes TEXT,
  verification_status TEXT NOT NULL DEFAULT 'NEEDS_REVIEW'
    CHECK (verification_status IN ('DRAFT', 'NEEDS_REVIEW', 'VERIFIED', 'PUBLISHED')),
  publication_status TEXT NOT NULL DEFAULT 'PUBLISHED'
    CHECK (publication_status IN ('DRAFT', 'PUBLISHED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.mantras ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_mantras_deity ON public.mantras (deity_id);
CREATE INDEX IF NOT EXISTS idx_mantras_category_pub ON public.mantras (category, publication_status);

CREATE TRIGGER trg_mantras_updated_at
  BEFORE UPDATE ON public.mantras
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

CREATE POLICY "Public can read published mantras"
  ON public.mantras FOR SELECT TO anon, authenticated
  USING (
    publication_status = 'PUBLISHED'
    OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

CREATE POLICY "Admins can manage mantras"
  ON public.mantras FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- =============================================================================
-- E. pooja_guides
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.pooja_guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  deity_id UUID NOT NULL REFERENCES public.deities(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  weekday TEXT CHECK (weekday IS NULL OR weekday IN ('sunday','monday','tuesday','wednesday','thursday','friday','saturday')),
  associated_weekdays TEXT[] NOT NULL DEFAULT '{}'::text[],
  description TEXT NOT NULL DEFAULT '',
  introduction TEXT NOT NULL DEFAULT '',
  preparation JSONB NOT NULL DEFAULT '[]'::jsonb,
  pooja_vidhi JSONB NOT NULL DEFAULT '[]'::jsonb,
  samagri JSONB NOT NULL DEFAULT '[]'::jsonb,
  relevant_mantra_slugs TEXT[] NOT NULL DEFAULT '{}'::text[],
  aarti_info JSONB NOT NULL DEFAULT '{}'::jsonb,
  concluding_practices JSONB NOT NULL DEFAULT '[]'::jsonb,
  important_notes TEXT NOT NULL DEFAULT '',
  source_reference TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'NEEDS_REVIEW'
    CHECK (verification_status IN ('DRAFT', 'NEEDS_REVIEW', 'VERIFIED', 'PUBLISHED')),
  publication_status TEXT NOT NULL DEFAULT 'PUBLISHED'
    CHECK (publication_status IN ('DRAFT', 'PUBLISHED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.pooja_guides ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_pooja_guides_deity ON public.pooja_guides (deity_id);

CREATE TRIGGER trg_pooja_guides_updated_at
  BEFORE UPDATE ON public.pooja_guides
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

CREATE POLICY "Public can read published pooja guides"
  ON public.pooja_guides FOR SELECT TO anon, authenticated
  USING (
    publication_status = 'PUBLISHED'
    OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

CREATE POLICY "Admins can manage pooja guides"
  ON public.pooja_guides FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- =============================================================================
-- F. audio_tracks
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.audio_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  deity_id UUID REFERENCES public.deities(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  title_english TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('AARTI','BHAJAN','MANTRA','CHALISA','STOTRA','MEDITATION','INSTRUMENTAL','TEMPLE')),
  file_path TEXT NOT NULL,
  download_filename TEXT NOT NULL DEFAULT '',
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  language TEXT NOT NULL DEFAULT 'Instrumental',
  source_name TEXT NOT NULL DEFAULT '',
  ownership_type TEXT NOT NULL DEFAULT 'ORIGINAL',
  commercial_use_allowed BOOLEAN NOT NULL DEFAULT false,
  redistribution_allowed BOOLEAN NOT NULL DEFAULT false,
  download_allowed BOOLEAN NOT NULL DEFAULT false,
  publication_status TEXT NOT NULL DEFAULT 'PUBLISHED' CHECK (publication_status IN ('DRAFT', 'PUBLISHED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.audio_tracks ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_audio_tracks_cat_pub ON public.audio_tracks (category, publication_status);
CREATE INDEX IF NOT EXISTS idx_audio_tracks_deity ON public.audio_tracks (deity_id);

CREATE TRIGGER trg_audio_tracks_updated_at
  BEFORE UPDATE ON public.audio_tracks
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

CREATE POLICY "Public can read published audio tracks"
  ON public.audio_tracks FOR SELECT TO anon, authenticated
  USING (
    publication_status = 'PUBLISHED'
    OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

CREATE POLICY "Admins can manage audio tracks"
  ON public.audio_tracks FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- =============================================================================
-- G. darshan_images
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.darshan_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deity_id UUID NOT NULL REFERENCES public.deities(id) ON DELETE CASCADE,
  image_path TEXT NOT NULL,
  image_title TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL DEFAULT 'custom_ai_devotional_artwork',
  ownership_details TEXT NOT NULL DEFAULT '',
  approval_status TEXT NOT NULL DEFAULT 'PENDING_REVIEW'
    CHECK (approval_status IN ('PENDING_REVIEW', 'APPROVED', 'REJECTED')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  festival_tag TEXT,
  scheduled_date_ist DATE,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.darshan_images ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_darshan_images_deity_status ON public.darshan_images (deity_id, approval_status, is_active);

CREATE POLICY "Public can read approved active darshan images"
  ON public.darshan_images FOR SELECT TO anon, authenticated
  USING (
    (approval_status = 'APPROVED' AND is_active = true)
    OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

CREATE POLICY "Admins can manage darshan images"
  ON public.darshan_images FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- =============================================================================
-- H. jaap_sessions
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.jaap_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  deity_id UUID REFERENCES public.deities(id) ON DELETE SET NULL,
  mantra_id UUID REFERENCES public.mantras(id) ON DELETE SET NULL,
  mantra_slug TEXT NOT NULL DEFAULT '',
  mantra_title TEXT NOT NULL DEFAULT '',
  target_count INTEGER NOT NULL CHECK (target_count > 0),
  completed_count INTEGER NOT NULL CHECK (completed_count >= 0),
  duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('in_progress', 'paused', 'completed')),
  client_session_key TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, client_session_key)
);

ALTER TABLE public.jaap_sessions ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_jaap_sessions_user_created ON public.jaap_sessions (user_id, created_at DESC);

CREATE POLICY "Users can read own jaap sessions"
  ON public.jaap_sessions FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own jaap sessions"
  ON public.jaap_sessions FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own jaap sessions"
  ON public.jaap_sessions FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own jaap sessions"
  ON public.jaap_sessions FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- =============================================================================
-- I. user_favourites
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.user_favourites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mantra_id UUID NOT NULL REFERENCES public.mantras(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, mantra_id)
);

ALTER TABLE public.user_favourites ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_user_favourites_user ON public.user_favourites (user_id, created_at DESC);

CREATE POLICY "Users can read own favourites"
  ON public.user_favourites FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own favourites"
  ON public.user_favourites FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own favourites"
  ON public.user_favourites FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- =============================================================================
-- J. user_preferences
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_deity_id UUID REFERENCES public.deities(id) ON DELETE SET NULL,
  preferred_language TEXT NOT NULL DEFAULT 'hi' CHECK (preferred_language IN ('hi', 'en')),
  selected_rashi TEXT NOT NULL DEFAULT 'mesh'
    CHECK (selected_rashi IN ('mesh','vrishabh','mithun','kark','singh','kanya','tula','vrishchik','dhanu','makar','kumbh','meen')),
  daily_reminders_enabled BOOLEAN NOT NULL DEFAULT false,
  daily_pooja_reminder BOOLEAN NOT NULL DEFAULT false,
  daily_mantra_reminder BOOLEAN NOT NULL DEFAULT false,
  notification_time TIME NOT NULL DEFAULT '06:30:00',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

CREATE POLICY "Users can read own preferences"
  ON public.user_preferences FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own preferences"
  ON public.user_preferences FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own preferences"
  ON public.user_preferences FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- =============================================================================
-- K. rashifal
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.rashifal (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zodiac_sign TEXT NOT NULL
    CHECK (zodiac_sign IN ('mesh','vrishabh','mithun','kark','singh','kanya','tula','vrishchik','dhanu','makar','kumbh','meen')),
  prediction_date DATE NOT NULL,
  general_prediction TEXT NOT NULL,
  career TEXT NOT NULL DEFAULT '',
  finance TEXT NOT NULL DEFAULT '',
  relationships TEXT NOT NULL DEFAULT '',
  health_and_wellbeing TEXT NOT NULL DEFAULT '',
  lucky_colour TEXT NOT NULL DEFAULT '',
  lucky_number INTEGER,
  is_demo_content BOOLEAN NOT NULL DEFAULT true,
  source_reference TEXT NOT NULL DEFAULT '',
  publication_status TEXT NOT NULL DEFAULT 'PUBLISHED'
    CHECK (publication_status IN ('DRAFT', 'PUBLISHED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (zodiac_sign, prediction_date)
);

ALTER TABLE public.rashifal ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_rashifal_date_pub ON public.rashifal (prediction_date, publication_status);

CREATE TRIGGER trg_rashifal_updated_at
  BEFORE UPDATE ON public.rashifal
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

CREATE POLICY "Public can read published rashifal"
  ON public.rashifal FOR SELECT TO anon, authenticated
  USING (
    publication_status = 'PUBLISHED'
    OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

CREATE POLICY "Admins can manage rashifal"
  ON public.rashifal FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'));

-- =============================================================================
-- Auth signup trigger (auto-creates profile & preferences row)
-- =============================================================================
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), 'साधक'),
    COALESCE(NEW.email, '')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.handle_new_user() FROM PUBLIC;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();
