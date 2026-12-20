import type {
  AartiCatalogEntry,
  AudioItem,
  BhaktiAudioCategory,
  DeityRecord,
  DeityWeekdayRelation,
  FestivalGuide,
  Mantra,
  MantraCategory,
  MusicCategoryKey,
  MusicTrack,
  PoojaGuide,
  PoojaMaterial,
  PoojaStep,
  RashifalItem,
  SubscriptionStatus,
  WeekdayInfo,
} from '../types';
import type { AppLanguage } from './types';

function isEn(language: AppLanguage): boolean {
  return language === 'en';
}

const DEITY_EN: Record<
  string,
  { shortDescription: string; introduction: string; traditionalSignificance: string; sourceReference: string }
> = {
  'deity-shiva': {
    shortDescription: 'Lord of peace, stillness, compassion, and inner awakening.',
    introduction:
      'Lord Shiva is revered as Ashutosh (easily pleased through sincere devotion) and Adi Yogi. Worship with pure water, Bel leaves, and the Panchakshara mantra fosters steadiness and peace of mind.',
    traditionalSignificance: 'Simple offering of pure water, Belpatra, and Om Namah Shivaya brings quiet focus and serenity.',
    sourceReference: 'Shiva Purana & Vedic Rudra Tradition',
  },
  'deity-vishnu': {
    shortDescription: 'Preserver of cosmic order, harmony, dharma, and serenity.',
    introduction:
      'Lord Vishnu is worshipped as the compassionate sustainer of the universe. Offering Tulsi leaves and chanting the Dwadashakshara mantra nurtures devotion, patience, and upright living.',
    traditionalSignificance: 'Associated with dharma, patience, Tulsi reverence, and peaceful service.',
    sourceReference: 'Bhagavata Purana & Vaishnava Tradition',
  },
  'deity-ganesha': {
    shortDescription: 'Remover of obstacles and giver of wisdom, clarity, and auspicious beginnings.',
    introduction:
      'Before beginning any sacred ritual, study, or new endeavour, devotees bow to Lord Ganesha. Simple worship with Durva grass and the Ganapati mantra inspires focus and discernment.',
    traditionalSignificance: 'Invoked first for discernment, obstacle-free beginnings, and clear concentration.',
    sourceReference: 'Ganesha Purana & Ganapati Atharvashirsha Tradition',
  },
  'deity-krishna': {
    shortDescription: 'Embodiment of divine love, joy, truth, and selfless action (Nishkama Karma).',
    introduction:
      'Lord Shri Krishna teaches in the Bhagavad Gita that even a leaf, flower, fruit, or drop of water offered with love is cherished. Devotion, kindness, and steady duty are central to His worship.',
    traditionalSignificance: 'Inspires loving devotion, ethical duty, and serenity amidst daily responsibilities.',
    sourceReference: 'Shrimad Bhagavad Gita & Bhagavata Purana',
  },
  'deity-hanuman': {
    shortDescription: 'Symbol of fearless courage, humility, strength, and selfless service to Shri Rama.',
    introduction:
      'Shri Hanuman is revered as Sankat Mochan — the dispeller of distress. Remembering Lord Rama alongside Hanuman inspires discipline, fearlessness, and humble service.',
    traditionalSignificance: 'Builds inner courage, self-restraint, humility, and steady devotion to Lord Rama.',
    sourceReference: 'Shri Ramcharitmanas & Valmiki Ramayana',
  },
  'deity-durga': {
    shortDescription: 'Divine Mother of courage, protection, compassion, and spiritual strength.',
    introduction:
      'Maa Durga represents the protective and compassionate Mother who removes fear and nurtures inner strength. Sincere remembrance and heartfelt prayer bring steadiness to the home.',
    traditionalSignificance: 'Symbolizes maternal protection, fearlessness, and inner spiritual strength.',
    sourceReference: 'Devi Mahatmya (Markandeya Purana)',
  },
  'deity-lakshmi': {
    shortDescription: 'Goddess of purity, contentment, grace, and righteous prosperity.',
    introduction:
      'Maa Lakshmi resides where there is cleanliness, gratitude, harmony, and honest effort. Her worship encourages both outer prosperity and inner contentment.',
    traditionalSignificance: 'Honours cleanliness, gratitude, ethical prosperity, and family harmony.',
    sourceReference: 'Rigveda Khilani (Shri Sukta) & Mahalakshmi Ashtakam',
  },
  'deity-saraswati': {
    shortDescription: 'Goddess of wisdom, learning, music, pure speech, and creativity.',
    introduction:
      'Maa Saraswati is invoked before study, teaching, music, and creative pursuits. Her serene grace clears confusion and guides the mind toward truth and clarity.',
    traditionalSignificance: 'Awakens pure speech, clear learning, musical grace, and balanced wisdom.',
    sourceReference: 'Rigveda Saraswati Tradition & Traditional Vidyarambha',
  },
  'deity-surya': {
    shortDescription: 'Visible deity of light, vitality, health, and steady daily discipline.',
    introduction:
      'Offering pure water (Arghya) to the rising sun while chanting Surya or Gayatri mantras is an age-old practice of gratitude for energy, clarity, and vitality.',
    traditionalSignificance: 'Celebrates morning discipline, gratitude, vitality, and illumination.',
    sourceReference: 'Rigveda Solar Tradition & Aditya Hridayam',
  },
  'deity-shani': {
    shortDescription: 'Lord of justice, patience, integrity, and the fruits of honest labour.',
    introduction:
      'Worship of Shani Dev emphasizes truth, humility, patience, and helping those in need rather than fear. Offering a lamp and practising honest service on Saturdays is widely observed.',
    traditionalSignificance: 'Encourages patience, fairness, humility, and compassionate service.',
    sourceReference: 'Navagraha Worship & Traditional Saturday Observance',
  },
  'deity-brihaspati': {
    shortDescription: 'Preceptor of the gods, embodiment of sacred wisdom, guidance, and dharma.',
    introduction:
      'Devaguru Brihaspati represents wise counsel, respect for teachers, and adherence to dharma. Thursdays are widely observed with remembrance of teachers and Lord Vishnu.',
    traditionalSignificance: 'Honours sacred counsel, teachers, study, and righteous living.',
    sourceReference: 'Rigveda (2.23) & Traditional Guruvara Observance',
  },
};

export function getDeityName(deity: Pick<DeityRecord, 'nameHindi' | 'nameEnglish'>, language: AppLanguage): string {
  return isEn(language) ? deity.nameEnglish : deity.nameHindi;
}

export function getDeityShortDescription(deity: DeityRecord, language: AppLanguage): string {
  return isEn(language) ? DEITY_EN[deity.id]?.shortDescription ?? deity.shortDescriptionHindi : deity.shortDescriptionHindi;
}

export function getDeityIntroduction(deity: DeityRecord, language: AppLanguage): string {
  return isEn(language) ? DEITY_EN[deity.id]?.introduction ?? deity.introductionHindi : deity.introductionHindi;
}

export function getDeityTraditionalSignificance(deity: DeityRecord, language: AppLanguage): string {
  return isEn(language)
    ? DEITY_EN[deity.id]?.traditionalSignificance ?? deity.traditionalSignificanceHindi
    : deity.traditionalSignificanceHindi;
}

export function getDeitySourceReference(deity: DeityRecord, language: AppLanguage): string {
  return isEn(language) ? DEITY_EN[deity.id]?.sourceReference ?? deity.sourceReference : deity.sourceReference;
}

const WEEKDAY_SUMMARY_EN: Record<string, string> = {
  monday: 'Mondays are traditionally dedicated to Lord Shiva; Maa Durga and Shri Ganesha are also remembered across regions.',
  tuesday: 'Tuesdays are commonly observed for Shri Hanuman and Maa Durga; Shri Ganesha is also invoked in several traditions.',
  wednesday: 'Wednesdays are widely dedicated to Shri Ganesha, as well as Budha-associated Vishnu and Shri Krishna devotion.',
  thursday: 'Thursdays are auspicious for Lord Vishnu and Devaguru Brihaspati, as well as Maa Saraswati and gurus.',
  friday: 'Fridays are commonly observed for Maa Lakshmi and Maa Durga across household traditions.',
  saturday: 'Saturdays are dedicated to Shani Dev and Shri Hanuman; many devotees also remember Lord Shiva.',
  sunday: 'Sundays are traditionally dedicated to Surya Dev; Lord Vishnu and Maa Durga are also revered.',
};

const WEEKDAY_VARIATION_EN: Record<string, string> = {
  monday: 'Regional and family customs vary — Monday Shiva worship may be simple water offering or Rudrabhisheka.',
  tuesday: 'Customs vary by region and family; Tuesdays may focus on Hanuman Chalisa, Devi stuti, or fasting.',
  wednesday: 'Regional traditions differ — Ganesha Atharvashirsha, simple mantra japa, or Krishna remembrance are all followed.',
  thursday: 'Thursday observances differ by family; yellow offerings, Vishnu Sahasranama, or simple prayer are all valid.',
  friday: 'Household traditions vary — some observe Santoshi/Vaibhav Lakshmi vrata, while others offer simple evening lamps.',
  saturday: 'In many households, Shani Dev is remembered through Hanuman worship, mustard-oil lamps at a temple, and charity.',
  sunday: 'Morning Arghya to the Sun or simple silent prayer indoors when cloudy are both accepted traditions.',
};

export function getWeekdayName(guide: Pick<WeekdayInfo, 'weekdayHindi' | 'weekdayEnglish'>, language: AppLanguage): string {
  return isEn(language) ? guide.weekdayEnglish : guide.weekdayHindi;
}

export function getWeekdaySummary(guide: WeekdayInfo, language: AppLanguage): string {
  return isEn(language) ? WEEKDAY_SUMMARY_EN[guide.key] ?? guide.traditionalSummaryHindi : guide.traditionalSummaryHindi;
}

export function getWeekdayVariationNote(guide: WeekdayInfo, language: AppLanguage): string {
  return isEn(language)
    ? WEEKDAY_VARIATION_EN[guide.key] ?? guide.variationDisclaimerHindi
    : guide.variationDisclaimerHindi;
}

const RELATION_REASON_EN: Record<string, string> = {
  'rel-mon-shiva': 'Somvara (Monday) is connected with Soma (the Moon), whom Lord Shiva bears upon His crest.',
  'rel-mon-durga': 'Many Shaiva-Shakta families remember Maa Parvati / Maa Durga alongside Lord Shiva on Mondays.',
  'rel-mon-ganesha': 'Shri Ganesha is also remembered on Mondays in households following Shiva Parivara worship.',
  'rel-tue-hanuman': 'Tuesdays are widely observed for Shri Hanuman, seeking courage, strength, and devotion to Shri Rama.',
  'rel-tue-durga': 'Mangalvara is also traditionally sacred to Maa Durga for protection and inner strength.',
  'rel-tue-ganesha': 'In several regions (especially Angaraki Chaturthi), Tuesdays are auspicious for Shri Ganesha.',
  'rel-wed-ganesha': 'Wednesdays are commonly associated with Shri Ganesha for wisdom, learning, and clear intellect.',
  'rel-wed-vishnu': 'Several pan-Indian traditions also remember Lord Vishnu on Wednesdays.',
  'rel-wed-krishna': 'In North Indian Vaishnava households, Wednesdays are often associated with Shri Krishna (Vitthala/Balgopal).',
  'rel-thu-vishnu': 'Thursdays (Guruvara) are auspicious for worshipping Lord Vishnu with yellow flowers and mantra japa.',
  'rel-thu-brihaspati': 'Devaguru Brihaspati is worshipped on Thursdays in gratitude toward wisdom and teachers.',
  'rel-thu-saraswati': 'In many families, Thursdays are also dedicated to Maa Saraswati and starting studies.',
  'rel-fri-lakshmi': 'Fridays (Shukravara) are widely dedicated to Maa Mahalakshmi for harmony, purity, and well-being.',
  'rel-fri-durga': 'Many Devi traditions observe Fridays for Maa Durga, Santoshi Mata, or Navadurga worship.',
  'rel-sat-shani': 'Saturdays (Shanivara) are connected with Shani Dev, reminding devotees of justice, patience, and service.',
  'rel-sat-hanuman': 'Remembering Shri Hanuman on Saturdays brings fearlessness and steadiness of mind.',
  'rel-sat-shiva': 'Pradosha and traditional Shaiva observances often include Saturday Shiva remembrance.',
  'rel-sun-surya': 'Sundays (Ravivara) are dedicated to Surya Dev with morning Arghya and Gayatri or Surya mantras.',
  'rel-sun-vishnu': 'Surya Narayana is revered as a form of Lord Vishnu in Smarta traditions on Sundays.',
  'rel-sun-durga': 'In several eastern and regional traditions, Sundays are also auspicious for Maa Durga.',
};

const RELATION_LABEL_EN: Record<string, string> = {
  'मुख्य परंपरा': 'Primary Tradition',
  'प्रचलित परंपरा': 'Widely Observed',
  'क्षेत्रीय / पारिवारिक परंपरा': 'Regional / Family Custom',
  'प्रचलित लोक-परंपरा': 'Popular Tradition',
  'क्षेत्रीय / व्रत परंपरा': 'Regional / Vrata Custom',
};

export function getRelationContext(relation: DeityWeekdayRelation, language: AppLanguage): string {
  return isEn(language) ? RELATION_REASON_EN[relation.id] ?? relation.shortContextHindi : relation.shortContextHindi;
}

export function getRelationTraditionLabel(relation: DeityWeekdayRelation, language: AppLanguage): string {
  return isEn(language) ? RELATION_LABEL_EN[relation.associationLabelHindi] ?? relation.associationLabelHindi : relation.associationLabelHindi;
}

const SAMAGRI_CATEGORY_EN: Record<string, string> = {
  'जल': 'Water',
  'फूल': 'Flowers',
  'दीपक': 'Lamp & Incense',
  'धूप': 'Incense',
  'चंदन': 'Chandan & Tilak',
  'अक्षत': 'Akshata',
  'फल': 'Fruit',
  'नैवेद्य': 'Naivedya (Offering)',
  'विशेष सामग्री': 'Special Items',
  'पूजा थाली': 'Pooja Plate',
};

export function getSamagriCategoryLabel(category: string, language: AppLanguage): string {
  return isEn(language) ? SAMAGRI_CATEGORY_EN[category] ?? category : category;
}

interface PoojaGuideEn {
  title: string;
  significance: string;
  introduction: string;
  preparation: string[];
  samagri: Record<string, { name: string; substitution?: string }>;
  steps: Record<number, { title: string; instruction: string }>;
  aartiTitle: string;
  aartiGuidance: string;
  aartiSource: string;
  concluding: string[];
  importantNotes: string;
  sourceReference: string;
}

const POOJA_GUIDE_EN: Record<string, PoojaGuideEn> = {
  'pooja-shiva': {
    title: 'Simple Daily & Monday Lord Shiva Pooja Vidhi',
    significance:
      'Lord Shiva is calm, compassionate, and easily pleased (Ashutosh). Offering pure water, Bel leaves, and chanting the Panchakshara mantra stills and purifies the mind.',
    introduction:
      'This simple method can be followed at your home shrine or a temple. Pure water and heartfelt devotion are the essentials.',
    preparation: [
      'Bathe in the morning and wear clean, simple clothing.',
      'Clean the altar, spread a sitting mat, and fill a copper or brass vessel with fresh water.',
    ],
    samagri: {
      'sm-shiva-1': { name: 'Pure water (in a copper or brass pot)' },
      'sm-shiva-2': { name: 'Belpatra (whole 3-leaf sprig)', substitution: 'If unavailable, pure water and white flowers are sufficient.' },
      'sm-shiva-3': { name: 'White flowers and unbroken rice (Akshata)', substitution: 'Any clean seasonal flower may be offered.' },
      'sm-shiva-4': { name: 'Sandalwood paste or sacred ash (Bhasma)' },
      'sm-shiva-5': { name: 'Ghee lamp and incense (Dhup)' },
      'sm-shiva-6': { name: 'Fruit or sugar candy (Mishri) as Naivedya' },
    },
    steps: {
      1: { title: 'Sankalpa & Dhyana (Essential)', instruction: 'Sit comfortably, calm your breath, remember Lord Shiva, and hold an auspicious intention for the day.' },
      2: { title: 'Jalabhisheka (Essential)', instruction: 'Chanting "Om Namah Shivaya", gently offer pure water before the Shiva Lingam or Shiva image.' },
      3: { title: 'Tilak, Belpatra & Flowers (Traditional)', instruction: 'Apply sandalwood tilak, offer Belpatra with its smooth side facing down, and place flowers.' },
      4: { title: 'Lamp & Mantra Japa (Essential)', instruction: 'Light the lamp and chant "Om Namah Shivaya" calmly 11, 21, or 108 times.' },
      5: { title: 'Aarti, Offering & Forgiveness Prayer (Essential)', instruction: 'Offer simple Aarti or Karpuragauram stuti, present Naivedya, and seek forgiveness for any shortcomings.' },
    },
    aartiTitle: 'Om Jai Shiv Omkara (Popular Aarti)',
    aartiGuidance: 'You may also conclude Aarti by reciting the traditional "Karpuragauram Karunavataram" verse.',
    aartiSource: 'Traditional Hindi Aarti Compilation (primary attribution under review)',
    concluding: [
      'Fold both hands in reverence and pray for peace within the family.',
      'Share the Prasad (fruit or Mishri) with family members.',
    ],
    importantNotes:
      'Raw milk, Bhasma, or elaborate Rudrabhisheka depend on family and regional customs. Pure water and sincere "Om Namah Shivaya" constitute complete worship.',
    sourceReference: 'Shiva Purana (Vidyeshvara Samhita) & Smarta Daily Devapooja Tradition',
  },
  'pooja-vishnu': {
    title: 'Daily & Thursday Lord Shri Vishnu Pooja Vidhi',
    significance:
      'Lord Vishnu is the sustainer of cosmic order. Devotion with Tulsi leaves and the Dwadashakshara mantra nurtures dharma, patience, and family harmony.',
    introduction: 'This simple pooja can be performed before Shaligram or a sacred image of Lord Shri Hari.',
    preparation: [
      'Bathe in the morning and wear clean (preferably yellow or light-coloured) clothing.',
      'Clean the worship altar and place Lord Vishnu’s image respectfully.',
    ],
    samagri: {
      'sm-vishnu-1': { name: 'Pure water and Panchamrita (optional)' },
      'sm-vishnu-2': { name: 'Yellow flowers and turmeric/sandalwood paste', substitution: 'If yellow flowers are unavailable, use any fresh clean flowers.' },
      'sm-vishnu-3': { name: 'Tulsi leaves (for Naivedya)', substitution: 'On Sundays or Ekadashi, many families use Tulsi leaves picked beforehand.' },
      'sm-vishnu-4': { name: 'Ghee lamp and fragrant incense' },
      'sm-vishnu-5': { name: 'Fruit, jaggery, or gram dal as Naivedya' },
    },
    steps: {
      1: { title: 'Dhyana & Pranama (Essential)', instruction: 'Recite "Shantakaram Bhujagashayanam..." or meditate silently on Lord Hari’s serene form.' },
      2: { title: 'Tilak & Flower Offering (Essential)', instruction: 'Offer turmeric or Gopi Chandan tilak along with yellow flowers.' },
      3: { title: 'Dwadashakshara Mantra Japa (Essential)', instruction: 'Chant "Om Namo Bhagavate Vasudevaya" peacefully 11, 21, or 108 times.' },
      4: { title: 'Bhoga with Tulsi & Aarti (Traditional)', instruction: 'Place a Tulsi leaf atop fruit or Mishri, offer it respectfully, and perform Aarti.' },
    },
    aartiTitle: 'Om Jai Jagdish Hare (Popular Aarti)',
    aartiGuidance: 'You may also conclude with "Om Namo Bhagavate Vasudevaya" and "Shantakaram" prayer.',
    aartiSource: 'Pandit Shraddharam Phillauri (Traditional Aarti Compilation)',
    concluding: [
      'Partake of Tulsi water and Prasad respectfully.',
      'Seeking elders’ and teachers’ blessings on Thursdays is an auspicious custom.',
    ],
    importantNotes:
      'In several Vaishnava households, unbroken rice (Akshata) is avoided during Shaligram worship and saffron/turmeric is used instead; follow your family custom.',
    sourceReference: 'Shrimad Bhagavata Purana, Vishnu Purana & Vaishnava Daily Observance',
  },
  'pooja-ganesha': {
    title: 'Daily & Wednesday Shri Ganesha Pooja Vidhi',
    significance:
      'Vighnaharta Shri Ganesha is the deity of wisdom, discernment, and auspicious beginnings. Remembering Him brings calm concentration.',
    introduction: 'This method is clear and accessible for children, students, and elders alike.',
    preparation: [
      'After bathing, sit facing East or North.',
      'Arrange Roli, unbroken rice, a lit lamp, and flowers on the pooja plate.',
    ],
    samagri: {
      'sm-gan-1': { name: 'Ghee lamp and incense' },
      'sm-gan-2': { name: 'Clean washed Durva grass', substitution: 'If Durva is unavailable, offer red or yellow flowers with rice.' },
      'sm-gan-3': { name: 'Roli, turmeric, and unbroken rice (Akshata)' },
      'sm-gan-4': { name: 'Red or yellow flowers' },
      'sm-gan-5': { name: 'Modak, besan laddoo, or jaggery', substitution: 'Simple jaggery or Mishri is also a pure offering.' },
    },
    steps: {
      1: { title: 'Achamana & Ganesha Dhyana (Essential)', instruction: 'Wash hands, recite "Vakratunda Mahakaya...", and bow mentally to Shri Ganesha.' },
      2: { title: 'Tilak, Durva & Flowers (Essential)', instruction: 'Offer Roli, Akshata, Durva grass, and flowers with reverence.' },
      3: { title: 'Ganesha Mantra Japa (Essential)', instruction: 'Chant "Om Gam Ganapataye Namah" calmly 11, 21, or 108 times.' },
      4: { title: 'Naivedya & Aarti (Traditional)', instruction: 'Offer Modak or jaggery and perform Shri Ganesha Aarti.' },
    },
    aartiTitle: 'Jai Ganesh Jai Ganesh Deva / Sukhakarta Dukhaharta',
    aartiGuidance: 'Closing with "Vakratunda Mahakaya" and simple Aarti is equally complete.',
    aartiSource: 'Popular Hindi Aarti & Samarth Ramdas Marathi Aarti Tradition',
    concluding: [
      'Ask Shri Ganesha for wise judgement and peace in all daily tasks.',
      'Share the Prasad with everyone at home.',
    ],
    importantNotes:
      'Traditionally, Tulsi leaves are not offered in Shri Ganesha worship, whereas Durva grass is deeply cherished.',
    sourceReference: 'Ganapati Atharvashirsha Tradition & Smarta Daily Pooja',
  },
  'pooja-hanuman': {
    title: 'Simple Shri Hanuman Ji Pooja & Remembrance',
    significance:
      'Shri Hanuman exemplifies courage, humility, restraint, and selfless devotion to Lord Shri Rama. Remembering Him on Tuesdays and Saturdays builds inner strength.',
    introduction:
      'The heart of Hanuman worship is remembrance of Lord Shri Rama alongside sincere, upright conduct.',
    preparation: [
      'Bathe and wear clean clothes.',
      'Keep Shri Rama Darbar or the sacred name of Shri Rama in remembrance alongside Hanuman Ji.',
    ],
    samagri: {
      'sm-han-1': { name: 'Jasmine-oil or pure ghee lamp' },
      'sm-han-2': { name: 'Red flowers and Roli/sandalwood' },
      'sm-han-3': { name: 'Tulsi leaves (for offering to Shri Rama & Hanuman)' },
      'sm-han-4': { name: 'Jaggery & roasted gram, boondi, or banana', substitution: 'Jaggery and roasted gram are simple, traditional offerings.' },
    },
    steps: {
      1: { title: 'Shri Rama Remembrance & Lamp (Essential)', instruction: 'Light the lamp while remembering Lord Shri Rama and Mata Janaki first.' },
      2: { title: 'Flowers & Vandana (Essential)', instruction: 'Recite "Manojavam Marutatulyavegam..." and offer flowers.' },
      3: { title: 'Mantra Japa or Chalisa (Essential)', instruction: 'Chant "Om Shri Hanumate Namah" or recite the Hanuman Chalisa / Sundarkand.' },
      4: { title: 'Bhoga & Aarti (Traditional)', instruction: 'Offer jaggery-gram or fruit with a Tulsi leaf and perform Aarti.' },
    },
    aartiTitle: 'Aarti Kijai Hanuman Lala Ki',
    aartiGuidance: 'Conclude with traditional Aarti or the closing Doha of Hanuman Chalisa.',
    aartiSource: 'Ramanandi & Popular Hanuman Aarti Tradition',
    concluding: [
      'Offer your prayer at the feet of Lord Shri Rama.',
      'Practise restraint in speech and helpful service throughout the day.',
    ],
    importantNotes:
      'In some traditions, women do not touch the idol or apply sindoor, worshipping instead through lamp, flowers, and recitation — respect your family and sampradaya custom.',
    sourceReference: 'Shri Ramcharitmanas & Traditional Hanumadupasana',
  },
  'pooja-durga': {
    title: 'Daily & Tuesday/Friday Maa Durga Pooja Vidhi',
    significance:
      'Adishakti Maa Durga is worshipped for fearlessness, compassion, inner strength, and family harmony.',
    introduction: 'Outside Navratri as well, brief Maa Durga worship on Tuesdays and Fridays brings serene strength.',
    preparation: [
      'Clean the altar and spread a red or saffron mat.',
      'Place a copper/clay lamp and clean water nearby.',
    ],
    samagri: {
      'sm-dur-1': { name: 'Ghee or sesame-oil lamp and incense' },
      'sm-dur-2': { name: 'Red flowers (hibiscus or rose)', substitution: 'Any fresh clean flower may be offered.' },
      'sm-dur-3': { name: 'Roli/Kumkum and unbroken rice' },
      'sm-dur-4': { name: 'Fruit, Mishri, or cloves and sugar drops' },
    },
    steps: {
      1: { title: 'Lamp & Motherly Remembrance (Essential)', instruction: 'Light the lamp and meditate on Maa Durga’s compassionate, protective form.' },
      2: { title: 'Kumkum & Flowers (Essential)', instruction: 'Offer Kumkum tilak and red flowers gently.' },
      3: { title: 'Durga Saptashati Mantra (Essential)', instruction: 'Recite "Sarva Mangala Mangalye..." or "Ya Devi Sarvabhuteshu..." 11 or 21 times.' },
      4: { title: 'Forgiveness Prayer & Aarti (Essential)', instruction: 'Perform gentle Aarti and pray for the welfare of every family member.' },
    },
    aartiTitle: 'Jai Ambe Gauri (Popular Aarti)',
    aartiGuidance: 'You may also wave the lamp while chanting "Sarva Mangala Mangalye".',
    aartiSource: 'Traditional Shakta & Household Aarti Compilation',
    concluding: [
      'Seek Maa’s blessing for wise discernment, patience, and protection.',
      'Honour mothers and young girls in the home with respect.',
    ],
    importantNotes:
      'Compassion and humility lie at the heart of Devi worship; sincere remembrance needs no elaborate ritual.',
    sourceReference: 'Markandeya Purana — Devi Mahatmya (Shri Durga Saptashati)',
  },
  'pooja-lakshmi': {
    title: 'Simple & Friday Maa Mahalakshmi Pooja Vidhi',
    significance:
      'Maa Lakshmi embodies cleanliness, virtue, honest prosperity, and peaceful contentment.',
    introduction: 'On Friday mornings or evenings, keeping the home clean and remembering Maa Lakshmi is widely observed.',
    preparation: [
      'Keep the home shrine and main entrance clean.',
      'Quietly invoke Maa Lakshmi and Lord Vishnu with a calm mind.',
    ],
    samagri: {
      'sm-lak-1': { name: 'Pure ghee lamp and fragrant incense' },
      'sm-lak-2': { name: 'Lotus, pink, or red flowers', substitution: 'Rose or marigold flowers are also appropriate.' },
      'sm-lak-3': { name: 'Roli, turmeric, and unbroken rice' },
      'sm-lak-4': { name: 'Kheel-batasha, kheer, or fresh fruit' },
    },
    steps: {
      1: { title: 'Cleanliness & Lamp Lighting (Essential)', instruction: 'Light a ghee lamp at the shrine and invoke Maa Lakshmi respectfully.' },
      2: { title: 'Kumkum & Flowers (Essential)', instruction: 'Apply Roli and rice and offer flowers.' },
      3: { title: 'Lakshmi Mantra & Praise (Essential)', instruction: 'Chant "Namastestu Mahamaye..." or "Om Shrim Mahalakshmyai Namah" calmly.' },
      4: { title: 'Naivedya & Gratitude Prayer (Essential)', instruction: 'Offer sweet fruit or kheer and express gratitude for every blessing in life.' },
    },
    aartiTitle: 'Om Jai Lakshmi Mata (Popular Aarti)',
    aartiGuidance: 'Reciting Mahalakshmi Ashtakam or gently waving the lamp completes the prayer.',
    aartiSource: 'Traditional Hindi Aarti Compilation',
    concluding: [
      'Share Prasad warmly with family members.',
      'Maintain peace and tidiness at home in the evening.',
    ],
    importantNotes:
      'Specific fasts such as Vaibhava Lakshmi Vrata follow optional family or regional customs.',
    sourceReference: 'Rigveda Khilani (Shri Sukta) & Shri Mahalakshmi Ashtakam',
  },
  'pooja-krishna': {
    title: 'Simple Daily & Devotional Shri Krishna Pooja Vidhi',
    significance:
      'Lord Shri Krishna embodies divine love, joy, truth, and selfless duty. Sincere feeling matters far more than outer show.',
    introduction: 'Anyone can offer this loving prayer before Bal Gopal or Radha-Krishna.',
    preparation: [
      'Bathe, wear clean clothes, and gently wipe the shrine image with a clean cloth.',
      'Keep sandalwood paste, flowers, and Tulsi leaves ready on the plate.',
    ],
    samagri: {
      'sm-krs-1': { name: 'Ghee lamp and incense' },
      'sm-krs-2': { name: 'Yellow flowers and Gopi Chandan' },
      'sm-krs-3': { name: 'Tulsi leaves (for butter-mishri or fruit)' },
      'sm-krs-4': { name: 'Makhan-mishri or fresh fruit', substitution: 'Plain sugar candy or fruit offered with devotion is welcomed.' },
    },
    steps: {
      1: { title: 'Dhyana & Vandana (Essential)', instruction: 'Recite "Krishnaya Vasudevaya..." and bow before the Lord.' },
      2: { title: 'Chandan & Flowers (Essential)', instruction: 'Apply sandalwood tilak and offer yellow flowers.' },
      3: { title: 'Ashtakshara / Dwadashakshara Japa (Essential)', instruction: 'Chant "Om Namo Narayanaya" or "Om Namo Bhagavate Vasudevaya" 108 times.' },
      4: { title: 'Bhoga, Gita & Aarti (Traditional)', instruction: 'Offer Bhoga with a Tulsi leaf, read 1–2 verses of the Bhagavad Gita, and perform Aarti.' },
    },
    aartiTitle: 'Aarti Kunjbihari Ki',
    aartiGuidance: 'Conclude with soulful kirtan or chanting the Lord’s name while offering the lamp.',
    aartiSource: 'Traditional Braj & Vaishnava Bhajan-Aarti Collection',
    concluding: [
      'Dedicate all actions of your day to Shri Krishna.',
      'Consider reading one Bhagavad Gita verse daily.',
    ],
    importantNotes:
      'Special offerings follow Vaishnava temple and family customs; as Gita 9.26 affirms, even a leaf, flower, fruit, or water offered in love is accepted.',
    sourceReference: 'Shrimad Bhagavad Gita (9.26), Bhagavata Purana & Vaishnava Tradition',
  },
  'pooja-saraswati': {
    title: 'Maa Saraswati Knowledge & Study Pooja Vidhi',
    significance:
      'Maa Saraswati is the Goddess of discernment, pure speech, learning, and arts. Remembering Her calms and focuses the mind before study or work.',
    introduction: 'This brief prayer can be offered in a study room or home shrine beside books and instruments.',
    preparation: [
      'Tidy your study desk or shrine area.',
      'Sit calmly after bathing.',
    ],
    samagri: {
      'sm-sar-1': { name: 'Ghee lamp and incense' },
      'sm-sar-2': { name: 'White or yellow flowers' },
      'sm-sar-3': { name: 'Turmeric or white sandalwood paste' },
      'sm-sar-4': { name: 'Books, pen, or musical instrument (symbolic respect)' },
    },
    steps: {
      1: { title: 'Lamp & Vandana (Essential)', instruction: 'Light the lamp and recite "Ya Kundendu Tushara Hara Dhavala..." seeking clarity of wisdom.' },
      2: { title: 'Flowers & Mantra Japa (Essential)', instruction: 'Chant "Om Aim Saraswatyai Namah" 21 or 51 times.' },
      3: { title: 'Honouring Books & Teachers (Traditional)', instruction: 'Bow respectfully to your books and teachers before beginning study.' },
    },
    aartiTitle: 'Jai Saraswati Mata / Ya Kundendu Vandana',
    aartiGuidance: 'Closing with Ya Kundendu Vandana and Shanti Patha is deeply auspicious.',
    aartiSource: 'Traditional Saraswati Vandana & Study Prayer Tradition',
    concluding: [
      'Resolve to speak truthfully and kindly.',
      'Keep your study materials neat and respected.',
    ],
    importantNotes:
      'Vasant Panchami involves special yellow attire and Saraswati worship, while daily prayer can be kept beautifully simple on any day.',
    sourceReference: 'Rigveda Saraswati Sukta Tradition & Vidyabhyasa Practice',
  },
  'pooja-surya': {
    title: 'Lord Surya Dev Morning Arghya & Sunday Pooja Vidhi',
    significance:
      'The visible Sun is revered as a symbol of light, prana, discipline, and health. Offering water at sunrise awakens clarity and vitality.',
    introduction: 'Offering water from a copper vessel in an open courtyard or balcony at sunrise is a simple daily sadhana.',
    preparation: [
      'Bathe early and fill a copper vessel (Lota) with clean water.',
      'Optionally add a pinch of Roli or a red flower to the water.',
    ],
    samagri: {
      'sm-sur-1': { name: 'Copper Lota and pure water' },
      'sm-sur-2': { name: 'Red flower and Roli', substitution: 'Pure water alone is also complete for Arghya.' },
      'sm-sur-3': { name: 'Clean copper/brass basin or plant pot to receive the water' },
    },
    steps: {
      1: { title: 'Face East (Essential)', instruction: 'Stand facing East toward the rising sun.' },
      2: { title: 'Offer Water Arghya (Essential)', instruction: 'Hold the vessel with both hands and pour a steady stream into a clean basin or plant pot so drops do not touch the feet.' },
      3: { title: 'Surya & Gayatri Mantra (Essential)', instruction: 'Recite "Om Ghrini Suryaya Namah" or the Gayatri Mantra 11 or 21 times.' },
      4: { title: 'Pranama & Surya Namaskara (Traditional)', instruction: 'Fold hands in gratitude to Surya Dev.' },
    },
    aartiTitle: 'Surya Dev Stuti & Gayatri Patha',
    aartiGuidance: 'Reciting Aditya Hridayam or Gayatri Mantra on Sundays is especially auspicious.',
    aartiSource: 'Rigveda (3.62.10) & Valmiki Ramayana (Aditya Hridayam Tradition)',
    concluding: [
      'Pour the Arghya water respectfully at the base of a clean plant.',
      'Keep your gaze soft rather than staring harshly into bright sunlight.',
    ],
    importantNotes:
      'On cloudy days as well, one may face East, remember Surya Dev silently, and offer Arghya.',
    sourceReference: 'Rigveda Solar Tradition & Morning Sandhya Practice',
  },
  'pooja-shani': {
    title: 'Simple Saturday Shani Dev Remembrance & Service',
    significance:
      'Shani Dev represents justice, integrity, patience, and perseverance. Saturday worship emphasizes duty and charitable service rather than fear.',
    introduction: 'Saturday observance is best kept humble, steady, and centred on helping others.',
    preparation: [
      'Bathe and wear clean, simple attire.',
      'Resolve to act with truthfulness, patience, and kindness toward someone in need.',
    ],
    samagri: {
      'sm-sha-1': { name: 'Mustard or sesame-oil lamp' },
      'sm-sha-2': { name: 'Black sesame seeds or whole urad (optional for charity)' },
      'sm-sha-3': { name: 'Blue or fresh clean flowers' },
    },
    steps: {
      1: { title: 'Lamp Lighting (Essential)', instruction: 'Light a mustard/sesame-oil lamp at a Shani temple or near a Peepal tree in the evening (or keep a simple shrine lamp with Hanuman remembrance).' },
      2: { title: 'Shani Shanti Mantra (Essential)', instruction: 'Chant "Om Sham Shanaischaraya Namah" calmly 11, 21, or 51 times.' },
      3: { title: 'Hanuman Remembrance & Service (Traditional)', instruction: 'Recite Hanuman Chalisa and offer food or grain to someone in need according to your capacity.' },
    },
    aartiTitle: 'Shani Dev Shanti Stuti / Hanuman Chalisa',
    aartiGuidance: 'Many families conclude Saturday observance with Hanuman Chalisa.',
    aartiSource: 'Traditional Navagraha Observance (exact Aarti verse citation under review)',
    concluding: ['Practise honesty, punctuality, and respect toward elders and working people.'],
    importantNotes:
      'In many regions, devotees do not keep a Shani Dev idol inside the home shrine, worshipping instead at a temple, near a Peepal tree, and through Shri Hanuman; follow your family custom.',
    sourceReference: 'Navagraha Tradition & Saturday Folk Observance (primary citation under review)',
  },
  'pooja-brihaspati': {
    title: 'Devaguru Brihaspati Dev Thursday Pooja Vidhi',
    significance:
      'Brihaspati Dev presides over sacred knowledge, dharma, discernment, and the Guru tradition. Thursdays honour both Devaguru and Lord Vishnu.',
    introduction: 'Performed simply on Thursdays with yellow attire, gram dal, turmeric, and reverence for teachers.',
    preparation: [
      'Bathe and wear yellow or light clean garments.',
      'Remember Lord Vishnu and Devaguru Brihaspati at your home shrine.',
    ],
    samagri: {
      'sm-bri-1': { name: 'Ghee lamp and incense' },
      'sm-bri-2': { name: 'Turmeric, saffron tilak, and yellow flowers' },
      'sm-bri-3': { name: 'Bengal gram dal (Chana dal), jaggery, or banana' },
    },
    steps: {
      1: { title: 'Guru & Vishnu Dhyana (Essential)', instruction: 'Bow inwardly to parents, teachers, and Devaguru Brihaspati Dev.' },
      2: { title: 'Tilak & Yellow Flowers (Essential)', instruction: 'Offer turmeric or sandalwood tilak and yellow flowers.' },
      3: { title: 'Mantra & Shanti Patha (Essential)', instruction: 'Recite "Om Saha Navavatu..." or "Om Namo Bhagavate Vasudevaya".' },
      4: { title: 'Naivedya & Story (Traditional)', instruction: 'Offering gram dal and jaggery and watering a banana plant is a widely observed folk tradition.' },
    },
    aartiTitle: 'Brihaspati Dev / Vishnu Aarti',
    aartiGuidance: 'Conclude with Guru Vandana and Vishnu Aarti.',
    aartiSource: 'Traditional Brihaspativara Vrata Katha Tradition',
    concluding: [
      'Honour teachers and elders who share wisdom.',
      'Share yellow Prasad among family members.',
    ],
    importantNotes:
      'Banana-tree worship, gram dal, and yellow meals are optional family and regional vrata customs rather than strict mandates.',
    sourceReference: 'Rigveda (2.23 — Brihaspati Sukta) & Traditional Thursday Vrata',
  },
};

export function getPoojaTitle(guide: PoojaGuide, language: AppLanguage): string {
  return isEn(language) ? POOJA_GUIDE_EN[guide.id]?.title ?? guide.titleHindi : guide.titleHindi;
}

export function getPoojaSignificance(guide: PoojaGuide, language: AppLanguage): string {
  return isEn(language) ? POOJA_GUIDE_EN[guide.id]?.significance ?? guide.significanceHindi : guide.significanceHindi;
}

export function getPoojaIntroduction(guide: PoojaGuide, language: AppLanguage): string {
  return isEn(language) ? POOJA_GUIDE_EN[guide.id]?.introduction ?? guide.introductionHindi : guide.introductionHindi;
}

export function getPoojaPreparation(guide: PoojaGuide, language: AppLanguage): string[] {
  return isEn(language) ? POOJA_GUIDE_EN[guide.id]?.preparation ?? guide.preparationHindi : guide.preparationHindi;
}

export function getPoojaSamagriName(guideId: string, item: PoojaMaterial, language: AppLanguage): string {
  return isEn(language) ? POOJA_GUIDE_EN[guideId]?.samagri[item.id]?.name ?? item.nameHindi : item.nameHindi;
}

export function getPoojaSamagriSubstitution(guideId: string, item: PoojaMaterial, language: AppLanguage): string | undefined {
  if (!item.substitutionHindi) return undefined;
  return isEn(language)
    ? POOJA_GUIDE_EN[guideId]?.samagri[item.id]?.substitution ?? item.substitutionHindi
    : item.substitutionHindi;
}

export function getPoojaStepTitle(guideId: string, step: PoojaStep, language: AppLanguage): string {
  return isEn(language) ? POOJA_GUIDE_EN[guideId]?.steps[step.stepNumber]?.title ?? step.titleHindi : step.titleHindi;
}

export function getPoojaStepInstruction(guideId: string, step: PoojaStep, language: AppLanguage): string {
  return isEn(language)
    ? POOJA_GUIDE_EN[guideId]?.steps[step.stepNumber]?.instruction ?? step.instructionHindi
    : step.instructionHindi;
}

export function getPoojaAartiInfo(guide: PoojaGuide, language: AppLanguage) {
  if (!isEn(language)) return guide.aartiInfo;
  const en = POOJA_GUIDE_EN[guide.id];
  if (!en) return guide.aartiInfo;
  return {
    ...guide.aartiInfo,
    titleHindi: en.aartiTitle,
    guidanceHindi: en.aartiGuidance,
    sourceReference: en.aartiSource,
  };
}

export function getPoojaConcluding(guide: PoojaGuide, language: AppLanguage): string[] {
  return isEn(language) ? POOJA_GUIDE_EN[guide.id]?.concluding ?? guide.concludingPracticesHindi : guide.concludingPracticesHindi;
}

export function getPoojaImportantNotes(guide: PoojaGuide, language: AppLanguage): string {
  return isEn(language) ? POOJA_GUIDE_EN[guide.id]?.importantNotes ?? guide.importantNotesHindi : guide.importantNotesHindi;
}

export function getPoojaSourceReference(guide: PoojaGuide, language: AppLanguage): string {
  return isEn(language) ? POOJA_GUIDE_EN[guide.id]?.sourceReference ?? guide.sourceReference : guide.sourceReference;
}

interface MantraEn {
  traditionContext: string;
  meaning: string;
  detailedExplanation: string;
  repetitionNote: string;
  sourceReference: string;
}

const MANTRA_EN: Record<string, MantraEn> = {
  'm-003': {
    traditionContext: 'Yajurveda (Shri Rudram) & Smarta / Shaiva Tradition',
    meaning: 'Salutations with reverence to the auspicious, peaceful Lord Shiva (preceded by the sacred syllable Om).',
    detailedExplanation:
      'Known as the Panchakshara ("Na-Ma-Shi-Va-Ya") — or Shadakshara when prefixed with Om — this mantra is revered across traditions for mental stillness and meditation.',
    repetitionNote: 'Customarily chanted 11, 21, 51, or 108 times with a calm breath.',
    sourceReference: 'Krishna Yajurveda (Taittiriya Samhita 4.5.8) & Shiva Purana',
  },
  'm-015': {
    traditionContext: 'Puranic / Traditional Aarti Stuti',
    meaning: 'I bow to that Lord Shiva who is camphor-white, the embodiment of compassion, the essence of existence, adorned with the serpent king, and dwelling ever in the lotus of the heart alongside Bhavani.',
    detailedExplanation:
      'A widely chanted meditation verse recited during daily Shiva worship and at the conclusion of Aarti.',
    repetitionNote: 'Customarily recited once or 3 times during Aarti or meditation.',
    sourceReference: 'Traditional Shaiva Stuti (Yajurveda / Puranic compilation attribution varies)',
  },
  'm-006': {
    traditionContext: 'Puranic / Vaishnava Bhakti Tradition',
    meaning: 'I bow in surrender to Lord Vasudeva (Vishnu), the supreme indwelling Spirit.',
    detailedExplanation:
      'The revered twelve-syllable (Dwadashakshara) mantra of the Vaishnava tradition, celebrated in the Bhagavata Purana.',
    repetitionNote: 'Customarily chanted 11, 21, or 108 times during daily Vishnu worship.',
    sourceReference: 'Shrimad Bhagavata Mahapurana & Vishnu Purana',
  },
  'm-016': {
    traditionContext: 'Mahabharata / Vishnu Sahasranama Dhyana',
    meaning: 'I bow to Lord Vishnu of utterly serene form, reclining upon the serpent Shesha, lotus-navelled, the Lord of celestials and sustainer of the cosmos, dark and vast as the sky, radiant and beloved of Lakshmi, yoga-realized and ever tranquil.',
    detailedExplanation:
      'Chanted at the beginning of Vishnu Sahasranama and daily Shri Hari worship to invoke deep serenity.',
    repetitionNote: 'Usually recited calmly once before Vishnu worship or mantra japa.',
    sourceReference: 'Shri Vishnu Sahasranama Dhyana Shloka Tradition',
  },
  'm-013': {
    traditionContext: 'Upanishadic / Vaishnava Tradition',
    meaning: 'I bow with devotion to Lord Narayana, the refuge of all beings.',
    detailedExplanation:
      'The sacred eight-syllable (Ashtakshara) mantra central to Vaishnava surrender and contemplative peace.',
    repetitionNote: 'Customarily chanted 11, 21, or 108 times.',
    sourceReference: 'Narayana Upanishad Tradition & Vaishnava Sampradaya',
  },
  'm-017': {
    traditionContext: 'Puranic / Bhagavata Devotional Verse',
    meaning: 'I bow unto Shri Krishna, son of Vasudeva, the Lord of the cosmos, destroyer of sorrow, Govinda — supreme refuge.',
    detailedExplanation:
      'A gentle and beloved verse expressing humility, trust, and devotion toward Shri Krishna.',
    repetitionNote: 'Recited 1, 3, or 11 times with folded hands during prayer.',
    sourceReference: 'Traditional Bhagavata / Vaishnava Pranama Verse',
  },
  'm-004': {
    traditionContext: 'Ganapatya / Smarta Daily Worship',
    meaning: 'Salutations to Lord Ganapati, leader of all sacred hosts and remover of obstacles.',
    detailedExplanation:
      'Chanted at the start of new work, study, and daily worship for focus, discernment, and auspiciousness.',
    repetitionNote: 'Customarily chanted 11, 21, or 108 times before beginning work or study.',
    sourceReference: 'Ganapati Atharvashirsha / Ganapatya Tradition',
  },
  'm-005': {
    traditionContext: 'Traditional Ganesha Vandana',
    meaning: 'O Lord of curved trunk and mighty form, radiant like ten million suns — keep all my noble actions forever free of obstacles.',
    detailedExplanation:
      'One of the most widely recited opening prayers before study, journeys, and auspicious occasions.',
    repetitionNote: 'Recited once or 3 times at the start of any endeavour.',
    sourceReference: 'Traditional Smarta Ganesha Vandana',
  },
  'm-018': {
    traditionContext: 'Puranic / Ganesha Chaturthi Tradition',
    meaning: 'I bow at the lotus feet of the Elephant-faced Lord, served by celestial attendants, destroyer of sorrow, and bestower of wisdom.',
    detailedExplanation:
      'A classic meditation verse chanted on Wednesdays and Ganesha Chaturthi.',
    repetitionNote: 'Recited calmly during Ganesha dhyana.',
    sourceReference: 'Traditional Ganesha Dhyana Shloka',
  },
  'm-007': {
    traditionContext: 'Bhakti / Ramayana Tradition',
    meaning: 'Respectful salutations to Shri Hanuman, the fearless servant of Lord Rama.',
    detailedExplanation:
      'A simple, accessible name mantra inspiring courage, patience, and a spirit of humble service.',
    repetitionNote: 'Customarily chanted 11, 21, or 108 times, especially on Tuesdays and Saturdays.',
    sourceReference: 'Traditional Hanumad Bhakti Sampradaya',
  },
  'm-019': {
    traditionContext: 'Traditional Ramayana / Hanuman Vandana',
    meaning: 'I take refuge in Shri Hanuman — swift as the mind, rapid as the wind, master of the senses, foremost among the wise, messenger of Shri Rama.',
    detailedExplanation:
      'Commonly recited before or after Hanuman Chalisa and Sundarkand reading.',
    repetitionNote: 'Recited once or 3 times before Chalisa or prayer.',
    sourceReference: 'Traditional Hanuman Dhyana Shloka',
  },
  'm-008': {
    traditionContext: 'Markandeya Purana — Durga Saptashati',
    meaning: 'Salutations to You, O Narayani — the auspiciousness within all auspicious things, the giver of refuge, mother of three worlds, Gauri.',
    detailedExplanation:
      'From the Narayani Stuti in the Durga Saptashati, chanted for strength, protection, and family well-being.',
    repetitionNote: 'Customarily chanted 11 or 21 times during Devi worship.',
    sourceReference: 'Markandeya Purana — Devi Mahatmya (Chapter 11)',
  },
  'm-020': {
    traditionContext: 'Markandeya Purana — Devi Mahatmya (Chapter 5)',
    meaning: 'To that Goddess who abides in all beings in the form of Divine Power (Shakti) — salutations to Her again and again.',
    detailedExplanation:
      'From Chapter 5 of the Devi Mahatmya, honouring the sacred strength present within all life.',
    repetitionNote: 'Recited calmly 11 or 21 times.',
    sourceReference: 'Markandeya Purana — Devi Mahatmya (5.33–34)',
  },
  'm-009': {
    traditionContext: 'Puranic — Mahalakshmi Ashtakam',
    meaning: 'Salutations to You, O Mahamaya, seated upon the lotus, adorned with conch, discus, and mace — O Mahalakshmi, salutations to You.',
    detailedExplanation:
      'The opening verse of Mahalakshmi Ashtakam, recited for household peace, gratitude, and righteous abundance.',
    repetitionNote: 'Recited calmly on Fridays or daily evening prayers.',
    sourceReference: 'Padma Purana Tradition — Shri Mahalakshmi Ashtakam (Verse 1)',
  },
  'm-021': {
    traditionContext: 'Devotional Nama-Bija Tradition',
    meaning: 'Humble salutations to Maa Mahalakshmi, bestower of grace and noble prosperity.',
    detailedExplanation:
      'A gentle mantra chanted on Fridays and Diwali for peaceful gratitude and abundance.',
    repetitionNote: 'Customarily chanted 11, 21, or 108 times.',
    sourceReference: 'Traditional Vaishnava-Shakta Nama Mantra',
  },
  'm-010': {
    traditionContext: 'Traditional Vidya / Study Prayer',
    meaning: 'Salutations to Maa Saraswati, the Goddess of wisdom, music, and pure speech.',
    detailedExplanation:
      'Chanted before study, writing, or music practice to cultivate mental clarity and focus.',
    repetitionNote: 'Customarily chanted 11, 21, or 51 times before studying.',
    sourceReference: 'Traditional Saraswati Upasana',
  },
  'm-022': {
    traditionContext: 'Traditional Saraswati Vandana',
    meaning: 'May Maa Saraswati — fair as jasmine, the moon, and snow garlands, clad in white, holding the veena and boon-granting gesture — dispel all dullness and illuminate our intellect.',
    detailedExplanation:
      'One of India’s most cherished prayers for learners, artists, teachers, and musicians.',
    repetitionNote: 'Recited once or 3 times before study or creative work.',
    sourceReference: 'Traditional Saraswati Stuti',
  },
  'm-011': {
    traditionContext: 'Solar Sandhya / Morning Arghya',
    meaning: 'Salutations to the radiant Lord Surya, giver of light, warmth, and vitality.',
    detailedExplanation:
      'Chanted at sunrise while offering pure water (Arghya) from a copper vessel.',
    repetitionNote: 'Customarily chanted 11 or 21 times at sunrise.',
    sourceReference: 'Traditional Surya Arghya Mantra',
  },
  'm-023': {
    traditionContext: 'Navagraha Stotra Tradition',
    meaning: 'I bow to Surya Dev, radiant like the red hibiscus flower, son of Kashyapa, dispeller of darkness and destroyer of impurities.',
    detailedExplanation:
      'The opening verse of the traditional Navagraha Stotra invoking the Sun’s steady light.',
    repetitionNote: 'Recited calmly 1, 3, or 11 times on Sundays or mornings.',
    sourceReference: 'Traditional Navagraha Stotra (attributed to Sage Vyasa)',
  },
  'm-001': {
    traditionContext: 'Rigveda (3.62.10) — Rishi Vishvamitra',
    meaning: 'We meditate upon the supreme spiritual radiance of Lord Savita (the Creator/Sun); may He inspire and illuminate our intellect toward righteousness.',
    detailedExplanation:
      'Revealed to Sage Vishvamitra in the Rigveda, the Gayatri Mantra is one of the most sacred Vedic prayers for wisdom, clarity, and inner illumination.',
    repetitionNote: 'Customarily chanted 11, 21, or 108 times, especially at dawn, noon, or dusk.',
    sourceReference: 'Rigveda Samhita 3.62.10 (Mandala 3, Sukta 62, Mantra 10)',
  },
  'm-002': {
    traditionContext: 'Rigveda (7.59.12) — Rishi Vasishtha',
    meaning: 'We worship the three-eyed Lord Shiva (Tryambaka), fragrant and nourishing all beings; as a ripe cucumber naturally detaches from its stem, may He liberate us from suffering and mortality toward immortality.',
    detailedExplanation:
      'Seen by Sage Vasishtha in the Rigveda, this sacred Rudra mantra is chanted for healing, fearlessness, and spiritual liberation.',
    repetitionNote: 'Customarily chanted 11, 21, or 108 times with quiet focus.',
    sourceReference: 'Rigveda Samhita 7.59.12 (Mandala 7, Sukta 59, Mantra 12)',
  },
  'm-012': {
    traditionContext: 'Brihadaranyaka Upanishad (1.3.28)',
    meaning: 'Lead us from the unreal to the Real; lead us from darkness to Light; lead us from mortality to Immortality. Om Peace, Peace, Peace.',
    detailedExplanation:
      'The Pavamana Mantra from the Brihadaranyaka Upanishad, chanted in meditation and study to seek truth and inner illumination.',
    repetitionNote: 'Recited once or 3 times during meditation or prayer.',
    sourceReference: 'Brihadaranyaka Upanishad 1.3.28',
  },
  'm-024': {
    traditionContext: 'Traditional Sanatan Mangala Patha',
    meaning: 'May all beings be happy; may all be free from illness; may all behold auspiciousness; may none suffer sorrow. Om Peace, Peace, Peace.',
    detailedExplanation:
      'A beloved universal blessing wishing peace, health, and happiness for all humanity and living beings.',
    repetitionNote: 'Recited at the end of prayer, pooja, or community gatherings.',
    sourceReference: 'Traditional Vedic-Puranic Mangala Patha',
  },
  'm-025': {
    traditionContext: 'Taittiriya & Katha Upanishad (Krishna Yajurveda)',
    meaning: 'May the Supreme protect us both (teacher and student); may He nourish us both; may we work together with great vitality; may our learning shine brightly and may there be no ill-will between us. Om Peace, Peace, Peace.',
    detailedExplanation:
      'An Upanishadic peace invocation ideal before study, scriptural reading, and Thursday Brihaspati remembrance.',
    repetitionNote: 'Recited before beginning study or sacred reading.',
    sourceReference: 'Taittiriya Upanishad 2.1.1 / Katha Upanishad',
  },
  'm-014': {
    traditionContext: 'Navagraha Tradition',
    meaning: 'Salutations to Lord Shani, embodiment of steadiness, justice, and patient discipline.',
    detailedExplanation:
      'Chanted on Saturdays with prayers for balance, perseverance, and humility.',
    repetitionNote: 'Customarily chanted 11, 21, or 51 times on Saturdays.',
    sourceReference: 'Traditional Navagraha Upasana (primary verse source under review)',
  },
};

export function getMantraTitle(mantra: Pick<Mantra, 'titleHindi' | 'titleEnglish'>, language: AppLanguage): string {
  return isEn(language) ? mantra.titleEnglish : mantra.titleHindi;
}

export function getMantraDeityName(mantra: Pick<Mantra, 'deityHindi' | 'deityEnglish'>, language: AppLanguage): string {
  return isEn(language) ? mantra.deityEnglish : mantra.deityHindi;
}

export function getMantraMeaning(mantra: Mantra, language: AppLanguage): string {
  return isEn(language) ? MANTRA_EN[mantra.id]?.meaning ?? mantra.hindiMeaning : mantra.hindiMeaning;
}

export function getMantraExplanation(mantra: Mantra, language: AppLanguage): string {
  return isEn(language) ? MANTRA_EN[mantra.id]?.detailedExplanation ?? mantra.detailedExplanationHindi : mantra.detailedExplanationHindi;
}

export function getMantraTraditionContext(mantra: Mantra, language: AppLanguage): string {
  return isEn(language) ? MANTRA_EN[mantra.id]?.traditionContext ?? mantra.traditionalContextHindi : mantra.traditionalContextHindi;
}

export function getMantraRepetitionNote(mantra: Mantra, language: AppLanguage): string {
  return isEn(language) ? MANTRA_EN[mantra.id]?.repetitionNote ?? mantra.repetitionGuidanceNoteHindi : mantra.repetitionGuidanceNoteHindi;
}

export function getMantraSourceReference(mantra: Mantra, language: AppLanguage): string {
  return isEn(language) ? MANTRA_EN[mantra.id]?.sourceReference ?? mantra.sourceReference : mantra.sourceReference;
}

export function getMantraCategoryTitle(category: Pick<MantraCategory, 'titleHindi' | 'titleEnglish'>, language: AppLanguage): string {
  return isEn(language) ? category.titleEnglish : category.titleHindi;
}

const FESTIVAL_EN: Record<string, { timing: string; description: string; observance: string }> = {
  'fest-mahashivratri': {
    timing: 'Phalguna Krishna Chaturdashi (as per Lunar Panchang)',
    description: 'Sacred night dedicated to Lord Shiva’s stillness, meditation, and inner awakening.',
    observance: 'Fasting, simple Jalabhisheka, Belpatra offering, and Om Namah Shivaya meditation.',
  },
  'fest-ganesh-chaturthi': {
    timing: 'Bhadrapada Shukla Chaturthi',
    description: 'Auspicious celebration welcoming Lord Ganesha, remover of obstacles and lord of wisdom.',
    observance: 'Offering Durva grass, Modak, and reciting Ganesha Vandana and Atharvashirsha.',
  },
  'fest-navratri': {
    timing: 'Chaitra & Ashwin Shukla Pratipada to Navami',
    description: 'Nine sacred nights devoted to Maa Durga and the worship of divine Shakti.',
    observance: 'Lighting the Kalasha or Akhanda Jyoti, Durga Saptashati reading, and gentle fasting.',
  },
  'fest-diwali': {
    timing: 'Kartika Amavasya',
    description: 'Festival of lamps welcoming Maa Lakshmi and Lord Ganesha with gratitude and brightness.',
    observance: 'Home cleaning, lighting ghee lamps, Lakshmi-Ganesha worship, and sharing sweets.',
  },
  'fest-janmashtami': {
    timing: 'Bhadrapada Krishna Ashtami',
    description: 'Joyous celebration of the birth of Lord Shri Krishna.',
    observance: 'Devotional singing, Bhagavad Gita reading, midnight Aarti, and Makhan-Mishri Prasad.',
  },
  'fest-hanuman-jayanti': {
    timing: 'Chaitra Purnima (regional variations also exist)',
    description: 'Commemoration of Shri Hanuman, emblem of humility, strength, and service to Shri Rama.',
    observance: 'Reciting Hanuman Chalisa, Sundarkand, and remembering Lord Shri Rama.',
  },
  'fest-ram-navami': {
    timing: 'Chaitra Shukla Navami',
    description: 'Sacred observance of Lord Shri Rama’s birth and ideals of truth and dharma.',
    observance: 'Reading Shri Ramcharitmanas or Valmiki Ramayana and performing midday prayer.',
  },
  'fest-holi': {
    timing: 'Phalguna Purnima & Chaitra Pratipada',
    description: 'Celebration of faith, forgiveness, warmth, and the triumph of sincere devotion.',
    observance: 'Holika Dahan prayers followed by joyful greetings and harmony among families.',
  },
};

export function getFestivalName(festival: Pick<FestivalGuide, 'nameHindi' | 'nameEnglish'>, language: AppLanguage): string {
  return isEn(language) ? festival.nameEnglish : festival.nameHindi;
}

export function getFestivalTiming(festival: FestivalGuide, language: AppLanguage): string {
  return isEn(language) ? FESTIVAL_EN[festival.id]?.timing ?? festival.timingNoteHindi : festival.timingNoteHindi;
}

export function getFestivalDescription(festival: FestivalGuide, language: AppLanguage): string {
  return isEn(language) ? FESTIVAL_EN[festival.id]?.description ?? festival.descriptionHindi : festival.descriptionHindi;
}

export function getFestivalObservance(festival: FestivalGuide, language: AppLanguage): string {
  return isEn(language)
    ? FESTIVAL_EN[festival.id]?.observance ?? festival.traditionalObservanceHindi
    : festival.traditionalObservanceHindi;
}

const RASHIFAL_EN: Record<
  string,
  { overview: string; career: string; finance: string; relationships: string; wellbeing: string; luckyColour: string }
> = {
  mesh: {
    overview: 'Today brings steady energy. Calm planning before acting will bring balanced results.',
    career: 'Focused patience helps complete pending tasks; avoid rushing conversations.',
    finance: 'Think carefully before major spending and prioritise thoughtful saving.',
    relationships: 'Gentle listening strengthens warmth and understanding in the family.',
    wellbeing: 'Light physical movement and ample water will help maintain balance.',
    luckyColour: 'Saffron / Red',
  },
  vrishabh: {
    overview: 'A calm and grounded day; creative work and steady effort bring quiet satisfaction.',
    career: 'Collaborating harmoniously with colleagues opens smoother progress.',
    finance: 'Review household budgets carefully; balanced decisions support stability.',
    relationships: 'Time spent together at home nurtures comfort and affection.',
    wellbeing: 'Fresh home-cooked meals and good rest support well-being.',
    luckyColour: 'White / Cream',
  },
  mithun: {
    overview: 'Clear communication and fresh learning are highlighted today.',
    career: 'Expressing ideas concisely earns appreciation at work or study.',
    finance: 'Track routine expenses and avoid impulsive short-term purchases.',
    relationships: 'An unexpected conversation with an old friend or relative brings cheer.',
    wellbeing: 'Take short breaks from screens and practise deep breathing.',
    luckyColour: 'Light Green',
  },
  kark: {
    overview: 'Inner sensitivity is heightened; quiet reflection and devotion soothe the heart.',
    career: 'Keep priorities organized rather than taking on unnecessary stress.',
    finance: 'Steady caution around family finances proves helpful today.',
    relationships: 'Thoughtful care for parents and elders brings heartfelt blessings.',
    wellbeing: 'Prioritise peaceful sleep and calming evening routines.',
    luckyColour: 'Silver / Pearl White',
  },
  singh: {
    overview: 'Confidence mixed with humility makes today constructive and uplifting.',
    career: 'Leading by example earns quiet respect from your team.',
    finance: 'Avoid speculative risks; steady planning sustains long-term confidence.',
    relationships: 'Kindness and patience soften minor disagreements.',
    wellbeing: 'Morning sunlight and simple stretching energise the day.',
    luckyColour: 'Gold / Saffron',
  },
  kanya: {
    overview: 'Attention to detail helps bring order and clarity to pending responsibilities.',
    career: 'Methodical planning brings relief to complex tasks.',
    finance: 'Practical budgeting and clear documentation protect your peace of mind.',
    relationships: 'Offer constructive kindness rather than over-analysing small details.',
    wellbeing: 'Balanced mealtimes and light evening walks support digestion and calm.',
    luckyColour: 'Emerald Green',
  },
  tula: {
    overview: 'Seeking balance between work, rest, and relationships guides a pleasant day.',
    career: 'Fairness and diplomacy resolve tricky discussions smoothly.',
    finance: 'Avoid unnecessary luxury spending; focus on balanced essentials.',
    relationships: 'Appreciating your partner’s or family’s efforts deepens harmony.',
    wellbeing: 'Gentle meditation or devotional music restores inner equilibrium.',
    luckyColour: 'Sky Blue / Cream',
  },
  vrishchik: {
    overview: 'Quiet determination helps you make steady progress behind the scenes.',
    career: 'Deep focus allows meaningful breakthroughs in demanding work.',
    finance: 'Hold long-term plans steady and review commitments calmly.',
    relationships: 'Speak openly and gently rather than holding worries silently.',
    wellbeing: 'Manage mental tension through calm breathing and adequate hydration.',
    luckyColour: 'Deep Maroon',
  },
  dhanu: {
    overview: 'Optimism, gratitude, and thoughtful learning brighten the day.',
    career: 'Mentorship, study, or sharing helpful guidance brings positive momentum.',
    finance: 'Charitable generosity alongside prudent saving keeps finances healthy.',
    relationships: 'Warm conversation and shared spiritual values strengthen bonds.',
    wellbeing: 'Fresh outdoor air and brisk walking uplift both body and mind.',
    luckyColour: 'Yellow / Ochre',
  },
  makar: {
    overview: 'Patience and steady discipline build lasting confidence today.',
    career: 'Consistent follow-through earns lasting trust from seniors and peers.',
    finance: 'Slow, methodical savings outperform hasty choices.',
    relationships: 'Make time for quiet presence with family despite a busy schedule.',
    wellbeing: 'Mind posture, gentle joint stretches, and timely rest.',
    luckyColour: 'Navy Blue',
  },
  kumbh: {
    overview: 'Fresh perspectives and service-minded thinking bring quiet fulfilment.',
    career: 'Thoughtful teamwork and open-minded ideas open helpful paths.',
    finance: 'Double-check digital transactions and keep clear records.',
    relationships: 'Community and friendly conversations bring encouraging support.',
    wellbeing: 'Light relaxation before bedtime supports restorative rest.',
    luckyColour: 'Indigo / Teal',
  },
  meen: {
    overview: 'Compassion, prayer, and gentle creativity flow naturally today.',
    career: 'Calm intuition helps guide creative or helping work.',
    finance: 'Avoid hasty lending or unverified commitments; stay practical.',
    relationships: 'Warm empathy heals distance and strengthens trust.',
    wellbeing: 'Quiet mantra japa or peaceful meditation calms restless thoughts.',
    luckyColour: 'Warm Gold',
  },
};

export const RASHIFAL_DISCLAIMER_ENGLISH =
  'General Spiritual Reflection Notice (Demo Content): This daily rashifal is provided for traditional cultural reflection and positivity — not as scientific prediction or guaranteed life advice.';

export function getRashiName(item: Pick<RashifalItem, 'nameHindi' | 'nameEnglish'>, language: AppLanguage): string {
  return isEn(language) ? item.nameEnglish : item.nameHindi;
}

export function getRashiOverview(item: RashifalItem, language: AppLanguage): string {
  return isEn(language) ? RASHIFAL_EN[item.key]?.overview ?? item.overviewHindi : item.overviewHindi;
}

export function getRashiCareer(item: RashifalItem, language: AppLanguage): string {
  return isEn(language) ? RASHIFAL_EN[item.key]?.career ?? item.careerHindi : item.careerHindi;
}

export function getRashiFinance(item: RashifalItem, language: AppLanguage): string {
  return isEn(language) ? RASHIFAL_EN[item.key]?.finance ?? item.financeHindi : item.financeHindi;
}

export function getRashiRelationships(item: RashifalItem, language: AppLanguage): string {
  return isEn(language) ? RASHIFAL_EN[item.key]?.relationships ?? item.relationshipsHindi : item.relationshipsHindi;
}

export function getRashiWellbeing(item: RashifalItem, language: AppLanguage): string {
  return isEn(language) ? RASHIFAL_EN[item.key]?.wellbeing ?? item.wellbeingHindi : item.wellbeingHindi;
}

export function getRashiLuckyColour(item: RashifalItem, language: AppLanguage): string {
  return isEn(language) ? RASHIFAL_EN[item.key]?.luckyColour ?? item.luckyColourHindi : item.luckyColourHindi;
}

export function getRashifalDisclaimer(hindiFallback: string, language: AppLanguage): string {
  return isEn(language) ? RASHIFAL_DISCLAIMER_ENGLISH : hindiFallback;
}

const AUDIO_DEITY_EN: Record<string, string> = {
  'aud-med-tanpura': 'Lord Shiva / Universal Meditation',
  'aud-med-om': 'Lord Vishnu / Om Meditation',
  'aud-tmp-bell': 'Shri Ganesha / Temple Ambience',
};

const AARTI_NOTE_EN: Record<string, string> = {
  'aarti-shiva': 'Traditionally sung at the conclusion of Monday and Pradosha worship.',
  'aarti-ganesha': 'Traditionally sung on Wednesdays and at the end of auspicious prayers.',
  'aarti-hanuman': 'Chanted after Hanuman Chalisa on Tuesdays and Saturdays.',
  'aarti-vishnu': 'Traditionally sung at the close of Thursday and Ekadashi worship.',
  'aarti-krishna': 'Sung during Janmashtami and daily Bal Gopal seva.',
  'aarti-durga': 'Sung during Navratri and Tuesday/Friday Devi worship.',
  'aarti-lakshmi': 'Traditionally sung on Friday evenings and Deepavali.',
  'aarti-saraswati': 'Sung on Vasant Panchami and study prayers.',
  'aarti-surya': 'Praise recited after morning Sun Arghya on Sundays.',
  'aarti-shani': 'Recited after lighting the evening lamp on Saturdays.',
};

export function getBhaktiCategoryLabel(cat: Pick<BhaktiAudioCategory, 'labelHindi' | 'labelEnglish'>, language: AppLanguage): string {
  return isEn(language) ? cat.labelEnglish : cat.labelHindi;
}

export function getAudioTitle(item: Pick<AudioItem, 'titleHindi' | 'titleEnglish'>, language: AppLanguage): string {
  return isEn(language) ? item.titleEnglish : item.titleHindi;
}

export function getAudioDeityName(item: AudioItem, language: AppLanguage): string {
  return isEn(language) ? AUDIO_DEITY_EN[item.id] ?? item.deityNameHindi : item.deityNameHindi;
}

export function getAartiTitle(entry: Pick<AartiCatalogEntry, 'aartiTitleHindi' | 'aartiTitleEnglish'>, language: AppLanguage): string {
  return isEn(language) ? entry.aartiTitleEnglish : entry.aartiTitleHindi;
}

export function getAartiDeityName(entry: Pick<AartiCatalogEntry, 'deityNameHindi' | 'deityNameEnglish'>, language: AppLanguage): string {
  return isEn(language) ? entry.deityNameEnglish : entry.deityNameHindi;
}

export function getAartiNote(entry: AartiCatalogEntry, language: AppLanguage): string {
  return isEn(language) ? AARTI_NOTE_EN[entry.id] ?? entry.relatedNoteHindi : entry.relatedNoteHindi;
}

export function getMusicCategoryLabel(
  cat: { key: MusicCategoryKey; labelHindi: string; labelEnglish: string },
  language: AppLanguage
): string {
  return isEn(language) ? cat.labelEnglish : cat.labelHindi;
}

export function getMusicTrackTitle(track: Pick<MusicTrack, 'titleHindi' | 'titleEnglish'>, language: AppLanguage): string {
  return isEn(language) ? track.titleEnglish : track.titleHindi;
}

export function formatSubscriptionStatus(status: SubscriptionStatus, language: AppLanguage): string {
  if (language === 'en') {
    switch (status) {
      case 'trial':
        return '2-Day Free Trial Active';
      case 'active':
        return 'Active Premium';
      case 'pending':
        return '₹1 Verification Pending';
      case 'expired':
        return 'Expired';
      case 'cancelled':
        return 'Cancelled';
      case 'halted':
        return 'Payment Halted';
      case 'free':
      default:
        return 'Free Preview';
    }
  }
  switch (status) {
    case 'trial':
      return '2-दिन निःशुल्क ट्रायल सक्रिय';
    case 'active':
      return 'सक्रिय प्रीमियम';
    case 'pending':
      return '₹1 सत्यापन प्रतीक्षारत';
    case 'expired':
      return 'अवधि समाप्त';
    case 'cancelled':
      return 'निरस्त (रद्द)';
    case 'halted':
      return 'भुगतान अवरुद्ध';
    case 'free':
    default:
      return 'निःशुल्क प्रीव्यू';
  }
}
