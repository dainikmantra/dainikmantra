-- DainikMantra Seed Part 1: Deities & Weekday Associations

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Lord Shiva', 'भगवान शिव', 'shiva', 'shiva', 'करुणामय, शांत एवं कल्याणकारी महादेव; ध्यान, वैराग्य और पंचाक्षर साधना के अधिष्ठाता।', 'भगवान शिव (महादेव / रुद्र) सनातन हिंदू परंपरा के प्रमुख देवताओं में से एक हैं। वे संहार, पुनर्सृजन, योग, ध्यान और करुणा के प्रतीक माने जाते हैं।', 'वैदिक श्री रुद्रम् (कृष्ण यजुर्वेद) से लेकर शिव पुराण और स्मार्त पंचायतन परंपरा तक शिव उपासना अत्यंत प्राचीन है। बेलपत्र, शुद्ध जल अर्पण और पंचाक्षर मंत्र जप को सरल एवं सर्वसुलभ साधना माना गया है।', '/assets/images/deities/shiva/shiva-portrait-01.webp', 'कृष्ण यजुर्वेद (तैत्तिरीय संहिता 4.5 — श्री रुद्रम्), शिव पुराण (विद्येश्वर संहिता)', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Lord Vishnu', 'भगवान विष्णु', 'vishnu', 'vishnu', 'सृष्टि के पालनहार, धर्मरक्षक एवं शांति स्वरूप श्री हरि नारायण।', 'भगवान विष्णु सनातन परंपरा में सृष्टि के पालन, संतुलन और धर्म की रक्षा करने वाले परम देव हैं। उन्हें नारायण, हरि और वासुदेव नामों से भी पूजा जाता है।', 'ऋग्वेद में विष्णु के त्रिविक्रम रूप का वर्णन मिलता है तथा श्रीमद्भागवत महापुराण और विष्णु पुराण में भक्ति एवं द्वादशाक्षर मंत्र उपासना का विस्तृत उल्लेख है। तुलसी दल और पीले पुष्प उनकी पूजा में प्रिय माने जाते हैं।', '/assets/images/deities/vishnu/vishnu-portrait-01.webp', 'ऋग्वेद (1.22.17–20), श्रीमद्भागवत महापुराण, विष्णु पुराण', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Lord Ganesha', 'श्री गणेश', 'ganesha', 'ganesha', 'विघ्नहर्ता, बुद्धि, विवेक और मंगल कार्यों के प्रथम पूज्य देव।', 'श्री गणेश जी को विघ्नेश्वर और बुद्धि-विवेक के अधिपति के रूप में पूजा जाता है। अधिकांश हिंदू गृहस्थ और मंदिर परंपराओं में किसी भी शुभ पूजा के आरंभ में गणेश वंदना की जाती है।', 'गणपति अथर्वशीर्ष और मुद्गल पुराण जैसी परंपराओं में उन्हें प्रणव स्वरूप और बाधा निवारक माना गया है। दूर्वा घास, लाल पुष्प और मोदक/लड्डू उनकी पूजा में प्रचलित हैं।', '/assets/images/deities/ganesh/ganesh-portrait-01.webp', 'गणपति अथर्वशीर्ष (अथर्ववेद परंपरा), मुद्गल पुराण', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Shri Krishna', 'श्री कृष्ण', 'krishna', 'krishna', 'प्रेम, निष्काम कर्मयोग और भगवद्भक्ति के उपदेशक योगेश्वर श्री कृष्ण।', 'श्री कृष्ण भगवान विष्णु के प्रमुख अवतार और श्रीमद्भगवद्गीता के उपदेष्टा हैं। वे करुणा, मैत्री, धर्म और निष्काम कर्म के जीवंत आदर्श माने जाते हैं।', 'महाभारत (भीष्म पर्व — श्रीमद्भगवद्गीता) और श्रीमद्भागवत महापुराण (दशम स्कंध) में श्री कृष्ण के जीवन और भक्ति-तत्व का वर्णन है। तुलसी दल, माखन-मिश्री और भजन-कीर्तन उनकी आराधना के प्रमुख अंग हैं।', '/assets/images/deities/krishna/krishna-portrait-01.webp', 'श्रीमद्भगवद्गीता (महाभारत भीष्म पर्व), श्रीमद्भागवत महापुराण (स्कंध 10)', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Lord Hanuman', 'हनुमान जी', 'hanuman', 'hanuman', 'अतुलित बल, बुद्धि, निष्काम सेवा और प्रभु श्रीराम की अनन्य भक्ति के प्रतीक।', 'श्री हनुमान जी (अंजनीपुत्र / मारुति) प्रभु श्रीराम के परम भक्त और संकटमोचन देव के रूप में पूजे जाते हैं। वे साहस, विनम्रता और एकाग्र निष्ठा के आदर्श हैं।', 'वाल्मीकि रामायण (सुंदरकांड) और गोस्वामी तुलसीदास कृत श्रीरामचरितमानस में हनुमान जी की भक्ति और सेवा-भाव का वर्णन मिलता है। मंगल व शनि के दिन विशेष रूप से उनका स्मरण प्रचलित है।', '/assets/images/deities/hanuman/hanuman-portrait-01.webp', 'वाल्मीकि रामायण (सुंदरकांड), श्रीरामचरितमानस (सुंदरकांड)', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Maa Durga', 'मां दुर्गा', 'durga', 'durga', 'आदिशक्ति, करुणा, रक्षा और सन्मार्ग की प्रेरणा देने वाली जगदम्बा।', 'माँ दुर्गा शाक्त और स्मार्त परंपरा में पराशक्ति और मातृस्वरूप देवी के रूप में पूजनीय हैं। वे भय-निवारण और सात्विक शक्ति की अधिष्ठात्री मानी जाती हैं।', 'मार्कण्डेय पुराण के अंतर्गत देवी माहात्म्य (श्री दुर्गा सप्तशती) माँ दुर्गा की उपासना का प्रमुख आधार ग्रंथ है। नवरात्रि, मंगलवार और शुक्रवार को अनेक परिवारों में देवी पूजन किया जाता है।', NULL, 'मार्कण्डेय पुराण — देवी माहात्म्य (श्री दुर्गा सप्तशती)', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Maa Lakshmi', 'मां लक्ष्मी', 'lakshmi', 'lakshmi', 'सौभाग्य, सात्विक समृद्धि, स्वच्छता और कृतज्ञता की देवी श्री महालक्ष्मी।', 'माँ लक्ष्मी भगवान विष्णु की शक्ति और धन, धान्य, सौभाग्य तथा आंतरिक संतोष की देवी हैं। हिंदू संस्कृति में स्वच्छता और ईमानदार परिश्रम के साथ उनका आह्वान किया जाता है।', 'ऋग्वेद के परिशिष्ट श्री सूक्त तथा विभिन्न पुराणों में माँ लक्ष्मी की स्तुति उपलब्ध है। शुक्रवार और दीपावली के दिन कमल या गुलाबी पुष्प व घी के दीपक से उनकी पूजा की परंपरा है।', NULL, 'ऋग्वेद खिलानि (श्री सूक्त), विष्णु पुराण', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Maa Saraswati', 'मां सरस्वती', 'saraswati', 'saraswati', 'विद्या, विवेक, वाणी, संगीत और समस्त कलाओं की अधिष्ठात्री देवी।', 'माँ सरस्वती ज्ञान, सत्यवादिता, संगीत और रचनात्मक बुद्धि की देवी हैं। विद्यार्थी, शिक्षक, लेखक और कलाकार अध्ययन या साधना से पहले उनका स्मरण करते हैं।', 'ऋग्वेद में वाग्देवी और पवित्र सरस्वती की स्तुति मिलती है। वसंत पंचमी तथा अध्ययन-अध्यापन से जुड़े अवसरों पर सफेद पुष्प और पुस्तक/वाद्य के समीप उनका पूजन प्रचलित है।', '/assets/images/deities/saraswati/saraswati-portrait-01.webp', 'ऋग्वेद (1.3.10–12, 6.61), पारंपरिक सरस्वती वंदना', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Surya Dev', 'सूर्य देव', 'surya', 'surya', 'प्रत्यक्ष देव, आरोग्य, प्राण-ऊर्जा और आध्यात्मिक प्रकाश के दाता भगवान भास्कर।', 'भगवान सूर्य देव प्रत्यक्ष दृश्य देव के रूप में पूजे जाते हैं। वे समस्त जगत को प्रकाश, समय, जीवन-ऊर्जा और आरोग्य प्रदान करने वाले माने गए हैं।', 'ऋग्वेद के गायत्री मंत्र (सविता देव), यजुर्वेद के सौर सूक्तों और वाल्मीकि रामायण (युद्धकांड — आदित्यहृदयम्) में सूर्य उपासना का प्रमुख स्थान है। प्रातः तांबे के लोटे से जल अर्घ्य देना सर्वमान्य दैनिक आचार है।', '/assets/images/deities/surya/surya-portrait-01.webp', 'ऋग्वेद (3.62.10), वाल्मीकि रामायण (युद्धकांड — आदित्यहृदयम्)', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Shani Dev', 'शनि देव', 'shani', 'shani', 'न्याय, अनुशासन, धैर्य और कर्मफल के अधिष्ठाता श्री शनैश्चर देव।', 'शनि देव नवग्रहों में प्रमुख ग्रह-देवता हैं और परंपरा में न्याय, सत्यनिष्ठा तथा परिश्रम का फल देने वाले माने जाते हैं।', 'नवग्रह उपासना, पुराण कथाओं और लोकाचार में शनिवार को शनि देव के स्मरण के साथ-साथ परोपकार, तेल/तिल दान और विनम्र आचरण पर बल दिया जाता है।', '/assets/images/deities/shani/shani-portrait-01.webp', 'स्कंद/पद्म पुराण नवग्रह परंपरा एवं पारंपरिक शनिवार उपासना (सटीक श्लोक उद्धरण समीक्षाधीन)', 'NEEDS_REVIEW', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.deities (name, name_hindi, slug, theme, short_description, description, significance, primary_image, source_reference, verification_status, publication_status)
VALUES ('Brihaspati Dev', 'बृहस्पति देव', 'brihaspati', 'brihaspati', 'देवगुरु, ज्ञान, धर्म, सद्बुद्धि और शुभ संस्कारों के अधिष्ठाता देव।', 'बृहस्पति देव को देवताओं का गुरु (देवगुरु) तथा वैदिक वाणी व ज्ञान का रक्षक माना जाता है। गुरुवार का नाम उन्हीं के नाम पर पड़ा है।', 'ऋग्वेद (2.23 — ब्रह्मणस्पति/बृहस्पति सूक्त) में उनकी स्तुति प्राप्त होती है और लोक परंपरा में गुरुवार को विष्णु-बृहस्पति पूजा, पीले वस्त्र तथा चना दाल अर्पण का प्रचलन है।', NULL, 'ऋग्वेद (2.23 — बृहस्पति सूक्त) एवं पारंपरिक बृहस्पतिवार व्रत परंपरा', 'VERIFIED', 'PUBLISHED')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_hindi = EXCLUDED.name_hindi,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  significance = EXCLUDED.significance,
  primary_image = EXCLUDED.primary_image,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'monday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'सोमवार व्रत एवं जलाभिषेक में भगवान शिव की पूजा सर्वाधिक प्रचलित है।', 1, 'शिव पुराण एवं पारंपरिक सोमवार व्रत कथा परंपरा', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'shiva'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'monday', d.id, 'regional_or_vrat_tradition', 'शिव-शक्ति / व्रत परंपरा', 'सोलह सोमवार एवं शिव-पार्वती पूजन में माँ शक्ति (गौरी/दुर्गा) का संयुक्त पूजन होता है।', 2, 'पारंपरिक शिव-पार्वती पूजन एवं सोलह सोमवार प्रथा', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'durga'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'monday', d.id, 'widespread_tradition', 'प्रथम पूज्य परंपरा', 'स्मार्त परंपरा में किसी भी दैनिक शिव पूजन से पूर्व प्रथम पूज्य श्री गणेश का स्मरण किया जाता है।', 3, 'स्मार्त पंचायतन पूजा परंपरा', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'ganesha'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'tuesday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'मंगलवार को हनुमान चालीसा पाठ व संकटमोचन श्री हनुमान जी की उपासना व्यापक रूप से प्रचलित है।', 1, 'पारंपरिक हनुमदुपासना एवं मंगलवार व्रत लोक-परंपरा', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'hanuman'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'tuesday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'शाक्त परंपरा व मंगला गौरी पूजन में मंगलवार को माँ दुर्गा का स्मरण एवं सप्तशती पाठ होता है।', 2, 'मार्कण्डेय पुराण (देवी माहात्म्य परंपरा) एवं मंगला गौरी व्रत प्रथा', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'durga'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'tuesday', d.id, 'regional_or_vrat_tradition', 'क्षेत्रीय परंपरा (अंगारकी)', 'महाराष्ट्र व दक्षिण भारत में मंगलवार (अंगारकी चतुर्थी एवं मंगलवार दर्शन) श्री गणेश उपासना के लिए विशेष माना जाता है।', 3, 'मुद्गल/गणेश पुराण संकष्टी परंपरा एवं क्षेत्रीय आचार', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'ganesha'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'wednesday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'बुधवार को दूर्वा अर्पण और विघ्नहर्ता श्री गणेश जी की पूजा संपूर्ण भारत में प्रचलित है।', 1, 'गाणपत्य एवं स्मार्त दैनिक पूजा परंपरा', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'ganesha'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'wednesday', d.id, 'regional_or_vrat_tradition', 'वैष्णव एवं व्रत परंपरा', 'बुध ग्रह के अधिदेवता के रूप में अनेक परंपराओं में भगवान विष्णु व विष्णु सहस्रनाम का पाठ किया जाता है।', 2, 'वैष्णव पंचांग एवं विष्णु सहस्रनाम पारायण प्रथा', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'vishnu'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'wednesday', d.id, 'regional_or_vrat_tradition', 'क्षेत्रीय भक्ति परंपरा', 'वारकरी व वैष्णव परिवारों में बुधवार को श्री कृष्ण (विठ्ठल रूप) के भजन व नाम जप की परंपरा है।', 3, 'वारकरी एवं वैष्णव भक्ति लोक-परंपरा', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'krishna'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'thursday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'गुरुवार को भगवान विष्णु की पीले पुष्प, हल्दी व तुलसी दल से पूजा व्यापक रूप से की जाती है।', 1, 'वैष्णव परंपरा एवं पारंपरिक गुरुवार उपासना', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'vishnu'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'thursday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'देवगुरु बृहस्पति देव के नाम पर गुरुवार का नाम पड़ा है; इस दिन बृहस्पतिवार व्रत कथा का प्रचलन है।', 2, 'ऋग्वेद (2.23) एवं पारंपरिक बृहस्पतिवार व्रत कथा', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'brihaspati'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'thursday', d.id, 'regional_or_vrat_tradition', 'विद्या एवं गुरु परंपरा', 'गुरु और ज्ञान के सम्मान में विद्यार्थी व साधक गुरुवार को माँ सरस्वती का स्मरण करते हैं।', 3, 'पारंपरिक गुरु-शिष्य विद्या उपासना परंपरा', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'saraswati'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'friday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'शुक्रवार को माँ महालक्ष्मी के पूजन, श्री सूक्त या अष्टक पाठ की व्यापक परंपरा है।', 1, 'वैभव लक्ष्मी एवं पारंपरिक महालक्ष्मी पूजन प्रथा', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'lakshmi'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'friday', d.id, 'widespread_tradition', 'शाक्त / देवी परंपरा', 'अनेक परिवार शुक्रवार को आदिशक्ति माँ दुर्गा (तथा क्षेत्रीय व्रत में माँ संतोषी/देवी रूप) का पूजन करते हैं।', 2, 'शाक्त देवी उपासना परंपरा', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'durga'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'saturday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'शनिवार को न्यायप्रिय शनि देव के स्मरण, तेल दीपक व सेवा-दान की परंपरा प्रचलित है।', 1, 'नवग्रह उपासना एवं पारंपरिक शनिवार प्रथा', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'shani'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'saturday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'शनिवार को सुंदरकांड व हनुमान चालीसा पाठ कर श्री हनुमान जी से धैर्य व निर्भयता की प्रार्थना की जाती है।', 2, 'श्रीरामचरितमानस (सुंदरकांड पाठ परंपरा)', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'hanuman'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'saturday', d.id, 'regional_or_vrat_tradition', 'शैव / शनि प्रदोष परंपरा', 'शनि प्रदोष और दक्षिण भारतीय शैव परंपराओं में शनिवार को भगवान शिव का विशेष पूजन होता है।', 3, 'प्रदोष व्रत एवं शैव आगम परंपरा', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'shiva'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'sunday', d.id, 'widespread_tradition', 'सामान्य प्रचलित परंपरा', 'रविवार को भगवान सूर्य नारायण को जल अर्घ्य देने और आदित्यहृदयम्/गायत्री पाठ की परंपरा है।', 1, 'ऋग्वेद सौर परंपरा एवं वाल्मीकि रामायण (आदित्यहृदयम्)', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'surya'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'sunday', d.id, 'regional_or_vrat_tradition', 'सूर्य-नारायण परंपरा', 'स्मार्त परंपरा में सूर्य को विष्णु स्वरूप "सूर्यनारायण" मानकर रविवार को विष्णु-स्मरण किया जाता है।', 2, 'स्मार्त पंचायतन एवं सूर्यनारायण उपासना', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'vishnu'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;

INSERT INTO public.weekday_deities (weekday, deity_id, association_type, association_label, description, sort_order, source_reference, verification_status, publication_status)
SELECT 'sunday', d.id, 'regional_or_vrat_tradition', 'क्षेत्रीय शाक्त परंपरा', 'बंगाल, असम और कुछ लोक परंपराओं में रविवार को शक्ति व कुलदेवी पूजन भी किया जाता है।', 3, 'क्षेत्रीय शाक्त लोक-परंपरा (समीक्षाधीन)', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'durga'
ON CONFLICT (weekday, deity_id) DO UPDATE SET
  association_type = EXCLUDED.association_type,
  association_label = EXCLUDED.association_label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  source_reference = EXCLUDED.source_reference,
  verification_status = EXCLUDED.verification_status;