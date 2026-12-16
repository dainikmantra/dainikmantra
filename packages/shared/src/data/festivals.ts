import type { FestivalGuide } from '../types';

const NOW = '2026-12-16';

export const FESTIVAL_GUIDES: FestivalGuide[] = [
  {
    id: 'fest-mahashivratri',
    slug: 'maha-shivratri',
    nameHindi: 'महाशिवरात्रि',
    nameEnglish: 'Maha Shivratri',
    associatedDeityIds: ['deity-shiva'],
    timingNoteHindi: 'फाल्गुन कृष्ण पक्ष चतुर्दशी (पंचांग के अनुसार प्रतिवर्ष)',
    descriptionHindi:
      'भगवान शिव और माता पार्वती के पावन स्मरण, रात्रि जागरण, जलाभिषेक एवं पंचाक्षर मंत्र जप का प्रमुख पर्व।',
    traditionalObservanceHindi: 'प्रातः व रात्रि प्रहर में शुद्ध जल/बेलपत्र से शिव पूजन एवं "ॐ नमः शिवाय" का शांत जप।',
    sourceReference: 'शिव पुराण (कोटीरुद्र संहिता / ईशान संहिता परंपरा)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'fest-ganesh-chaturthi',
    slug: 'ganesh-chaturthi',
    nameHindi: 'गणेश चतुर्थी',
    nameEnglish: 'Ganesh Chaturthi',
    associatedDeityIds: ['deity-ganesha'],
    timingNoteHindi: 'भाद्रपद शुक्ल पक्ष चतुर्थी',
    descriptionHindi:
      'बुद्धि, मंगल और विघ्नहर्ता श्री गणेश जी के प्राकट्य और सामुदायिक पूजन का आनंदमय पर्व।',
    traditionalObservanceHindi: 'दूर्वा, मोदक, अथर्वशीर्ष पाठ एवं "ॐ गं गणपतये नमः" जप के साथ स्थापना व पूजन।',
    sourceReference: 'गणेश पुराण एवं भाद्रपद शुक्ल चतुर्थी स्मार्त पंचांग परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'fest-navratri',
    slug: 'navratri',
    nameHindi: 'नवरात्रि (शारदीय एवं चैत्र)',
    nameEnglish: 'Navratri',
    associatedDeityIds: ['deity-durga'],
    timingNoteHindi: 'आश्विन एवं चैत्र शुक्ल प्रतिपदा से नवमी',
    descriptionHindi:
      'नौ दिनों तक आदिशक्ति माँ दुर्गा के नवदुर्गा रूपों की आराधना, सप्तशती पाठ और भक्ति साधना का पर्व।',
    traditionalObservanceHindi: 'कलश स्थापना (वैकल्पिक), दुर्गा सप्तशती पाठ, कन्या पूजन व विजयदशमी।',
    sourceReference: 'मार्कण्डेय पुराण (देवी माहात्म्य) एवं देवी भागवत परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'fest-diwali',
    slug: 'diwali',
    nameHindi: 'दीपावली (महालक्ष्मी एवं गणेश पूजन)',
    nameEnglish: 'Diwali / Deepavali',
    associatedDeityIds: ['deity-lakshmi', 'deity-ganesha'],
    timingNoteHindi: 'कार्तिक कृष्ण पक्ष अमावस्या',
    descriptionHindi:
      'अंधकार से प्रकाश की ओर ले जाने वाला दीपों का महापर्व; माँ महालक्ष्मी व श्री गणेश के पूजन का पावन अवसर।',
    traditionalObservanceHindi: 'स्वच्छता, दीपमालिका, प्रदोष काल में गणेश-लक्ष्मी पूजन और पारिवारिक सद्भाव।',
    sourceReference: 'स्कंद पुराण एवं धर्मसिंधु / निर्णयसिंधु कार्तिक अमावस्या विधान',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'fest-janmashtami',
    slug: 'janmashtami',
    nameHindi: 'श्रीकृष्ण जन्माष्टमी',
    nameEnglish: 'Krishna Janmashtami',
    associatedDeityIds: ['deity-krishna', 'deity-vishnu'],
    timingNoteHindi: 'भाद्रपद कृष्ण पक्ष अष्टमी (रोहिणी नक्षत्र संयोग)',
    descriptionHindi:
      'भगवान श्री कृष्ण के जन्म महोत्सव, गीता स्मरण और भजन-कीर्तन का पावन पर्व।',
    traditionalObservanceHindi: 'निशीथ काल में बाल गोपाल अभिषेक, माखन-मिश्री भोग व संकीर्तन।',
    sourceReference: 'श्रीमद्भागवत महापुराण (स्कंध 10) एवं वैष्णव पंचांग परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'fest-hanuman-jayanti',
    slug: 'hanuman-jayanti',
    nameHindi: 'श्री हनुमान जयंती',
    nameEnglish: 'Hanuman Jayanti',
    associatedDeityIds: ['deity-hanuman'],
    timingNoteHindi: 'चैत्र शुक्ल पूर्णिमा (अथवा क्षेत्रीय पंचांग अनुसार कार्तिक कृष्ण चतुर्दशी)',
    descriptionHindi:
      'श्रीराम भक्त संकटमोचन हनुमान जी के प्राकट्य उत्सव पर सुंदरकांड व हनुमान चालीसा पाठ का पर्व।',
    traditionalObservanceHindi: 'मंदिर दर्शन, सुंदरकांड पाठ एवं प्रसाद वितरण।',
    sourceReference: 'क्षेत्रीय पंचांग परंपरा (उत्तर भारतीय चैत्र पूर्णिमा व अन्य क्षेत्रीय तिथियाँ)',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'fest-ram-navami',
    slug: 'ram-navami',
    nameHindi: 'श्री राम नवमी',
    nameEnglish: 'Ram Navami',
    associatedDeityIds: ['deity-vishnu', 'deity-hanuman'],
    timingNoteHindi: 'चैत्र शुक्ल पक्ष नवमी (मध्याह्न काल)',
    descriptionHindi:
      'मर्यादा पुरुषोत्तम प्रभु श्रीराम के अवतरण दिवस पर रामायण व रामचरितमानस पाठ का पावन उत्सव।',
    traditionalObservanceHindi: 'मध्याह्न आरती, श्रीराम स्तुति व रामचरितमानस पारायण।',
    sourceReference: 'वाल्मीकि रामायण (बालकांड) एवं श्रीरामचरितमानस (बालकांड)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'fest-holi',
    slug: 'holi',
    nameHindi: 'होली (होलिका दहन एवं धुलेंडी)',
    nameEnglish: 'Holi',
    associatedDeityIds: ['deity-vishnu', 'deity-krishna'],
    timingNoteHindi: 'फाल्गुन शुक्ल पूर्णिमा एवं चैत्र कृष्ण प्रतिपदा',
    descriptionHindi:
      'भक्त प्रह्लाद की अटल भक्ति, असत्य पर सत्य की विजय और सामाजिक सौहार्द का वसंतोत्सव।',
    traditionalObservanceHindi: 'होलिका पूजन, नवान्न आहुति तथा कृष्ण-भक्ति संकीर्तन।',
    sourceReference: 'श्रीमद्भागवत महापुराण (स्कंध 7 — प्रह्लाद चरित) एवं फाल्गुनी परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export function getFestivalsByDeityId(deityId: string): FestivalGuide[] {
  return FESTIVAL_GUIDES.filter(
    (f) => f.associatedDeityIds.includes(deityId) && f.publicationStatus === 'PUBLISHED'
  );
}
