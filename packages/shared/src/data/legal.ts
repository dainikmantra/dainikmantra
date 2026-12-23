import type { AppLanguage } from '../i18n/types';

/** Public support address shown on the contact, privacy, terms and account-deletion pages. */
export const SUPPORT_EMAIL: string = 'dainikmantra.user@gmail.com';

/** Set to true only after the owner (and ideally a lawyer) has reviewed the text below. */
export const LEGAL_TEXT_REVIEWED: boolean = true;

const LEGAL_UPDATED_AT = '2026-12-23';

export const LEGAL_PAGE_KEYS = ['about', 'contact', 'privacy', 'terms', 'delete-account'] as const;
export type LegalPageKey = (typeof LEGAL_PAGE_KEYS)[number];

export interface LegalSection {
  heading?: string;
  paragraphs: string[];
}

export interface LegalPage {
  title: string;
  sections: LegalSection[];
  updatedAt?: string;
  isDraft: boolean;
  showContact: boolean;
}

export function isLegalPageKey(value: unknown): value is LegalPageKey {
  return LEGAL_PAGE_KEYS.some((key) => key === value);
}

type LegalText = Record<LegalPageKey, { title: string; sections: LegalSection[] }>;

const EN: LegalText = {
  about: {
    title: 'About DainikMantra',
    sections: [
      {
        paragraphs: [
          'DainikMantra is a calm, simple Hindu devotional platform, made to be easy for elders, families, and beginners.',
          'It brings together Sanskrit mantras with pronunciation and meaning, pooja guidance for each day of the week, a Jaap counter, and devotional audio.',
          'Each mantra shows its source and whether it has been verified or is still under review.',
        ],
      },
    ],
  },
  contact: {
    title: 'Contact Us',
    sections: [
      {
        paragraphs: [
          'Write to us about corrections to a mantra, audio contributions, privacy requests, or help with the app.',
        ],
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        paragraphs: [
          'This policy explains what DainikMantra collects on the website and in the Android app, and why. You can read mantras, follow pooja guides, and use the Jaap counter without an account.',
        ],
      },
      {
        heading: 'What we collect',
        paragraphs: [
          'Without an account: your favourites, Jaap progress, language, and settings are stored only on your device or in your browser.',
          'With an account: we store your name, your email address (website) or mobile number (Android app), Jaap history, favourite mantras, language, and reminder settings.',
          'We do not collect your location, contacts, or photos, and we do not take payments at present.',
        ],
      },
      {
        heading: 'How we use it',
        paragraphs: [
          'We use this information to sign you in, keep your progress in sync between devices, and show reminders you turn on. We do not sell it or use it for advertising.',
        ],
      },
      {
        heading: 'Service providers',
        paragraphs: [
          'Accounts and synced data are stored with Supabase, our database and sign-in provider. Your mobile number is shared with an SMS provider only to deliver your sign-in code.',
          'The website loads fonts from Google Fonts, so Google receives your IP address when a page loads. Our hosting providers may keep standard technical logs.',
        ],
      },
      {
        heading: 'Security',
        paragraphs: [
          'Database rules allow each signed-in person to read and change only their own records. No online service can promise complete security.',
        ],
      },
      {
        heading: 'Your choices',
        paragraphs: [
          'You can edit your name and preferences in your profile, turn reminders off in Settings, and delete your account in Settings at any time. We keep your account data until you delete it.',
          'Deleting your account removes your profile, Jaap history, favourites, and preferences from our live database. Copies in backups are removed when those backups expire.',
        ],
      },
      {
        heading: 'Children',
        paragraphs: [
          'If you are under 18, please create an account only with the permission of a parent or guardian.',
        ],
      },
      {
        heading: 'Changes and contact',
        paragraphs: [
          'If this policy changes, we will update the date above. For questions or requests about your data, write to us:',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      { paragraphs: ['By using DainikMantra you agree to these terms.'] },
      {
        heading: 'About the content',
        paragraphs: [
          'Mantras, pooja guides, and festival notes are shared for devotional and cultural learning. Customs differ between regions, families, and sampradayas. Where they differ, follow your own tradition or your priest.',
          'Some entries are marked as needing review. The content is not medical, legal, or financial advice, and we do not promise any particular result from a practice.',
        ],
      },
      {
        heading: 'Images and audio',
        paragraphs: [
          'The deity portraits are AI-generated devotional artwork, not photographs. Please do not republish the images or audio commercially without permission.',
        ],
      },
      {
        heading: 'Your account',
        paragraphs: [
          'Give accurate details, keep your sign-in codes and password private, and do not misuse the service or try to reach other people’s data. We may suspend accounts that do.',
        ],
      },
      {
        heading: 'Price',
        paragraphs: [
          'DainikMantra is currently free. If we offer paid features later, we will show the price and terms before you choose to pay.',
        ],
      },
      {
        heading: 'Availability and law',
        paragraphs: [
          'We may change or pause parts of the service, and we provide it as it is, to the extent the law allows. These terms are governed by the laws of India.',
        ],
      },
      { heading: 'Contact', paragraphs: ['Questions about these terms can be sent to:'] },
    ],
  },
  'delete-account': {
    title: 'Delete Your Account',
    sections: [
      {
        paragraphs: [
          'You can delete your DainikMantra account yourself. Deletion is permanent and cannot be undone.',
        ],
      },
      {
        heading: 'In the Android app',
        paragraphs: ['Sign in, open Settings, choose Delete My Account, and confirm.'],
      },
      {
        heading: 'On the website',
        paragraphs: ['Sign in, open Settings, choose Delete My Account, and confirm.'],
      },
      {
        heading: 'What is deleted',
        paragraphs: [
          'Your sign-in details, profile, Jaap history, favourite mantras, and preferences are deleted.',
        ],
      },
      {
        heading: 'If you cannot sign in',
        paragraphs: ['Write to us from your registered email, or include your registered mobile number:'],
      },
    ],
  },
};

const HI: LegalText = {
  about: {
    title: 'DainikMantra के बारे में',
    sections: [
      {
        paragraphs: [
          'DainikMantra एक सरल और शांत हिंदू भक्ति मंच है, जिसे वरिष्ठ नागरिकों, परिवारों और नए साधकों के लिए सहज बनाया गया है।',
          'यहाँ उच्चारण और अर्थ सहित संस्कृत मंत्र, हर वार की पूजा विधि, जप काउंटर और भक्ति ऑडियो एक साथ मिलते हैं।',
          'हर मंत्र के साथ उसका स्रोत दिखाया जाता है, और यह भी कि वह सत्यापित है या अभी समीक्षा में है।',
        ],
      },
    ],
  },
  contact: {
    title: 'संपर्क करें',
    sections: [
      {
        paragraphs: [
          'मंत्र पाठ में सुधार, ऑडियो योगदान, गोपनीयता से जुड़े अनुरोध या ऐप में सहायता के लिए हमें लिखें।',
        ],
      },
    ],
  },
  privacy: {
    title: 'गोपनीयता नीति',
    sections: [
      {
        paragraphs: [
          'यह नीति बताती है कि DainikMantra की वेबसाइट और Android ऐप कौन सी जानकारी लेते हैं और क्यों। आप बिना खाता बनाए मंत्र पढ़ सकते हैं, पूजा विधि देख सकते हैं और जप काउंटर का उपयोग कर सकते हैं।',
        ],
      },
      {
        heading: 'हम कौन सी जानकारी लेते हैं',
        paragraphs: [
          'बिना खाते के: आपके पसंदीदा मंत्र, जप प्रगति, भाषा और सेटिंग्स केवल आपके डिवाइस या ब्राउज़र में रहती हैं।',
          'खाते के साथ: हम आपका नाम, ईमेल पता (वेबसाइट) या मोबाइल नंबर (Android ऐप), जप इतिहास, पसंदीदा मंत्र, भाषा और रिमाइंडर सेटिंग्स सहेजते हैं।',
          'हम आपका स्थान, संपर्क सूची या फ़ोटो नहीं लेते, और अभी कोई भुगतान भी नहीं लेते।',
        ],
      },
      {
        heading: 'हम इसका उपयोग कैसे करते हैं',
        paragraphs: [
          'इस जानकारी से हम आपको लॉगिन कराते हैं, आपकी प्रगति अलग-अलग डिवाइस पर एक जैसी रखते हैं और आपके चालू किए रिमाइंडर दिखाते हैं। हम इसे बेचते नहीं हैं और विज्ञापन के लिए उपयोग नहीं करते।',
        ],
      },
      {
        heading: 'सेवा प्रदाता',
        paragraphs: [
          'खाते और सिंक किया गया डेटा हमारे डेटाबेस और लॉगिन प्रदाता Supabase के पास रहता है। आपका मोबाइल नंबर SMS प्रदाता को केवल लॉगिन कोड भेजने के लिए दिया जाता है।',
          'वेबसाइट Google Fonts से फ़ॉन्ट लोड करती है, इसलिए पेज खुलने पर Google को आपका IP पता मिलता है। हमारे होस्टिंग प्रदाता सामान्य तकनीकी लॉग रख सकते हैं।',
        ],
      },
      {
        heading: 'सुरक्षा',
        paragraphs: [
          'डेटाबेस के नियम हर लॉगिन किए व्यक्ति को केवल अपना डेटा देखने और बदलने देते हैं। कोई भी ऑनलाइन सेवा पूर्ण सुरक्षा का वादा नहीं कर सकती।',
        ],
      },
      {
        heading: 'आपके विकल्प',
        paragraphs: [
          'आप प्रोफ़ाइल में अपना नाम और प्राथमिकताएँ बदल सकते हैं, सेटिंग्स में रिमाइंडर बंद कर सकते हैं और कभी भी अपना खाता हटा सकते हैं। खाता हटाने तक हम आपका खाता डेटा रखते हैं।',
          'खाता हटाने पर आपकी प्रोफ़ाइल, जप इतिहास, पसंदीदा मंत्र और प्राथमिकताएँ हमारे सक्रिय डेटाबेस से हट जाती हैं। बैकअप की प्रतियाँ उन बैकअप की अवधि समाप्त होने पर हटती हैं।',
        ],
      },
      {
        heading: 'बच्चे',
        paragraphs: [
          'यदि आपकी आयु 18 वर्ष से कम है, तो कृपया माता-पिता या अभिभावक की अनुमति से ही खाता बनाएँ।',
        ],
      },
      {
        heading: 'बदलाव और संपर्क',
        paragraphs: [
          'नीति बदलने पर हम ऊपर दी गई तारीख बदल देंगे। अपने डेटा से जुड़े प्रश्न या अनुरोध के लिए हमें लिखें:',
        ],
      },
    ],
  },
  terms: {
    title: 'नियम एवं शर्तें',
    sections: [
      { paragraphs: ['DainikMantra का उपयोग करके आप इन शर्तों से सहमत होते हैं।'] },
      {
        heading: 'सामग्री के बारे में',
        paragraphs: [
          'मंत्र, पूजा विधि और पर्व की जानकारी भक्ति और सांस्कृतिक अध्ययन के लिए दी गई है। परंपराएँ क्षेत्र, परिवार और संप्रदाय के अनुसार अलग हो सकती हैं। अंतर होने पर अपनी परंपरा या अपने पुरोहित का अनुसरण करें।',
          'कुछ सामग्री पर समीक्षा आवश्यक लिखा है। यह सामग्री चिकित्सा, कानूनी या वित्तीय सलाह नहीं है, और हम किसी साधना से निश्चित फल का वादा नहीं करते।',
        ],
      },
      {
        heading: 'चित्र और ऑडियो',
        paragraphs: [
          'देवी-देवताओं के चित्र AI से बनी भक्ति कलाकृतियाँ हैं, वास्तविक छायाचित्र नहीं। कृपया बिना अनुमति चित्रों या ऑडियो का व्यावसायिक उपयोग न करें।',
        ],
      },
      {
        heading: 'आपका खाता',
        paragraphs: [
          'सही जानकारी दें, अपना लॉगिन कोड और पासवर्ड किसी को न बताएँ, और सेवा का दुरुपयोग या दूसरों का डेटा पाने का प्रयास न करें। ऐसा करने पर हम खाता रोक सकते हैं।',
        ],
      },
      {
        heading: 'शुल्क',
        paragraphs: [
          'DainikMantra अभी निःशुल्क है। आगे कोई सशुल्क सुविधा आने पर भुगतान से पहले उसका मूल्य और शर्तें दिखाई जाएँगी।',
        ],
      },
      {
        heading: 'उपलब्धता और कानून',
        paragraphs: [
          'हम सेवा के कुछ भाग बदल या रोक सकते हैं। कानून की सीमा में यह सेवा जैसी है वैसी ही दी जाती है। इन शर्तों पर भारत के कानून लागू होते हैं।',
        ],
      },
      { heading: 'संपर्क', paragraphs: ['इन शर्तों से जुड़े प्रश्न यहाँ भेजें:'] },
    ],
  },
  'delete-account': {
    title: 'अपना खाता हटाएँ',
    sections: [
      {
        paragraphs: [
          'आप अपना DainikMantra खाता स्वयं हटा सकते हैं। यह स्थायी है और इसे वापस नहीं लाया जा सकता।',
        ],
      },
      {
        heading: 'Android ऐप में',
        paragraphs: ['लॉगिन करें, सेटिंग्स खोलें, "मेरा खाता हटाएँ" चुनें और पुष्टि करें।'],
      },
      {
        heading: 'वेबसाइट पर',
        paragraphs: ['लॉगिन करें, सेटिंग्स खोलें, "मेरा खाता हटाएँ" चुनें और पुष्टि करें।'],
      },
      {
        heading: 'क्या हटाया जाता है',
        paragraphs: ['आपका लॉगिन विवरण, प्रोफ़ाइल, जप इतिहास, पसंदीदा मंत्र और प्राथमिकताएँ हटा दी जाती हैं।'],
      },
      {
        heading: 'यदि आप लॉगिन नहीं कर पा रहे',
        paragraphs: ['अपने पंजीकृत ईमेल से लिखें, या अपना पंजीकृत मोबाइल नंबर बताएँ:'],
      },
    ],
  },
};

export function getLegalPage(page: LegalPageKey, language: AppLanguage): LegalPage {
  const content = (language === 'en' ? EN : HI)[page];
  const isLegalText = page === 'privacy' || page === 'terms';
  return {
    ...content,
    updatedAt: isLegalText ? LEGAL_UPDATED_AT : undefined,
    isDraft: isLegalText && !LEGAL_TEXT_REVIEWED,
    showContact: page !== 'about',
  };
}
