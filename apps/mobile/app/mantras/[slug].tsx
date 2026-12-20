import React from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DeityPortraitView } from '../../src/components/DeityPortraitView';
import { StateNotice } from '../../src/components/StateNotice';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useMobileState } from '../../src/context/MobileStateContext';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

export default function MantraDetailsScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const router = useRouter();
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
      message: `${mantra.titleHindi}\n\n${mantra.sanskritDevanagari}\n\nउच्चारण: ${mantra.hindiPronunciation}\nअर्थ: ${mantra.hindiMeaning}\n\n— DainikMantra (हर दिन, हर मंत्र, हर आस्था)`,
    }).catch(() => {});
  };

  return (
    <LockedFeatureWrapper
      variant="screen"
      titleHindi="मंत्र विवरण एवं शब्दार्थ अनलॉक करें"
      descriptionHindi="पूर्ण शब्दार्थ, विस्तृत व्याख्या, स्रोत और जप सुविधा हेतु 2-दिन का निःशुल्क ट्रायल शुरू करें।"
    >
      <ScrollView style={COMMON_STYLES.screen} contentContainerStyle={COMMON_STYLES.contentContainer}>
      <View style={COMMON_STYLES.cardHighlight}>
        <View style={styles.headerRow}>
          <View style={{ width: 76 }}>
            <DeityPortraitView
              deityId={mantra.deityId}
              theme={mantra.deityTheme}
              deityNameHindi={mantra.deityHindi}
              height={96}
            />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={COMMON_STYLES.badge}>
              <Text style={COMMON_STYLES.badgeText}>
                {mantra.verificationStatus === 'VERIFIED' ? '✓ VERIFIED' : 'NEEDS_REVIEW'} • {mantra.sourceType}
              </Text>
            </View>
            <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 4 }]}>{mantra.titleHindi}</Text>
            <Text style={COMMON_STYLES.mutedText}>
              {mantra.deityHindi} ({mantra.titleEnglish})
            </Text>
          </View>
        </View>

        <View style={[COMMON_STYLES.sanskritBox, { marginTop: 16 }]}>
          <Text style={COMMON_STYLES.sanskritText}>{mantra.sanskritDevanagari}</Text>
        </View>

        <Text style={[COMMON_STYLES.bodyText, { marginTop: 14 }]}>
          <Text style={{ fontWeight: '700' }}>हिंदी उच्चारण: </Text>
          {mantra.hindiPronunciation}
        </Text>

        <Text style={[COMMON_STYLES.bodyText, { marginTop: 10 }]}>
          <Text style={{ fontWeight: '700' }}>सरल हिंदी अर्थ: </Text>
          {mantra.hindiMeaning}
        </Text>
      </View>

      {mantra.wordByWordMeaningHindi.length > 0 && (
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>शब्दार्थ (Word-by-Word Meaning)</Text>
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
        <Text style={COMMON_STYLES.sectionTitle}>विस्तृत व्याख्या एवं संदर्भ</Text>
        <Text style={[COMMON_STYLES.bodyText, { marginTop: 8 }]}>
          {mantra.detailedExplanationHindi}
        </Text>
        <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
          <Text style={{ fontWeight: '700', color: COLORS.text }}>पारंपरिक संदर्भ: </Text>
          {mantra.traditionalContextHindi}
        </Text>
        <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
          <Text style={{ fontWeight: '700', color: COLORS.text }}>स्रोत: </Text>
          {mantra.sourceTitleHindi} — {mantra.sourceReference}
        </Text>
        {mantra.traditionNotesHindi && (
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
            {mantra.traditionNotesHindi}
          </Text>
        )}
        <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
          जप सुझाव ({mantra.suggestedCount}): {mantra.repetitionGuidanceNoteHindi}
        </Text>
      </View>

      <StateNotice
        variant="info"
        message={
          mantra.audioUrl
            ? 'इस मंत्र का उच्चारण ऑडियो उपलब्ध है।'
            : 'उच्चारण ऑडियो जल्द उपलब्ध होगा — असत्यापित ऑडियो प्रकाशित नहीं किया गया है।'
        }
      />

      <View style={{ gap: 10 }}>
        <Pressable
          onPress={() => router.push({ pathname: '/(tabs)/jaap', params: { slug: mantra.slug } })}
          style={COMMON_STYLES.primaryBtn}
        >
          <Ionicons name="sparkles" size={18} color="#FFFFFF" />
          <Text style={COMMON_STYLES.primaryBtnText}>
            Start Jaap ({mantra.suggestedCount} बार जप शुरू करें)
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
              {favored ? 'पसंदीदा से हटाएँ' : 'पसंदीदा में जोड़ें'}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleShareMantra}
            style={[COMMON_STYLES.softBtn, { paddingHorizontal: 14 }]}
            accessibilityLabel="मंत्र साझा करें"
          >
            <Ionicons name="share-social-outline" size={18} color={COLORS.secondary} />
            <Text style={styles.linkText}>साझा करें</Text>
          </Pressable>
        </View>

        {poojaGuide && deity && (
          <Pressable
            onPress={() => router.push(`/deities/${deity.slug}`)}
            style={COMMON_STYLES.softBtn}
          >
            <Text style={styles.linkText}>{deity.nameHindi} पूजा विधि व संपूर्ण परिचय →</Text>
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
