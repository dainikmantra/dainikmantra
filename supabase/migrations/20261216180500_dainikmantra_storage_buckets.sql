-- DainikMantra Phase 5: Storage Buckets & Access Policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('deity-images', 'deity-images', true, 5242880, ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('darshan-images', 'darshan-images', true, 5242880, ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('mantra-audio', 'mantra-audio', true, 26214400, ARRAY['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav']),
  ('aarti-audio', 'aarti-audio', true, 26214400, ARRAY['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav']),
  ('bhajan-audio', 'bhajan-audio', true, 26214400, ARRAY['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav']),
  ('chalisa-audio', 'chalisa-audio', true, 26214400, ARRAY['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav']),
  ('meditation-audio', 'meditation-audio', true, 52428800, ARRAY['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav']),
  ('user-profiles', 'user-profiles', false, 2097152, ARRAY['image/webp', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

-- Public read for devotional media buckets (images & audio)
CREATE POLICY "Public read for devotional storage buckets"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (
    bucket_id IN (
      'deity-images',
      'darshan-images',
      'mantra-audio',
      'aarti-audio',
      'bhajan-audio',
      'chalisa-audio',
      'meditation-audio'
    )
  );

-- Admin-only upload/update/delete for devotional media buckets
CREATE POLICY "Admins can upload devotional media"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN (
      'deity-images',
      'darshan-images',
      'mantra-audio',
      'aarti-audio',
      'bhajan-audio',
      'chalisa-audio',
      'meditation-audio'
    )
    AND EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

CREATE POLICY "Admins can update devotional media"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id IN (
      'deity-images',
      'darshan-images',
      'mantra-audio',
      'aarti-audio',
      'bhajan-audio',
      'chalisa-audio',
      'meditation-audio'
    )
    AND EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  )
  WITH CHECK (
    bucket_id IN (
      'deity-images',
      'darshan-images',
      'mantra-audio',
      'aarti-audio',
      'bhajan-audio',
      'chalisa-audio',
      'meditation-audio'
    )
    AND EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

CREATE POLICY "Admins can delete devotional media"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id IN (
      'deity-images',
      'darshan-images',
      'mantra-audio',
      'aarti-audio',
      'bhajan-audio',
      'chalisa-audio',
      'meditation-audio'
    )
    AND EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin')
  );

-- User profile avatar bucket: authenticated users manage ONLY their own <uid>/ folder (SELECT+INSERT+UPDATE+DELETE for upsert)
CREATE POLICY "Users can read own profile avatar"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'user-profiles'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY "Users can upload own profile avatar"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'user-profiles'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY "Users can update own profile avatar"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'user-profiles'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'user-profiles'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY "Users can delete own profile avatar"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'user-profiles'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
