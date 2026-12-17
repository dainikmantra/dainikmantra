import type { ImageSourcePropType } from 'react-native';
import { resolveMediaUrl } from '@dainikmantra/shared';

/**
 * Local bundled devotional assets inside `apps/mobile/assets/`.
 * Gives instant offline rendering for verified local portraits and WAV meditation tracks
 * without relying solely on a remote web origin.
 */
const BUNDLED_DEITY_IMAGES: Record<string, ImageSourcePropType> = {
  '/assets/images/deities/shiva/shiva-portrait-01.webp': require('../../assets/deities/shiva.webp'),
  '/assets/images/deities/vishnu/vishnu-portrait-01.webp': require('../../assets/deities/vishnu.webp'),
  '/assets/images/deities/krishna/krishna-portrait-01.webp': require('../../assets/deities/krishna.webp'),
  '/assets/images/deities/ganesh/ganesh-portrait-01.webp': require('../../assets/deities/ganesha.webp'),
  '/assets/images/deities/hanuman/hanuman-portrait-01.webp': require('../../assets/deities/hanuman.webp'),
  '/assets/images/deities/durga/durga-portrait-01.webp': require('../../assets/deities/durga.webp'),
  '/assets/images/deities/lakshmi/lakshmi-portrait-01.webp': require('../../assets/deities/lakshmi.webp'),
  '/assets/images/deities/saraswati/saraswati-portrait-01.webp': require('../../assets/deities/saraswati.webp'),
  '/assets/images/deities/surya/surya-portrait-01.webp': require('../../assets/deities/surya.webp'),
  '/assets/images/deities/shani/shani-portrait-01.webp': require('../../assets/deities/shani.webp'),
  '/assets/images/deities/brihaspati/brihaspati-portrait-01.webp': require('../../assets/deities/brihaspati.webp'),
};

const BUNDLED_AUDIO_ASSETS: Record<string, number> = {
  '/assets/audio/meditation/tanpura-meditation.wav': require('../../assets/audio/meditation/tanpura-meditation.wav'),
  '/assets/audio/meditation/om-resonance.wav': require('../../assets/audio/meditation/om-resonance.wav'),
  '/assets/audio/temple/temple-bell-ambience.wav': require('../../assets/audio/temple/temple-bell-ambience.wav'),
};

export const BRAND_LOGO_ASSET: ImageSourcePropType = require('../../assets/icon.png');

/**
 * Resolves a DB/shared `storagePath` into an Expo/React Native `<Image source={...} />`.
 * Never falls back to an unrelated deity portrait; returns `null` when unavailable.
 */
export function resolveMobileImageSource(storagePath?: string | null): ImageSourcePropType | null {
  if (!storagePath) return null;
  const trimmed = storagePath.trim();
  if (!trimmed) return null;

  if (BUNDLED_DEITY_IMAGES[trimmed]) {
    return BUNDLED_DEITY_IMAGES[trimmed];
  }

  const resolved = resolveMediaUrl(trimmed);
  if (resolved && /^https?:\/\//i.test(resolved)) {
    return { uri: resolved };
  }

  return null;
}

/**
 * Resolves a DB/shared audio `filePath` into an `expo-audio` AudioSource (`number` or `{ uri }`).
 * Returns `null` if unavailable or unresolvable so we never pretend a missing track is playable.
 */
export function resolveMobileAudioSource(filePath?: string | null): number | { uri: string } | null {
  if (!filePath) return null;
  const trimmed = filePath.trim();
  if (!trimmed) return null;

  if (BUNDLED_AUDIO_ASSETS[trimmed] !== undefined) {
    return BUNDLED_AUDIO_ASSETS[trimmed];
  }

  const resolved = resolveMediaUrl(trimmed);
  if (resolved && /^https?:\/\//i.test(resolved)) {
    return { uri: resolved };
  }

  return null;
}
