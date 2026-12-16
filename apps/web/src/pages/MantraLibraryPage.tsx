import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, BookMarked, CheckCircle, Search, Sparkles } from 'lucide-react';
import {
  DEITIES,
  MANTRA_CATEGORIES,
  VERIFIED_MANTRAS,
  type MantraCategoryKey,
} from '@dainikmantra/shared';
import { DeityPortrait } from '../components/DeityPortrait';

export function MantraLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = (searchParams.get('category') as MantraCategoryKey | 'all') || 'all';
  const initialDeity = searchParams.get('deity') || 'all';

  const [selectedCategory, setSelectedCategory] = useState<MantraCategoryKey | 'all'>(initialCategory);
  const [selectedDeity, setSelectedDeity] = useState<string>(initialDeity);
  const [query, setQuery] = useState('');

  const handleCategoryChange = (cat: MantraCategoryKey | 'all') => {
    setSelectedCategory(cat);
    if (cat === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleDeityChange = (deityId: string) => {
    setSelectedDeity(deityId);
    if (deityId === 'all') {
      searchParams.delete('deity');
    } else {
      searchParams.set('deity', deityId);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredMantras = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_MANTRAS.filter((mantra) => {
      if (mantra.publicationStatus !== 'PUBLISHED') return false;
      const matchesCat = selectedCategory === 'all' || mantra.categoryKey === selectedCategory;
      const matchesDeity = selectedDeity === 'all' || mantra.deityId === selectedDeity;
      if (!matchesCat || !matchesDeity) return false;
      if (!q) return true;
      return (
        mantra.titleHindi.toLowerCase().includes(q) ||
        mantra.titleEnglish.toLowerCase().includes(q) ||
        mantra.deityHindi.toLowerCase().includes(q) ||
        mantra.deityEnglish.toLowerCase().includes(q) ||
        mantra.sanskritDevanagari.toLowerCase().includes(q) ||
        mantra.hindiMeaning.toLowerCase().includes(q) ||
        mantra.sourceReference.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory, selectedDeity]);

  const verifiedCount = VERIFIED_MANTRAS.filter((m) => m.verificationStatus === 'VERIFIED').length;

  return (
    <div className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-verified">
              <CheckCircle size={14} /> {VERIFIED_MANTRAS.length} मंत्र ({verifiedCount} VERIFIED)
            </span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              संस्कृत मंत्र संग्रह (Mantra Library)
            </h1>
            <p className="section-subtitle">
              13 श्रेणियाँ — शुद्ध देवनागरी पाठ, हिंदी उच्चारण, शब्दार्थ, अर्थ और पारदर्शी स्रोत स्थिति सहित
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="card" style={{ marginBottom: 26, padding: 22 }}>
          <div className="grid-2" style={{ gap: 12, marginBottom: 16 }}>
            <div style={{ position: 'relative' }}>
              <Search
                size={20}
                style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)',
                }}
              />
              <input
                type="search"
                className="input-field"
                style={{ paddingLeft: 44 }}
                placeholder="मंत्र, देवता, स्रोत या संस्कृत/हिंदी शब्द खोजें..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search Sanskrit mantras"
              />
            </div>

            <div>
              <select
                className="select-field"
                value={selectedDeity}
                onChange={(e) => handleDeityChange(e.target.value)}
                aria-label="Filter mantras by deity"
              >
                <option value="all">सभी देवी-देवता (All Deities)</option>
                {DEITIES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nameHindi} ({d.nameEnglish})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`btn btn-sm ${selectedCategory === 'all' ? 'btn-secondary' : 'btn-soft'}`}
            >
              सभी श्रेणियाँ ({VERIFIED_MANTRAS.length})
            </button>
            {MANTRA_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => handleCategoryChange(cat.key)}
                className={`btn btn-sm ${selectedCategory === cat.key ? 'btn-secondary' : 'btn-soft'}`}
              >
                {cat.code}. {cat.shortLabelHindi}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {filteredMantras.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <p className="font-hindi" style={{ fontSize: '1.08rem', margin: '0 0 14px' }}>
              आपके चयन या खोज के अनुसार कोई मंत्र नहीं मिला।
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setQuery('');
                handleCategoryChange('all');
                handleDeityChange('all');
              }}
            >
              सभी फ़िल्टर रीसेट करें
            </button>
          </div>
        ) : (
          <div className="grid-2" style={{ gap: 24 }}>
            {filteredMantras.map((mantra) => {
              const isVerified = mantra.verificationStatus === 'VERIFIED';
              return (
                <article
                  key={mantra.id}
                  className="card card-interactive"
                  style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 24 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <DeityPortrait deityId={mantra.deityId} theme={mantra.deityTheme} deityNameHindi={mantra.deityHindi} variant="thumb" />
                      <div>
                        <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--color-secondary)' }}>
                          {mantra.titleHindi}
                        </h2>
                        <div style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                          {mantra.deityHindi} • {mantra.sourceType}
                        </div>
                      </div>
                    </div>

                    {isVerified ? (
                      <span className="badge badge-verified" style={{ fontSize: '0.75rem', flexShrink: 0 }}>
                        <CheckCircle size={13} /> VERIFIED
                      </span>
                    ) : (
                      <span className="badge badge-soft" style={{ fontSize: '0.75rem', flexShrink: 0 }}>
                        <AlertCircle size={13} /> NEEDS_REVIEW
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      backgroundColor: '#FFF9F0',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 16,
                    }}
                  >
                    <p
                      className="font-sanskrit"
                      style={{
                        margin: 0,
                        fontSize: '1.24rem',
                        color: 'var(--color-secondary)',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {mantra.sanskritDevanagari}
                    </p>
                  </div>

                  <div className="font-hindi" style={{ fontSize: '0.96rem' }}>
                    <strong>उच्चारण:</strong> {mantra.hindiPronunciation}
                  </div>

                  <div className="font-hindi" style={{ fontSize: '0.96rem', color: 'var(--color-text-muted)' }}>
                    <strong style={{ color: 'var(--color-text)' }}>अर्थ:</strong> {mantra.hindiMeaning}
                  </div>

                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-bg-soft)',
                      borderLeft: '3px solid var(--color-accent)',
                      fontSize: '0.86rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--color-secondary)' }}>
                      <BookMarked size={15} />
                      स्रोत: {mantra.sourceReference}
                    </div>
                    <div style={{ color: 'var(--color-text-muted)', marginTop: 2 }}>
                      {mantra.verificationNoteHindi}
                    </div>
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: 4, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <Link to={`/mantras/${mantra.slug}`} className="btn btn-outline btn-sm">
                      Read More (शब्दार्थ व संदर्भ)
                    </Link>
                    <Link to={`/jaap/${mantra.slug}`} className="btn btn-primary btn-sm">
                      <Sparkles size={16} />
                      Start Jaap
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
