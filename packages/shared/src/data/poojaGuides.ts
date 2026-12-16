import type { PoojaGuide } from '../types';

const NOW = '2026-12-16';

export const POOJA_GUIDES: PoojaGuide[] = [
  {
    id: 'pooja-shiva',
    slug: 'lord-shiva-pooja',
    titleHindi: 'सरल भगवान शिव दैनिक एवं सोमवार पूजा विधि',
    deityId: 'deity-shiva',
    deityNameHindi: 'भगवान शिव',
    deityTheme: 'shiva',
    associatedWeekdays: ['monday', 'saturday'],
    significanceHindi:
      'भगवान शिव शांत, करुणामय और आशुतोष (शीघ्र प्रसन्न होने वाले) माने जाते हैं। जल अर्पण, बेलपत्र और पंचाक्षर मंत्र जप मन को स्थिर और सात्विक बनाता है।',
    introductionHindi:
      'यह सरल पूजा विधि घर के मंदिर अथवा शिवालय दोनों में आसानी से की जा सकती है। इसमें केवल शुद्ध जल और सात्विक भाव मुख्य हैं।',
    preparationHindi: [
      'प्रातः स्नान कर स्वच्छ एवं सादे वस्त्र धारण करें।',
      'पूजा स्थान साफ कर आसन बिछाएँ और तांबे/पीतल के पात्र में शुद्ध जल भरें।',
    ],
    samagriItems: [
      { id: 'sm-shiva-1', nameHindi: 'शुद्ध जल (तांबे या पीतल के लोटे में)', category: 'जल', isEssential: true },
      { id: 'sm-shiva-2', nameHindi: 'बेलपत्र (3 पत्ते वाला साबुत पत्र)', category: 'विशेष सामग्री', isEssential: false, substitutionHindi: 'बेलपत्र उपलब्ध न हो तो केवल शुद्ध जल व सफेद पुष्प भी पर्याप्त हैं।' },
      { id: 'sm-shiva-3', nameHindi: 'सफेद पुष्प एवं अक्षत (अखंडित चावल)', category: 'फूल', isEssential: false, substitutionHindi: 'कोई भी स्वच्छ ऋतु-पुष्प उपयोग कर सकते हैं।' },
      { id: 'sm-shiva-4', nameHindi: 'चंदन या भस्म तिलक', category: 'चंदन', isEssential: false },
      { id: 'sm-shiva-5', nameHindi: 'घी का दीपक व धूप', category: 'दीपक', isEssential: true },
      { id: 'sm-shiva-6', nameHindi: 'फल या मिश्री नैवेद्य', category: 'नैवेद्य', isEssential: false },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'संकल्प एवं ध्यान (आवश्यक)', instructionHindi: 'आसन पर बैठकर शांत मन से भगवान शिव का स्मरण करें और दिन की मंगलकामना करें।', isEssential: true },
      { stepNumber: 2, titleHindi: 'जलाभिषेक (आवश्यक)', instructionHindi: '"ॐ नमः शिवाय" बोलते हुए शिवलिंग या शिव प्रतिमा के समक्ष धीरे-धीरे शुद्ध जल अर्पित करें।', isEssential: true },
      { stepNumber: 3, titleHindi: 'तिलक, बेलपत्र एवं पुष्प (प्रचलित परंपरा)', instructionHindi: 'चंदन लगाएँ, बेलपत्र की चिकनी सतह नीचे रखते हुए अर्पित करें तथा पुष्प चढ़ाएँ।', isEssential: false },
      { stepNumber: 4, titleHindi: 'दीप-धूप एवं मंत्र जप (आवश्यक)', instructionHindi: 'दीपक प्रज्वलित कर 11, 21 या 108 बार "ॐ नमः शिवाय" का शांत जप करें।', isEssential: true },
      { stepNumber: 5, titleHindi: 'आरती, नैवेद्य एवं क्षमा प्रार्थना (आवश्यक)', instructionHindi: 'सरल शिव आरती या कर्पूरगौरं स्तुति गाकर नैवेद्य अर्पित करें और त्रुटियों के लिए क्षमा माँगें।', isEssential: true },
    ],
    relevantMantraSlugs: ['om-namah-shivaya', 'mahamrityunjaya-mantra', 'karpuragauram-karunavataram'],
    aartiInfo: {
      titleHindi: 'ॐ जय शिव ओंकारा (लोकप्रचलित आरती)',
      sourceReference: 'पारंपरिक हिंदी आरती संग्रह (मूल रचयिता/ग्रंथ उद्धरण समीक्षाधीन)',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'पूरे पाठ की सत्यापित पांडुलिपि जोड़ने से पूर्व आरती केवल संदर्भ के रूप में दर्शायी गई है; आप "कर्पूरगौरं" मंत्र से भी आरती कर सकते हैं।',
    },
    concludingPracticesHindi: [
      'दोनों हाथ जोड़कर प्रणाम करें और परिवार में शांति की कामना करें।',
      'प्रसाद (मिश्री/फल) परिवारजनों को बांटें तथा चरणामृत ग्रहण करें।',
    ],
    importantNotesHindi:
      'कच्चा दूध, भस्म या रुद्राभिषेक क्षेत्रीय व पारिवारिक परंपरा के अनुसार वैकल्पिक हैं। केवल शुद्ध जल और "ॐ नमः शिवाय" भाव से भी पूजा पूर्ण मानी जाती है।',
    sourceReference: 'शिव पुराण (विद्येश्वर संहिता) एवं स्मार्त दैनिक देवपूजा परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-vishnu',
    slug: 'lord-vishnu-pooja',
    titleHindi: 'भगवान श्री विष्णु दैनिक एवं गुरुवार पूजा विधि',
    deityId: 'deity-vishnu',
    deityNameHindi: 'भगवान विष्णु',
    deityTheme: 'vishnu',
    associatedWeekdays: ['thursday', 'wednesday', 'sunday'],
    significanceHindi:
      'भगवान विष्णु सृष्टि के पालनहार हैं। सात्विक भाव, तुलसी दल और द्वादशाक्षर मंत्र का जप धर्म, धैर्य और पारिवारिक सौहार्द को बढ़ाता है।',
    introductionHindi:
      'यह सरल पूजा विधि शालिग्राम, श्री हरि की प्रतिमा या चित्र के समक्ष की जा सकती है।',
    preparationHindi: [
      'प्रातः स्नान कर स्वच्छ (संभव हो तो पीले या हल्के) वस्त्र पहनें।',
      'पूजा चौकी साफ कर भगवान विष्णु की छवि स्थापित करें।',
    ],
    samagriItems: [
      { id: 'sm-vishnu-1', nameHindi: 'शुद्ध जल एवं पंचामृत (वैकल्पिक)', category: 'जल', isEssential: true },
      { id: 'sm-vishnu-2', nameHindi: 'पीले पुष्प एवं हल्दी-चंदन', category: 'फूल', isEssential: true, substitutionHindi: 'पीले फूल न हों तो कोई भी स्वच्छ ताज़ा पुष्प लें।' },
      { id: 'sm-vishnu-3', nameHindi: 'तुलसी दल (नैवेद्य पर रखने हेतु)', category: 'विशेष सामग्री', isEssential: false, substitutionHindi: 'रविवार या एकादशी पर परंपरा अनुसार पहले से तोड़े गए तुलसी दल उपयोग किए जाते हैं।' },
      { id: 'sm-vishnu-4', nameHindi: 'घी का दीपक व सुगंधित धूप', category: 'दीपक', isEssential: true },
      { id: 'sm-vishnu-5', nameHindi: 'फल, गुड़ या चना दाल नैवेद्य', category: 'नैवेद्य', isEssential: false },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'ध्यान एवं प्रणाम (आवश्यक)', instructionHindi: '"शान्ताकारं भुजगशयनं..." बोलकर या मन में श्री हरि के शांत स्वरूप का ध्यान करें।', isEssential: true },
      { stepNumber: 2, titleHindi: 'तिलक एवं पुष्प अर्पण (आवश्यक)', instructionHindi: 'हल्दी या गोपी चंदन का तिलक अर्पित कर पीले पुष्प चढ़ाएँ।', isEssential: true },
      { stepNumber: 3, titleHindi: 'द्वादशाक्षर मंत्र जप (आवश्यक)', instructionHindi: '"ॐ नमो भगवते वासुदेवाय" मंत्र का 11, 21 या 108 बार शांत जप करें।', isEssential: true },
      { stepNumber: 4, titleHindi: 'तुलसी सहित भोग एवं आरती (प्रचलित परंपरा)', instructionHindi: 'फल या मिश्री पर तुलसी दल रखकर भगवान को अर्पित करें और आरती करें।', isEssential: false },
    ],
    relevantMantraSlugs: ['om-namo-bhagavate-vasudevaya', 'shantakaram-bhujagashayanam', 'om-namo-narayanaya'],
    aartiInfo: {
      titleHindi: 'ॐ जय जगदीश हरे (लोकप्रचलित आरती)',
      sourceReference: 'पंडित श्रद्धाराम फिल्लौरी (पारंपरिक आरती संग्रह)',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'पारंपरिक आरती गान के स्थान पर आप "ॐ नमो भगवते वासुदेवाय" व "शान्ताकारं" से भी समापन कर सकते हैं।',
    },
    concludingPracticesHindi: [
      'तुलसी चरणामृत व प्रसाद ग्रहण करें।',
      'गुरुवार को बड़े-बुजुर्गों व गुरुजनों का आशीर्वाद लेने की शुभ परंपरा है।',
    ],
    importantNotesHindi:
      'अनेक वैष्णव परिवारों में शालिग्राम पूजा में अक्षत (चावल) अर्पित नहीं किए जाते और केसर-हल्दी का उपयोग होता है; अपनी कुल परंपरा का अनुसरण करें।',
    sourceReference: 'श्रीमद्भागवत महापुराण, विष्णु पुराण एवं वैष्णव दैनिक आचार',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-ganesha',
    slug: 'lord-ganesha-pooja',
    titleHindi: 'श्री गणेश दैनिक एवं बुधवार पूजा विधि',
    deityId: 'deity-ganesha',
    deityNameHindi: 'श्री गणेश',
    deityTheme: 'ganesha',
    associatedWeekdays: ['wednesday', 'monday', 'tuesday'],
    significanceHindi:
      'विघ्नहर्ता श्री गणेश बुद्धि, विवेक और शुभ आरंभ के देव हैं। बुधवार या प्रतिदिन पूजा के आरंभ में उनके स्मरण से एकाग्रता व सद्बुद्धि की प्रार्थना की जाती है।',
    introductionHindi:
      'यह विधि बच्चों, विद्यार्थियों और वरिष्ठ जनों—सभी के लिए अत्यंत सरल है।',
    preparationHindi: [
      'स्नान के उपरांत पूर्व या उत्तर दिशा की ओर मुख कर बैठें।',
      'पूजा थाली में रोली, अक्षत, दीपक और पुष्प सजाएँ।',
    ],
    samagriItems: [
      { id: 'sm-gan-1', nameHindi: 'घी का दीपक व धूप', category: 'दीपक', isEssential: true },
      { id: 'sm-gan-2', nameHindi: 'दूर्वा घास (स्वच्छ धुली हुई)', category: 'विशेष सामग्री', isEssential: false, substitutionHindi: 'दूर्वा न मिले तो लाल/पीले पुष्प व अक्षत अर्पित करें।' },
      { id: 'sm-gan-3', nameHindi: 'रोली, हल्दी एवं अक्षत', category: 'अक्षत', isEssential: true },
      { id: 'sm-gan-4', nameHindi: 'लाल या पीले पुष्प', category: 'फूल', isEssential: false },
      { id: 'sm-gan-5', nameHindi: 'मोदक, बेसन लड्डू या गुड़', category: 'नैवेद्य', isEssential: false, substitutionHindi: 'गुड़ या मिश्री भी शुद्ध नैवेद्य के रूप में पर्याप्त है।' },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'आचमन एवं गणेश ध्यान (आवश्यक)', instructionHindi: 'हाथ धोकर "वक्रतुण्ड महाकाय..." मंत्र बोलते हुए श्री गणेश का स्मरण करें।', isEssential: true },
      { stepNumber: 2, titleHindi: 'तिलक एवं दूर्वा-पुष्प अर्पण (आवश्यक)', instructionHindi: 'रोली व अक्षत अर्पित कर दूर्वा एवं पुष्प प्रेमपूर्वक चढ़ाएँ।', isEssential: true },
      { stepNumber: 3, titleHindi: 'गणेश मंत्र जप (आवश्यक)', instructionHindi: '"ॐ गं गणपतये नमः" का 11, 21 या 108 बार शांत मन से जप करें।', isEssential: true },
      { stepNumber: 4, titleHindi: 'भोग एवं आरती (प्रचलित परंपरा)', instructionHindi: 'मोदक या गुड़ का भोग लगाकर श्री गणेश की आरती करें।', isEssential: false },
    ],
    relevantMantraSlugs: ['om-gam-ganapataye-namah', 'vakratunda-mahakaya', 'gajananam-bhutaganadi-sevitam'],
    aartiInfo: {
      titleHindi: 'जय गणेश जय गणेश देवा / सुखकर्ता दुःखहर्ता',
      sourceReference: 'लोकप्रचलित हिंदी आरती एवं समर्थ रामदास कृत मराठी आरती परंपरा',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'पारंपरिक आरती के साथ "वक्रतुण्ड महाकाय" प्रार्थना से भी पूजा पूर्ण की जा सकती है।',
    },
    concludingPracticesHindi: [
      'श्री गणेश जी से दिन के सभी कार्यों में विवेक व शांति का आशीर्वाद माँगें।',
      'प्रसाद घर में सभी को बाँटें।',
    ],
    importantNotesHindi:
      'पारंपरिक मान्यता के अनुसार श्री गणेश की पूजा में तुलसी पत्र नहीं चढ़ाए जाते, जबकि दूर्वा अत्यंत प्रिय मानी जाती है।',
    sourceReference: 'गणपति अथर्वशीर्ष परंपरा एवं स्मार्त दैनिक देवपूजा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-hanuman',
    slug: 'lord-hanuman-pooja',
    titleHindi: 'श्री हनुमान जी सरल पूजा एवं स्मरण विधि',
    deityId: 'deity-hanuman',
    deityNameHindi: 'हनुमान जी',
    deityTheme: 'hanuman',
    associatedWeekdays: ['tuesday', 'saturday'],
    significanceHindi:
      'श्री हनुमान जी साहस, विनम्रता, ब्रह्मचर्य और प्रभु श्रीराम के प्रति निष्काम भक्ति के आदर्श हैं। मंगलवार व शनिवार को उनका स्मरण आत्मबल प्रदान करता है।',
    introductionHindi:
      'हनुमान जी की पूजा में सबसे महत्वपूर्ण तत्व प्रभु श्रीराम का स्मरण और शुद्ध आचरण है।',
    preparationHindi: [
      'स्नान के बाद स्वच्छ वस्त्र धारण करें।',
      'हनुमान जी की प्रतिमा के साथ श्रीराम दरबार या श्रीराम नाम का स्मरण रखें।',
    ],
    samagriItems: [
      { id: 'sm-han-1', nameHindi: 'चमेली के तेल या शुद्ध घी का दीपक', category: 'दीपक', isEssential: true },
      { id: 'sm-han-2', nameHindi: 'लाल पुष्प एवं रोली/चंदन', category: 'फूल', isEssential: false },
      { id: 'sm-han-3', nameHindi: 'तुलसी दल (प्रभु श्रीराम व हनुमान अर्पण हेतु)', category: 'विशेष सामग्री', isEssential: false },
      { id: 'sm-han-4', nameHindi: 'गुड़-चना, बूंदी या केला नैवेद्य', category: 'नैवेद्य', isEssential: false, substitutionHindi: 'गुड़ और भुने चने सरल व पारंपरिक नैवेद्य हैं।' },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'श्रीराम स्मरण एवं दीप प्रज्वलन (आवश्यक)', instructionHindi: 'दीपक जलाकर पहले प्रभु श्रीराम और माता जानकी का स्मरण करें।', isEssential: true },
      { stepNumber: 2, titleHindi: 'पुष्प एवं वंदना (आवश्यक)', instructionHindi: '"मनोजवं मारुततुल्यवेगं..." पढ़कर पुष्प अर्पित करें।', isEssential: true },
      { stepNumber: 3, titleHindi: 'मंत्र जप या चालीसा पाठ (आवश्यक)', instructionHindi: '"ॐ श्री हनुमते नमः" का जप करें अथवा श्री हनुमान चालीसा / सुंदरकांड का पाठ करें।', isEssential: true },
      { stepNumber: 4, titleHindi: 'भोग एवं आरती (प्रचलित परंपरा)', instructionHindi: 'गुड़-चना या फल पर तुलसी दल रखकर अर्पित करें और आरती करें।', isEssential: false },
    ],
    relevantMantraSlugs: ['hanuman-moola-mantra', 'manojavam-marutatulyavegam'],
    aartiInfo: {
      titleHindi: 'आरती कीजै हनुमान लला की',
      sourceReference: 'रामानंदी एवं लोकप्रचलित हनुमान आरती परंपरा',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'पारंपरिक आरती गान या हनुमान चालीसा के दोहे से समापन करें।',
    },
    concludingPracticesHindi: [
      'किया हुआ पाठ प्रभु श्रीराम के चरणों में समर्पित करें।',
      'दिन भर वाणी में संयम और सेवा-भाव रखने का प्रयास करें।',
    ],
    importantNotesHindi:
      'कुछ परंपराओं में महिलाएँ हनुमान प्रतिमा को सिंदूर या स्पर्श नहीं करतीं, केवल दीप, पुष्प और पाठ द्वारा भक्ति करती हैं—अपने परिवार व संप्रदाय की रीति का सम्मान करें।',
    sourceReference: 'श्रीरामचरितमानस एवं पारंपरिक हनुमदुपासना',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-durga',
    slug: 'maa-durga-pooja',
    titleHindi: 'माँ दुर्गा दैनिक एवं मंगल-शुक्र पूजा विधि',
    deityId: 'deity-durga',
    deityNameHindi: 'मां दुर्गा',
    deityTheme: 'durga',
    associatedWeekdays: ['tuesday', 'friday', 'monday', 'sunday'],
    significanceHindi:
      'आदिशक्ति माँ दुर्गा की उपासना अभय, करुणा, आंतरिक शक्ति और परिवार में सद्भाव की कामना हेतु की जाती है।',
    introductionHindi:
      'दैनिक जीवन में नवरात्रि के अतिरिक्त मंगलवार व शुक्रवार को माँ दुर्गा का संक्षिप्त पूजन किया जा सकता है।',
    preparationHindi: [
      'पूजा स्थान स्वच्छ कर लाल या केसरिया आसन बिछाएँ।',
      'तांबे/मिट्टी का दीपक एवं शुद्ध जल रखें।',
    ],
    samagriItems: [
      { id: 'sm-dur-1', nameHindi: 'घी या तिल के तेल का दीपक व धूप', category: 'दीपक', isEssential: true },
      { id: 'sm-dur-2', nameHindi: 'लाल पुष्प (गुड़हल या गुलाब)', category: 'फूल', isEssential: true, substitutionHindi: 'कोई भी स्वच्छ ताज़ा पुष्प अर्पित करें।' },
      { id: 'sm-dur-3', nameHindi: 'रोली/कुमकुम एवं अक्षत', category: 'चंदन', isEssential: true },
      { id: 'sm-dur-4', nameHindi: 'फल, मिश्री या लौंग-बताशे', category: 'नैवेद्य', isEssential: false },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'दीप प्रज्वलन एवं मातृ स्मरण (आवश्यक)', instructionHindi: 'दीपक जलाकर माँ दुर्गा के करुणामयी स्वरूप का ध्यान करें।', isEssential: true },
      { stepNumber: 2, titleHindi: 'कुमकुम एवं पुष्प अर्पण (आवश्यक)', instructionHindi: 'माँ को कुमकुम तिलक व लाल पुष्प अर्पित करें।', isEssential: true },
      { stepNumber: 3, titleHindi: 'दुर्गा सप्तशती मंत्र पाठ (आवश्यक)', instructionHindi: '"सर्वमङ्गलमाङ्गल्ये..." अथवा "या देवी सर्वभूतेषु..." का 11 या 21 बार पाठ करें।', isEssential: true },
      { stepNumber: 4, titleHindi: 'क्षमा प्रार्थना एवं आरती (आवश्यक)', instructionHindi: 'सरल आरती कर परिवार के सभी सदस्यों के मंगल की प्रार्थना करें।', isEssential: true },
    ],
    relevantMantraSlugs: ['sarva-mangala-mangalye', 'ya-devi-sarvabhuteshu-shakti'],
    aartiInfo: {
      titleHindi: 'जय अम्बे गौरी (लोकप्रचलित आरती)',
      sourceReference: 'पारंपरिक शाक्त एवं गृहस्थ आरती संग्रह',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'आप सप्तशती के "सर्वमङ्गलमाङ्गल्ये" श्लोक के उच्चारण के साथ भी दीप आरती कर सकते हैं।',
    },
    concludingPracticesHindi: [
      'माँ से सद्बुद्धि, धैर्य और रक्षा का आशीर्वाद लें।',
      'घर की माताओं व कन्याओं के प्रति सम्मान का भाव रखें।',
    ],
    importantNotesHindi:
      'क्षमा-प्रार्थना और करुणा इस पूजा का केंद्र हैं; किसी कठिन अनुष्ठान के बिना भी श्रद्धापूर्वक स्मरण पर्याप्त है।',
    sourceReference: 'मार्कण्डेय पुराण — देवी माहात्म्य (श्री दुर्गा सप्तशती)',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-lakshmi',
    slug: 'maa-lakshmi-pooja',
    titleHindi: 'माँ महालक्ष्मी सरल एवं शुक्रवार पूजा विधि',
    deityId: 'deity-lakshmi',
    deityNameHindi: 'मां लक्ष्मी',
    deityTheme: 'lakshmi',
    associatedWeekdays: ['friday'],
    significanceHindi:
      'माँ लक्ष्मी स्वच्छता, सद्गुण, ईमानदार परिश्रम से प्राप्त समृद्धि और मानसिक संतोष की अधिष्ठात्री हैं।',
    introductionHindi:
      'शुक्रवार प्रातः या संध्या समय घर को स्वच्छ रखकर माँ लक्ष्मी का स्मरण करना शुभ माना जाता है।',
    preparationHindi: [
      'पूजा घर व मुख्य द्वार स्वच्छ रखें।',
      'शांतिपूर्ण मन से माँ लक्ष्मी व भगवान विष्णु का स्मरण करें।',
    ],
    samagriItems: [
      { id: 'sm-lak-1', nameHindi: 'शुद्ध घी का दीपक व सुगंधित धूप', category: 'दीपक', isEssential: true },
      { id: 'sm-lak-2', nameHindi: 'कमल या गुलाबी/लाल पुष्प', category: 'फूल', isEssential: false, substitutionHindi: 'गुलाब या गेंदे का पुष्प भी उपयुक्त है।' },
      { id: 'sm-lak-3', nameHindi: 'रोली, हल्दी एवं अक्षत', category: 'अक्षत', isEssential: true },
      { id: 'sm-lak-4', nameHindi: 'खील-बताशे, खीर या फल नैवेद्य', category: 'नैवेद्य', isEssential: false },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'सफाई एवं दीप प्रज्वलन (आवश्यक)', instructionHindi: 'पूजा स्थल पर घी का दीपक जलाएँ और माँ लक्ष्मी का आह्वान करें।', isEssential: true },
      { stepNumber: 2, titleHindi: 'कुमकुम एवं पुष्प अर्पण (आवश्यक)', instructionHindi: 'रोली-अक्षत लगाकर पुष्प समर्पित करें।', isEssential: true },
      { stepNumber: 3, titleHindi: 'लक्ष्मी मंत्र एवं स्तुति (आवश्यक)', instructionHindi: '"नमस्तेऽस्तु महामाये..." अथवा "ॐ श्रीं महालक्ष्म्यै नमः" का शांत जप करें।', isEssential: true },
      { stepNumber: 4, titleHindi: 'नैवेद्य एवं कृतज्ञता प्रार्थना (आवश्यक)', instructionHindi: 'मीठा फल या खीर अर्पित कर जीवन में प्राप्त सभी blessings के लिए कृतज्ञता व्यक्त करें।', isEssential: true },
    ],
    relevantMantraSlugs: ['mahalakshmi-namastubhyam', 'om-shrim-mahalakshmyai-namah'],
    aartiInfo: {
      titleHindi: 'ॐ जय लक्ष्मी माता (लोकप्रचलित आरती)',
      sourceReference: 'पारंपरिक हिंदी आरती संग्रह',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'महालक्ष्मी अष्टकम् के पाठ अथवा शांत दीप-घुमाकर आरती करें।',
    },
    concludingPracticesHindi: [
      'परिवार में प्रेम से प्रसाद ग्रहण करें।',
      'संध्या समय घर में शांति व स्वच्छता बनाए रखें।',
    ],
    importantNotesHindi:
      'वैभव लक्ष्मी व्रत आदि विशेष व्रत कथाएँ पारिवारिक/क्षेत्रीय परंपरा के अनुसार वैकल्पिक हैं।',
    sourceReference: 'ऋग्वेद खिलानि (श्री सूक्त परंपरा) एवं श्री महालक्ष्मी अष्टकम्',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-krishna',
    slug: 'shri-krishna-pooja',
    titleHindi: 'श्री कृष्ण सरल दैनिक एवं भक्ति पूजा विधि',
    deityId: 'deity-krishna',
    deityNameHindi: 'श्री कृष्ण',
    deityTheme: 'krishna',
    associatedWeekdays: ['wednesday'],
    significanceHindi:
      'भगवान श्री कृष्ण प्रेम, आनंद, सत्य और निष्काम कर्म के प्रतीक हैं। उनकी पूजा में बाह्य आडंबर से अधिक भाव और भक्ति का महत्व है।',
    introductionHindi:
      'बाल गोपाल या राधा-कृष्ण के चित्र/विग्रह के समक्ष कोई भी साधक प्रेमपूर्वक यह पूजा कर सकता है।',
    preparationHindi: [
      'स्नान कर स्वच्छ वस्त्र पहनें और बाल गोपाल/चित्र को स्वच्छ वस्त्र से पोंछें।',
      'पूजा थाली में चंदन, पुष्प व तुलसी दल रखें।',
    ],
    samagriItems: [
      { id: 'sm-krs-1', nameHindi: 'घी का दीपक व धूप', category: 'दीपक', isEssential: true },
      { id: 'sm-krs-2', nameHindi: 'पीले पुष्प एवं गोपी चंदन', category: 'चंदन', isEssential: true },
      { id: 'sm-krs-3', nameHindi: 'तुलसी दल (माखन-मिश्री या फल पर)', category: 'विशेष सामग्री', isEssential: false },
      { id: 'sm-krs-4', nameHindi: 'माखन-मिश्री या ताज़ा फल नैवेद्य', category: 'नैवेद्य', isEssential: false, substitutionHindi: 'केवल मिश्री या फल भी भक्ति से स्वीकार्य हैं।' },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'ध्यान एवं वंदना (आवश्यक)', instructionHindi: '"कृष्णाय वासुदेवाय..." श्लोक बोलकर प्रभु को प्रणाम करें।', isEssential: true },
      { stepNumber: 2, titleHindi: 'चंदन एवं पुष्प अर्पण (आवश्यक)', instructionHindi: 'चंदन तिलक कर पीले पुष्प अर्पित करें।', isEssential: true },
      { stepNumber: 3, titleHindi: 'अष्टाक्षर मंत्र जप (आवश्यक)', instructionHindi: '"ॐ नमो नारायणाय" अथवा "ॐ नमो भगवते वासुदेवाय" का 108 बार जप करें।', isEssential: true },
      { stepNumber: 4, titleHindi: 'भोग, गीता पाठ एवं आरती (प्रचलित परंपरा)', instructionHindi: 'तुलसी दल सहित भोग लगाकर भगवद्गीता के 1–2 श्लोक पढ़ें और आरती करें।', isEssential: false },
    ],
    relevantMantraSlugs: ['om-namo-narayanaya', 'krishnaya-vasudevaya', 'om-namo-bhagavate-vasudevaya'],
    aartiInfo: {
      titleHindi: 'आरती कुंजबिहारी की',
      sourceReference: 'पारंपरिक ब्रज एवं वैष्णव भजन-आरती संग्रह',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'भावपूर्ण कीर्तन या नाम-संकीर्तन के साथ दीप आरती करें।',
    },
    concludingPracticesHindi: [
      'भगवान के चरणों में दिन के समस्त कर्म अर्पित करें।',
      'गीता का एक श्लोक प्रतिदिन पढ़ने का नियम बना सकते हैं।',
    ],
    importantNotesHindi:
      'माखन-मिश्री आदि भोग वैष्णव मंदिर व गृह परंपरा के अनुसार वैकल्पिक हैं; गीता 9.26 के अनुसार पत्र, पुष्प, फल या जल भी भक्ति से अर्पित किया जा सकता है।',
    sourceReference: 'श्रीमद्भगवद्गीता (9.26), श्रीमद्भागवत महापुराण एवं वैष्णव भक्ति परंपरा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-saraswati',
    slug: 'maa-saraswati-pooja',
    titleHindi: 'माँ सरस्वती विद्या एवं ज्ञान पूजा विधि',
    deityId: 'deity-saraswati',
    deityNameHindi: 'मां सरस्वती',
    deityTheme: 'saraswati',
    associatedWeekdays: ['thursday'],
    significanceHindi:
      'माँ सरस्वती विवेक, शुद्ध वाणी, विद्या और कला की देवी हैं। अध्ययन या रचनात्मक कार्य के आरंभ में उनका स्मरण मन को शांत व केंद्रित करता है।',
    introductionHindi:
      'अध्ययन कक्ष या घर के मंदिर में पुस्तक/लेखनी के समीप यह सरल प्रार्थना की जा सकती है।',
    preparationHindi: [
      'अध्ययन की मेज़ या पूजा स्थान स्वच्छ रखें।',
      'स्नान के बाद शांत मन से बैठें।',
    ],
    samagriItems: [
      { id: 'sm-sar-1', nameHindi: 'घी का दीपक व धूप', category: 'दीपक', isEssential: true },
      { id: 'sm-sar-2', nameHindi: 'सफेद या पीले पुष्प', category: 'फूल', isEssential: false },
      { id: 'sm-sar-3', nameHindi: 'हल्दी/सफेद चंदन', category: 'चंदन', isEssential: false },
      { id: 'sm-sar-4', nameHindi: 'पुस्तक, लेखनी या वाद्य (प्रतीकात्मक सम्मान हेतु)', category: 'विशेष सामग्री', isEssential: false },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'दीप प्रज्वलन एवं वंदना (आवश्यक)', instructionHindi: '"या कुन्देन्दुतुषारहारधवला..." का पाठ कर ज्ञान का प्रकाश माँगें।', isEssential: true },
      { stepNumber: 2, titleHindi: 'पुष्प अर्पण एवं मंत्र जप (आवश्यक)', instructionHindi: '"ॐ ऐं सरस्वत्यै नमः" का 21 या 51 बार जप करें।', isEssential: true },
      { stepNumber: 3, titleHindi: 'पुस्तक व गुरु स्मरण (प्रचलित परंपरा)', instructionHindi: 'अपनी पाठ्य-पुस्तकों और गुरुजनों को प्रणाम कर अध्ययन प्रारंभ करें।', isEssential: false },
    ],
    relevantMantraSlugs: ['ya-kundendu-tushara-hara-dhavala', 'saraswati-vandana', 'saha-navavatu-shanti-patha'],
    aartiInfo: {
      titleHindi: 'जय सरस्वती माता / या कुन्देन्दु वंदना',
      sourceReference: 'पारंपरिक सरस्वती वंदना एवं विद्यालय प्रार्थना परंपरा',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'या कुन्देन्दु वंदना और शान्ति पाठ से समापन उत्तम माना जाता है।',
    },
    concludingPracticesHindi: [
      'सत्य व मधुर वाणी बोलने का संकल्प लें।',
      'अध्ययन सामग्री को व्यवस्थित स्थान पर रखें।',
    ],
    importantNotesHindi:
      'वसंत पंचमी पर पीले वस्त्र व विशेष सरस्वती पूजन की परंपरा है, जबकि दैनिक प्रार्थना किसी भी दिन अत्यंत सरल रूप से की जा सकती है।',
    sourceReference: 'ऋग्वेद सरस्वती सूक्त परंपरा एवं पारंपरिक विद्याभ्यास आचार',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-surya',
    slug: 'surya-dev-pooja',
    titleHindi: 'भगवान सूर्य देव प्रातः अर्घ्य एवं रविवार पूजा विधि',
    deityId: 'deity-surya',
    deityNameHindi: 'सूर्य देव',
    deityTheme: 'surya',
    associatedWeekdays: ['sunday'],
    significanceHindi:
      'प्रत्यक्ष देव भगवान सूर्य प्रकाश, प्राण-शक्ति, अनुशासन और आरोग्य के प्रतीक हैं। प्रातः जल अर्घ्य देना शरीर व मन में उत्साह का संचार करता है।',
    introductionHindi:
      'सूर्योदय के समय खुले आंगन या बालकनी में तांबे के लोटे से सूर्य अर्घ्य देना सबसे सरल दैनिक साधना है।',
    preparationHindi: [
      'प्रातः स्नान कर तांबे के लोटे में स्वच्छ जल भरें।',
      'इच्छानुसार जल में थोड़ा रोली या एक लाल पुष्प डाल सकते हैं।',
    ],
    samagriItems: [
      { id: 'sm-sur-1', nameHindi: 'तांबे का लोटा एवं शुद्ध जल', category: 'जल', isEssential: true },
      { id: 'sm-sur-2', nameHindi: 'लाल पुष्प एवं रोली', category: 'फूल', isEssential: false, substitutionHindi: 'केवल शुद्ध जल से भी अर्घ्य पूर्ण माना जाता है।' },
      { id: 'sm-sur-3', nameHindi: 'जल ग्रहण करने हेतु स्वच्छ तांबे/पीतल की थाली या गमला', category: 'पूजा थाली', isEssential: true },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'पूर्व दिशा में खड़ा होना (आवश्यक)', instructionHindi: 'उगते सूर्य की ओर पूर्व दिशा में मुख करके खड़े हों।', isEssential: true },
      { stepNumber: 2, titleHindi: 'जल अर्घ्य समर्पण (आवश्यक)', instructionHindi: 'दोनों हाथों से लोटा उठाकर धीरे-धीरे जलधार नीचे पात्र या पौधे में गिराएँ; जल के छींटे पैरों पर न पड़ें इसका ध्यान रखें।', isEssential: true },
      { stepNumber: 3, titleHindi: 'सूर्य एवं गायत्री मंत्र जप (आवश्यक)', instructionHindi: '"ॐ घृणि सूर्याय नमः" अथवा गायत्री मंत्र का 11 या 21 बार उच्चारण करें।', isEssential: true },
      { stepNumber: 4, titleHindi: 'प्रणाम एवं सूर्य नमस्कार (प्रचलित परंपरा)', instructionHindi: 'हाथ जोड़कर सूर्य देव को प्रणाम करें और प्रदक्षिणा या आसन करें।', isEssential: false },
    ],
    relevantMantraSlugs: ['gayatri-mantra', 'surya-namah-mantra', 'japakusuma-sankasham-surya'],
    aartiInfo: {
      titleHindi: 'सूर्य देव स्तुति एवं गायत्री पाठ',
      sourceReference: 'ऋग्वेद (3.62.10) एवं वाल्मीकि रामायण (आदित्यहृदयम् परंपरा)',
      verificationStatus: 'VERIFIED',
      guidanceHindi: 'रविवार को आदित्यहृदयम् पाठ या गायत्री मंत्र से समापन विशेष शुभ माना जाता है।',
    },
    concludingPracticesHindi: [
      'अर्घ्य का जल किसी स्वच्छ तुलसी या पौधे की जड़ में अर्पित करें।',
      'आंखों को सूर्य के तेज से सीधे न चौंधियाएँ, कोमल दृष्टि रखें।',
    ],
    importantNotesHindi:
      'धूप या बादल होने पर भी पूर्व दिशा की ओर मुख करके सूर्य देव का मानसिक स्मरण कर अर्घ्य दिया जा सकता है।',
    sourceReference: 'ऋग्वेद सौर परंपरा एवं पारंपरिक प्रातः संध्या विधान',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-shani',
    slug: 'shani-dev-pooja',
    titleHindi: 'शनि देव सरल शनिवार स्मरण एवं सेवा विधि',
    deityId: 'deity-shani',
    deityNameHindi: 'शनि देव',
    deityTheme: 'shani',
    associatedWeekdays: ['saturday'],
    significanceHindi:
      'शनि देव न्याय, सत्यनिष्ठा, धैर्य और परिश्रम के देव माने जाते हैं। शनिवार को भय के बजाय कर्तव्यनिष्ठा और सेवा-दान पर बल दिया जाता है।',
    introductionHindi:
      'शनिवार पूजा सरल, विनम्र और परोपकार केंद्रित होनी चाहिए।',
    preparationHindi: [
      'स्नान कर सात्विक व स्वच्छ वस्त्र धारण करें।',
      'मन में सत्य, धैर्य और किसी जरूरतमंद की सहायता का संकल्प लें।',
    ],
    samagriItems: [
      { id: 'sm-sha-1', nameHindi: 'सरसों या तिल के तेल का दीपक', category: 'दीपक', isEssential: true },
      { id: 'sm-sha-2', nameHindi: 'काला तिल या साबुत उड़द (दान हेतु वैकल्पिक)', category: 'विशेष सामग्री', isEssential: false },
      { id: 'sm-sha-3', nameHindi: 'नीले या स्वच्छ ताज़ा पुष्प', category: 'फूल', isEssential: false },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'दीपक प्रज्वलन (आवश्यक)', instructionHindi: 'शनि मंदिर में अथवा संध्या समय पीपल वृक्ष के पास सरसों/तिल के तेल का दीपक जलाएँ (घर के मंदिर में सामान्य दीपक व हनुमान स्मरण करें)।', isEssential: true },
      { stepNumber: 2, titleHindi: 'शनि शांति मंत्र जप (आवश्यक)', instructionHindi: '"ॐ शं शनैश्चराय नमः" का 11, 21 या 51 बार शांत जप करें।', isEssential: true },
      { stepNumber: 3, titleHindi: 'हनुमान स्मरण एवं सेवा-दान (प्रचलित परंपरा)', instructionHindi: 'हनुमान चालीसा पढ़ें और यथाशक्ति किसी जरूरतमंद व्यक्ति को भोजन/अन्न दान करें।', isEssential: false },
    ],
    relevantMantraSlugs: ['shani-vedic-stuti', 'hanuman-moola-mantra'],
    aartiInfo: {
      titleHindi: 'शनि देव शांति स्तुति / हनुमान चालीसा',
      sourceReference: 'पारंपरिक नवग्रह उपासना (सटीक श्लोक आरती संदर्भ समीक्षाधीन)',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'अनेक परंपराओं में शनिवार को हनुमान चालीसा और पीपल प्रदक्षिणा से समापन किया जाता है।',
    },
    concludingPracticesHindi: [
      'ईमानदारी, समयपालन और बड़ों व श्रमिकों के प्रति सम्मान बनाए रखें।',
    ],
    importantNotesHindi:
      'अनेक क्षेत्रों में लोग घर के भीतर शनि देव की मूर्ति नहीं रखते और मंदिर या पीपल के पास दीपक जलाकर तथा हनुमान जी की पूजा करके शनि देव का स्मरण करते हैं—अपनी कुल परंपरा का पालन करें।',
    sourceReference: 'नवग्रह उपासना एवं पारंपरिक शनिवार लोक-आचार (प्राथमिक ग्रंथ उद्धरण समीक्षाधीन)',
    verificationStatus: 'NEEDS_REVIEW',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 'pooja-brihaspati',
    slug: 'brihaspati-dev-pooja',
    titleHindi: 'देवगुरु बृहस्पति देव गुरुवार पूजा विधि',
    deityId: 'deity-brihaspati',
    deityNameHindi: 'बृहस्पति देव',
    deityTheme: 'brihaspati',
    associatedWeekdays: ['thursday'],
    significanceHindi:
      'बृहस्पति देव वेद-ज्ञान, धर्म, विवेक और गुरु परंपरा के अधिष्ठाता हैं। गुरुवार को देवगुरु और भगवान विष्णु दोनों का स्मरण शुभ माना जाता है।',
    introductionHindi:
      'गुरुवार को पीले वस्त्र, चना दाल, हल्दी और गुरु वंदना के साथ यह सरल पूजा की जाती है।',
    preparationHindi: [
      'स्नान के बाद पीले या स्वच्छ हल्के वस्त्र पहनें।',
      'पूजा स्थान पर भगवान विष्णु व बृहस्पति देव का स्मरण करें।',
    ],
    samagriItems: [
      { id: 'sm-bri-1', nameHindi: 'घी का दीपक व धूप', category: 'दीपक', isEssential: true },
      { id: 'sm-bri-2', nameHindi: 'हल्दी, केसर तिलक व पीले पुष्प', category: 'चंदन', isEssential: true },
      { id: 'sm-bri-3', nameHindi: 'चने की दाल, गुड़ या केला नैवेद्य', category: 'नैवेद्य', isEssential: false },
    ],
    stepsHindi: [
      { stepNumber: 1, titleHindi: 'गुरु एवं विष्णु ध्यान (आवश्यक)', instructionHindi: 'अपने माता-पिता, गुरुजनों तथा देवगुरु बृहस्पति देव को प्रणाम करें।', isEssential: true },
      { stepNumber: 2, titleHindi: 'तिलक एवं पीले पुष्प अर्पण (आवश्यक)', instructionHindi: 'हल्दी या चंदन व पीले पुष्प अर्पित करें।', isEssential: true },
      { stepNumber: 3, titleHindi: 'मंत्र एवं शांति पाठ (आवश्यक)', instructionHindi: '"ॐ सह नाववतु..." अथवा "ॐ नमो भगवते वासुदेवाय" का जप करें।', isEssential: true },
      { stepNumber: 4, titleHindi: 'नैवेद्य एवं कथा श्रवण (प्रचलित परंपरा)', instructionHindi: 'चना दाल व गुड़ का भोग लगाकर केले के पौधे को जल अर्पित करने की लोक-परंपरा प्रचलित है।', isEssential: false },
    ],
    relevantMantraSlugs: ['saha-navavatu-shanti-patha', 'om-namo-bhagavate-vasudevaya'],
    aartiInfo: {
      titleHindi: 'बृहस्पति देव / विष्णु आरती',
      sourceReference: 'पारंपरिक बृहस्पतिवार व्रत कथा परंपरा',
      verificationStatus: 'NEEDS_REVIEW',
      guidanceHindi: 'गुरु वंदना और विष्णु आरती के साथ समापन किया जाता है।',
    },
    concludingPracticesHindi: [
      'गुरुजनों व ज्ञान देने वाले शिक्षकों का सम्मान करें।',
      'पीला प्रसाद परिवार में बाँटें।',
    ],
    importantNotesHindi:
      'केले के वृक्ष की पूजा, चना दाल व पीला भोजन पारिवारिक और क्षेत्रीय व्रत परंपरा पर आधारित हैं, न कि अनिवार्य नियम।',
    sourceReference: 'ऋग्वेद (2.23 — बृहस्पति सूक्त) एवं पारंपरिक गुरुवार व्रत प्रथा',
    verificationStatus: 'VERIFIED',
    publicationStatus: 'PUBLISHED',
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export function getPoojaGuideByDeityId(deityId: string): PoojaGuide | undefined {
  return POOJA_GUIDES.find((g) => g.deityId === deityId && g.publicationStatus === 'PUBLISHED');
}

export function getPoojaGuideById(id: string): PoojaGuide | undefined {
  return POOJA_GUIDES.find((g) => g.id === id);
}
