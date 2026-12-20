import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  getDeityName,
  getMantraCategoryTitle,
  getMantraDeityName,
  getMantraMeaning,
  getMantraSourceReference,
  getMantraTitle,
  MANTRA_CATEGORIES,
  type MantraCategoryKey,
} from '@dainikmantra/shared';
import { DeityPortraitView } from '../../src/components/DeityPortraitView';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useTranslation } from '../../src/i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

const PAGE_SIZE = 8;

export default function MantraLibraryScreen() {
  const router = useRouter();
  const { language, t } = useTranslation();
  const params = useLocalSearchParams<{ category?: string; deity?: string }>();
  const { deities, mantras } = useDevotionalContent();

  const [selectedCategory, setSelectedCategory] = useState<MantraCategoryKey | 'all'>(
    (params.category as MantraCategoryKey) || 'all'
  );
  const [selectedDeity, setSelectedDeity] = useState<string>(params.deity || 'all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mantras.filter((m) => {
      if (m.publicationStatus !== 'PUBLISHED') return false;
      if (selectedCategory !== 'all' && m.categoryKey !== selectedCategory) return false;
      if (selectedDeity !== 'all' && m.deityId !== selectedDeity) return false;
      if (!q) return true;
      return (
        m.titleHindi.toLowerCase().includes(q) ||
        m.titleEnglish.toLowerCase().includes(q) ||
        m.deityHindi.toLowerCase().includes(q) ||
        m.sanskritDevanagari.toLowerCase().includes(q) ||
        m.hindiMeaning.toLowerCase().includes(q) ||
        m.sourceReference.toLowerCase().includes(q)
      );
    });
  }, [mantras, query, selectedCategory, selectedDeity]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <LockedFeatureWrapper
      variant="screen"
      titleHindi={t('lockMantrasTitle')}
      descriptionHindi={t('lockMantrasDesc')}
    >
      <ScrollView
        style={COMMON_STYLES.screen}
        contentContainerStyle={COMMON_STYLES.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
      <View style={COMMON_STYLES.card}>
        <TextInput
          style={COMMON_STYLES.input}
          placeholder={t('mantraSearchPlaceholder')}
          value={query}
          onChangeText={(txt) => {
            setQuery(txt);
            setPage(1);
          }}
        />

        <Text style={styles.filterLabel}>{t('mantraFilterByDeity')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
          <Pressable
            onPress={() => {
              setSelectedDeity('all');
              setPage(1);
            }}
            style={[styles.pill, selectedDeity === 'all' && styles.pillActive]}
          >
            <Text style={[styles.pillText, selectedDeity === 'all' && { color: '#FFFFFF' }]}>
              {t('mantraAllDeities')}
            </Text>
          </Pressable>
          {deities.map((d) => (
            <Pressable
              key={d.id}
              onPress={() => {
                setSelectedDeity(d.id);
                setPage(1);
              }}
              style={[styles.pill, selectedDeity === d.id && styles.pillActive]}
            >
              <Text style={[styles.pillText, selectedDeity === d.id && { color: '#FFFFFF' }]}>
                {getDeityName(d, language)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.filterLabel}>{t('mantraFilterByCategory')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
          <Pressable
            onPress={() => {
              setSelectedCategory('all');
              setPage(1);
            }}
            style={[styles.pill, selectedCategory === 'all' && styles.pillActive]}
          >
            <Text style={[styles.pillText, selectedCategory === 'all' && { color: '#FFFFFF' }]}>
              {t('mantraAllCategories')} ({mantras.length})
            </Text>
          </Pressable>
          {MANTRA_CATEGORIES.map((cat) => (
            <Pressable
              key={cat.key}
              onPress={() => {
                setSelectedCategory(cat.key);
                setPage(1);
              }}
              style={[styles.pill, selectedCategory === cat.key && styles.pillActive]}
            >
              <Text style={[styles.pillText, selectedCategory === cat.key && { color: '#FFFFFF' }]}>
                {getMantraCategoryTitle(cat, language)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {pageItems.length === 0 ? (
        <View style={[COMMON_STYLES.card, { alignItems: 'center', padding: 26, gap: 12 }]}>
          <Text style={COMMON_STYLES.bodyText}>{t('mantraEmptyState')}</Text>
          <Pressable
            onPress={() => {
              setQuery('');
              setSelectedCategory('all');
              setSelectedDeity('all');
              setPage(1);
            }}
            style={COMMON_STYLES.outlineBtn}
          >
            <Text style={COMMON_STYLES.outlineBtnText}>{t('jaapReset')}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          {pageItems.map((m) => (
            <View key={m.id} style={COMMON_STYLES.card}>
              <View style={styles.cardHeader}>
                <View style={styles.deityRow}>
                  <View style={{ width: 52 }}>
                    <DeityPortraitView
                      deityId={m.deityId}
                      theme={m.deityTheme}
                      deityNameHindi={getMantraDeityName(m, language)}
                      height={64}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{getMantraTitle(m, language)}</Text>
                    <Text style={COMMON_STYLES.mutedText}>
                      {getMantraDeityName(m, language)} • {m.sourceType}
                    </Text>
                  </View>
                </View>
                <View style={[styles.vBadge, m.verificationStatus === 'VERIFIED' ? styles.vOk : styles.vReview]}>
                  <Text style={styles.vText}>
                    {m.verificationStatus === 'VERIFIED' ? t('verifiedBadge') : t('needsReviewBadge')}
                  </Text>
                </View>
              </View>

              <View style={[COMMON_STYLES.sanskritBox, { marginTop: 12 }]}>
                <Text style={[COMMON_STYLES.sanskritText, { fontSize: 18 }]}>
                  {m.sanskritDevanagari}
                </Text>
              </View>

              <Text style={[COMMON_STYLES.bodyText, { marginTop: 10 }]}>
                <Text style={{ fontWeight: '700' }}>{t('homePronunciationLabel')}: </Text>
                {m.hindiPronunciation}
              </Text>
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
                <Text style={{ fontWeight: '700', color: COLORS.text }}>{t('homeMeaningLabel')}: </Text>
                {getMantraMeaning(m, language)}
              </Text>

              <Text style={[COMMON_STYLES.mutedText, { marginTop: 8, fontSize: 12 }]}>
                {t('sourceLabel')}: {getMantraSourceReference(m, language)}
              </Text>

              <View style={[styles.rowGap, { marginTop: 12 }]}>
                <Pressable
                  onPress={() => router.push(`/mantras/${m.slug}`)}
                  style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}
                >
                  <Text style={COMMON_STYLES.outlineBtnText}>{t('mantraFullDetailsBtn')}</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push({ pathname: '/(tabs)/jaap', params: { slug: m.slug } })}
                  style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}
                >
                  <Ionicons name="sparkles" size={16} color="#FFFFFF" />
                  <Text style={COMMON_STYLES.primaryBtnText}>{t('homeStartJaapBtn')}</Text>
                </Pressable>
              </View>
            </View>
          ))}

          {totalPages > 1 && (
            <View style={styles.pager}>
              <Pressable
                onPress={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                style={[COMMON_STYLES.outlineBtn, safePage <= 1 && { opacity: 0.45 }]}
              >
                <Text style={COMMON_STYLES.outlineBtnText}>{t('previous')}</Text>
              </Pressable>
              <Text style={COMMON_STYLES.mutedText}>
                {t('pageOf', { page: safePage, total: totalPages })}
              </Text>
              <Pressable
                onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                style={[COMMON_STYLES.outlineBtn, safePage >= totalPages && { opacity: 0.45 }]}
              >
                <Text style={COMMON_STYLES.outlineBtnText}>{t('next')}</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
      </ScrollView>
    </LockedFeatureWrapper>
  );
}

const styles = StyleSheet.create({
  filterLabel: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  pillsRow: {
    gap: 8,
    paddingTop: 6,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  pillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  deityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  vBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  vOk: {
    backgroundColor: '#E8F5E9',
  },
  vReview: {
    backgroundColor: COLORS.accentSoft,
  },
  vText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  rowGap: {
    flexDirection: 'row',
    gap: 10,
  },
  pager: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
});
