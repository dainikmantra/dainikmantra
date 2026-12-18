import 'react-native-url-polyfill/auto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { configureMediaResolver, type Database } from '@dainikmantra/shared';
import { ExpoChunkedSecureStore } from './secureStorage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ??
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
  '';
const assetBaseUrl = process.env.EXPO_PUBLIC_ASSET_BASE_URL?.trim() ?? '';
const useSupabaseStorage = process.env.EXPO_PUBLIC_USE_SUPABASE_STORAGE === 'true';

configureMediaResolver({
  supabaseUrl,
  webOriginUrl: assetBaseUrl,
  useSupabaseStorageForAssets: useSupabaseStorage,
});

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient<Database> | null = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: ExpoChunkedSecureStore,
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;
