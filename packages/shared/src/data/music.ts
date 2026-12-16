import type { MusicCategoryKey, MusicTrack } from '../types';

export const MUSIC_CATEGORIES: { key: MusicCategoryKey; labelHindi: string; labelEnglish: string }[] = [
  { key: 'flute', labelHindi: 'मधुर बांसुरी संगीत', labelEnglish: 'Peaceful Flute' },
  { key: 'meditation', labelHindi: 'ध्यान संगीत', labelEnglish: 'Meditation Music' },
  { key: 'om_chanting', labelHindi: 'ॐ नाद एवं जप', labelEnglish: 'Om Chanting' },
  { key: 'temple_ambience', labelHindi: 'मंदिर प्रातः परिवेश', labelEnglish: 'Temple Ambience' },
  { key: 'instrumental', labelHindi: 'भक्ति वाद्य संगीत', labelEnglish: 'Devotional Instrumentals' },
  { key: 'background', labelHindi: 'शांत साधना ध्वनि', labelEnglish: 'Meditation Background' },
];

/**
 * Original synthesized meditation audio files are licensed under DainikMantra Original Audio
 * and served from /audio/*.wav. Tracks without verified audio files remain explicitly marked
 * unavailable so placeholder items are never misrepresented as playable.
 */
export const SAMPLE_MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'trk-02',
    titleHindi: 'शांत तानपुरा एवं ध्यान नाद',
    titleEnglish: 'Deep Meditation Tanpura Drone',
    categoryKey: 'meditation',
    categoryLabelHindi: 'ध्यान संगीत',
    durationLabel: '00:18 (Loop)',
    licenseStatus: 'original_public_domain',
    sourceNote: 'DainikMantra मूल संश्लेषित तानपुरा ध्यान ध्वनि (अनावरण-मुक्त मूल ऑडियो)।',
    audioUrl: '/audio/tanpura-meditation.wav',
  },
  {
    id: 'trk-03',
    titleHindi: 'पवित्र ॐ कार नाद (ध्यान आवृत्ति)',
    titleEnglish: 'Sacred Om Resonance Drone',
    categoryKey: 'om_chanting',
    categoryLabelHindi: 'ॐ नाद एवं जप',
    durationLabel: '00:16 (Loop)',
    licenseStatus: 'original_public_domain',
    sourceNote: 'DainikMantra मूल 136.1 Hz ॐ अनुनाद ध्वनि (कॉपीराइट-मुक्त मूल ऑडियो)।',
    audioUrl: '/audio/om-resonance.wav',
  },
  {
    id: 'trk-04',
    titleHindi: 'संध्या मंदिर घंटी एवं शांत नाद',
    titleEnglish: 'Peaceful Temple Bell Ambience',
    categoryKey: 'temple_ambience',
    categoryLabelHindi: 'मंदिर प्रातः परिवेश',
    durationLabel: '00:18 (Loop)',
    licenseStatus: 'original_public_domain',
    sourceNote: 'DainikMantra मूल मंदिर घंटी ध्वनि तरंग (कॉपीराइट-मुक्त मूल ऑडियो)।',
    audioUrl: '/audio/temple-bell-ambience.wav',
  },
  {
    id: 'trk-01',
    titleHindi: 'प्रातःकालीन बांसुरी राग (भूपाली)',
    titleEnglish: 'Morning Flute Meditation',
    categoryKey: 'flute',
    categoryLabelHindi: 'मधुर बांसुरी संगीत',
    durationLabel: '08:30',
    licenseStatus: 'unavailable_pending_licensed_audio',
    sourceNote: 'ऑडियो फाइल अभी उपलब्ध नहीं — लाइसेंस प्राप्त बांसुरी रिकॉर्डिंग जोड़े जाने पर चलेगी।',
  },
  {
    id: 'trk-05',
    titleHindi: 'संतूर एवं सितार भक्ति धुन',
    titleEnglish: 'Soft Santoor & Sitar Instrumental',
    categoryKey: 'instrumental',
    categoryLabelHindi: 'भक्ति वाद्य संगीत',
    durationLabel: '10:15',
    licenseStatus: 'unavailable_pending_licensed_audio',
    sourceNote: 'ऑडियो फाइल अभी उपलब्ध नहीं — अनुज्ञप्त (Licensed) वाद्य ट्रैक प्रतीक्षारत।',
  },
  {
    id: 'trk-06',
    titleHindi: 'संध्या साधना एवं जल तरंग ध्वनि',
    titleEnglish: 'Evening Sadhana Flowing Water',
    categoryKey: 'background',
    categoryLabelHindi: 'शांत साधना ध्वनि',
    durationLabel: '20:00',
    licenseStatus: 'unavailable_pending_licensed_audio',
    sourceNote: 'ऑडियो फाइल अभी उपलब्ध नहीं — कॉपीराइट-मुक्त शांत ध्वनि फाइल प्रतीक्षारत।',
  },
];
