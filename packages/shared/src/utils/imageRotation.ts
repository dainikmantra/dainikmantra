import type {
  DailyDarshanSelection,
  DeityImageRecord,
  FestivalScheduleEntry,
} from '../types';
import { DEITY_IMAGE_COLLECTION, SPECIAL_OCCASION_SCHEDULES } from '../data/deityImages';
import { getIstDateContext } from './ist';

/**
 * Converts an IST ISO date string (YYYY-MM-DD) into a deterministic integer day number.
 * Ensures consecutive calendar days in Asia/Kolkata always step by +1.
 */
export function getIstDayNumber(isoDateIst: string): number {
  const [y, m, d] = isoDateIst.split('-').map((part) => Number.parseInt(part, 10));
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) {
    return 0;
  }
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/**
 * Resolves any active Special Occasion / Festival scheduled for the current IST calendar day.
 */
export function getActiveFestivalForIstDate(
  isoDateIst: string,
  schedules: FestivalScheduleEntry[] = SPECIAL_OCCASION_SCHEDULES
): FestivalScheduleEntry | undefined {
  return schedules.find((entry) => entry.activeDatesIst.includes(isoDateIst));
}

/**
 * Selects today's devotional image for a deity strictly in Asia/Kolkata (IST) timezone.
 *
 * Rules:
 * 1. Only images with `approvalStatus === 'APPROVED'` and `isActive === true` are eligible.
 * 2. Scheduled exact IST date takes highest priority.
 * 3. Active Special Occasion / Festival images take priority over normal daily rotation.
 * 4. Otherwise rotates deterministically by IST calendar day number, avoiding consecutive-day
 *    repeats whenever >= 2 approved general images exist for that deity.
 * 5. If only 1 approved image exists, returns that last approved image (never an unrelated deity).
 * 6. Consistent across Web and Mobile throughout the entire IST day; never randomized on refresh.
 */
export function selectDailyDeityImage(
  deityId: string,
  options?: {
    now?: Date;
    isoDateIstOverride?: string;
    activeFestivalSlug?: string;
    collection?: DeityImageRecord[];
    schedules?: FestivalScheduleEntry[];
  }
): DailyDarshanSelection {
  const isoDateIst = options?.isoDateIstOverride ?? getIstDateContext(options?.now ?? new Date()).isoDateIst;
  const collection = options?.collection ?? DEITY_IMAGE_COLLECTION;
  const schedules = options?.schedules ?? SPECIAL_OCCASION_SCHEDULES;

  const approvedActive = collection
    .filter(
      (img) =>
        img.deityId === deityId &&
        img.approvalStatus === 'APPROVED' &&
        img.isActive === true
    )
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));

  if (approvedActive.length === 0) {
    return {
      deityId,
      dateIst: isoDateIst,
      image: null,
      selectionReason: 'none_available',
    };
  }

  // 1. Explicit date schedule
  const scheduledMatch = approvedActive.find((img) => img.scheduledDateIst === isoDateIst);
  if (scheduledMatch) {
    return {
      deityId,
      dateIst: isoDateIst,
      image: scheduledMatch,
      selectionReason: 'scheduled_date',
      activeFestivalSlug: scheduledMatch.festivalSlug,
    };
  }

  // 2. Active festival override
  const festivalSlug =
    options?.activeFestivalSlug ?? getActiveFestivalForIstDate(isoDateIst, schedules)?.festivalSlug;

  if (festivalSlug) {
    const festivalImages = approvedActive.filter((img) => img.festivalSlug === festivalSlug);
    if (festivalImages.length > 0) {
      const dayNumber = getIstDayNumber(isoDateIst);
      const selectedFestivalImg = festivalImages[Math.abs(dayNumber) % festivalImages.length];
      return {
        deityId,
        dateIst: isoDateIst,
        image: selectedFestivalImg,
        selectionReason: 'festival_override',
        activeFestivalSlug: festivalSlug,
      };
    }
  }

  // 3. Normal daily rotation (exclude festival-only items when general pool is non-empty)
  const generalImages = approvedActive.filter((img) => !img.festivalSlug);
  const pool = generalImages.length > 0 ? generalImages : approvedActive;

  if (pool.length === 1) {
    return {
      deityId,
      dateIst: isoDateIst,
      image: pool[0],
      selectionReason: 'last_approved_fallback',
    };
  }

  const dayNumber = getIstDayNumber(isoDateIst);
  const index = Math.abs(dayNumber) % pool.length;
  return {
    deityId,
    dateIst: isoDateIst,
    image: pool[index],
    selectionReason: 'daily_rotation',
  };
}

/**
 * Generates an upcoming N-day IST darshan rotation schedule for Admin preview.
 */
export function getUpcomingDarshanSchedule(
  deityId: string,
  daysAhead = 7,
  options?: {
    startDate?: Date;
    collection?: DeityImageRecord[];
    schedules?: FestivalScheduleEntry[];
  }
): DailyDarshanSelection[] {
  const start = options?.startDate ?? new Date();
  const result: DailyDarshanSelection[] = [];

  for (let i = 0; i < daysAhead; i++) {
    const d = new Date(start.getTime() + i * 86_400_000);
    result.push(
      selectDailyDeityImage(deityId, {
        now: d,
        collection: options?.collection,
        schedules: options?.schedules,
      })
    );
  }
  return result;
}

/**
 * Shared Admin Image Management pure helpers (used by Phase 8 Admin Dashboard).
 */
export function setImageApprovalStatus(
  collection: DeityImageRecord[],
  imageId: string,
  approvalStatus: DeityImageRecord['approvalStatus'],
  updatedAt: string = new Date().toISOString().slice(0, 10)
): DeityImageRecord[] {
  return collection.map((img) =>
    img.id === imageId ? { ...img, approvalStatus, updatedAt } : img
  );
}

export function setImageActiveState(
  collection: DeityImageRecord[],
  imageId: string,
  isActive: boolean,
  updatedAt: string = new Date().toISOString().slice(0, 10)
): DeityImageRecord[] {
  return collection.map((img) =>
    img.id === imageId ? { ...img, isActive, updatedAt } : img
  );
}

export function scheduleImageForIstDate(
  collection: DeityImageRecord[],
  imageId: string,
  scheduledDateIst: string | undefined,
  festivalSlug?: string,
  updatedAt: string = new Date().toISOString().slice(0, 10)
): DeityImageRecord[] {
  return collection.map((img) =>
    img.id === imageId ? { ...img, scheduledDateIst, festivalSlug, updatedAt } : img
  );
}
