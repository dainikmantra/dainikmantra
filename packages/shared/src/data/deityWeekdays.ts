import type { DeityRecord, DeityWeekdayRelation, WeekdayInfo, WeekdayKey } from '../types';
import { DEITIES } from './deities';

const NOW = '2026-12-16';

export const POOJA_TRADITION_DISCLAIMER_HINDI =
  'महत्वपूर्ण सूचना: वार के अनुसार देवता-संबद्धता सामान्य प्रचलित हिंदू परंपराओं पर आधारित है, कोई सार्वभौम या बाध्यकारी नियम नहीं है। क्षेत्र, कुल-परंपरा, संप्रदाय और परिवार के अनुसार पूजा की पद्धति भिन्न हो सकती है—आप अपनी श्रद्धा के अनुसार किसी भी देव की आराधना चुन सकते हैं।';

export const WEEKDAYS: WeekdayInfo[] = [
  {
    id: 'wd-mon',
    dayIndex: 1,
    key: 'monday',
    weekdayHindi: 'सोमवार',
    weekdayEnglish: 'Monday',
    traditionalSummaryHindi: 'चंद्रमा एवं शांति-प्रधान दिन; भगवान शिव, शिव-शक्ति तथा दैनिक प्रथम पूज्य श्री गणेश की आराधना प्रचलित है।',
    variationDisclaimerHindi: POOJA_TRADITION_DISCLAIMER_HINDI,
  },
  {
    id: 'wd-tue',
    dayIndex: 2,
    key: 'tuesday',
    weekdayHindi: 'मंगलवार',
    weekdayEnglish: 'Tuesday',
    traditionalSummaryHindi: 'साहस, रक्षा एवं शक्ति स्मरण का दिन; श्री हनुमान जी, माँ दुर्गा (मंगला गौरी) तथा अनेक क्षेत्रों में श्री गणेश जी पूजे जाते हैं।',
    variationDisclaimerHindi: POOJA_TRADITION_DISCLAIMER_HINDI,
  },
  {
    id: 'wd-wed',
    dayIndex: 3,
    key: 'wednesday',
    weekdayHindi: 'बुधवार',
    weekdayEnglish: 'Wednesday',
    traditionalSummaryHindi: 'बुद्धि, विवेक एवं सौम्यता का दिन; श्री गणेश जी, भगवान विष्णु तथा महाराष्ट्र-वैष्णव परंपरा में श्री कृष्ण/विठ्ठल उपासना प्रचलित है।',
    variationDisclaimerHindi: POOJA_TRADITION_DISCLAIMER_HINDI,
  },
  {
    id: 'wd-thu',
    dayIndex: 4,
    key: 'thursday',
    weekdayHindi: 'गुरुवार',
    weekdayEnglish: 'Thursday',
    traditionalSummaryHindi: 'गुरु एवं ज्ञान-प्रधान दिन; भगवान विष्णु, देवगुरु बृहस्पति देव और विद्या की देवी माँ सरस्वती का स्मरण किया जाता है।',
    variationDisclaimerHindi: POOJA_TRADITION_DISCLAIMER_HINDI,
  },
  {
    id: 'wd-fri',
    dayIndex: 5,
    key: 'friday',
    weekdayHindi: 'शुक्रवार',
    weekdayEnglish: 'Friday',
    traditionalSummaryHindi: 'मातृशक्ति एवं सौभाग्य स्मरण का दिन; माँ लक्ष्मी और माँ दुर्गा की उपासना पूरे भारत में लोकप्रिय है।',
    variationDisclaimerHindi: POOJA_TRADITION_DISCLAIMER_HINDI,
  },
  {
    id: 'wd-sat',
    dayIndex: 6,
    key: 'saturday',
    weekdayHindi: 'शनिवार',
    weekdayEnglish: 'Saturday',
    traditionalSummaryHindi: 'अनुशासन, धैर्य और सेवा का दिन; शनि देव, श्री हनुमान जी तथा शैव/प्रदोष परंपरा में भगवान शिव की आराधना की जाती है।',
    variationDisclaimerHindi: POOJA_TRADITION_DISCLAIMER_HINDI,
  },
  {
    id: 'wd-sun',
    dayIndex: 0,
    key: 'sunday',
    weekdayHindi: 'रविवार',
    weekdayEnglish: 'Sunday',
    traditionalSummaryHindi: 'प्रत्यक्ष देव प्रकाश व आरोग्य का दिन; भगवान सूर्य देव, सूर्यनारायण (विष्णु) और क्षेत्रीय शाक्त परंपरा में माँ दुर्गा का स्मरण होता है।',
    variationDisclaimerHindi: POOJA_TRADITION_DISCLAIMER_HINDI,
  },
];

/**
 * Many-to-Many mapping between Weekdays and Deities.
 * Admin-configurable in future Phase 8 without changing frontend components.
 */
export const DEITY_WEEKDAY_RELATIONS: DeityWeekdayRelation[] = [
  // MONDAY
  {
    id: 'rel-mon-shiva',
    weekdayKey: 'monday',
    deityId: 'deity-shiva',
    sortOrder: 1,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'सोमवार व्रत एवं जलाभिषेक में भगवान शिव की पूजा सर्वाधिक प्रचलित है।',
    sourceReference: 'शिव पुराण एवं पारंपरिक सोमवार व्रत कथा परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-mon-durga',
    weekdayKey: 'monday',
    deityId: 'deity-durga',
    sortOrder: 2,
    associationType: 'regional_or_vrat_tradition',
    associationLabelHindi: 'शिव-शक्ति / व्रत परंपरा',
    shortContextHindi: 'सोलह सोमवार एवं शिव-पार्वती पूजन में माँ शक्ति (गौरी/दुर्गा) का संयुक्त पूजन होता है।',
    sourceReference: 'पारंपरिक शिव-पार्वती पूजन एवं सोलह सोमवार प्रथा',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-mon-ganesha',
    weekdayKey: 'monday',
    deityId: 'deity-ganesha',
    sortOrder: 3,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'प्रथम पूज्य परंपरा',
    shortContextHindi: 'स्मार्त परंपरा में किसी भी दैनिक शिव पूजन से पूर्व प्रथम पूज्य श्री गणेश का स्मरण किया जाता है।',
    sourceReference: 'स्मार्त पंचायतन पूजा परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },

  // TUESDAY
  {
    id: 'rel-tue-hanuman',
    weekdayKey: 'tuesday',
    deityId: 'deity-hanuman',
    sortOrder: 1,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'मंगलवार को हनुमान चालीसा पाठ व संकटमोचन श्री हनुमान जी की उपासना व्यापक रूप से प्रचलित है।',
    sourceReference: 'पारंपरिक हनुमदुपासना एवं मंगलवार व्रत लोक-परंपरा',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-tue-durga',
    weekdayKey: 'tuesday',
    deityId: 'deity-durga',
    sortOrder: 2,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'शाक्त परंपरा व मंगला गौरी पूजन में मंगलवार को माँ दुर्गा का स्मरण एवं सप्तशती पाठ होता है।',
    sourceReference: 'मार्कण्डेय पुराण (देवी माहात्म्य परंपरा) एवं मंगला गौरी व्रत प्रथा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-tue-ganesha',
    weekdayKey: 'tuesday',
    deityId: 'deity-ganesha',
    sortOrder: 3,
    associationType: 'regional_or_vrat_tradition',
    associationLabelHindi: 'क्षेत्रीय परंपरा (अंगारकी)',
    shortContextHindi: 'महाराष्ट्र व दक्षिण भारत में मंगलवार (अंगारकी चतुर्थी एवं मंगलवार दर्शन) श्री गणेश उपासना के लिए विशेष माना जाता है।',
    sourceReference: 'मुद्गल/गणेश पुराण संकष्टी परंपरा एवं क्षेत्रीय आचार',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },

  // WEDNESDAY
  {
    id: 'rel-wed-ganesha',
    weekdayKey: 'wednesday',
    deityId: 'deity-ganesha',
    sortOrder: 1,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'बुधवार को दूर्वा अर्पण और विघ्नहर्ता श्री गणेश जी की पूजा संपूर्ण भारत में प्रचलित है।',
    sourceReference: 'गाणपत्य एवं स्मार्त दैनिक पूजा परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-wed-vishnu',
    weekdayKey: 'wednesday',
    deityId: 'deity-vishnu',
    sortOrder: 2,
    associationType: 'regional_or_vrat_tradition',
    associationLabelHindi: 'वैष्णव एवं व्रत परंपरा',
    shortContextHindi: 'बुध ग्रह के अधिदेवता के रूप में अनेक परंपराओं में भगवान विष्णु व विष्णु सहस्रनाम का पाठ किया जाता है।',
    sourceReference: 'वैष्णव पंचांग एवं विष्णु सहस्रनाम पारायण प्रथा',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-wed-krishna',
    weekdayKey: 'wednesday',
    deityId: 'deity-krishna',
    sortOrder: 3,
    associationType: 'regional_or_vrat_tradition',
    associationLabelHindi: 'क्षेत्रीय भक्ति परंपरा',
    shortContextHindi: 'वारकरी व वैष्णव परिवारों में बुधवार को श्री कृष्ण (विठ्ठल रूप) के भजन व नाम जप की परंपरा है।',
    sourceReference: 'वारकरी एवं वैष्णव भक्ति लोक-परंपरा',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },

  // THURSDAY
  {
    id: 'rel-thu-vishnu',
    weekdayKey: 'thursday',
    deityId: 'deity-vishnu',
    sortOrder: 1,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'गुरुवार को भगवान विष्णु की पीले पुष्प, हल्दी व तुलसी दल से पूजा व्यापक रूप से की जाती है।',
    sourceReference: 'वैष्णव परंपरा एवं पारंपरिक गुरुवार उपासना',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-thu-brihaspati',
    weekdayKey: 'thursday',
    deityId: 'deity-brihaspati',
    sortOrder: 2,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'देवगुरु बृहस्पति देव के नाम पर गुरुवार का नाम पड़ा है; इस दिन बृहस्पतिवार व्रत कथा का प्रचलन है।',
    sourceReference: 'ऋग्वेद (2.23) एवं पारंपरिक बृहस्पतिवार व्रत कथा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-thu-saraswati',
    weekdayKey: 'thursday',
    deityId: 'deity-saraswati',
    sortOrder: 3,
    associationType: 'regional_or_vrat_tradition',
    associationLabelHindi: 'विद्या एवं गुरु परंपरा',
    shortContextHindi: 'गुरु और ज्ञान के सम्मान में विद्यार्थी व साधक गुरुवार को माँ सरस्वती का स्मरण करते हैं।',
    sourceReference: 'पारंपरिक गुरु-शिष्य विद्या उपासना परंपरा',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },

  // FRIDAY
  {
    id: 'rel-fri-lakshmi',
    weekdayKey: 'friday',
    deityId: 'deity-lakshmi',
    sortOrder: 1,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'शुक्रवार को माँ महालक्ष्मी के पूजन, श्री सूक्त या अष्टक पाठ की व्यापक परंपरा है।',
    sourceReference: 'वैभव लक्ष्मी एवं पारंपरिक महालक्ष्मी पूजन प्रथा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-fri-durga',
    weekdayKey: 'friday',
    deityId: 'deity-durga',
    sortOrder: 2,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'शाक्त / देवी परंपरा',
    shortContextHindi: 'अनेक परिवार शुक्रवार को आदिशक्ति माँ दुर्गा (तथा क्षेत्रीय व्रत में माँ संतोषी/देवी रूप) का पूजन करते हैं।',
    sourceReference: 'शाक्त देवी उपासना परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },

  // SATURDAY
  {
    id: 'rel-sat-shani',
    weekdayKey: 'saturday',
    deityId: 'deity-shani',
    sortOrder: 1,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'शनिवार को न्यायप्रिय शनि देव के स्मरण, तेल दीपक व सेवा-दान की परंपरा प्रचलित है।',
    sourceReference: 'नवग्रह उपासना एवं पारंपरिक शनिवार प्रथा',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-sat-hanuman',
    weekdayKey: 'saturday',
    deityId: 'deity-hanuman',
    sortOrder: 2,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'शनिवार को सुंदरकांड व हनुमान चालीसा पाठ कर श्री हनुमान जी से धैर्य व निर्भयता की प्रार्थना की जाती है।',
    sourceReference: 'श्रीरामचरितमानस (सुंदरकांड पाठ परंपरा)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-sat-shiva',
    weekdayKey: 'saturday',
    deityId: 'deity-shiva',
    sortOrder: 3,
    associationType: 'regional_or_vrat_tradition',
    associationLabelHindi: 'शैव / शनि प्रदोष परंपरा',
    shortContextHindi: 'शनि प्रदोष और दक्षिण भारतीय शैव परंपराओं में शनिवार को भगवान शिव का विशेष पूजन होता है।',
    sourceReference: 'प्रदोष व्रत एवं शैव आगम परंपरा',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },

  // SUNDAY
  {
    id: 'rel-sun-surya',
    weekdayKey: 'sunday',
    deityId: 'deity-surya',
    sortOrder: 1,
    associationType: 'widespread_tradition',
    associationLabelHindi: 'सामान्य प्रचलित परंपरा',
    shortContextHindi: 'रविवार को भगवान सूर्य नारायण को जल अर्घ्य देने और आदित्यहृदयम्/गायत्री पाठ की परंपरा है।',
    sourceReference: 'ऋग्वेद सौर परंपरा एवं वाल्मीकि रामायण (आदित्यहृदयम्)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-sun-vishnu',
    weekdayKey: 'sunday',
    deityId: 'deity-vishnu',
    sortOrder: 2,
    associationType: 'regional_or_vrat_tradition',
    associationLabelHindi: 'सूर्य-नारायण परंपरा',
    shortContextHindi: 'स्मार्त परंपरा में सूर्य को विष्णु स्वरूप "सूर्यनारायण" मानकर रविवार को विष्णु-स्मरण किया जाता है।',
    sourceReference: 'स्मार्त पंचायतन एवं सूर्यनारायण उपासना',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'rel-sun-durga',
    weekdayKey: 'sunday',
    deityId: 'deity-durga',
    sortOrder: 3,
    associationType: 'regional_or_vrat_tradition',
    associationLabelHindi: 'क्षेत्रीय शाक्त परंपरा',
    shortContextHindi: 'बंगाल, असम और कुछ लोक परंपराओं में रविवार को शक्ति व कुलदेवी पूजन भी किया जाता है।',
    sourceReference: 'क्षेत्रीय शाक्त लोक-परंपरा (समीक्षाधीन)',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export interface WeekdayDeityOption {
  relation: DeityWeekdayRelation;
  deity: DeityRecord;
}

export function getWeekdayInfo(key: WeekdayKey): WeekdayInfo {
  return WEEKDAYS.find((w) => w.key === key) ?? WEEKDAYS[0];
}

export function getDeitiesForWeekday(weekdayKey: WeekdayKey): WeekdayDeityOption[] {
  return DEITY_WEEKDAY_RELATIONS.filter(
    (rel) => rel.weekdayKey === weekdayKey && rel.publicationStatus === 'PUBLISHED'
  )
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((relation) => {
      const deity = DEITIES.find((d) => d.id === relation.deityId);
      return deity ? { relation, deity } : null;
    })
    .filter((item): item is WeekdayDeityOption => item !== null);
}

export function getWeekdaysForDeity(deityId: string): { relation: DeityWeekdayRelation; weekday: WeekdayInfo }[] {
  return DEITY_WEEKDAY_RELATIONS.filter(
    (rel) => rel.deityId === deityId && rel.publicationStatus === 'PUBLISHED'
  ).map((relation) => ({
    relation,
    weekday: getWeekdayInfo(relation.weekdayKey),
  }));
}
