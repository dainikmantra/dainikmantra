export interface MediaResolverConfig {
  supabaseUrl?: string;
  webOriginUrl?: string;
  useSupabaseStorageForAssets?: boolean;
}

const DEFAULT_CONFIG: MediaResolverConfig = {};

let activeConfig: MediaResolverConfig = { ...DEFAULT_CONFIG };

/**
 * Configures global media resolution options for both Web (Vite) and Mobile (Expo / React Native).
 */
export function configureMediaResolver(config: MediaResolverConfig): void {
  activeConfig = {
    supabaseUrl: config.supabaseUrl?.trim().replace(/\/+$/, ''),
    webOriginUrl: config.webOriginUrl?.trim().replace(/\/+$/, ''),
    useSupabaseStorageForAssets: Boolean(config.useSupabaseStorageForAssets),
  };
}

/**
 * Builds a public Supabase Storage URL for any object in a public bucket.
 */
export function buildSupabasePublicStorageUrl(
  supabaseUrl: string,
  bucket: string,
  objectPath: string
): string {
  const base = supabaseUrl.trim().replace(/\/+$/, '');
  const cleanBucket = bucket.replace(/^\/+|\/+$/g, '');
  const cleanObject = objectPath.replace(/^\/+/, '');
  return `${base}/storage/v1/object/public/${cleanBucket}/${cleanObject}`;
}

/**
 * Maps canonical `/assets/...` web asset paths to their matching Supabase Storage bucket + object path.
 */
export function mapAssetPathToStorageObject(
  assetPath: string
): { bucket: string; objectPath: string } | null {
  const clean = assetPath.trim();
  if (clean.startsWith('/assets/images/deities/')) {
    return {
      bucket: 'darshan-images',
      objectPath: clean.slice('/assets/images/deities/'.length),
    };
  }
  if (clean.startsWith('/assets/audio/meditation/')) {
    return {
      bucket: 'meditation-audio',
      objectPath: clean.slice('/assets/audio/meditation/'.length),
    };
  }
  if (clean.startsWith('/assets/audio/temple/')) {
    return {
      bucket: 'meditation-audio',
      objectPath: `temple/${clean.slice('/assets/audio/temple/'.length)}`,
    };
  }
  if (clean.startsWith('/assets/audio/aarti/')) {
    return {
      bucket: 'aarti-audio',
      objectPath: clean.slice('/assets/audio/aarti/'.length),
    };
  }
  if (clean.startsWith('/assets/audio/bhajan/')) {
    return {
      bucket: 'bhajan-audio',
      objectPath: clean.slice('/assets/audio/bhajan/'.length),
    };
  }
  if (clean.startsWith('/assets/audio/chalisa/')) {
    return {
      bucket: 'chalisa-audio',
      objectPath: clean.slice('/assets/audio/chalisa/'.length),
    };
  }
  if (clean.startsWith('/assets/audio/mantra/')) {
    return {
      bucket: 'mantra-audio',
      objectPath: clean.slice('/assets/audio/mantra/'.length),
    };
  }
  return null;
}

/**
 * Resolves any DainikMantra media path across both Web and React Native Expo Android:
 * - Full URLs (`https://...` / `http://...`) pass through unchanged.
 * - Canonical storage URIs (`storage://bucket/object`) expand to Supabase Storage public URLs.
 * - Web-relative `/assets/...` paths resolve to:
 *   1) Supabase Storage public URL when `useSupabaseStorageForAssets` is enabled, OR
 *   2) Absolute `webOriginUrl + path` for mobile / headless clients when `webOriginUrl` is set, OR
 *   3) Relative `/assets/...` path on the web app origin.
 */
export function resolveMediaUrl(
  rawPath?: string | null,
  overrideConfig?: MediaResolverConfig
): string | undefined {
  if (!rawPath) return undefined;
  const trimmed = rawPath.trim();
  if (!trimmed) return undefined;

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const cfg: MediaResolverConfig = overrideConfig
    ? {
        supabaseUrl: (overrideConfig.supabaseUrl ?? activeConfig.supabaseUrl)?.trim().replace(/\/+$/, ''),
        webOriginUrl: (overrideConfig.webOriginUrl ?? activeConfig.webOriginUrl)?.trim().replace(/\/+$/, ''),
        useSupabaseStorageForAssets:
          overrideConfig.useSupabaseStorageForAssets ?? activeConfig.useSupabaseStorageForAssets,
      }
    : activeConfig;

  if (trimmed.startsWith('storage://')) {
    const rest = trimmed.slice('storage://'.length);
    const slashIdx = rest.indexOf('/');
    if (slashIdx > 0 && cfg.supabaseUrl) {
      const bucket = rest.slice(0, slashIdx);
      const objectPath = rest.slice(slashIdx + 1);
      return buildSupabasePublicStorageUrl(cfg.supabaseUrl, bucket, objectPath);
    }
    return undefined;
  }

  if (trimmed.startsWith('/assets/')) {
    if (cfg.useSupabaseStorageForAssets && cfg.supabaseUrl) {
      const mapped = mapAssetPathToStorageObject(trimmed);
      if (mapped) {
        return buildSupabasePublicStorageUrl(cfg.supabaseUrl, mapped.bucket, mapped.objectPath);
      }
    }
    if (cfg.webOriginUrl) {
      return `${cfg.webOriginUrl}${trimmed}`;
    }
    return trimmed;
  }

  return trimmed;
}
