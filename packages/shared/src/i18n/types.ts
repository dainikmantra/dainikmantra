export type AppLanguage = 'hi' | 'en';

export type TranslationParams = Record<string, string | number>;

export const SUPPORTED_LANGUAGES: ReadonlyArray<{
  code: AppLanguage;
  nativeLabel: string;
  englishLabel: string;
  subtitleHi: string;
  subtitleEn: string;
}> = [
  {
    code: 'hi',
    nativeLabel: 'हिन्दी',
    englishLabel: 'Hindi (हिन्दी)',
    subtitleHi: 'सरल हिन्दी एवं प्रामाणिक संस्कृत देवनागरी',
    subtitleEn: 'Hindi interface with authentic Sanskrit Devanagari',
  },
  {
    code: 'en',
    nativeLabel: 'English',
    englishLabel: 'English',
    subtitleHi: 'अंग्रेजी इंटरफ़ेस एवं प्रामाणिक संस्कृत मंत्र',
    subtitleEn: 'English interface with preserved Sanskrit mantras',
  },
];
