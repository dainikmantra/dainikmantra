import type { DeityRecord } from '../types';

const NOW = '2026-12-16';

export const DEITIES: DeityRecord[] = [
  {
    id: 'deity-shiva',
    slug: 'shiva',
    nameHindi: 'भगवान शिव',
    nameEnglish: 'Lord Shiva',
    theme: 'shiva',
    shortDescriptionHindi: 'करुणामय, शांत एवं कल्याणकारी महादेव; ध्यान, वैराग्य और पंचाक्षर साधना के अधिष्ठाता।',
    introductionHindi:
      'भगवान शिव (महादेव / रुद्र) सनातन हिंदू परंपरा के प्रमुख देवताओं में से एक हैं। वे संहार, पुनर्सृजन, योग, ध्यान और करुणा के प्रतीक माने जाते हैं।',
    traditionalSignificanceHindi:
      'वैदिक श्री रुद्रम् (कृष्ण यजुर्वेद) से लेकर शिव पुराण और स्मार्त पंचायतन परंपरा तक शिव उपासना अत्यंत प्राचीन है। बेलपत्र, शुद्ध जल अर्पण और पंचाक्षर मंत्र जप को सरल एवं सर्वसुलभ साधना माना गया है।',
    primaryPoojaGuideId: 'pooja-shiva',
    sourceReference: 'कृष्ण यजुर्वेद (तैत्तिरीय संहिता 4.5 — श्री रुद्रम्), शिव पुराण (विद्येश्वर संहिता)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-vishnu',
    slug: 'vishnu',
    nameHindi: 'भगवान विष्णु',
    nameEnglish: 'Lord Vishnu',
    theme: 'vishnu',
    shortDescriptionHindi: 'सृष्टि के पालनहार, धर्मरक्षक एवं शांति स्वरूप श्री हरि नारायण।',
    introductionHindi:
      'भगवान विष्णु सनातन परंपरा में सृष्टि के पालन, संतुलन और धर्म की रक्षा करने वाले परम देव हैं। उन्हें नारायण, हरि और वासुदेव नामों से भी पूजा जाता है।',
    traditionalSignificanceHindi:
      'ऋग्वेद में विष्णु के त्रिविक्रम रूप का वर्णन मिलता है तथा श्रीमद्भागवत महापुराण और विष्णु पुराण में भक्ति एवं द्वादशाक्षर मंत्र उपासना का विस्तृत उल्लेख है। तुलसी दल और पीले पुष्प उनकी पूजा में प्रिय माने जाते हैं।',
    primaryPoojaGuideId: 'pooja-vishnu',
    sourceReference: 'ऋग्वेद (1.22.17–20), श्रीमद्भागवत महापुराण, विष्णु पुराण',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-ganesha',
    slug: 'ganesha',
    nameHindi: 'श्री गणेश',
    nameEnglish: 'Lord Ganesha',
    theme: 'ganesha',
    shortDescriptionHindi: 'विघ्नहर्ता, बुद्धि, विवेक और मंगल कार्यों के प्रथम पूज्य देव।',
    introductionHindi:
      'श्री गणेश जी को विघ्नेश्वर और बुद्धि-विवेक के अधिपति के रूप में पूजा जाता है। अधिकांश हिंदू गृहस्थ और मंदिर परंपराओं में किसी भी शुभ पूजा के आरंभ में गणेश वंदना की जाती है।',
    traditionalSignificanceHindi:
      'गणपति अथर्वशीर्ष और मुद्गल पुराण जैसी परंपराओं में उन्हें प्रणव स्वरूप और बाधा निवारक माना गया है। दूर्वा घास, लाल पुष्प और मोदक/लड्डू उनकी पूजा में प्रचलित हैं।',
    primaryPoojaGuideId: 'pooja-ganesha',
    sourceReference: 'गणपति अथर्वशीर्ष (अथर्ववेद परंपरा), मुद्गल पुराण',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-krishna',
    slug: 'krishna',
    nameHindi: 'श्री कृष्ण',
    nameEnglish: 'Shri Krishna',
    theme: 'krishna',
    shortDescriptionHindi: 'प्रेम, निष्काम कर्मयोग और भगवद्भक्ति के उपदेशक योगेश्वर श्री कृष्ण।',
    introductionHindi:
      'श्री कृष्ण भगवान विष्णु के प्रमुख अवतार और श्रीमद्भगवद्गीता के उपदेष्टा हैं। वे करुणा, मैत्री, धर्म और निष्काम कर्म के जीवंत आदर्श माने जाते हैं।',
    traditionalSignificanceHindi:
      'महाभारत (भीष्म पर्व — श्रीमद्भगवद्गीता) और श्रीमद्भागवत महापुराण (दशम स्कंध) में श्री कृष्ण के जीवन और भक्ति-तत्व का वर्णन है। तुलसी दल, माखन-मिश्री और भजन-कीर्तन उनकी आराधना के प्रमुख अंग हैं।',
    primaryPoojaGuideId: 'pooja-krishna',
    sourceReference: 'श्रीमद्भगवद्गीता (महाभारत भीष्म पर्व), श्रीमद्भागवत महापुराण (स्कंध 10)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-hanuman',
    slug: 'hanuman',
    nameHindi: 'हनुमान जी',
    nameEnglish: 'Lord Hanuman',
    theme: 'hanuman',
    shortDescriptionHindi: 'अतुलित बल, बुद्धि, निष्काम सेवा और प्रभु श्रीराम की अनन्य भक्ति के प्रतीक।',
    introductionHindi:
      'श्री हनुमान जी (अंजनीपुत्र / मारुति) प्रभु श्रीराम के परम भक्त और संकटमोचन देव के रूप में पूजे जाते हैं। वे साहस, विनम्रता और एकाग्र निष्ठा के आदर्श हैं।',
    traditionalSignificanceHindi:
      'वाल्मीकि रामायण (सुंदरकांड) और गोस्वामी तुलसीदास कृत श्रीरामचरितमानस में हनुमान जी की भक्ति और सेवा-भाव का वर्णन मिलता है। मंगल व शनि के दिन विशेष रूप से उनका स्मरण प्रचलित है।',
    primaryPoojaGuideId: 'pooja-hanuman',
    sourceReference: 'वाल्मीकि रामायण (सुंदरकांड), श्रीरामचरितमानस (सुंदरकांड)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-durga',
    slug: 'durga',
    nameHindi: 'मां दुर्गा',
    nameEnglish: 'Maa Durga',
    theme: 'durga',
    shortDescriptionHindi: 'आदिशक्ति, करुणा, रक्षा और सन्मार्ग की प्रेरणा देने वाली जगदम्बा।',
    introductionHindi:
      'माँ दुर्गा शाक्त और स्मार्त परंपरा में पराशक्ति और मातृस्वरूप देवी के रूप में पूजनीय हैं। वे भय-निवारण और सात्विक शक्ति की अधिष्ठात्री मानी जाती हैं।',
    traditionalSignificanceHindi:
      'मार्कण्डेय पुराण के अंतर्गत देवी माहात्म्य (श्री दुर्गा सप्तशती) माँ दुर्गा की उपासना का प्रमुख आधार ग्रंथ है। नवरात्रि, मंगलवार और शुक्रवार को अनेक परिवारों में देवी पूजन किया जाता है।',
    primaryPoojaGuideId: 'pooja-durga',
    sourceReference: 'मार्कण्डेय पुराण — देवी माहात्म्य (श्री दुर्गा सप्तशती)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-lakshmi',
    slug: 'lakshmi',
    nameHindi: 'मां लक्ष्मी',
    nameEnglish: 'Maa Lakshmi',
    theme: 'lakshmi',
    shortDescriptionHindi: 'सौभाग्य, सात्विक समृद्धि, स्वच्छता और कृतज्ञता की देवी श्री महालक्ष्मी।',
    introductionHindi:
      'माँ लक्ष्मी भगवान विष्णु की शक्ति और धन, धान्य, सौभाग्य तथा आंतरिक संतोष की देवी हैं। हिंदू संस्कृति में स्वच्छता और ईमानदार परिश्रम के साथ उनका आह्वान किया जाता है।',
    traditionalSignificanceHindi:
      'ऋग्वेद के परिशिष्ट श्री सूक्त तथा विभिन्न पुराणों में माँ लक्ष्मी की स्तुति उपलब्ध है। शुक्रवार और दीपावली के दिन कमल या गुलाबी पुष्प व घी के दीपक से उनकी पूजा की परंपरा है।',
    primaryPoojaGuideId: 'pooja-lakshmi',
    sourceReference: 'ऋग्वेद खिलानि (श्री सूक्त), विष्णु पुराण',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-saraswati',
    slug: 'saraswati',
    nameHindi: 'मां सरस्वती',
    nameEnglish: 'Maa Saraswati',
    theme: 'saraswati',
    shortDescriptionHindi: 'विद्या, विवेक, वाणी, संगीत और समस्त कलाओं की अधिष्ठात्री देवी।',
    introductionHindi:
      'माँ सरस्वती ज्ञान, सत्यवादिता, संगीत और रचनात्मक बुद्धि की देवी हैं। विद्यार्थी, शिक्षक, लेखक और कलाकार अध्ययन या साधना से पहले उनका स्मरण करते हैं।',
    traditionalSignificanceHindi:
      'ऋग्वेद में वाग्देवी और पवित्र सरस्वती की स्तुति मिलती है। वसंत पंचमी तथा अध्ययन-अध्यापन से जुड़े अवसरों पर सफेद पुष्प और पुस्तक/वाद्य के समीप उनका पूजन प्रचलित है।',
    primaryPoojaGuideId: 'pooja-saraswati',
    sourceReference: 'ऋग्वेद (1.3.10–12, 6.61), पारंपरिक सरस्वती वंदना',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-surya',
    slug: 'surya',
    nameHindi: 'सूर्य देव',
    nameEnglish: 'Surya Dev',
    theme: 'surya',
    shortDescriptionHindi: 'प्रत्यक्ष देव, आरोग्य, प्राण-ऊर्जा और आध्यात्मिक प्रकाश के दाता भगवान भास्कर।',
    introductionHindi:
      'भगवान सूर्य देव प्रत्यक्ष दृश्य देव के रूप में पूजे जाते हैं। वे समस्त जगत को प्रकाश, समय, जीवन-ऊर्जा और आरोग्य प्रदान करने वाले माने गए हैं।',
    traditionalSignificanceHindi:
      'ऋग्वेद के गायत्री मंत्र (सविता देव), यजुर्वेद के सौर सूक्तों और वाल्मीकि रामायण (युद्धकांड — आदित्यहृदयम्) में सूर्य उपासना का प्रमुख स्थान है। प्रातः तांबे के लोटे से जल अर्घ्य देना सर्वमान्य दैनिक आचार है।',
    primaryPoojaGuideId: 'pooja-surya',
    sourceReference: 'ऋग्वेद (3.62.10), वाल्मीकि रामायण (युद्धकांड — आदित्यहृदयम्)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-shani',
    slug: 'shani',
    nameHindi: 'शनि देव',
    nameEnglish: 'Shani Dev',
    theme: 'shani',
    shortDescriptionHindi: 'न्याय, अनुशासन, धैर्य और कर्मफल के अधिष्ठाता श्री शनैश्चर देव।',
    introductionHindi:
      'शनि देव नवग्रहों में प्रमुख ग्रह-देवता हैं और परंपरा में न्याय, सत्यनिष्ठा तथा परिश्रम का फल देने वाले माने जाते हैं।',
    traditionalSignificanceHindi:
      'नवग्रह उपासना, पुराण कथाओं और लोकाचार में शनिवार को शनि देव के स्मरण के साथ-साथ परोपकार, तेल/तिल दान और विनम्र आचरण पर बल दिया जाता है।',
    primaryPoojaGuideId: 'pooja-shani',
    sourceReference: 'स्कंद/पद्म पुराण नवग्रह परंपरा एवं पारंपरिक शनिवार उपासना (सटीक श्लोक उद्धरण समीक्षाधीन)',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'deity-brihaspati',
    slug: 'brihaspati',
    nameHindi: 'बृहस्पति देव',
    nameEnglish: 'Brihaspati Dev',
    theme: 'brihaspati',
    shortDescriptionHindi: 'देवगुरु, ज्ञान, धर्म, सद्बुद्धि और शुभ संस्कारों के अधिष्ठाता देव।',
    introductionHindi:
      'बृहस्पति देव को देवताओं का गुरु (देवगुरु) तथा वैदिक वाणी व ज्ञान का रक्षक माना जाता है। गुरुवार का नाम उन्हीं के नाम पर पड़ा है।',
    traditionalSignificanceHindi:
      'ऋग्वेद (2.23 — ब्रह्मणस्पति/बृहस्पति सूक्त) में उनकी स्तुति प्राप्त होती है और लोक परंपरा में गुरुवार को विष्णु-बृहस्पति पूजा, पीले वस्त्र तथा चना दाल अर्पण का प्रचलन है।',
    primaryPoojaGuideId: 'pooja-brihaspati',
    sourceReference: 'ऋग्वेद (2.23 — बृहस्पति सूक्त) एवं पारंपरिक बृहस्पतिवार व्रत परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export function getDeityBySlug(slug: string): DeityRecord | undefined {
  return DEITIES.find((d) => d.slug === slug);
}

export function getDeityById(id: string): DeityRecord | undefined {
  return DEITIES.find((d) => d.id === id);
}
