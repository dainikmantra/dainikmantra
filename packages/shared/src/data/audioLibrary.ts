import type {
  AartiCatalogEntry,
  AudioItem,
  BhaktiAudioCategory,
  BhaktiAudioCategoryKey,
} from '../types';

const NOW = '2026-12-16';

export const BHAKTI_AUDIO_CATEGORIES: BhaktiAudioCategory[] = [
  { key: 'aarti', code: 'A', labelHindi: 'आरती', labelEnglish: 'Aarti' },
  { key: 'bhajan', code: 'B', labelHindi: 'भजन', labelEnglish: 'Bhajan' },
  { key: 'mantra', code: 'C', labelHindi: 'संस्कृत मंत्र', labelEnglish: 'Sanskrit Mantra' },
  { key: 'chalisa', code: 'D', labelHindi: 'चालीसा', labelEnglish: 'Chalisa' },
  { key: 'stotra', code: 'E', labelHindi: 'स्तोत्र', labelEnglish: 'Stotra' },
  { key: 'meditation', code: 'F', labelHindi: 'ध्यान संगीत', labelEnglish: 'Meditation Music' },
  { key: 'instrumental', code: 'G', labelHindi: 'शांतिपूर्ण वाद्य संगीत', labelEnglish: 'Peaceful Instrumental' },
  { key: 'temple', code: 'H', labelHindi: 'मंदिर की ध्वनियां', labelEnglish: 'Temple Sounds' },
];

/**
 * Centralized Bhakti Audio Library.
 * IMPORTANT: Only add entries whose actual audio files exist in `apps/web/public/assets/audio/...`.
 * Never invent unverified file paths or fake audio entries.
 */
export const AUDIO_LIBRARY: AudioItem[] = [
  {
    id: 'aud-med-tanpura',
    titleHindi: 'शांत तानपुरा ध्यान नाद',
    titleEnglish: 'Deep Meditation Tanpura Drone',
    deityId: 'deity-shiva',
    deityNameHindi: 'भगवान शिव / सार्वभौम ध्यान',
    deityTheme: 'shiva',
    category: 'meditation',
    filePath: '/assets/audio/meditation/tanpura-meditation.wav',
    downloadFilename: 'tanpura_meditation_dainikmantra.wav',
    durationLabel: '00:18',
    durationSeconds: 18,
    language: 'Instrumental',
    sourceInfo: 'DainikMantra Original Synthesized Audio',
    licenseInfo: 'Original DainikMantra Audio — Download & Listening Permitted',
    availabilityStatus: 'AVAILABLE',
    downloadPermitted: true,
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'aud-med-om',
    titleHindi: 'पवित्र ॐ कार नाद (ध्यान आवृत्ति)',
    titleEnglish: 'Sacred Om Resonance (136.1 Hz)',
    deityId: 'deity-vishnu',
    deityNameHindi: 'भगवान विष्णु / ॐ ध्यान',
    deityTheme: 'vishnu',
    category: 'meditation',
    filePath: '/assets/audio/meditation/om-resonance.wav',
    downloadFilename: 'om_resonance_dainikmantra.wav',
    durationLabel: '00:16',
    durationSeconds: 16,
    language: 'Instrumental',
    sourceInfo: 'DainikMantra Original Synthesized Audio',
    licenseInfo: 'Original DainikMantra Audio — Download & Listening Permitted',
    availabilityStatus: 'AVAILABLE',
    downloadPermitted: true,
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'aud-tmp-bell',
    titleHindi: 'संध्या मंदिर घंटी एवं शांत नाद',
    titleEnglish: 'Peaceful Temple Bell Ambience',
    deityId: 'deity-ganesha',
    deityNameHindi: 'श्री गणेश / मंदिर परिवेश',
    deityTheme: 'ganesha',
    category: 'temple',
    filePath: '/assets/audio/temple/temple-bell-ambience.wav',
    downloadFilename: 'temple_bell_ambience_dainikmantra.wav',
    durationLabel: '00:18',
    durationSeconds: 18,
    language: 'Instrumental',
    sourceInfo: 'DainikMantra Original Synthesized Audio',
    licenseInfo: 'Original DainikMantra Audio — Download & Listening Permitted',
    availabilityStatus: 'AVAILABLE',
    downloadPermitted: true,
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
];

/**
 * God-wise Aarti Directory across the 10 core deities.
 * Set `audioId` once the owner supplies the actual MP3 file in `public/assets/audio/aarti/<deity>/`
 * and registers it in `AUDIO_LIBRARY`. Until then, UI displays "ऑडियो जल्द उपलब्ध होगा।".
 */
export const AARTI_CATALOG: AartiCatalogEntry[] = [
  {
    id: 'aarti-shiva',
    deityId: 'deity-shiva',
    deitySlug: 'shiva',
    deityTheme: 'shiva',
    deityNameHindi: 'भगवान शिव',
    deityNameEnglish: 'Lord Shiva',
    aartiTitleHindi: 'श्री शिव आरती (ॐ जय शिव ओंकारा)',
    aartiTitleEnglish: 'Shri Shiva Aarti',
    relatedNoteHindi: 'सोमवार एवं प्रदोष पूजा के समापन पर गायन प्रचलित है।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/shiva/shiv_aarti.mp3',
  },
  {
    id: 'aarti-ganesha',
    deityId: 'deity-ganesha',
    deitySlug: 'ganesha',
    deityTheme: 'ganesha',
    deityNameHindi: 'श्री गणेश',
    deityNameEnglish: 'Lord Ganesha',
    aartiTitleHindi: 'श्री गणेश आरती (जय गणेश जय गणेश देवा)',
    aartiTitleEnglish: 'Shri Ganesh Aarti',
    relatedNoteHindi: 'बुधवार व किसी भी शुभ कार्य की पूजा के अंत में प्रचलित।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/ganesh/ganesh_aarti.mp3',
  },
  {
    id: 'aarti-hanuman',
    deityId: 'deity-hanuman',
    deitySlug: 'hanuman',
    deityTheme: 'hanuman',
    deityNameHindi: 'श्री हनुमान',
    deityNameEnglish: 'Lord Hanuman',
    aartiTitleHindi: 'श्री हनुमान आरती (आरती कीजै हनुमान लला की)',
    aartiTitleEnglish: 'Shri Hanuman Aarti',
    relatedNoteHindi: 'मंगलवार एवं शनिवार को हनुमान चालीसा उपरांत गायन।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/hanuman/hanuman_aarti.mp3',
  },
  {
    id: 'aarti-vishnu',
    deityId: 'deity-vishnu',
    deitySlug: 'vishnu',
    deityTheme: 'vishnu',
    deityNameHindi: 'भगवान विष्णु',
    deityNameEnglish: 'Lord Vishnu',
    aartiTitleHindi: 'श्री विष्णु आरती (ॐ जय जगदीश हरे)',
    aartiTitleEnglish: 'Shri Vishnu Aarti',
    relatedNoteHindi: 'गुरुवार एवं एकादशी पूजन के समापन पर प्रचलित।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/vishnu/vishnu_aarti.mp3',
  },
  {
    id: 'aarti-krishna',
    deityId: 'deity-krishna',
    deitySlug: 'krishna',
    deityTheme: 'krishna',
    deityNameHindi: 'श्री कृष्ण',
    deityNameEnglish: 'Shri Krishna',
    aartiTitleHindi: 'श्री कृष्ण आरती (आरती कुंजबिहारी की)',
    aartiTitleEnglish: 'Shri Krishna Aarti',
    relatedNoteHindi: 'जन्माष्टमी व दैनिक बाल गोपाल सेवा के समापन में।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/krishna/krishna_aarti.mp3',
  },
  {
    id: 'aarti-durga',
    deityId: 'deity-durga',
    deitySlug: 'durga',
    deityTheme: 'durga',
    deityNameHindi: 'मां दुर्गा',
    deityNameEnglish: 'Maa Durga',
    aartiTitleHindi: 'श्री दुर्गा माता आरती (जय अम्बे गौरी)',
    aartiTitleEnglish: 'Maa Durga Aarti',
    relatedNoteHindi: 'नवरात्रि, मंगलवार एवं शुक्रवार देवी पूजन में।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/durga/durga_aarti.mp3',
  },
  {
    id: 'aarti-lakshmi',
    deityId: 'deity-lakshmi',
    deitySlug: 'lakshmi',
    deityTheme: 'lakshmi',
    deityNameHindi: 'मां लक्ष्मी',
    deityNameEnglish: 'Maa Lakshmi',
    aartiTitleHindi: 'श्री लक्ष्मी माता आरती (ॐ जय लक्ष्मी माता)',
    aartiTitleEnglish: 'Maa Lakshmi Aarti',
    relatedNoteHindi: 'शुक्रवार संध्या और दीपावली पूजन में प्रचलित।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/lakshmi/lakshmi_aarti.mp3',
  },
  {
    id: 'aarti-saraswati',
    deityId: 'deity-saraswati',
    deitySlug: 'saraswati',
    deityTheme: 'saraswati',
    deityNameHindi: 'मां सरस्वती',
    deityNameEnglish: 'Maa Saraswati',
    aartiTitleHindi: 'श्री सरस्वती माता आरती (जय सरस्वती माता)',
    aartiTitleEnglish: 'Maa Saraswati Aarti',
    relatedNoteHindi: 'वसंत पंचमी एवं विद्यारंभ प्रार्थना में।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/saraswati/saraswati_aarti.mp3',
  },
  {
    id: 'aarti-surya',
    deityId: 'deity-surya',
    deitySlug: 'surya',
    deityTheme: 'surya',
    deityNameHindi: 'सूर्य देव',
    deityNameEnglish: 'Surya Dev',
    aartiTitleHindi: 'श्री सूर्य देव आरती (ॐ जय सूर्य भगवान)',
    aartiTitleEnglish: 'Surya Dev Aarti',
    relatedNoteHindi: 'रविवार प्रातः अर्घ्य उपरांत स्तुति।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/surya/surya_aarti.mp3',
  },
  {
    id: 'aarti-shani',
    deityId: 'deity-shani',
    deitySlug: 'shani',
    deityTheme: 'shani',
    deityNameHindi: 'शनि देव',
    deityNameEnglish: 'Shani Dev',
    aartiTitleHindi: 'श्री शनि देव आरती (जय जय श्री शनिदेव)',
    aartiTitleEnglish: 'Shani Dev Aarti',
    relatedNoteHindi: 'शनिवार संध्या दीप प्रज्वलन उपरांत।',
    sourceReference: 'अपलोड अपेक्षित: assets/audio/aarti/shani/shani_aarti.mp3',
  },
];

export function getAudioById(id: string): AudioItem | undefined {
  return AUDIO_LIBRARY.find(
    (a) => a.id === id && a.publicationStatus === 'PUBLISHED' && a.availabilityStatus === 'AVAILABLE'
  );
}

export function getAvailableAudioByCategory(category: BhaktiAudioCategoryKey | 'all'): AudioItem[] {
  const published = AUDIO_LIBRARY.filter(
    (a) => a.publicationStatus === 'PUBLISHED' && a.availabilityStatus === 'AVAILABLE'
  );
  if (category === 'all') return published;
  return published.filter((a) => a.category === category);
}

export function getAvailableAudioByDeity(deityId: string): AudioItem[] {
  return AUDIO_LIBRARY.filter(
    (a) =>
      a.deityId === deityId &&
      a.publicationStatus === 'PUBLISHED' &&
      a.availabilityStatus === 'AVAILABLE'
  );
}

export function searchAudioLibrary(query: string, category: BhaktiAudioCategoryKey | 'all' = 'all'): AudioItem[] {
  const pool = getAvailableAudioByCategory(category);
  const q = query.trim().toLowerCase();
  if (!q) return pool;
  return pool.filter(
    (a) =>
      a.titleHindi.toLowerCase().includes(q) ||
      a.titleEnglish.toLowerCase().includes(q) ||
      a.deityNameHindi.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q)
  );
}

export function getAartiAudio(entry: AartiCatalogEntry): AudioItem | undefined {
  return entry.audioId ? getAudioById(entry.audioId) : undefined;
}
