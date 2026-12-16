import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getAudioById as getStaticAudioById,
  getDeitiesForWeekday as getStaticDeitiesForWeekday,
  getDeityBySlug as getStaticDeityBySlug,
  getMantraBySlug as getStaticMantraBySlug,
  getPoojaGuideByDeityId as getStaticPoojaGuideByDeityId,
  type AudioItem,
  type DeityImageRecord,
  type DeityRecord,
  type DeityWeekdayRelation,
  type Mantra,
  type PoojaGuide,
  type WeekdayKey,
} from '@dainikmantra/shared';
import {
  buildStaticFallbackBundle,
  fetchDevotionalContentBundle,
  type DevotionalContentBundle,
} from '../services/contentService';

interface ContentContextValue {
  deities: DeityRecord[];
  weekdayRelations: DeityWeekdayRelation[];
  mantras: Mantra[];
  poojaGuides: PoojaGuide[];
  audioTracks: AudioItem[];
  darshanImages: DeityImageRecord[];
  deityUuidBySlug: Record<string, string>;
  mantraUuidBySlug: Record<string, string>;
  isLoading: boolean;
  dataSource: 'supabase' | 'fallback';
  contentError: string | null;
  refreshContent: () => Promise<void>;
  getDeityBySlug: (slug: string) => DeityRecord | undefined;
  getDeityById: (id: string) => DeityRecord | undefined;
  getDeitiesForWeekday: (
    weekdayKey: WeekdayKey
  ) => Array<{ relation: DeityWeekdayRelation; deity: DeityRecord }>;
  getMantraBySlug: (slug: string) => Mantra | undefined;
  getPoojaGuideByDeityId: (deityId: string) => PoojaGuide | undefined;
  getAudioById: (id: string) => AudioItem | undefined;
}

const ContentContext = createContext<ContentContextValue | null>(null);

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [bundle, setBundle] = useState<DevotionalContentBundle>(() => buildStaticFallbackBundle(null));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    const next = await fetchDevotionalContentBundle();
    setBundle(next);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const getDeityBySlug = useCallback(
    (slug: string) => bundle.deities.find((d) => d.slug === slug) ?? getStaticDeityBySlug(slug),
    [bundle.deities]
  );

  const getDeityById = useCallback(
    (id: string) => bundle.deities.find((d) => d.id === id),
    [bundle.deities]
  );

  const getDeitiesForWeekday = useCallback(
    (weekdayKey: WeekdayKey) => {
      const relations = bundle.weekdayRelations
        .filter((r) => r.weekdayKey === weekdayKey && r.publicationStatus === 'PUBLISHED')
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const resolved: Array<{ relation: DeityWeekdayRelation; deity: DeityRecord }> = [];
      for (const rel of relations) {
        const deity = bundle.deities.find((d) => d.id === rel.deityId);
        if (deity) {
          resolved.push({ relation: rel, deity });
        }
      }
      return resolved.length > 0 ? resolved : getStaticDeitiesForWeekday(weekdayKey);
    },
    [bundle.deities, bundle.weekdayRelations]
  );

  const getMantraBySlug = useCallback(
    (slug: string) => bundle.mantras.find((m) => m.slug === slug) ?? getStaticMantraBySlug(slug),
    [bundle.mantras]
  );

  const getPoojaGuideByDeityId = useCallback(
    (deityId: string) =>
      bundle.poojaGuides.find((pg) => pg.deityId === deityId) ??
      getStaticPoojaGuideByDeityId(deityId),
    [bundle.poojaGuides]
  );

  const getAudioById = useCallback(
    (id: string) => bundle.audioTracks.find((a) => a.id === id) ?? getStaticAudioById(id),
    [bundle.audioTracks]
  );

  const value = useMemo<ContentContextValue>(
    () => ({
      deities: bundle.deities,
      weekdayRelations: bundle.weekdayRelations,
      mantras: bundle.mantras,
      poojaGuides: bundle.poojaGuides,
      audioTracks: bundle.audioTracks,
      darshanImages: bundle.darshanImages,
      deityUuidBySlug: bundle.deityUuidBySlug,
      mantraUuidBySlug: bundle.mantraUuidBySlug,
      isLoading,
      dataSource: bundle.source,
      contentError: bundle.errorMessage,
      refreshContent: loadContent,
      getDeityBySlug,
      getDeityById,
      getDeitiesForWeekday,
      getMantraBySlug,
      getPoojaGuideByDeityId,
      getAudioById,
    }),
    [
      bundle,
      isLoading,
      loadContent,
      getDeityBySlug,
      getDeityById,
      getDeitiesForWeekday,
      getMantraBySlug,
      getPoojaGuideByDeityId,
      getAudioById,
    ]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useDevotionalContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useDevotionalContent must be used within ContentProvider');
  }
  return ctx;
}
