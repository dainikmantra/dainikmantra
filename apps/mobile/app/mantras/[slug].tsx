import React from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  getDeityName,
  getMantraDeityName,
  getMantraExplanation,
  getMantraMeaning,
  getMantraRepetitionNote,
  getMantraSourceReference,
  getMantraTitle,
  getMantraTraditionContext,
} from '@dainikmantra/shared';
import { DeityPortraitView } from '../../src/components/DeityPortraitView';
import { StateNotice } from '../../src/components/StateNotice';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useMobileState } from '../../src/context/MobileStateContext';
import { useTranslation } from '../../src/i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

export default function MantraDetailsScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const router = useRouter();
  const { language, t } = useTranslation();
  const { mantras, getMantraBySlug, getDeityById, getPoojaGuideByDeityId } =
    useDevotionalContent();
  const { isFavorite, toggleFavorite } = useMobileState();

  const mantra = (slug ? getMantraBySlug(slug) : undefined) ?? mantras[0];
  if (!mantra) return null;

  const deity = getDeityById(mantra.deityId);
  const poojaGuide = getPoojaGuideByDeityId(mantra.deityId);
  const favored = isFavorite(mantra.slug);

  const handleShareMantra = () => {
    void Share.share({
      message: t('mantraShareMessage', {
        title: getMantraTitle(mantra, language),
        sanskrit: mantra.sanskritDevanagari,
        pronunciation: mantra.hindiPronunciation,
        meaning: getMantraMeaning(mantra, language),
        tagline: language === 'en' ? t('brandTaglineEnglish') : t('brandTagline'),
      }),
    }).catch(() => {});
  };

  return (
    <LockedFeatureWrapper
      variant="screen"
      titleHindi={t('lockMantrasTitle')}
      descriptionHindi={t('lockMantrasDesc')}
    >
      <ScrollView style={COMMON_STYLES.screen} contentContainerStyle={COMMON_STYLES.contentContainer}>
      <View style={COMMON_STYLES.cardHighlight}>
        <View style={styles.headerRow}>
          <View style={{ width: 76 }}>
            <DeityPortraitView
              deityId={mantra.deityId}
              theme={mantra.deityTheme}
              deityNameHindi={getMantraDeityName(mantra, language)}
              height={96}
            />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={COMMON_STYLES.badge}>
              <Text style={COMMON_STYLES.badgeText}>
                {mantra.verificationStatus === 'VERIFIED' ? t('verifiedBadge') : t('needsReviewBadge')} • {mantra.sourceType}
              </Text>
            </View>
            <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 4 }]}>
              {getMantraTitle(mantra, language)}
            </Text>
            <Text style={COMMON_STYLES.mutedText}>
              {getMantraDeityName(mantra, language)} ({language === 'en' ? mantra.titleHindi : mantra.titleEnglish})
            </Text>
          </View>
        </View>

        <View style={[COMMON_STYLES.sanskritBox, { marginTop: 16 }]}>
          <Text style={COMMON_STYLES.sanskritText}>{mantra.sanskritDevanagari}</Text>
        </View>

        <Text style={[COMMON_STYLES.bodyText, { marginTop: 14 }]}>
          <Text style={{ fontWeight: '700' }}>{t('homePronunciationLabel')}: </Text>
          {mantra.hindiPronunciation}
        </Text>

        <Text style={[COMMON_STYLES.bodyText, { marginTop: 10 }]}>
          <Text style={{ fontWeight: '700' }}>{t('homeMeaningLabel')}: </Text>
          {getMantraMeaning(mantra, language)}
        </Text>
      </View>

      {mantra.wordByWordMeaningHindi.length > 0 && (
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>{t('mantraWordByWordTitle')}</Text>
          <View style={{ marginTop: 10, gap: 8 }}>
            {mantra.wordByWordMeaningHindi.map((wm, idx) => (
              <View key={idx} style={styles.wordRow}>
                <Text style={styles.wordKey}>{wm.word}</Text>
                <Text style={COMMON_STYLES.bodyText}>{wm.meaningHindi}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={COMMON_STYLES.card}>
        <Text style={COMMON_STYLES.sectionTitle}>{t('mantraDetailedExplanationTitle')}</Text>
        <Text style={[COMMON_STYLES.bodyText, { marginTop: 8 }]}>
          {getMantraExplanation(mantra, language)}
        </Text>
        <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
          <Text style={{ fontWeight: '700', color: COLORS.text }}>{t('traditionalContextLabel')}: </Text>
          {getMantraTraditionContext(mantra, language)}
        </Text>
        <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
          <Text style={{ fontWeight: '700', color: COLORS.text }}>{t('sourceLabel')}: </Text>
          {getMantraSourceReference(mantra, language)}
        </Text>
        {mantra.traditionNotesHindi && language === 'hi' && (
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
            {mantra.traditionNotesHindi}
          </Text>
        )}
        <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
          ({mantra.suggestedCount}) {getMantraRepetitionNote(mantra, language)}
        </Text>
      </View>

      <StateNotice
        variant="info"
        message={
          mantra.audioUrl
            ? `${t('mantraAudioLabel')} ${getMantraTitle(mantra, language)}`
            : `${t('mantraAudioLabel')} ${t('mantraAudioPending')}`
        }
      />

      <View style={{ gap: 10 }}>
        <Pressable
          onPress={() => router.push({ pathname: '/(tabs)/jaap', params: { slug: mantra.slug } })}
          style={COMMON_STYLES.primaryBtn}
        >
          <Ionicons name="sparkles" size={18} color="#FFFFFF" />
          <Text style={COMMON_STYLES.primaryBtnText}>
            {t('mantraStartJaapWithCount', { count: mantra.suggestedCount })}
          </Text>
        </Pressable>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable
            onPress={() => toggleFavorite(mantra.slug)}
            style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}
          >
            <Ionicons
              name={favored ? 'heart' : 'heart-outline'}
              size={18}
              color={COLORS.secondary}
            />
            <Text style={COMMON_STYLES.outlineBtnText}>
              {favored ? t('mantraRemoveFavorite') : t('mantraAddFavorite')}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleShareMantra}
            style={[COMMON_STYLES.softBtn, { paddingHorizontal: 14 }]}
            accessibilityLabel={t('share')}
          >
            <Ionicons name="share-social-outline" size={18} color={COLORS.secondary} />
            <Text style={styles.linkText}>{t('share')}</Text>
          </Pressable>
        </View>

        {poojaGuide && deity && (
          <Pressable
            onPress={() => router.push(`/deities/${deity.slug}`)}
            style={COMMON_STYLES.softBtn}
          >
            <Text style={styles.linkText}>
              {t('mantraDeityGuideLink', { deity: getDeityName(deity, language) })}
            </Text>
          </Pressable>
        )}
      </View>
      </ScrollView>
    </LockedFeatureWrapper>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  wordRow: {
    padding: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wordKey: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
    marginBottom: 2,
  },
  linkText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
