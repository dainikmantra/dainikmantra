import { Link } from 'react-router-dom';
import { useTranslation } from '../i18n';

interface InfoPageProps {
  page: 'about' | 'contact' | 'privacy' | 'terms';
}

export function InfoPage({ page }: InfoPageProps) {
  const { language, t } = useTranslation();
  const isEn = language === 'en';

  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 820 }}>
        <article className="card">
          {page === 'about' && (
            <>
              <span className="badge">{t('footerInfoAbout')}</span>
              <h1 className="section-title" style={{ marginTop: 10 }}>
                {isEn
                  ? `${t('brandName')} — ${t('brandTaglineEnglish')}`
                  : `${t('brandName')} (${t('brandHindiName')}) — ${t('brandTagline')}`}
              </h1>
              <p className="font-hindi">
                {isEn
                  ? 'DainikMantra is a peaceful, authentic Hindu spiritual platform crafted to remain clear and approachable for elders, families, and beginners alike.'
                  : 'DainikMantra एक सरल, शांत और प्रामाणिक हिंदू आध्यात्मिक मंच है, जिसे विशेष रूप से सभी आयु वर्ग — विशेषकर वरिष्ठ नागरिकों और शुरुआती साधकों — के लिए सहज बनाया गया है।'}
              </p>
              <p className="font-hindi">
                {isEn
                  ? 'It brings together verified scripture-grounded Sanskrit mantras, clear pronunciation and meanings, simple weekday pooja guidance, an interactive Jaap counter, and traditional daily rashifal.'
                  : 'यहाँ केवल प्रमाणित शास्त्र-आधारित संस्कृत मंत्र, स्पष्ट हिंदी उच्चारण व अर्थ, वार-आधारित सरल पूजा मार्गदर्शन, जप काउंटर और दैनिक राशिफल प्रदान किया जाता है।'}
              </p>
            </>
          )}

          {page === 'contact' && (
            <>
              <span className="badge">{t('footerInfoContact')}</span>
              <h1 className="section-title" style={{ marginTop: 10 }}>
                {t('footerInfoContact')}
              </h1>
              <p className="font-hindi">
                {isEn
                  ? 'For mantra text corrections, audio submissions, or technical support, please contact our support address (to be updated prior to public launch):'
                  : 'मंत्र पाठ सुधार, ऑडियो योगदान, या तकनीकी सहायता के लिए कृपया हमारे आधिकारिक सहायता ईमेल पर संपर्क करें (लॉन्च से पूर्व अद्यतन किया जाएगा):'}
              </p>
              <div className="notice-box">
                <strong>{isEn ? 'Support Email Placeholder:' : 'सहायता ईमेल:'}</strong>{' '}
                support@dainikmantra.example
              </div>
            </>
          )}

          {page === 'privacy' && (
            <>
              <span className="badge">Legal Placeholder — Review Before Launch</span>
              <h1 className="section-title" style={{ marginTop: 10 }}>
                {t('footerInfoPrivacy')}
              </h1>
              <p className="font-hindi">
                {isEn
                  ? 'DainikMantra respects your privacy. Public pooja guides, the mantra library, and rashifal can be browsed without signing in.'
                  : 'DainikMantra आपकी गोपनीयता का सम्मान करता है। सार्वजनिक पूजा विधि, मंत्र संग्रह और राशिफल बिना लॉगिन के देखे जा सकते हैं।'}
              </p>
              <p className="font-hindi">
                {isEn
                  ? 'When you create an account, your Jaap history, favourite mantras, and preferences are isolated to your account via Supabase Row Level Security (RLS). This notice is a preliminary placeholder pending legal review before production launch.'
                  : 'खाता बनाने पर आपका जप इतिहास, पसंदीदा मंत्र और प्राथमिकताएँ सुरक्षित डेटाबेस (Row Level Security) के अंतर्गत केवल आपके खाते तक सीमित रहेंगी। आप कभी भी अपना खाता हटा सकेंगे। यह दस्तावेज़ प्रारंभिक प्लेसहोल्डर है और उत्पादन लॉन्च से पहले विधिक समीक्षा के अधीन है।'}
              </p>
            </>
          )}

          {page === 'terms' && (
            <>
              <span className="badge">Legal Placeholder — Review Before Launch</span>
              <h1 className="section-title" style={{ marginTop: 10 }}>
                {t('footerInfoTerms')}
              </h1>
              <p className="font-hindi">
                {isEn
                  ? 'Pooja guides and daily rashifal on DainikMantra are shared for traditional cultural and spiritual study. Ritual customs vary by region, family, and sampradaya. Daily rashifal content is not scientific advice or a guaranteed prediction. This text is a preliminary placeholder.'
                  : 'DainikMantra पर उपलब्ध पूजा विधियाँ और राशिफल पारंपरिक सांस्कृतिक व आध्यात्मिक जानकारी हेतु हैं। पूजा परंपराएँ क्षेत्र, परिवार और संप्रदाय के अनुसार भिन्न हो सकती हैं। राशिफल सामग्री को वैज्ञानिक या निश्चित भविष्यवाणी न माना जाए। यह दस्तावेज़ प्रारंभिक प्लेसहोल्डर है।'}
              </p>
            </>
          )}

          <div style={{ marginTop: 22 }}>
            <Link to="/" className="btn btn-outline btn-sm">
              {t('backToHome')}
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
