import { Link } from 'react-router-dom';
import { BRAND } from '@dainikmantra/shared';

interface InfoPageProps {
  page: 'about' | 'contact' | 'privacy' | 'terms';
}

export function InfoPage({ page }: InfoPageProps) {
  return (
    <div className="page-section">
      <div className="container" style={{ maxWidth: 820 }}>
        <article className="card">
          {page === 'about' && (
            <>
              <span className="badge">हमारे बारे में</span>
              <h1 className="section-title" style={{ marginTop: 10 }}>
                {BRAND.name} ({BRAND.hindiName}) — {BRAND.tagline}
              </h1>
              <p className="font-hindi">
                DainikMantra एक सरल, शांत और प्रामाणिक हिंदू आध्यात्मिक मंच है, जिसे विशेष रूप से सभी आयु वर्ग — विशेषकर वरिष्ठ नागरिकों और शुरुआती साधकों — के लिए सहज बनाया गया है।
              </p>
              <p className="font-hindi">
                यहाँ केवल प्रमाणित शास्त्र-आधारित संस्कृत मंत्र, स्पष्ट हिंदी उच्चारण व अर्थ, वार-आधारित सरल पूजा मार्गदर्शन, जप काउंटर और दैनिक राशिफल प्रदान किया जाता है।
              </p>
            </>
          )}

          {page === 'contact' && (
            <>
              <span className="badge">संपर्क</span>
              <h1 className="section-title" style={{ marginTop: 10 }}>
                Contact DainikMantra
              </h1>
              <p className="font-hindi">
                मंत्र पाठ सुधार, ऑडियो योगदान, या तकनीकी सहायता के लिए कृपया हमारे आधिकारिक सहायता ईमेल पर संपर्क करें (लॉन्च से पूर्व अद्यतन किया जाएगा):
              </p>
              <div className="notice-box">
                <strong>Support Email Placeholder:</strong> support@dainikmantra.example
              </div>
            </>
          )}

          {page === 'privacy' && (
            <>
              <span className="badge">Legal Placeholder — Review Before Launch</span>
              <h1 className="section-title" style={{ marginTop: 10 }}>
                Privacy Policy (गोपनीयता नीति)
              </h1>
              <p className="font-hindi">
                DainikMantra आपकी गोपनीयता का सम्मान करता है। सार्वजनिक पूजा विधि, मंत्र संग्रह और राशिफल बिना लॉगिन के देखे जा सकते हैं।
              </p>
              <p className="font-hindi">
                खाता बनाने पर आपका जप इतिहास, पसंदीदा मंत्र और प्राथमिकताएँ सुरक्षित डेटाबेस (Row Level Security) के अंतर्गत केवल आपके खाते तक सीमित रहेंगी। आप कभी भी अपना खाता हटा सकेंगे। यह दस्तावेज़ प्रारंभिक प्लेसहोल्डर है और उत्पादन लॉन्च से पहले विधिक समीक्षा के अधीन है।
              </p>
            </>
          )}

          {page === 'terms' && (
            <>
              <span className="badge">Legal Placeholder — Review Before Launch</span>
              <h1 className="section-title" style={{ marginTop: 10 }}>
                Terms &amp; Conditions (नियम एवं शर्तें)
              </h1>
              <p className="font-hindi">
                DainikMantra पर उपलब्ध पूजा विधियाँ और राशिफल पारंपरिक सांस्कृतिक व आध्यात्मिक जानकारी हेतु हैं। पूजा परंपराएँ क्षेत्र, परिवार और संप्रदाय के अनुसार भिन्न हो सकती हैं। राशिफल सामग्री को वैज्ञानिक या निश्चित भविष्यवाणी न माना जाए। यह दस्तावेज़ प्रारंभिक प्लेसहोल्डर है।
              </p>
            </>
          )}

          <div style={{ marginTop: 22 }}>
            <Link to="/" className="btn btn-outline btn-sm">
              मुखपृष्ठ (Home) पर लौटें
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
