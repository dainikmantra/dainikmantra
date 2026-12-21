export type WeekdayKey =
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday';

export type DeityThemeKey =
  | 'surya'
  | 'shiva'
  | 'hanuman'
  | 'ganesha'
  | 'vishnu'
  | 'lakshmi'
  | 'shani'
  | 'durga'
  | 'krishna'
  | 'saraswati'
  | 'brihaspati';

export type EditorialStatus = 'DRAFT' | 'NEEDS_REVIEW' | 'VERIFIED';
export type PublicationStatus = 'DRAFT' | 'PUBLISHED';
export type ImageApprovalStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';

export interface DeityImageRecord {
  id: string;
  deityId: string;
  theme: DeityThemeKey;
  storagePath: string;
  mobileAssetKey: string;
  titleHindi: string;
  titleEnglish: string;
  altHindi: string;
  altEnglish: string;
  aspectRatio: '3:4';
  width: number;
  height: number;
  sourceInfo: string;
  licenseInfo: string;
  disclosureNoteHindi: string;
  approvalStatus: ImageApprovalStatus;
  isActive: boolean;
  festivalSlug?: string;
  scheduledDateIst?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface FestivalScheduleEntry {
  festivalSlug: string;
  nameHindi: string;
  nameEnglish: string;
  /** Optional YYYY-MM-DD IST calendar dates configured by Admin */
  activeDatesIst: string[];
  featuredDeityId: string;
}

export interface DailyDarshanSelection {
  deityId: string;
  dateIst: string;
  image: DeityImageRecord | null;
  selectionReason: 'scheduled_date' | 'festival_override' | 'daily_rotation' | 'last_approved_fallback' | 'none_available';
  activeFestivalSlug?: string;
}

export interface WordMeaning {
  word: string;
  meaningHindi: string;
}

export interface SourceRecord {
  id: string;
  titleHindi: string;
  sourceType: 'Vedic' | 'Upanishadic' | 'Puranic' | 'Tantric' | 'Traditional';
  reference: string;
  verificationStatus: EditorialStatus;
  notesHindi?: string;
}

export interface DeityRecord {
  id: string;
  slug: string;
  nameHindi: string;
  nameEnglish: string;
  theme: DeityThemeKey;
  shortDescriptionHindi: string;
  introductionHindi: string;
  traditionalSignificanceHindi: string;
  primaryPoojaGuideId: string;
  sourceReference: string;
  verificationStatus: EditorialStatus;
  publicationStatus: PublicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface WeekdayInfo {
  id: string;
  dayIndex: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  key: WeekdayKey;
  weekdayHindi: string;
  weekdayEnglish: string;
  traditionalSummaryHindi: string;
  variationDisclaimerHindi: string;
}

export interface DeityWeekdayRelation {
  id: string;
  weekdayKey: WeekdayKey;
  deityId: string;
  sortOrder: number;
  associationType: 'widespread_tradition' | 'regional_or_vrat_tradition';
  associationLabelHindi: string;
  shortContextHindi: string;
  sourceReference: string;
  verificationStatus: EditorialStatus;
  publicationStatus: PublicationStatus;
  createdAt: string;
  updatedAt: string;
}

export type SamagriCategoryHindi =
  | 'दीपक'
  | 'धूप'
  | 'फूल'
  | 'अक्षत'
  | 'चंदन'
  | 'जल'
  | 'फल'
  | 'नैवेद्य'
  | 'पूजा थाली'
  | 'विशेष सामग्री';

export interface PoojaMaterial {
  id: string;
  nameHindi: string;
  category: SamagriCategoryHindi;
  isEssential: boolean;
  substitutionHindi?: string;
}

export interface PoojaStep {
  stepNumber: number;
  titleHindi: string;
  instructionHindi: string;
  isEssential: boolean;
}

export interface AartiReference {
  titleHindi: string;
  sourceReference: string;
  verificationStatus: EditorialStatus;
  guidanceHindi: string;
}

export interface PoojaGuide {
  id: string;
  slug: string;
  titleHindi: string;
  deityId: string;
  deityNameHindi: string;
  deityTheme: DeityThemeKey;
  associatedWeekdays: WeekdayKey[];
  significanceHindi: string;
  introductionHindi: string;
  preparationHindi: string[];
  samagriItems: PoojaMaterial[];
  stepsHindi: PoojaStep[];
  relevantMantraSlugs: string[];
  aartiInfo: AartiReference;
  concludingPracticesHindi: string[];
  importantNotesHindi: string;
  sourceReference: string;
  verificationStatus: EditorialStatus;
  publicationStatus: PublicationStatus;
  createdAt: string;
  updatedAt: string;
}

export type MantraCategoryKey =
  | 'shiva'
  | 'vishnu'
  | 'krishna'
  | 'ganesha'
  | 'hanuman'
  | 'durga'
  | 'lakshmi'
  | 'saraswati'
  | 'surya'
  | 'gayatri'
  | 'mahamrityunjaya'
  | 'shanti'
  | 'other_vedic';

export interface MantraCategory {
  key: MantraCategoryKey;
  code: string;
  titleHindi: string;
  titleEnglish: string;
  deityTheme: DeityThemeKey;
  shortLabelHindi: string;
}

export interface Mantra {
  id: string;
  slug: string;
  titleHindi: string;
  titleEnglish: string;
  categoryKey: MantraCategoryKey;
  deityId: string;
  deityHindi: string;
  deityEnglish: string;
  deityTheme: DeityThemeKey;
  sanskritDevanagari: string;
  hindiPronunciation: string;
  wordByWordMeaningHindi: WordMeaning[];
  hindiMeaning: string;
  detailedExplanationHindi: string;
  traditionalContextHindi: string;
  suggestedCount: number;
  repetitionGuidanceNoteHindi: string;
  sourceTitleHindi: string;
  sourceType: 'Vedic' | 'Upanishadic' | 'Puranic' | 'Tantric' | 'Traditional';
  sourceReference: string;
  verificationStatus: EditorialStatus;
  verificationNoteHindi: string;
  traditionNotesHindi?: string;
  recommendedWeekdays: WeekdayKey[];
  audioStatus: 'unavailable_pending_verification' | 'verified';
  audioUrl?: string;
  publicationStatus: PublicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FestivalGuide {
  id: string;
  slug: string;
  nameHindi: string;
  nameEnglish: string;
  associatedDeityIds: string[];
  timingNoteHindi: string;
  descriptionHindi: string;
  traditionalObservanceHindi: string;
  sourceReference: string;
  verificationStatus: EditorialStatus;
  publicationStatus: PublicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JaapSessionRecord {
  id: string;
  mantraSlug: string;
  mantraTitleHindi: string;
  targetCount: number;
  completedCount: number;
  status: 'in_progress' | 'paused' | 'completed';
  durationSeconds: number;
  dateIst: string;
  updatedAt: string;
  /** Set on offline-queued sessions so they are only ever uploaded to their owner's account. */
  ownerUserId?: string;
}

export interface ReminderPreferences {
  dailyPoojaEnabled: boolean;
  dailyMantraEnabled: boolean;
  preferredTime: string; // HH:mm in IST
  updatedAt: string;
}

export type RashiKey =
  | 'mesh'
  | 'vrishabh'
  | 'mithun'
  | 'kark'
  | 'singh'
  | 'kanya'
  | 'tula'
  | 'vrishchik'
  | 'dhanu'
  | 'makar'
  | 'kumbh'
  | 'meen';

export interface RashifalItem {
  key: RashiKey;
  nameHindi: string;
  nameEnglish: string;
  symbol: string;
  elementHindi: string;
  overviewHindi: string;
  careerHindi: string;
  financeHindi: string;
  relationshipsHindi: string;
  wellbeingHindi: string;
  luckyColourHindi: string;
  luckyNumber: number;
}

export interface DailyHoroscopeRecord {
  dateIst: string;
  sourceLabelHindi: string;
  isDemoContent: boolean;
  disclaimerHindi: string;
  entries: RashifalItem[];
}

export type BhaktiAudioCategoryKey =
  | 'aarti'
  | 'bhajan'
  | 'mantra'
  | 'chalisa'
  | 'stotra'
  | 'meditation'
  | 'instrumental'
  | 'temple';

export interface BhaktiAudioCategory {
  key: BhaktiAudioCategoryKey;
  code: string;
  labelHindi: string;
  labelEnglish: string;
}

export interface AudioItem {
  id: string;
  titleHindi: string;
  titleEnglish: string;
  deityId: string;
  deityNameHindi: string;
  deityTheme: DeityThemeKey;
  category: BhaktiAudioCategoryKey;
  filePath: string;
  downloadFilename: string;
  durationLabel: string;
  durationSeconds: number;
  language: 'Hindi' | 'Sanskrit' | 'Instrumental';
  sourceInfo: string;
  licenseInfo: string;
  availabilityStatus: 'AVAILABLE';
  downloadPermitted: boolean;
  publicationStatus: PublicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AartiCatalogEntry {
  id: string;
  deityId: string;
  deitySlug: string;
  deityTheme: DeityThemeKey;
  deityNameHindi: string;
  deityNameEnglish: string;
  aartiTitleHindi: string;
  aartiTitleEnglish: string;
  audioId?: string;
  relatedNoteHindi: string;
  sourceReference: string;
}

export interface RecentAudioPlay {
  audioId: string;
  lastPositionSeconds: number;
  playedAt: string;
}

export interface UserPlaylist {
  id: string;
  name: string;
  audioIds: string[];
  createdAt: string;
}

export type MusicCategoryKey =
  | 'flute'
  | 'meditation'
  | 'om_chanting'
  | 'temple_ambience'
  | 'instrumental'
  | 'background';

export type MusicRepeatMode = 'off' | 'one' | 'all';

export interface MusicTrack {
  id: string;
  titleHindi: string;
  titleEnglish: string;
  categoryKey: MusicCategoryKey;
  categoryLabelHindi: string;
  durationLabel: string;
  licenseStatus: 'unavailable_pending_licensed_audio' | 'original_public_domain';
  sourceNote: string;
  audioUrl?: string;
}

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  preferredLanguage: 'hi' | 'en';
  selectedRashi: RashiKey;
}

export type SubscriptionStatus =
  | 'free'
  | 'pending'
  | 'trial'
  | 'active'
  | 'expired'
  | 'cancelled'
  | 'halted';

export type AuthRefundStatus =
  | 'not_applicable'
  | 'pending'
  | 'initiated'
  | 'processed'
  | 'failed';

export type DevSubscriptionSimulationState =
  | 'real'
  | 'unauthenticated'
  | SubscriptionStatus;

export interface SubscriptionRecord {
  id: string;
  userId: string;
  phoneNumber: string | null;
  subscriptionStatus: SubscriptionStatus;
  planCode: string;
  recurringAmountPaise: number;
  authAmountPaise: number | null;
  authPaymentId: string | null;
  authRefundId: string | null;
  authRefundAmountPaise: number | null;
  authRefundStatus: AuthRefundStatus;
  authRefundError: string | null;
  authRefundedAt: string | null;
  trialStartDate: string | null;
  trialEndDate: string | null;
  subscriptionStartDate: string | null;
  subscriptionEndDate: string | null;
  nextBillingDate: string | null;
  cancelAtCycleEnd: boolean;
  cancelledAt: string | null;
  cancellationReason: string | null;
  environment: 'test' | 'live';
  razorpayCustomerId: string | null;
  razorpaySubscriptionId: string | null;
  mandateId: string | null;
  paymentReference: string | null;
  createdAt: string;
  updatedAt: string;
  isSimulated?: boolean;
}

export function hasActiveSubscriptionAccess(
  subscription: Pick<
    SubscriptionRecord,
    'subscriptionStatus' | 'trialEndDate' | 'subscriptionEndDate'
  > | null | undefined,
  nowMs = Date.now()
): boolean {
  if (!subscription) return false;
  if (subscription.subscriptionStatus === 'active') {
    if (subscription.subscriptionEndDate) {
      const endMs = Date.parse(subscription.subscriptionEndDate);
      if (Number.isFinite(endMs) && endMs < nowMs) return false;
    }
    return true;
  }
  if (subscription.subscriptionStatus === 'trial') {
    if (subscription.trialEndDate) {
      const trialEndMs = Date.parse(subscription.trialEndDate);
      if (Number.isFinite(trialEndMs) && trialEndMs < nowMs) return false;
    }
    return true;
  }
  return false;
}

export function formatSubscriptionStatusHindi(status: SubscriptionStatus): string {
  switch (status) {
    case 'free':
      return 'निःशुल्क (Free)';
    case 'pending':
      return 'सत्यापन प्रतीक्षारत (Pending)';
    case 'trial':
      return '2-दिन निःशुल्क ट्रायल (Trial)';
    case 'active':
      return 'सक्रिय प्रीमियम (Active)';
    case 'expired':
      return 'अवधि समाप्त (Expired)';
    case 'cancelled':
      return 'निरस्त (Cancelled)';
    case 'halted':
      return 'भुगतान अवरुद्ध (Halted)';
  }
}
