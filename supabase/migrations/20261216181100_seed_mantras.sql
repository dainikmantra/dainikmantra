-- DainikMantra Seed Part 2: Verified & Needs-Review Mantras

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'om-namah-shivaya', d.id, 'शिव पंचाक्षर / षडक्षर मंत्र', 'Shiva Panchakshara Mantra', 'ॐ नमः शिवाय॥', 'ओम् नमः शिवाय।', 'परम मंगलकारी, कल्याण स्वरूप भगवान शिव को मैं विनयपूर्वक नमस्कार करता हूँ।', '[{"word":"ॐ","meaningHindi":"परब्रह्म प्रणव नाद"},{"word":"नमः","meaningHindi":"विनम्र प्रणाम / समर्पण"},{"word":"शिवाय","meaningHindi":"कल्याणकारी भगवान शिव को"}]'::jsonb, 'यह "न-म-शि-वा-य" पाँच अक्षरों का पंचाक्षर मंत्र है, जिसमें आरंभ में ॐ जोड़ने से यह षडक्षर मंत्र कहलाता है। मन की शांति और ध्यान के लिए यह अत्यंत सरल एवं सर्वसुलभ मंत्र है।', 'शैव तथा स्मार्त दोनों परंपराओं में नित्य जप एवं जलाभिषेक में प्रयुक्त।', NULL, 'shiva', 108, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'कृष्ण यजुर्वेद (श्री रुद्रम्) एवं शिव पुराण', 'Vedic', 'कृष्ण यजुर्वेद तैत्तिरीय संहिता (4.5.8 — "नमः शिवाय च"), शिव पुराण (विद्येश्वर संहिता)', 'तैत्तिरीय संहिता में "नमः शिवाय च" पद आता है; जप में "ॐ नमः शिवाय" रूप सर्वमान्य है।', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'shiva'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'karpuragauram-karunavataram', d.id, 'कर्पूरगौरं शिव स्तुति मंत्र', 'Karpuragauram Shiva Stuti', 'कर्पूरगौरं करुणावतारं
संसारसारं भुजगेन्द्रहारम्।
सदा वसन्तं हृदयारविन्दे
भवं भवानीसहितं नमामि॥', 'कर्पूर-गौरं करुणावतारं संसार-सारं भुजगेन्द्र-हारम्। सदा वसन्तं हृदयारविन्दे भवं भवानी-सहितं नमामि॥', 'जो कपूर के समान गौर वर्ण वाले हैं, करुणा के अवतार हैं, संसार के सार हैं और भुजंगों का हार धारण करते हैं, उन माता भवानी सहित भगवान शिव को, जो सदा हृदय-कमल में निवास करते हैं, मैं प्रणाम करता हूँ।', '[{"word":"कर्पूरगौरं","meaningHindi":"कपूर के समान उज्ज्वल वर्ण वाले"},{"word":"करुणावतारं","meaningHindi":"करुणा के साक्षात् अवतार"},{"word":"संसारसारं","meaningHindi":"सृष्टि के मूल सार"},{"word":"भुजगेन्द्रहारम्","meaningHindi":"नागराज वासुकि का हार धारण करने वाले"},{"word":"हृदयारविन्दे","meaningHindi":"भक्त के हृदय-कमल में"},{"word":"भवं भवानीसहितं","meaningHindi":"माता भवानी (पार्वती) सहित भगवान शिव को"}]'::jsonb, 'यह आरती के उपरांत और दैनिक शिव पूजा में पढ़ा जाने वाला अत्यंत लोकप्रिय ध्यान-श्लोक है।', 'दैनिक पूजा व आरती समापन परंपरा में स्तुति रूप में पठित।', NULL, 'shiva', 11, 'आरती के अंत में सामान्यतः 1 बार या स्तुति के रूप में 11 बार पाठ प्रचलित है।', 'पारंपरिक शिव पूजा एवं आरती संग्रह', 'Traditional', 'पारंपरिक शिव स्तुति संग्रह (प्राथमिक ग्रंथ अध्याय-संदर्भ समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'shiva'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'om-namo-bhagavate-vasudevaya', d.id, 'द्वादशाक्षर विष्णु मंत्र', 'Vishnu Dwadashakshara Mantra', 'ॐ नमो भगवते वासुदेवाय॥', 'ओम् नमो भगवते वासुदेवाय।', 'सर्वत्र निवास करने वाले, समस्त दिव्य गुणों से संपन्न भगवान वासुदेव (श्री विष्णु) को मेरा नमस्कार है।', '[{"word":"ॐ","meaningHindi":"परब्रह्म"},{"word":"नमः","meaningHindi":"नमस्कार"},{"word":"भगवते","meaningHindi":"समस्त ऐश्वर्य व गुणों से संपन्न ईश्वर को"},{"word":"वासुदेवाय","meaningHindi":"सर्वत्र निवास करने वाले भगवान वासुदेव (विष्णु) को"}]'::jsonb, 'बारह अक्षरों वाला यह द्वादशाक्षर मंत्र वैष्णव परंपरा में अत्यंत पूजनीय है। ध्रुव आदि भक्तों द्वारा इसके जप का प्रसंग भागवत महापुराण में आता है।', 'वैष्णव संप्रदाय एवं गुरुवार विष्णु पूजा में प्रमुख जप मंत्र।', NULL, 'vishnu', 108, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'श्रीमद्भागवत महापुराण एवं विष्णु पुराण', 'Puranic', 'श्रीमद्भागवत महापुराण (स्कंध 4, अध्याय 8) एवं विष्णु पुराण', NULL, 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'vishnu'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'shantakaram-bhujagashayanam', d.id, 'शान्ताकारं विष्णु ध्यान मंत्र', 'Shantakaram Vishnu Dhyanam', 'शान्ताकारं भुजगशयनं पद्मनाभं सुरेशं
विश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम्।
लक्ष्मीकान्तं कमलनयनं योगिभिर्ध्यानगम्यं
वन्दे विष्णुं भवभयहरं सर्वलोकैकनाथम्॥', 'शान्ताकारं भुजग-शयनं पद्मनाभं सुरेशं, विश्वाधारं गगन-सदृशं मेघ-वर्णं शुभाङ्गम्। लक्ष्मीकान्तं कमल-नयनं योगिभिर्-ध्यानगम्यं, वन्दे विष्णुं भव-भय-हरं सर्व-लोकैक-नाथम्॥', 'जिनका स्वरूप शांत है, जो शेषनाग पर विराजमान हैं, जिनकी नाभि से कमल प्रकट हुआ है, जो समस्त विश्व के आधार, आकाश के समान व्यापक और मेघ के समान वर्ण वाले हैं, उन कमलनयन लक्ष्मीपति, सर्वलोकनाथ भगवान विष्णु को मैं वंदन करता हूँ।', '[{"word":"शान्ताकारं","meaningHindi":"अत्यंत शांत स्वरूप वाले"},{"word":"भुजगशयनं","meaningHindi":"शेषनाग की शैय्या पर शयन करने वाले"},{"word":"पद्मनाभं","meaningHindi":"नाभि से कमल उत्पन्न होने वाले"},{"word":"लक्ष्मीकान्तं","meaningHindi":"माँ लक्ष्मी के स्वामी"},{"word":"भवभयहरं","meaningHindi":"संसार के भय को हरने वाले"}]'::jsonb, 'विष्णु सहस्रनाम के आरंभ में और नित्य विष्णु पूजा में इस ध्यान-श्लोक का पाठ किया जाता है।', 'विष्णु सहस्रनाम पारायण व दैनिक प्रातः ध्यान में प्रयुक्त।', NULL, 'vishnu', 11, 'ध्यान व स्तुति के रूप में 1 या 11 बार पाठ करना प्रचलित है।', 'श्री विष्णु सहस्रनाम ध्यान संग्रह', 'Puranic', 'श्री विष्णु सहस्रनाम ध्यान श्लोक परंपरा (प्राथमिक पुराण अध्याय-संदर्भ समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'vishnu'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'om-namo-narayanaya', d.id, 'अष्टाक्षर नारायण मंत्र', 'Ashtakshara Narayana Mantra', 'ॐ नमो नारायणाय॥', 'ओम् नमो नारायणाय।', 'समस्त जीवों के आश्रयदाता श्री नारायण (भगवान कृष्ण/विष्णु) को मैं प्रणाम करता हूँ।', '[{"word":"ॐ","meaningHindi":"परम अक्षर प्रणव"},{"word":"नमः","meaningHindi":"शरणागति / नमस्कार"},{"word":"नारायणाय","meaningHindi":"समस्त जीवों के आश्रय श्री नारायण (कृष्ण) को"}]'::jsonb, 'आठ अक्षरों का यह अष्टाक्षर मंत्र वैष्णव भक्ति परंपरा में शरणागति और मानसिक शांति का आधार माना गया है।', 'श्री वैष्णव एवं कृष्ण-नारायण भक्ति परंपरा में नित्य जप।', NULL, 'krishna', 108, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'नारायण उपनिषद एवं तारसार उपनिषद', 'Upanishadic', 'नारायण उपनिषद (खंड 1) एवं तारसार उपनिषद', NULL, 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'krishna'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'krishnaya-vasudevaya', d.id, 'श्री कृष्ण प्रणाम श्लोक', 'Shri Krishna Pranama Shloka', 'कृष्णाय वासुदेवाय हरये परमात्मने।
प्रणतः क्लेशनाशाय गोविन्दाय नमो नमः॥', 'कृष्णाय वासुदेवाय हरये परमात्मने। प्रणतः क्लेश-नाशाय गोविन्दाय नमो नमः॥', 'वसुदेव पुत्र श्री कृष्ण, पाप-ताप हरने वाले परमात्मा, शरण में आए जनों के क्लेश समाप्त करने वाले श्री गोविंद को बारम्बार नमस्कार है।', '[{"word":"कृष्णाय वासुदेवाय","meaningHindi":"वसुदेव नंदन श्री कृष्ण को"},{"word":"हरये परमात्मने","meaningHindi":"दुःखों को हरने वाले परमात्मा को"},{"word":"प्रणतः क्लेशनाशाय","meaningHindi":"शरण में आए भक्तों के कष्ट दूर करने वाले"},{"word":"गोविन्दाय","meaningHindi":"इंद्रियों व धरा के रक्षक गोविंद को"}]'::jsonb, 'यह श्री कृष्ण के प्रति विनय और शरणागति प्रकट करने वाला अत्यंत मधुर और लोकप्रिय प्रणाम मंत्र है।', 'भागवत पाठ, कीर्तन और दैनिक कृष्ण वंदना में प्रयुक्त।', NULL, 'krishna', 21, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'पारंपरिक भागवत स्तुति संग्रह', 'Puranic', 'पारंपरिक कृष्ण स्तुति संग्रह (प्राथमिक पुराण अध्याय-श्लोक संदर्भ समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'krishna'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'om-gam-ganapataye-namah', d.id, 'श्री गणेश बीज मंत्र', 'Shri Ganesha Mantra', 'ॐ गं गणपतये नमः॥', 'ओम् गं गणपतये नमः।', 'समस्त गणों के अधिपति, विघ्नहर्ता श्री गणेश जी को मेरा नमस्कार है।', '[{"word":"ॐ","meaningHindi":"प्रणव ध्वनि"},{"word":"गं","meaningHindi":"गणेश परंपरागत बीज अक्षर"},{"word":"गणपतये","meaningHindi":"समस्त गणों के स्वामी श्री गणेश को"},{"word":"नमः","meaningHindi":"नमस्कार"}]'::jsonb, 'नए कार्य, अध्ययन और दैनिक पूजा के आरंभ में एकाग्रता व सद्बुद्धि के लिए इस सरल मंत्र का जप किया जाता है।', 'गाणपत्य एवं गृहस्थ दैनिक पूजन में प्रचलित।', NULL, 'ganesha', 108, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'गणपति अथर्वशीर्ष एवं गाणपत्य उपासना परंपरा', 'Traditional', 'गणपति अथर्वशीर्ष (गं बीज व्याख्या) एवं पारंपरिक जप रूप (सटीक संयुक्त मंत्र स्रोत समीक्षाधीन)', 'अथर्वशीर्ष में "गं" बीज की व्याख्या और "ॐ नमस्ते गणपतये" स्तुति प्रमुख है।', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'ganesha'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'vakratunda-mahakaya', d.id, 'वक्रतुण्ड गणेश वंदना', 'Vakratunda Mahakaya Shloka', 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।
निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥', 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥', 'हे घुमावदार सूँड वाले, विशाल काया और करोड़ों सूर्यों के समान तेज वाले देव श्री गणेश, मेरे सभी शुभ कार्यों को सदा विघ्नरहित पूर्ण करें।', '[{"word":"वक्रतुण्ड","meaningHindi":"घुमावदार सूँड वाले"},{"word":"महाकाय","meaningHindi":"विशाल एवं दिव्य स्वरूप वाले"},{"word":"सूर्यकोटि समप्रभ","meaningHindi":"करोड़ों सूर्यों के समान तेजस्वी"},{"word":"निर्विघ्नं कुरु","meaningHindi":"बाधारहित पूर्ण कीजिए"},{"word":"सर्वकार्येषु सर्वदा","meaningHindi":"सदैव सभी शुभ कार्यों में"}]'::jsonb, 'अध्ययन, यात्रा या किसी भी मांगलिक कार्य के आरंभ में स्मरण किया जाने वाला सर्वाधिक लोकप्रिय श्लोक है।', 'दैनिक प्रातः स्मरण एवं शुभ कार्य आरंभ में पठित।', NULL, 'ganesha', 11, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'पारंपरिक स्मार्त गणेश वंदना', 'Traditional', 'पारंपरिक स्मार्त गणेश वंदना संग्रह (मूल पुराण-उद्धरण समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'ganesha'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'gajananam-bhutaganadi-sevitam', d.id, 'गजाननं गणेश ध्यान श्लोक', 'Gajananam Ganesha Dhyanam', 'गजाननं भूतगणादिसेवितं
कपित्थजम्बूफलचारुभक्षणम्।
उमासुतं शोकविनाशकारकं
नमामि विघ्नेश्वरपादपङ्कजम्॥', 'गजाननं भूतगणादि-सेवितं कपित्थ-जम्बू-फल-चारु-भक्षणम्। उमासुतं शोक-विनाश-कारकं नमामि विघ्नेश्वर-पाद-पङ्कजम्॥', 'जो गजमुख हैं, समस्त गणों द्वारा सेवित हैं, कैथ और जामुन के फलों का प्रेमपूर्वक भोग लगाते हैं तथा माता उमा के पुत्र एवं शोक के नाशक हैं, उन विघ्नेश्वर गणेश जी के चरण-कमलों में मैं प्रणाम करता हूँ।', '[{"word":"गजाननं","meaningHindi":"गज के समान मुख वाले"},{"word":"कपित्थजम्बूफल","meaningHindi":"कैथ और जामुन फल प्रिय रूप से ग्रहण करने वाले"},{"word":"उमासुतं","meaningHindi":"माता पार्वती (उमा) के पुत्र"},{"word":"शोकविनाशकारकं","meaningHindi":"दुःख व शोक का नाश करने वाले"},{"word":"विघ्नेश्वरपादपङ्कजम्","meaningHindi":"विघ्नहर्ता गणेश के चरण-कमलों को"}]'::jsonb, 'यह गणेश चतुर्थी व बुधवार की पूजा में पढ़ा जाने वाला पारंपरिक ध्यान श्लोक है।', 'दैनिक गणेश पूजा एवं गणेशोत्सव वंदना में पठित।', NULL, 'ganesha', 11, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'पारंपरिक गणेश ध्यान संग्रह', 'Traditional', 'पारंपरिक गणेश ध्यान श्लोक संग्रह (मूल ग्रंथ-संदर्भ समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'ganesha'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'hanuman-moola-mantra', d.id, 'श्री हनुमान नाम मंत्र', 'Shri Hanuman Mantra', 'ॐ श्री हनुमते नमः॥', 'ओम् श्री हनुमते नमः।', 'परम तेजस्वी, श्री राम भक्त श्री हनुमान जी को मेरा प्रणाम है।', '[{"word":"ॐ","meaningHindi":"परम प्रणव"},{"word":"श्री हनुमते","meaningHindi":"तेजस्वी श्री हनुमान जी को"},{"word":"नमः","meaningHindi":"विनम्र प्रणाम"}]'::jsonb, 'सरल, शुद्ध और सहज स्मरण योग्य नाम मंत्र; बल, धैर्य और सेवा-भाव की प्रेरणा देता है।', 'मंगलवार व शनिवार की हनुमान आराधना में प्रचलित।', NULL, 'hanuman', 108, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'पारंपरिक हनुमदुपासना संग्रह', 'Traditional', 'पारंपरिक नाम-मंत्र संग्रह (प्राथमिक शास्त्र संदर्भ समीक्षाधीन)', 'कुछ परंपराओं में "ॐ हं हनुमते नमः" रूप भी प्रचलित है।', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'hanuman'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'manojavam-marutatulyavegam', d.id, 'मनोजवं श्री हनुमान वंदना', 'Manojavam Hanuman Vandana', 'मनोजवं मारुततुल्यवेगं
जितेन्द्रियं बुद्धिमतां वरिष्ठम्।
वातात्मजं वानरयूथमुख्यं
श्रीरामदूतं शरणं प्रपद्ये॥', 'मनोजवं मारुत-तुल्य-वेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम्। वातात्मजं वानर-यूथ-मुख्यं श्रीरामदूतं शरणं प्रपद्ये॥', 'जिनकी गति मन और वायु के समान तीव्र है, जो जितेंद्रिय एवं बुद्धिमानों में श्रेष्ठ हैं, उन पवनपुत्र, वानरयूथ-प्रमुख श्रीरामदूत हनुमान जी की मैं शरण ग्रहण करता हूँ।', '[{"word":"मनोजवं","meaningHindi":"मन के समान तीव्र गति वाले"},{"word":"मारुततुल्यवेगं","meaningHindi":"पवन के समान वेग वाले"},{"word":"जितेन्द्रियं","meaningHindi":"इंद्रियों पर पूर्ण संयम रखने वाले"},{"word":"बुद्धिमतां वरिष्ठम्","meaningHindi":"बुद्धिमानों में सर्वश्रेष्ठ"},{"word":"श्रीरामदूतं शरणं प्रपद्ये","meaningHindi":"प्रभु श्रीराम के दूत की शरण में जाता हूँ"}]'::jsonb, 'सुंदरकांड पाठ और हनुमान चालीसा से पूर्व या पश्चात् पढ़ा जाने वाला यह अत्यंत प्रसिद्ध ध्यान श्लोक है।', 'रामानंदी एवं हनुमान भक्ति परंपरा में नित्य वंदना श्लोक।', NULL, 'hanuman', 11, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'पारंपरिक राम-हनुमान स्तुति संग्रह', 'Traditional', 'पारंपरिक हनुमान ध्यान श्लोक संग्रह (मूल ग्रंथ-संदर्भ समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'hanuman'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'sarva-mangala-mangalye', d.id, 'माँ दुर्गा मंगल मंत्र', 'Maa Durga Mangala Mantra', 'सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके।
शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥', 'सर्वमङ्गल-माङ्गल्ये शिवे सर्वार्थ-साधिके। शरण्ये त्र्यम्बके गौरि नारायणि नमो-अस्तु ते॥', 'सभी मंगलों में मंगल स्वरूपिणी, कल्याणमयी, सभी पुरुषार्थों को सिद्ध करने वाली, शरण देने वाली, तीन नेत्रों वाली हे गौरि नारायणी (माँ दुर्गा), आपको नमस्कार है।', '[{"word":"सर्वमङ्गलमाङ्गल्ये","meaningHindi":"सभी मंगलों में परम मंगल स्वरूप"},{"word":"शिवे","meaningHindi":"कल्याणकारिणी"},{"word":"सर्वार्थसाधिके","meaningHindi":"सभी शुभ पुरुषार्थों को सिद्ध करने वाली"},{"word":"शरण्ये","meaningHindi":"भक्तों को शरण देने वाली"},{"word":"त्र्यम्बके गौरि नारायणि","meaningHindi":"तीन नेत्रों वाली माँ गौरी व नारायणी"}]'::jsonb, 'श्री दुर्गा सप्तशती (नारायणी स्तुति) का यह प्रसिद्ध श्लोक शक्ति, रक्षा और पारिवारिक कल्याण के लिए पढ़ा जाता है।', 'नवरात्रि, मंगलवार एवं शुक्रवार देवी पूजन में पठित।', NULL, 'durga', 21, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'मार्कण्डेय पुराण — श्री दुर्गा सप्तशती', 'Puranic', 'मार्कण्डेय पुराण — देवी माहात्म्य (श्री दुर्गा सप्तशती, अध्याय 11, श्लोक 10)', NULL, 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'durga'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'ya-devi-sarvabhuteshu-shakti', d.id, 'या देवी सर्वभूतेषु (शक्ति स्तुति)', 'Ya Devi Sarvabhuteshu Mantra', 'या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता।
नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥', 'या देवी सर्व-भूतेषु शक्ति-रूपेण संस्थिता। नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥', 'जो भगवती सभी प्राणियों में शक्ति के रूप में विराजमान हैं, उन जगन्माता को बारम्बार नमस्कार, नमस्कार है।', '[{"word":"या देवी","meaningHindi":"जो देवी"},{"word":"सर्वभूतेषु","meaningHindi":"समस्त प्राणियों में"},{"word":"शक्तिरूपेण संस्थिता","meaningHindi":"शक्ति के रूप में विराजमान हैं"},{"word":"नमस्तस्यै नमो नमः","meaningHindi":"उन देवी को बारम्बार नमस्कार है"}]'::jsonb, 'देवी माहात्म्य के पंचम अध्याय (देवता कृत अपराजिता स्तुति) से यह श्लोक प्रत्येक प्राणी में विद्यमान दिव्य शक्ति के प्रति आदर प्रकट करता है।', 'नवरात्रि और दैनिक देवी वंदना में गायन योग्य स्तुति।', NULL, 'durga', 21, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'मार्कण्डेय पुराण — श्री दुर्गा सप्तशती', 'Puranic', 'मार्कण्डेय पुराण — श्री दुर्गा सप्तशती (अध्याय 5, श्लोक 32–34)', NULL, 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'durga'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'mahalakshmi-namastubhyam', d.id, 'महालक्ष्मी अष्टक वंदना', 'Mahalakshmi Vandana Mantra', 'नमस्तेऽस्तु महामाये श्रीपीठे सुरपूजिते।
शङ्खचक्रगदाहस्ते महालक्ष्मि नमोऽस्तु ते॥', 'नमस्ते-अस्तु महामाये श्रीपीठे सुरपूजिते। शङ्ख-चक्र-गदा-हस्ते महालक्ष्मि नमो-अस्तु ते॥', 'हे श्रीपीठ पर विराजमान, देवताओं द्वारा पूजित महामाया, हाथों में शंख, चक्र और गदा धारण करने वाली माँ महालक्ष्मी, आपको बारम्बार नमस्कार है।', '[{"word":"महामाये","meaningHindi":"सृष्टि की महामाया स्वरूपा"},{"word":"श्रीपीठे सुरपूजिते","meaningHindi":"श्रीपीठ पर विराजमान व देवों द्वारा पूजित"},{"word":"शङ्खचक्रगदाहस्ते","meaningHindi":"शंख, चक्र व गदा धारण करने वाली"},{"word":"महालक्ष्मि नमोऽस्तु ते","meaningHindi":"हे माँ महालक्ष्मी, आपको नमस्कार है"}]'::jsonb, 'महालक्ष्मी अष्टकम् के इस प्रारंभिक श्लोक का पाठ घर में सुख-शांति, सात्विक समृद्धि और कृतज्ञता के भाव हेतु किया जाता है।', 'शुक्रवार संध्या पूजा एवं दीपावली पूजन में पठित।', NULL, 'lakshmi', 21, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'श्री महालक्ष्मी अष्टकम्', 'Puranic', 'श्री महालक्ष्मी अष्टकम् (श्लोक 1 — मूल पद्म पुराण पांडुलिपि संदर्भ समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'lakshmi'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'om-shrim-mahalakshmyai-namah', d.id, 'श्री महालक्ष्मी नाम मंत्र', 'Mahalakshmi Nama Mantra', 'ॐ श्रीं महालक्ष्म्यै नमः॥', 'ओम् श्रीं महालक्ष्म्यै नमः।', 'ऐश्वर्य, शुभता और कृपा की देवी माँ महालक्ष्मी को मेरा नमस्कार है।', '[{"word":"ॐ","meaningHindi":"प्रणव नाद"},{"word":"श्रीं","meaningHindi":"पारंपरिक लक्ष्मी श्री-बीज"},{"word":"महालक्ष्म्यै","meaningHindi":"माँ महालक्ष्मी को"},{"word":"नमः","meaningHindi":"नमस्कार"}]'::jsonb, 'शुक्रवार या दीपावली की शांतिपूर्ण पूजा में यह लघु नाम-बीज मंत्र जपा जाता है।', 'शुक्रवार लक्ष्मी पूजन एवं संध्या दीप प्रज्वलन में प्रचलित।', NULL, 'lakshmi', 108, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'पारंपरिक लक्ष्मी उपासना संग्रह', 'Tantric', 'पारंपरिक श्री-बीज एवं लक्ष्मी उपासना संग्रह (प्राथमिक ग्रंथ उद्धरण समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'lakshmi'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'saraswati-vandana', d.id, 'माँ सरस्वती विद्या मंत्र', 'Maa Saraswati Mantra', 'ॐ ऐं सरस्वत्यै नमः॥', 'ओम् ऐं सरस्वत्यै नमः।', 'विद्या, ज्ञान, वाणी और कला की अधिष्ठात्री देवी माँ सरस्वती को मेरा प्रणाम है।', '[{"word":"ॐ","meaningHindi":"परम प्रणव"},{"word":"ऐं","meaningHindi":"परंपरागत वाग्-बीज"},{"word":"सरस्वत्यै","meaningHindi":"विद्या देवी माँ सरस्वती को"},{"word":"नमः","meaningHindi":"नमस्कार"}]'::jsonb, 'अध्ययन, संगीत साधना या पठन-पाठन आरंभ करने से पूर्व मन की एकाग्रता के लिए जप किया जाता है।', 'वसंत पंचमी, गुरुवार एवं दैनिक विद्याभ्यास आरंभ में।', NULL, 'saraswati', 51, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'पारंपरिक सरस्वती उपासना संग्रह', 'Tantric', 'पारंपरिक वाग्-बीज सरस्वती मंत्र संग्रह (प्राथमिक ग्रंथ उद्धरण समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'saraswati'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'ya-kundendu-tushara-hara-dhavala', d.id, 'या कुन्देन्दु सरस्वती वंदना', 'Ya Kundendu Saraswati Vandana', 'या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता
या वीणावरदण्डमण्डितकरा या श्वेतपद्मासना।
या ब्रह्माच्युतशङ्करप्रभृतिभिर्देवैः सदा वन्दिता
सा मां पातु सरस्वती भगवती निःशेषजाड्यापहा॥', 'या कुन्देन्दु-तुषार-हार-धवला या शुभ्र-वस्त्रावृता, या वीणा-वरदण्ड-मण्डित-करा या श्वेत-पद्मासना। या ब्रह्माच्युत-शङ्कर-प्रभृतिभिर्-देवैः सदा वन्दिता, सा मां पातु सरस्वती भगवती निःशेष-जाड्यापहा॥', 'जो कुंद पुष्प, चंद्रमा और हिम के समान धवल हैं, श्वेत वस्त्र और वीणा धारण किए श्वेत कमल पर विराजमान हैं तथा ब्रह्मा, विष्णु व शिव द्वारा सदैव वंदित हैं—वे संपूर्ण अज्ञान को दूर करने वाली भगवती माँ सरस्वती मेरी रक्षा करें।', '[{"word":"कुन्देन्दुतुषारहारधवला","meaningHindi":"कुंद पुष्प, चंद्रमा और हिम के हार के समान श्वेत"},{"word":"शुभ्रवस्त्रावृता","meaningHindi":"श्वेत वस्त्र धारण करने वाली"},{"word":"वीणावरदण्डमण्डितकरा","meaningHindi":"हाथ में श्रेष्ठ वीणा धारण करने वाली"},{"word":"श्वेतपद्मासना","meaningHindi":"श्वेत कमल पर विराजमान"},{"word":"निःशेषजाड्यापहा","meaningHindi":"संपूर्ण अज्ञान और जड़ता को दूर करने वाली"}]'::jsonb, 'भारतीय विद्यालयों, संगीत कक्षों और घरों में सर्वाधिक प्रसिद्ध सरस्वती वंदना है।', 'वसंत पंचमी एवं दैनिक अध्ययन आरंभ प्रार्थना।', NULL, 'saraswati', 11, 'प्रार्थना के रूप में 1 या 11 बार पाठ प्रचलित है।', 'पारंपरिक सरस्वती स्तोत्र संग्रह', 'Traditional', 'पारंपरिक सरस्वती वंदना (मूल रचना-ग्रंथ उद्धरण समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'saraswati'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'surya-namah-mantra', d.id, 'सूर्य देव अर्घ्य मंत्र', 'Surya Dev Arghya Mantra', 'ॐ घृणि सूर्याय नमः॥', 'ओम् घृणि सूर्याय नमः।', 'करुणामय और तेजस्वी भगवान सूर्य नारायण को मेरा विनयपूर्ण नमस्कार है।', '[{"word":"ॐ","meaningHindi":"परम प्रणव"},{"word":"घृणि","meaningHindi":"करुणामय एवं रश्मियों से युक्त सूर्य"},{"word":"सूर्याय","meaningHindi":"भगवान सूर्य को"},{"word":"नमः","meaningHindi":"नमस्कार"}]'::jsonb, 'प्रातः सूर्योदय के समय तांबे के लोटे से जल अर्पित करते समय यह लघु मंत्र बोला जाता है।', 'प्रातः सूर्य अर्घ्य एवं रविवार पूजा में प्रयुक्त।', NULL, 'surya', 21, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'पारंपरिक सौर उपासना एवं अर्घ्य विधान', 'Traditional', 'पारंपरिक आदित्य अर्घ्य संग्रह (प्राथमिक उपनिषद/पुराण संस्करण समीक्षाधीन)', 'अनेक परंपराओं में "ॐ घृणिः सूर्याय नमः" तथा "ॐ घृणिः सूर्य आदित्यः" रूप भी मिलते हैं।', 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'surya'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'japakusuma-sankasham-surya', d.id, 'जपाकुसुमसंकाशं सूर्य स्तुति', 'Japakusuma Surya Vandana', 'जपाकुसुमसंकाशं काश्यपेयं महाद्युतिम्।
तमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम्॥', 'जपा-कुसुम-संकाशं काश्यपेयं महाद्युतिम्। तमो-अरिं सर्व-पापघ्नं प्रणतो-अस्मि दिवाकरम्॥', 'गुड़हल के फूल जैसी लाल आभा वाले, कश्यप ऋषि के पुत्र, महातेजस्वी, अंधकार को मिटाने वाले भगवान सूर्यदेव (दिवाकर) को मैं प्रणाम करता हूँ।', '[{"word":"जपाकुसुमसंकाशं","meaningHindi":"गुड़हल के लाल पुष्प के समान अरुण कांति वाले"},{"word":"काश्यपेयं","meaningHindi":"ऋषि कश्यप के पुत्र"},{"word":"महाद्युतिम्","meaningHindi":"अत्यंत तेजस्वी"},{"word":"तमोऽरिं","meaningHindi":"अंधकार के शत्रु (प्रकाश प्रदाता)"},{"word":"दिवाकरम्","meaningHindi":"दिन करने वाले भगवान सूर्य को"}]'::jsonb, 'प्रचलित नवग्रह स्तोत्र में भगवान सूर्य का यह प्रथम वंदना श्लोक है।', 'रविवार पूजा एवं प्रातः सूर्य नमस्कार में पठित।', NULL, 'surya', 11, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'नवग्रह स्तोत्र संग्रह', 'Puranic', 'नवग्रह स्तोत्र संग्रह (श्लोक 1 — मूल पुराण संस्करण संदर्भ समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'surya'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'gayatri-mantra', d.id, 'गायत्री मंत्र', 'Gayatri Mantra', 'ॐ भूर्भुवः स्वः
तत्सवितुर्वरेण्यं
भर्गो देवस्य धीमहि
धियो यो नः प्रचोदयात्॥', 'ओम् भूर्भुवः स्वः, तत्-सवितुर्-वरेण्यम्, भर्गो देवस्य धीमहि, धियो यो नः प्रचोदयात्।', 'हम तीनों लोकों के प्रकाशक, उस परम तेजस्वी सविता देव (परमात्मा) के श्रेष्ठ दिव्य तेज का ध्यान करते हैं। वे हमारी बुद्धि को सन्मार्ग और सत्य की ओर प्रेरित करें।', '[{"word":"ॐ भूर्भुवः स्वः","meaningHindi":"प्रणव एवं पृथ्वी, अंतरिक्ष, द्युलोक व्याहृतियाँ"},{"word":"तत् सवितुः","meaningHindi":"उस सृष्टि-प्रदाता सविता देव (परमात्मा) का"},{"word":"वरेण्यं भर्गः","meaningHindi":"सर्वश्रेष्ठ वरण करने योग्य दिव्य तेज"},{"word":"धीमहि","meaningHindi":"हम ध्यान करते हैं"},{"word":"धियो यो नः प्रचोदयात्","meaningHindi":"जो हमारी बुद्धि को सन्मार्ग पर प्रेरित करें"}]'::jsonb, 'गायत्री मंत्र ऋग्वेद के सर्वाधिक पूजनीय वैदिक मंत्रों में से एक है, जिसके द्रष्टा महर्षि विश्वामित्र हैं। इसमें सद्बुद्धि और विवेक की प्रार्थना की गई है।', 'त्रिसंध्या (प्रातः, मध्याह्न, सायं) एवं नित्य साधना में प्रमुख।', NULL, 'gayatri', 108, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'ऋग्वेद संहिता एवं शुक्ल यजुर्वेद', 'Vedic', 'ऋग्वेद (3.62.10), शुक्ल यजुर्वेद (36.3)', 'मूल ऋग्वेद ऋचा "तत्सवितुर्वरेण्यं..." से आरंभ होती है; पारंपरिक जप में आरंभ में प्रणव एवं व्याहृतियाँ (ॐ भूर्भुवः स्वः) जोड़ी जाती हैं।', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'surya'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'mahamrityunjaya-mantra', d.id, 'महामृत्युंजय मंत्र', 'Mahamrityunjaya Mantra', 'ॐ त्र्यम्बकं यजामहे
सुगन्धिं पुष्टिवर्धनम्।
उर्वारुकमिव बन्धनान्
मृत्योर्मुक्षीय माऽमृतात्॥', 'ओम् त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान् मृत्योर्-मुक्षीय मा-अमृतात्॥', 'हम तीन नेत्रों वाले, सुगंधित और समस्त प्राणियों का पोषण करने वाले भगवान शिव की आराधना करते हैं। जिस प्रकार पका हुआ फल बिना कष्ट के डंठल से अलग हो जाता है, वैसे ही वे हमें मृत्यु व मोह के बंधन से मुक्त करें, किंतु अमरत्व (मोक्ष) से वंचित न करें।', '[{"word":"त्र्यम्बकं","meaningHindi":"तीन नेत्रों वाले भगवान शिव को"},{"word":"यजामहे","meaningHindi":"हम पूजते व ध्यान करते हैं"},{"word":"सुगन्धिं पुष्टिवर्धनम्","meaningHindi":"सुगंधित और जीवन-शक्ति बढ़ाने वाले"},{"word":"उर्वारुकमिव बन्धनान्","meaningHindi":"पके फल की भांति सरलता से बंधनों से"},{"word":"मृत्योर्मुक्षीय माऽमृतात्","meaningHindi":"मृत्यु से मुक्त करें, किंतु अमरत्व से नहीं"}]'::jsonb, 'ऋषि वशिष्ठ द्वारा दृष्ट यह वैदिक रुद्र मंत्र आरोग्य, निर्भयता और आध्यात्मिक कल्याण के लिए जपा जाता है।', 'सोमवार, महाशिवरात्रि और आरोग्य प्रार्थना में जप किया जाता है।', NULL, 'mahamrityunjaya', 108, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'ऋग्वेद संहिता एवं शुक्ल यजुर्वेद', 'Vedic', 'ऋग्वेद (7.59.12), शुक्ल यजुर्वेद (3.60)', 'मूल वैदिक ऋचा "त्र्यम्बकं यजामहे..." है; पारंपरिक जप में आरंभ में "ॐ" जोड़ा जाता है।', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'shiva'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'asato-ma-sadgamaya', d.id, 'पवमान शांति मंत्र', 'Pavamana Shanti Mantra', 'ॐ असतो मा सद्गमय।
तमसो मा ज्योतिर्गमय।
मृत्योर्मा अमृतं गमय।
ॐ शान्तिः शान्तिः शान्तिः॥', 'ओम् असतो मा सद्गमय। तमसो मा ज्योतिर्गमय। मृत्योर्मा अमृतं गमय। ओम् शान्तिः शान्तिः शान्तिः॥', 'हे ईश्वर, हमें असत्य से सत्य की ओर ले चलिए। अंधकार से प्रकाश की ओर ले चलिए। मृत्यु से अमरत्व की ओर ले चलिए। सर्वत्र शांति हो।', '[{"word":"असतो मा सद्गमय","meaningHindi":"हमें असत्य से सत्य की ओर ले चलें"},{"word":"तमसो मा ज्योतिर्गमय","meaningHindi":"अज्ञान रूपी अंधकार से ज्ञान के प्रकाश की ओर ले चलें"},{"word":"मृत्योर्मा अमृतं गमय","meaningHindi":"मृत्यु के भय से अमरत्व की ओर ले चलें"},{"word":"शान्तिः (त्रिविध)","meaningHindi":"आधिभौतिक, आधिदैविक व आध्यात्मिक शांति हो"}]'::jsonb, 'बृहदारण्यक उपनिषद का यह प्रसिद्ध मंत्र ध्यान, प्रार्थना और अध्ययन के आरंभ में सत्य व शांति की कामना हेतु बोला जाता है।', 'दैनिक प्रार्थना, ध्यान एवं सत्संग समापन में उच्चारित।', NULL, 'shanti', 11, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'बृहदारण्यक उपनिषद', 'Upanishadic', 'बृहदारण्यक उपनिषद (1.3.28)', 'मूल उपनिषद में तीन पाद "असतो मा..." हैं; पारंपरिक पाठ में "ॐ" व त्रिविध शांति पाठ जोड़ा जाता है।', 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'vishnu'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'sarve-bhavantu-sukhinah', d.id, 'सर्वे भवन्तु सुखिनः (मंगल प्रार्थना)', 'Sarve Bhavantu Sukhinah', 'ॐ सर्वे भवन्तु सुखिनः
सर्वे सन्तु निरामयाः।
सर्वे भद्राणि पश्यन्तु
मा कश्चिद्दुःखभाग्भवेत्।
ॐ शान्तिः शान्तिः शान्तिः॥', 'ओम् सर्वे भवन्तु सुखिनः, सर्वे सन्तु निरामयाः। सर्वे भद्राणि पश्यन्तु, मा कश्चिद् दुःख-भाग्भवेत्। ओम् शान्तिः शान्तिः शान्तिः॥', 'सभी प्राणी सुखी हों, सभी निरोगी रहें, सभी शुभ दर्शन करें और किसी को भी दुःख न मिले। तीनों लोकों में शांति हो।', '[{"word":"सर्वे भवन्तु सुखिनः","meaningHindi":"सभी प्राणी सुखी हों"},{"word":"सर्वे सन्तु निरामयाः","meaningHindi":"सभी रोगमुक्त व स्वस्थ रहें"},{"word":"सर्वे भद्राणि पश्यन्तु","meaningHindi":"सभी मंगल व शुभ देखें"},{"word":"मा कश्चिद्दुःखभाग्भवेत्","meaningHindi":"कोई भी दुःख का भागी न बने"}]'::jsonb, 'समस्त मानवता और जीव-जगत के कल्याण की कामना करने वाला यह सनातन परंपरा का सर्वाधिक प्रिय मंगल पाठ है।', 'पूजा, आरती और प्रार्थना सभाओं के समापन में पठित।', NULL, 'shanti', 11, 'प्रार्थना के अंत में 1 या 11 बार पाठ प्रचलित है।', 'पारंपरिक सनातन मंगल प्रार्थना', 'Traditional', 'पारंपरिक शांति-मंगल श्लोक संग्रह (एकमत प्राथमिक वैदिक/पौराणिक अध्याय-संदर्भ समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'vishnu'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'saha-navavatu-shanti-patha', d.id, 'ॐ सह नाववतु (गुरु-शिष्य शांति मंत्र)', 'Saha Navavatu Shanti Patha', 'ॐ सह नाववतु।
सह नौ भुनक्तु।
सह वीर्यं करवावहै।
तेजस्वि नावधीतमस्तु मा विद्विषावहै।
ॐ शान्तिः शान्तिः शान्तिः॥', 'ओम् सह नाववतु। सह नौ भुनक्तु। सह वीर्यं करवावहै। तेजस्वि नावधीतमस्तु मा विद्विषावहै। ओम् शान्तिः शान्तिः शान्तिः॥', 'हे परमात्मा, हम दोनों की एक साथ रक्षा करें, साथ-साथ पोषण करें, हम मिलकर ज्ञानार्जन का सामर्थ्य प्राप्त करें; हमारा अध्ययन तेजस्वी हो और हमारे बीच कभी द्वेष न हो।', '[{"word":"सह नाववतु","meaningHindi":"परमात्मा हम दोनों (गुरु-शिष्य) की साथ रक्षा करें"},{"word":"सह नौ भुनक्तु","meaningHindi":"हम दोनों का साथ पालन करें"},{"word":"सह वीर्यं करवावहै","meaningHindi":"हम साथ मिलकर उत्साहपूर्वक प्रयास करें"},{"word":"तेजस्वि नावधीतमस्तु","meaningHindi":"हमारा अध्ययन तेजस्वी व सार्थक हो"},{"word":"मा विद्विषावहै","meaningHindi":"हम परस्पर द्वेष न करें"}]'::jsonb, 'कृष्ण यजुर्वेद से संबद्ध तैत्तिरीय व कठोपनिषद का यह शांति पाठ अध्ययन, स्वाध्याय और गुरुवार बृहस्पति/गुरु स्मरण में अत्यंत उपयोगी है।', 'स्वाध्याय, वेदाध्ययन और गुरुवार प्रार्थना में उच्चारित।', NULL, 'other_vedic', 11, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'कृष्ण यजुर्वेद — तैत्तिरीय एवं कठ उपनिषद', 'Upanishadic', 'तैत्तिरीय उपनिषद (2.2.2) एवं कठ उपनिषद शांति पाठ', NULL, 'VERIFIED', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'brihaspati'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;

INSERT INTO public.mantras (slug, deity_id, title, title_english, sanskrit_text, hindi_pronunciation, hindi_meaning, word_by_word_meaning, detailed_explanation, traditional_context, audio_url, category, recommended_repetitions, repetition_guidance_note, source_title, source_type, source_reference, tradition_notes, verification_status, publication_status)
SELECT 'shani-vedic-stuti', d.id, 'शनि देव शांति मंत्र', 'Shani Dev Shanti Mantra', 'ॐ शं शनैश्चराय नमः॥', 'ओम् शं शनैश्चराय नमः।', 'न्याय, धैर्य और अनुशासन के प्रतीक श्री शनैश्चर देव को मेरा प्रणाम है।', '[{"word":"ॐ","meaningHindi":"प्रणव"},{"word":"शं","meaningHindi":"शांति एवं शनि-बीज भाव"},{"word":"शनैश्चराय","meaningHindi":"श्री शनैश्चर देव को"},{"word":"नमः","meaningHindi":"नमस्कार"}]'::jsonb, 'शनिवार के दिन जीवन में संतुलन, परिश्रम और विनम्रता की प्रार्थना के साथ इस लघु मंत्र का जप प्रचलित है।', 'शनिवार नवग्रह उपासना में प्रचलित।', NULL, 'other_vedic', 51, 'परंपरागत अभ्यास के अनुसार 11, 21, 51 या 108 बार जप किया जाता है; यह केवल प्रचलित मार्गदर्शन है, कोई अनिवार्य नियम नहीं।', 'पारंपरिक नवग्रह उपासना संग्रह', 'Traditional', 'पारंपरिक नवग्रह शांति मंत्र संग्रह (प्राथमिक ग्रंथ उद्धरण समीक्षाधीन)', NULL, 'NEEDS_REVIEW', 'PUBLISHED'
FROM public.deities d WHERE d.slug = 'shani'
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  sanskrit_text = EXCLUDED.sanskrit_text,
  hindi_pronunciation = EXCLUDED.hindi_pronunciation,
  hindi_meaning = EXCLUDED.hindi_meaning,
  word_by_word_meaning = EXCLUDED.word_by_word_meaning,
  verification_status = EXCLUDED.verification_status,
  publication_status = EXCLUDED.publication_status;