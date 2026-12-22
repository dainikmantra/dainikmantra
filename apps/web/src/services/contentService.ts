import {
  AUDIO_LIBRARY,
  DEITIES,
  DEITY_IMAGE_COLLECTION,
  DEITY_WEEKDAY_RELATIONS,
  POOJA_GUIDES,
  RASHIFAL_DISCLAIMER_HINDI,
  RASHIFAL_LIST,
  sanitizePostgrestSearch,
  VERIFIED_MANTRAS,
  type AudioItem,
  type BhaktiAudioCategoryKey,
  type DailyHoroscopeRecord,
  type Database,
  type DeityImageRecord,
  type DeityRecord,
  type DeityThemeKey,
  type DeityWeekdayRelation,
  type EditorialStatus,
  type Mantra,
  type MantraCategoryKey,
  type PoojaGuide,
  type PoojaMaterial,
  type PoojaStep,
  type RashifalItem,
  type RashiKey,
  type WeekdayKey,
  type WordMeaning,
  translateActive,
} from '@dainikmantra/shared';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type DeityRow = Database['public']['Tables']['deities']['Row'];
type WeekdayDeityRow = Database['public']['Tables']['weekday_deities']['Row'];
type MantraRow = Database['public']['Tables']['mantras']['Row'];
type PoojaGuideRow = Database['public']['Tables']['pooja_guides']['Row'];
type AudioTrackRow = Database['public']['Tables']['audio_tracks']['Row'];
type DarshanImageRow = Database['public']['Tables']['darshan_images']['Row'];
type RashifalRow = Database['public']['Tables']['rashifal']['Row'];

export interface DevotionalContentBundle {
  deities: DeityRecord[];
  weekdayRelations: DeityWeekdayRelation[];
  mantras: Mantra[];
  poojaGuides: PoojaGuide[];
  audioTracks: AudioItem[];
  darshanImages: DeityImageRecord[];
  /** Maps semantic deityId ('deity-shiva') or slug ('shiva') -> Supabase UUID */
  deityUuidBySlug: Record<string, string>;
  /** Maps mantra slug -> Supabase UUID */
  mantraUuidBySlug: Record<string, string>;
  source: 'supabase' | 'fallback';
  errorMessage: string | null;
}

const STATIC_DEITY_BY_SLUG = new Map(DEITIES.map((d) => [d.slug, d]));
const STATIC_MANTRA_BY_SLUG = new Map(VERIFIED_MANTRAS.map((m) => [m.slug, m]));

function semanticDeityId(slug: string): string {
  return `deity-${slug}`;
}

function normalizeEditorialStatus(val: string): EditorialStatus {
  if (val === 'VERIFIED' || val === 'PUBLISHED') return 'VERIFIED';
  if (val === 'DRAFT') return 'DRAFT';
  return 'NEEDS_REVIEW';
}

function formatDurationSeconds(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function mapDeityRow(row: DeityRow): DeityRecord {
  const staticMatch = STATIC_DEITY_BY_SLUG.get(row.slug);
  return {
    id: semanticDeityId(row.slug),
    slug: row.slug,
    nameHindi: row.name_hindi,
    nameEnglish: row.name,
    theme: row.theme as DeityThemeKey,
    shortDescriptionHindi: row.short_description,
    introductionHindi: row.description,
    traditionalSignificanceHindi: row.significance,
    primaryPoojaGuideId: staticMatch?.primaryPoojaGuideId ?? `pooja-${row.slug}`,
    sourceReference: row.source_reference,
    verificationStatus: normalizeEditorialStatus(row.verification_status),
    publicationStatus: row.publication_status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMantraRow(row: MantraRow, deityByUuid: Map<string, DeityRecord>): Mantra {
  const deity = deityByUuid.get(row.deity_id);
  const staticMatch = STATIC_MANTRA_BY_SLUG.get(row.slug);
  const words = Array.isArray(row.word_by_word_meaning)
    ? (row.word_by_word_meaning as unknown as WordMeaning[])
    : [];

  return {
    id: row.id,
    slug: row.slug,
    titleHindi: row.title,
    titleEnglish: row.title_english,
    categoryKey: row.category as MantraCategoryKey,
    deityId: deity?.id ?? staticMatch?.deityId ?? 'deity-shiva',
    deityHindi: deity?.nameHindi ?? staticMatch?.deityHindi ?? 'देवता',
    deityEnglish: deity?.nameEnglish ?? staticMatch?.deityEnglish ?? 'Deity',
    deityTheme: (deity?.theme ?? staticMatch?.deityTheme ?? 'shiva') as DeityThemeKey,
    sanskritDevanagari: row.sanskrit_text,
    hindiPronunciation: row.hindi_pronunciation,
    wordByWordMeaningHindi: words,
    hindiMeaning: row.hindi_meaning,
    detailedExplanationHindi: row.detailed_explanation,
    traditionalContextHindi: row.traditional_context,
    suggestedCount: row.recommended_repetitions,
    repetitionGuidanceNoteHindi: row.repetition_guidance_note,
    sourceTitleHindi: row.source_title,
    sourceType: row.source_type as Mantra['sourceType'],
    sourceReference: row.source_reference,
    verificationStatus: normalizeEditorialStatus(row.verification_status),
    verificationNoteHindi:
      row.verification_status === 'VERIFIED'
        ? 'प्राथमिक शास्त्र संदर्भ से सत्यापित।'
        : 'पारंपरिक संकलन (प्राथमिक ग्रंथ संदर्भ समीक्षाधीन)।',
    traditionNotesHindi: row.tradition_notes ?? undefined,
    recommendedWeekdays: staticMatch?.recommendedWeekdays ?? ['monday'],
    audioStatus: row.audio_url ? 'verified' : 'unavailable_pending_verification',
    audioUrl: row.audio_url ?? undefined,
    publicationStatus: row.publication_status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPoojaGuideRow(row: PoojaGuideRow, deityByUuid: Map<string, DeityRecord>): PoojaGuide {
  const deity = deityByUuid.get(row.deity_id);
  const aartiObj = (row.aarti_info ?? {}) as Partial<PoojaGuide['aartiInfo']>;

  return {
    id: row.id,
    slug: row.slug,
    titleHindi: row.title,
    deityId: deity?.id ?? 'deity-shiva',
    deityNameHindi: deity?.nameHindi ?? 'देवता',
    deityTheme: (deity?.theme ?? 'shiva') as DeityThemeKey,
    associatedWeekdays: (row.associated_weekdays ?? []) as WeekdayKey[],
    significanceHindi: row.description,
    introductionHindi: row.introduction,
    preparationHindi: Array.isArray(row.preparation) ? (row.preparation as string[]) : [],
    samagriItems: Array.isArray(row.samagri) ? (row.samagri as unknown as PoojaMaterial[]) : [],
    stepsHindi: Array.isArray(row.pooja_vidhi) ? (row.pooja_vidhi as unknown as PoojaStep[]) : [],
    relevantMantraSlugs: row.relevant_mantra_slugs ?? [],
    aartiInfo: {
      titleHindi: aartiObj.titleHindi ?? 'पारंपरिक आरती',
      sourceReference: aartiObj.sourceReference ?? '',
      verificationStatus: normalizeEditorialStatus(aartiObj.verificationStatus ?? 'NEEDS_REVIEW'),
      guidanceHindi: aartiObj.guidanceHindi ?? '',
    },
    concludingPracticesHindi: Array.isArray(row.concluding_practices)
      ? (row.concluding_practices as string[])
      : [],
    importantNotesHindi: row.important_notes,
    sourceReference: row.source_reference,
    verificationStatus: normalizeEditorialStatus(row.verification_status),
    publicationStatus: row.publication_status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapAudioTrackRow(row: AudioTrackRow, deityByUuid: Map<string, DeityRecord>): AudioItem {
  const deity = row.deity_id ? deityByUuid.get(row.deity_id) : undefined;
  return {
    id: row.slug,
    titleHindi: row.title,
    titleEnglish: row.title_english,
    deityId: deity?.id ?? 'deity-shiva',
    deityNameHindi: deity?.nameHindi ?? 'सार्वभौम ध्यान',
    deityTheme: (deity?.theme ?? 'shiva') as DeityThemeKey,
    category: row.category.toLowerCase() as BhaktiAudioCategoryKey,
    filePath: row.file_path,
    downloadFilename: row.download_filename || `${row.slug}.wav`,
    durationLabel: formatDurationSeconds(row.duration_seconds),
    durationSeconds: row.duration_seconds,
    language: (row.language as AudioItem['language']) || 'Instrumental',
    sourceInfo: row.source_name,
    licenseInfo: `${row.ownership_type}${row.download_allowed ? ' — Download permitted' : ''}`,
    availabilityStatus: 'AVAILABLE',
    downloadPermitted: row.download_allowed,
    publicationStatus: row.publication_status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapDarshanImageRow(
  row: DarshanImageRow,
  deityByUuid: Map<string, DeityRecord>
): DeityImageRecord {
  const deity = deityByUuid.get(row.deity_id);
  const theme = (deity?.theme ?? 'shiva') as DeityThemeKey;
  const mobileKey =
    row.image_path.split('/').pop()?.replace(/\.[a-z]+$/i, '') ?? `${theme}_portrait_01`;

  return {
    id: row.id,
    deityId: deity?.id ?? 'deity-shiva',
    theme,
    storagePath: row.image_path,
    mobileAssetKey: mobileKey,
    titleHindi: row.image_title,
    titleEnglish: row.image_title,
    altHindi: row.alt_text,
    altEnglish: row.alt_text,
    aspectRatio: '3:4',
    width: 900,
    height: 1200,
    sourceInfo: row.source_type,
    licenseInfo: row.ownership_details,
    disclosureNoteHindi: 'DainikMantra कस्टम भक्ति कलाकृति',
    approvalStatus:
      row.approval_status === 'APPROVED' || row.approval_status === 'REJECTED'
        ? row.approval_status
        : 'PENDING_REVIEW',
    isActive: row.is_active,
    festivalSlug: row.festival_tag ?? undefined,
    scheduledDateIst: row.scheduled_date_ist ?? undefined,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.created_at,
  };
}

export function buildStaticFallbackBundle(errorMessage: string | null = null): DevotionalContentBundle {
  return {
    deities: DEITIES,
    weekdayRelations: DEITY_WEEKDAY_RELATIONS,
    mantras: VERIFIED_MANTRAS,
    poojaGuides: POOJA_GUIDES,
    audioTracks: AUDIO_LIBRARY,
    darshanImages: DEITY_IMAGE_COLLECTION,
    deityUuidBySlug: {},
    mantraUuidBySlug: {},
    source: 'fallback',
    errorMessage,
  };
}

export async function fetchDevotionalContentBundle(): Promise<DevotionalContentBundle> {
  if (!isSupabaseConfigured || !supabase) {
    return buildStaticFallbackBundle(null);
  }

  try {
    const [
      deitiesRes,
      weekdayRes,
      mantrasRes,
      poojaRes,
      audioRes,
      darshanRes,
    ] = await Promise.all([
      supabase.from('deities').select('*').eq('publication_status', 'PUBLISHED').order('name'),
      supabase
        .from('weekday_deities')
        .select('*')
        .eq('publication_status', 'PUBLISHED')
        .order('sort_order', { ascending: true }),
      supabase.from('mantras').select('*').eq('publication_status', 'PUBLISHED').order('title'),
      supabase.from('pooja_guides').select('*').eq('publication_status', 'PUBLISHED').order('title'),
      supabase.from('audio_tracks').select('*').eq('publication_status', 'PUBLISHED').order('title'),
      supabase
        .from('darshan_images')
        .select('*')
        .eq('approval_status', 'APPROVED')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
    ]);

    const firstError =
      deitiesRes.error ??
      weekdayRes.error ??
      mantrasRes.error ??
      poojaRes.error ??
      audioRes.error ??
      darshanRes.error;

    if (firstError) {
      return buildStaticFallbackBundle(translateActive('contentLoadIssue', { error: firstError.message }));
    }

    const deityRows = deitiesRes.data ?? [];
    if (deityRows.length === 0) {
      return buildStaticFallbackBundle(null);
    }

    const deityByUuid = new Map<string, DeityRecord>();
    const deityUuidBySlug: Record<string, string> = {};
    const deities = deityRows.map((row) => {
      const mapped = mapDeityRow(row);
      deityByUuid.set(row.id, mapped);
      deityUuidBySlug[row.slug] = row.id;
      return mapped;
    });

    const weekdayRelations: DeityWeekdayRelation[] = (weekdayRes.data ?? []).map(
      (row: WeekdayDeityRow) => {
        const deity = deityByUuid.get(row.deity_id);
        return {
          id: row.id,
          weekdayKey: row.weekday as WeekdayKey,
          deityId: deity?.id ?? 'deity-shiva',
          sortOrder: row.sort_order,
          associationType:
            row.association_type === 'regional_or_vrat_tradition'
              ? 'regional_or_vrat_tradition'
              : 'widespread_tradition',
          associationLabelHindi: row.association_label,
          shortContextHindi: row.description,
          sourceReference: row.source_reference,
          verificationStatus: normalizeEditorialStatus(row.verification_status),
          publicationStatus: row.publication_status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
          createdAt: row.created_at,
          updatedAt: row.created_at,
        };
      }
    );

    const mantraUuidBySlug: Record<string, string> = {};
    const mantras = (mantrasRes.data ?? []).map((row) => {
      mantraUuidBySlug[row.slug] = row.id;
      return mapMantraRow(row, deityByUuid);
    });

    const poojaGuides = (poojaRes.data ?? []).map((row) => mapPoojaGuideRow(row, deityByUuid));
    const audioTracks = (audioRes.data ?? []).map((row) => mapAudioTrackRow(row, deityByUuid));
    const darshanImages = (darshanRes.data ?? []).map((row) => mapDarshanImageRow(row, deityByUuid));

    return {
      deities,
      weekdayRelations: weekdayRelations.length > 0 ? weekdayRelations : DEITY_WEEKDAY_RELATIONS,
      mantras: mantras.length > 0 ? mantras : VERIFIED_MANTRAS,
      poojaGuides: poojaGuides.length > 0 ? poojaGuides : POOJA_GUIDES,
      audioTracks: audioTracks.length > 0 ? audioTracks : AUDIO_LIBRARY,
      darshanImages: darshanImages.length > 0 ? darshanImages : DEITY_IMAGE_COLLECTION,
      deityUuidBySlug,
      mantraUuidBySlug,
      source: 'supabase',
      errorMessage: null,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : translateActive('networkErrorGeneric');
    return buildStaticFallbackBundle(translateActive('contentServerUnreachable', { error: msg }));
  }
}

export async function fetchMantrasPaginated(params: {
  page: number;
  pageSize: number;
  category?: string;
  deityUuid?: string;
  search?: string;
}): Promise<{
  items: Mantra[];
  totalCount: number;
  source: 'supabase' | 'fallback';
  errorMessage: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    const start = (params.page - 1) * params.pageSize;
    return {
      items: VERIFIED_MANTRAS.slice(start, start + params.pageSize),
      totalCount: VERIFIED_MANTRAS.length,
      source: 'fallback',
      errorMessage: null,
    };
  }

  try {
    const from = Math.max(0, (params.page - 1) * params.pageSize);
    const to = from + params.pageSize - 1;

    const deitiesRes = await supabase
      .from('deities')
      .select('*')
      .eq('publication_status', 'PUBLISHED');

    const deityByUuid = new Map<string, DeityRecord>();
    (deitiesRes.data ?? []).forEach((d) => deityByUuid.set(d.id, mapDeityRow(d)));

    let query = supabase
      .from('mantras')
      .select('*', { count: 'exact' })
      .eq('publication_status', 'PUBLISHED')
      .order('title', { ascending: true })
      .range(from, to);

    if (params.category && params.category !== 'all') {
      query = query.eq('category', params.category);
    }
    if (params.deityUuid) {
      query = query.eq('deity_id', params.deityUuid);
    }
    if (params.search && params.search.trim().length > 0) {
      const clean = sanitizePostgrestSearch(params.search);
      if (clean.length > 0) {
        query = query.or(
          `title.ilike.%${clean}%,sanskrit_text.ilike.%${clean}%,hindi_meaning.ilike.%${clean}%`
        );
      }
    }

    const { data, count, error } = await query;
    if (error) {
      return {
        items: [],
        totalCount: 0,
        source: 'fallback',
        errorMessage: error.message,
      };
    }

    return {
      items: (data ?? []).map((row) => mapMantraRow(row, deityByUuid)),
      totalCount: count ?? 0,
      source: 'supabase',
      errorMessage: null,
    };
  } catch (err) {
    return {
      items: [],
      totalCount: 0,
      source: 'fallback',
      errorMessage: err instanceof Error ? err.message : translateActive('unknownErrorGeneric'),
    };
  }
}

export async function fetchRashifalByDateIst(
  dateIst: string
): Promise<{
  record: DailyHoroscopeRecord | null;
  availableDates: string[];
  source: 'supabase' | 'fallback';
  errorMessage: string | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      record: null,
      availableDates: [],
      source: 'fallback',
      errorMessage: null,
    };
  }

  try {
    const [rowsRes, datesRes] = await Promise.all([
      supabase
        .from('rashifal')
        .select('*')
        .eq('prediction_date', dateIst)
        .eq('publication_status', 'PUBLISHED'),
      supabase
        .from('rashifal')
        .select('prediction_date')
        .eq('publication_status', 'PUBLISHED')
        .order('prediction_date', { ascending: false })
        .limit(60),
    ]);

    if (rowsRes.error) {
      return {
        record: null,
        availableDates: [],
        source: 'fallback',
        errorMessage: rowsRes.error.message,
      };
    }

    const uniqueDates = Array.from(
      new Set((datesRes.data ?? []).map((r) => r.prediction_date))
    ).sort();

    const rows: RashifalRow[] = rowsRes.data ?? [];
    if (rows.length === 0) {
      return {
        record: null,
        availableDates: uniqueDates,
        source: 'supabase',
        errorMessage: null,
      };
    }

    const rowBySign = new Map(rows.map((r) => [r.zodiac_sign, r]));
    const entries: RashifalItem[] = RASHIFAL_LIST.map((base) => {
      const dbRow = rowBySign.get(base.key);
      if (!dbRow) {
        return base;
      }
      return {
        key: base.key as RashiKey,
        nameHindi: base.nameHindi,
        nameEnglish: base.nameEnglish,
        symbol: base.symbol,
        elementHindi: base.elementHindi,
        overviewHindi: dbRow.general_prediction,
        careerHindi: dbRow.career,
        financeHindi: dbRow.finance,
        relationshipsHindi: dbRow.relationships,
        wellbeingHindi: dbRow.health_and_wellbeing,
        luckyColourHindi: dbRow.lucky_colour || base.luckyColourHindi,
        luckyNumber: dbRow.lucky_number ?? base.luckyNumber,
      };
    });

    const first = rows[0];
    return {
      record: {
        dateIst,
        sourceLabelHindi: first.source_reference || 'DainikMantra संपादकीय राशिफल अभिलेख',
        isDemoContent: first.is_demo_content,
        disclaimerHindi: RASHIFAL_DISCLAIMER_HINDI,
        entries,
      },
      availableDates: uniqueDates,
      source: 'supabase',
      errorMessage: null,
    };
  } catch (err) {
    return {
      record: null,
      availableDates: [],
      source: 'fallback',
      errorMessage: err instanceof Error ? err.message : translateActive('rashifalLoadError'),
    };
  }
}
