import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, BookMarked, CheckCircle, Search, Sparkles } from 'lucide-react';
import {
  getDeityName,
  getMantraCategoryTitle,
  getMantraDeityName,
  getMantraMeaning,
  getMantraSourceReference,
  getMantraTitle,
  MANTRA_CATEGORIES,
  type Mantra,
  type MantraCategoryKey,
} from '@dainikmantra/shared';
import { DeityPortrait } from '../components/DeityPortrait';
import { useDevotionalContent } from '../context/ContentContext';
import { useTranslation } from '../i18n';
import { fetchMantrasPaginated } from '../services/contentService';
import { isSupabaseConfigured } from '../lib/supabase';

const MANTRAS_PAGE_SIZE = 8;

export function MantraLibraryPage() {
  const { language, t } = useTranslation();
  const { deities, mantras, deityUuidBySlug, dataSource } = useDevotionalContent();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = (searchParams.get('category') as MantraCategoryKey | 'all') || 'all';
  const initialDeity = searchParams.get('deity') || 'all';

  const [selectedCategory, setSelectedCategory] = useState<MantraCategoryKey | 'all'>(initialCategory);
  const [selectedDeity, setSelectedDeity] = useState<string>(initialDeity);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pagedResult, setPagedResult] = useState<{ items: Mantra[]; totalCount: number; loading: boolean }>({
    items: [],
    totalCount: 0,
    loading: false,
  });

  const handleCategoryChange = (cat: MantraCategoryKey | 'all') => {
    setSelectedCategory(cat);
    setPage(1);
    if (cat === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleDeityChange = (deityId: string) => {
    setSelectedDeity(deityId);
    setPage(1);
    if (deityId === 'all') {
      searchParams.delete('deity');
    } else {
      searchParams.set('deity', deityId);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredMantras = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mantras.filter((mantra) => {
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
  }, [mantras, query, selectedCategory, selectedDeity]);

  useEffect(() => {
    if (!isSupabaseConfigured || dataSource !== 'supabase') return;
    let active = true;
    const deitySlug =
      selectedDeity !== 'all' ? selectedDeity.replace(/^deity-/, '') : undefined;
    const deityUuid = deitySlug ? deityUuidBySlug[deitySlug] : undefined;

    setPagedResult((prev) => ({ ...prev, loading: true }));
    void fetchMantrasPaginated({
      page,
      pageSize: MANTRAS_PAGE_SIZE,
      category: selectedCategory,
      deityUuid,
      search: query,
    }).then((res) => {
      if (!active) return;
      if (!res.errorMessage && res.source === 'supabase') {
        setPagedResult({ items: res.items, totalCount: res.totalCount, loading: false });
      } else {
        setPagedResult((prev) => ({ ...prev, loading: false }));
      }
    });

    return () => {
      active = false;
    };
  }, [dataSource, deityUuidBySlug, page, query, selectedCategory, selectedDeity]);

  const useCloudPaging = isSupabaseConfigured && dataSource === 'supabase' && pagedResult.totalCount > 0;
  const visibleMantras = useCloudPaging
    ? pagedResult.items
    : filteredMantras.slice((page - 1) * MANTRAS_PAGE_SIZE, page * MANTRAS_PAGE_SIZE);
  const totalCount = useCloudPaging ? pagedResult.totalCount : filteredMantras.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / MANTRAS_PAGE_SIZE));

  const verifiedCount = mantras.filter((m) => m.verificationStatus === 'VERIFIED').length;

  return (
    <div className="page-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-verified">
              <CheckCircle size={14} /> {mantras.length} ({verifiedCount} {t('verifiedBadge')})
            </span>
            <h1 className="section-title" style={{ marginTop: 10 }}>
              {t('mantrasHeaderTitle')}
            </h1>
            <p className="section-subtitle">
              {t('homeMantraCategoriesTitle')}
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
                placeholder={t('mantraSearchPlaceholder')}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                aria-label={t('mantraSearchPlaceholder')}
              />
            </div>

            <div>
              <select
                className="select-field"
                value={selectedDeity}
                onChange={(e) => handleDeityChange(e.target.value)}
                aria-label={t('mantraFilterByDeity')}
              >
                <option value="all">{t('mantraAllDeities')}</option>
                {deities.map((d) => (
                  <option key={d.id} value={d.id}>
                    {getDeityName(d, language)} ({language === 'en' ? d.nameHindi : d.nameEnglish})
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
              {t('mantraAllCategories')} ({mantras.length})
            </button>
            {MANTRA_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => handleCategoryChange(cat.key)}
                className={`btn btn-sm ${selectedCategory === cat.key ? 'btn-secondary' : 'btn-soft'}`}
              >
                {cat.code}. {getMantraCategoryTitle(cat, language)}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {pagedResult.loading && visibleMantras.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <p className="font-hindi" style={{ margin: 0 }}>{t('loading')}</p>
          </div>
        ) : visibleMantras.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <p className="font-hindi" style={{ fontSize: '1.08rem', margin: '0 0 14px' }}>
              {t('mantraEmptyState')}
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
              {t('jaapReset')}
            </button>
          </div>
        ) : (
          <>
            <div className="grid-2" style={{ gap: 24 }}>
              {visibleMantras.map((mantra) => {
              const isVerified = mantra.verificationStatus === 'VERIFIED';
              return (
                <article
                  key={mantra.id}
                  className="card card-interactive"
                  style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 24 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <DeityPortrait
                        deityId={mantra.deityId}
                        theme={mantra.deityTheme}
                        deityNameHindi={getMantraDeityName(mantra, language)}
                        variant="thumb"
                      />
                      <div>
                        <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--color-secondary)' }}>
                          {getMantraTitle(mantra, language)}
                        </h2>
                        <div style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                          {getMantraDeityName(mantra, language)} • {mantra.sourceType}
                        </div>
                      </div>
                    </div>

                    {isVerified ? (
                      <span className="badge badge-verified" style={{ fontSize: '0.75rem', flexShrink: 0 }}>
                        <CheckCircle size={13} /> {t('verifiedBadge')}
                      </span>
                    ) : (
                      <span className="badge badge-soft" style={{ fontSize: '0.75rem', flexShrink: 0 }}>
                        <AlertCircle size={13} /> {t('needsReviewBadge')}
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
                    <strong>{t('homePronunciationLabel')}:</strong> {mantra.hindiPronunciation}
                  </div>

                  <div className="font-hindi" style={{ fontSize: '0.96rem', color: 'var(--color-text-muted)' }}>
                    <strong style={{ color: 'var(--color-text)' }}>{t('homeMeaningLabel')}:</strong>{' '}
                    {getMantraMeaning(mantra, language)}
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
                      {t('sourceLabel')}: {getMantraSourceReference(mantra, language)}
                    </div>
                    {language === 'hi' && (
                      <div style={{ color: 'var(--color-text-muted)', marginTop: 2 }}>
                        {mantra.verificationNoteHindi}
                      </div>
                    )}
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: 4, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <Link to={`/mantras/${mantra.slug}`} className="btn btn-outline btn-sm">
                      {t('mantraFullDetailsBtn')}
                    </Link>
                    <Link to={`/jaap/${mantra.slug}`} className="btn btn-primary btn-sm">
                      <Sparkles size={16} />
                      {t('homeStartJaapBtn')}
                    </Link>
                  </div>
                </article>
              );
            })}
            </div>

            {totalPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 14,
                  marginTop: 28,
                }}
              >
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  {t('previous')}
                </button>
                <span className="font-hindi" style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
                  {t('pageOf', { page, total: totalPages })} ({totalCount})
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  {t('next')}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
