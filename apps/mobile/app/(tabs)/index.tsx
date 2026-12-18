import React, { useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  FESTIVAL_GUIDES,
  getActiveFestivalForIstDate,
  getIstDateContext,
  getRashiByKey,
  HOME_MANTRA_CATEGORY_KEYS,
  MANTRA_CATEGORIES,
  selectDailyDeityImage,
  WEEKDAYS,
} from '@dainikmantra/shared';
import { BrandHeader } from '../../src/components/BrandHeader';
import { CircularProgressSvg } from '../../src/components/CircularProgressSvg';
import { DeityPortraitView } from '../../src/components/DeityPortraitView';
import { StateNotice } from '../../src/components/StateNotice';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useMobileState } from '../../src/context/MobileStateContext';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const {
    mantras,
    darshanImages,
    dataSource,
    contentError,
    refreshContent,
    getDeitiesForWeekday,
    getDeityById,
    getPoojaGuideByDeityId,
  } = useDevotionalContent();

  const {
    user,
    hasPremiumAccess,
    subscription,
    isOffline,
    activeJaap,
    selectedRashi,
    activeAudioItem,
    audioStatus,
    toggleMusicPlay,
    openFullPlayer,
  } = useMobileState();

  const ist = getIstDateContext();
  const todayDeities = getDeitiesForWeekday(ist.weekdayKey);
  const activeFestival = getActiveFestivalForIstDate(ist.isoDateIst);
  const festivalDeity = activeFestival
    ? getDeityById(activeFestival.featuredDeityId)
    : undefined;
  const primaryDeity = festivalDeity ?? todayDeities[0]?.deity;
  const primaryGuide = primaryDeity ? getPoojaGuideByDeityId(primaryDeity.id) : undefined;
  const todayMantras = primaryDeity
    ? mantras.filter((m) => m.deityId === primaryDeity.id && m.publicationStatus === 'PUBLISHED')
    : [];
  const featuredMantra =
    todayMantras.find((m) => m.verificationStatus === 'VERIFIED') ??
    todayMantras[0] ??
    mantras[0];

  const todayDarshan = primaryDeity
    ? selectDailyDeityImage(primaryDeity.id, {
        isoDateIstOverride: ist.isoDateIst,
        collection: darshanImages,
      })
    : null;

  const myRashi = getRashiByKey(selectedRashi);
  const featuredCategories = HOME_MANTRA_CATEGORY_KEYS.map((key) =>
    MANTRA_CATEGORIES.find((cat) => cat.key === key)
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshContent();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top']}>
      <BrandHeader showMusicShortcut showDeitiesShortcut />
      <ScrollView
        contentContainerStyle={COMMON_STYLES.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            tintColor={COLORS.primary}
          />
        }
      >
        {(isOffline || contentError) && (
          <StateNotice
            variant="warning"
            message={
              isOffline
                ? 'आप अभी ऑफ़लाइन हैं — स्थानीय व सहेजा गया भक्ति संग्रह सक्रिय है।'
                : contentError ?? ''
            }
          />
        )}

        {/* Namaste Greeting Hero */}
        <View style={COMMON_STYLES.cardHighlight}>
          <View style={COMMON_STYLES.badge}>
            <Text style={COMMON_STYLES.badgeText}>
              {ist.weekdayHindi} • {ist.formattedDateHindi} (IST)
            </Text>
          </View>
          <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 10, fontSize: 23, lineHeight: 31 }]}>
            नमस्ते{user?.fullName ? ` ${user.fullName}` : ''} 🙏{'\n'}
            हर दिन की शुरुआत, मंत्रों और भक्ति के साथ।
          </Text>
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
            सरल दैनिक पूजा करें, प्रमाणित संस्कृत मंत्रों का जाप करें और शांति का अनुभव करें।
          </Text>
          <View style={[styles.rowGap, { marginTop: 14 }]}>
            <Pressable
              onPress={() => router.push('/(tabs)/pooja')}
              style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}
            >
              <Ionicons name="flame" size={18} color="#FFFFFF" />
              <Text style={COMMON_STYLES.primaryBtnText}>आज की पूजा देखें</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/(tabs)/jaap')}
              style={[COMMON_STYLES.secondaryBtn, { flex: 1 }]}
            >
              <MaterialCommunityIcons name="meditation" size={18} color="#FFFFFF" />
              <Text style={COMMON_STYLES.primaryBtnText}>मंत्र जाप</Text>
            </Pressable>
          </View>
        </View>

        {/* Section 1: Daily Darshan */}
        {primaryDeity && (
          <View style={COMMON_STYLES.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <View style={COMMON_STYLES.badge}>
                  <Text style={COMMON_STYLES.badgeText}>
                    आज के दर्शन • {ist.formattedDateHindi}
                  </Text>
                </View>
                <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 8 }]}>
                  {primaryDeity.nameHindi}
                </Text>
              </View>
              <Text style={styles.sourceTag}>
                {dataSource === 'supabase' ? 'Cloud Live' : 'Offline Ready'}
              </Text>
            </View>

            {activeFestival && (
              <View style={{ marginTop: 8 }}>
                <StateNotice
                  variant="info"
                  message={`पर्व विशेष दर्शन: ${activeFestival.nameHindi} (${activeFestival.nameEnglish})`}
                />
              </View>
            )}

            <View style={{ alignItems: 'center', marginTop: 14 }}>
              <DeityPortraitView
                deityId={primaryDeity.id}
                theme={primaryDeity.theme}
                deityNameHindi={primaryDeity.nameHindi}
                width={230}
                showDisclosure
              />
            </View>

            <Text style={[COMMON_STYLES.bodyText, { marginTop: 12 }]}>
              {todayDarshan?.image?.titleHindi ?? primaryDeity.shortDescriptionHindi}
            </Text>

            <View style={[styles.rowGap, { marginTop: 14 }]}>
              <Pressable
                onPress={() => router.push(`/deities/${primaryDeity.slug}`)}
                style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}
              >
                <Text style={COMMON_STYLES.primaryBtnText}>पूजा विधि देखें</Text>
              </Pressable>
              {featuredMantra && (
                <Pressable
                  onPress={() => router.push(`/mantras/${featuredMantra.slug}`)}
                  style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}
                >
                  <Text style={COMMON_STYLES.outlineBtnText}>मंत्र पढ़ें</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}

        {/* Section 2: Multi-Deity Selection for Today (Protected with Paywall Blur) */}
        <LockedFeatureWrapper
          variant="card"
          titleHindi="आज की देव-वार पूजा विधि अनलॉक करें"
          descriptionHindi="सभी देवताओं की संपूर्ण पूजा सामग्री, विधि और संबंधित मंत्र देखने के लिए 2-दिन का निःशुल्क ट्रायल शुरू करें।"
        >
          <View style={{ gap: 10 }}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={COMMON_STYLES.sectionTitle}>आज आप किसकी पूजा करना चाहते हैं?</Text>
                <Text style={COMMON_STYLES.sectionSubtitle}>
                  {ist.weekdayHindi} से जुड़े प्रचलित देव विकल्प (अन्य वार देखने के लिए सभी देखें खोलें)
                </Text>
              </View>
              <Pressable onPress={() => router.push('/(tabs)/pooja')} style={COMMON_STYLES.softBtn}>
                <Text style={styles.linkText}>सभी देखें</Text>
              </Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
              {todayDeities.map(({ relation, deity }) => (
                <Pressable
                  key={relation.id}
                  onPress={() => router.push(`/deities/${deity.slug}`)}
                  style={[COMMON_STYLES.card, styles.deityCardH]}
                >
                  <DeityPortraitView
                    deityId={deity.id}
                    theme={deity.theme}
                    deityNameHindi={deity.nameHindi}
                  />
                  <Text style={styles.deityCardTitle}>{deity.nameHindi}</Text>
                  <Text style={styles.deityCardLabel} numberOfLines={2}>
                    {relation.associationLabelHindi}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </LockedFeatureWrapper>

        {/* Section 3: Daily Recommended Mantra (Free Preview) */}
        {featuredMantra && (
          <View style={COMMON_STYLES.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={COMMON_STYLES.badge}>
                <Text style={COMMON_STYLES.badgeText}>आज का प्रमुख संस्कृत मंत्र</Text>
              </View>
              <Text style={styles.verifyTag}>
                {featuredMantra.verificationStatus === 'VERIFIED' ? '✓ VERIFIED' : 'समीक्षाधीन'}
              </Text>
            </View>

            <Text style={[COMMON_STYLES.sectionTitle, { marginTop: 10 }]}>
              {featuredMantra.titleHindi}
            </Text>

            <View style={[COMMON_STYLES.sanskritBox, { marginTop: 12 }]}>
              <Text style={COMMON_STYLES.sanskritText}>{featuredMantra.sanskritDevanagari}</Text>
            </View>

            <Text style={[COMMON_STYLES.bodyText, { marginTop: 12 }]}>
              <Text style={{ fontWeight: '700' }}>उच्चारण: </Text>
              {featuredMantra.hindiPronunciation}
            </Text>
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
              <Text style={{ fontWeight: '700', color: COLORS.text }}>अर्थ: </Text>
              {featuredMantra.hindiMeaning}
            </Text>

            <View style={[styles.rowGap, { marginTop: 14 }]}>
              <Pressable
                onPress={() => router.push({ pathname: '/(tabs)/jaap', params: { slug: featuredMantra.slug } })}
                style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}
              >
                <Text style={COMMON_STYLES.primaryBtnText}>जप शुरू करें</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/mantras')}
                style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}
              >
                <Text style={COMMON_STYLES.outlineBtnText}>सभी मंत्र ({mantras.length})</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Section 4: Active / Shortcut Jaap Counter (Protected) */}
        <LockedFeatureWrapper
          variant="card"
          titleHindi="इंटरैक्टिव मंत्र जप काउंटर अनलॉक करें"
          descriptionHindi="11, 21, 51, 108 व कस्टम लक्ष्य के साथ जप इतिहास सहेजने हेतु ट्रायल शुरू करें।"
        >
          <View style={[COMMON_STYLES.card, { alignItems: 'center', gap: 12 }]}>
            <Text style={COMMON_STYLES.sectionTitle}>मंत्र जप काउंटर</Text>
            <CircularProgressSvg current={activeJaap.count} target={activeJaap.target} size={154} />
            <Text style={COMMON_STYLES.mutedText}>
              {activeJaap.count > 0 && !activeJaap.isCompleted
                ? `पिछला सत्र जारी रखें (${activeJaap.count}/${activeJaap.target})`
                : '11, 21, 51, 108 या कस्टम लक्ष्य के साथ जप करें'}
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/jaap')}
              style={[COMMON_STYLES.primaryBtn, { width: '100%' }]}
            >
              <Text style={COMMON_STYLES.primaryBtnText}>
                {activeJaap.count > 0 ? 'जप जारी रखें' : 'काउंटर खोलें'}
              </Text>
            </Pressable>
          </View>
        </LockedFeatureWrapper>

        {/* Section 5: Mantra Categories Quick Grid (Protected) */}
        <LockedFeatureWrapper
          variant="card"
          titleHindi="पूर्ण संस्कृत मंत्र संग्रह अनलॉक करें"
          descriptionHindi="13 श्रेणियों के सभी प्रमाणित संस्कृत मंत्र, शब्दार्थ व स्रोत पढ़ें।"
        >
          <View style={COMMON_STYLES.card}>
            <View style={styles.sectionHeaderRow}>
              <Text style={COMMON_STYLES.sectionTitle}>मंत्र श्रेणियाँ</Text>
              <Pressable onPress={() => router.push('/mantras')}>
                <Text style={styles.linkText}>सभी देखें →</Text>
              </Pressable>
            </View>
            <View style={styles.chipGrid}>
              {featuredCategories.map((cat) => (
                <Pressable
                  key={cat.key}
                  onPress={() => router.push({ pathname: '/mantras', params: { category: cat.key } })}
                  style={styles.catChip}
                >
                  <Text style={styles.catChipText}>{cat.titleHindi}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </LockedFeatureWrapper>

        {/* Section 6: Bhakti Audio Quick Preview (Protected) */}
        {activeAudioItem && (
          <LockedFeatureWrapper
            variant="card"
            titleHindi="भक्ति संगीत एवं ध्यान नाद अनलॉक करें"
            descriptionHindi="आरती, मंत्र, ध्यान व मंदिर ध्वनि प्लेयर का पूर्ण अनुभव प्राप्त करें।"
          >
            <View style={COMMON_STYLES.card}>
              <View style={styles.sectionHeaderRow}>
                <Text style={COMMON_STYLES.sectionTitle}>भक्ति संगीत एवं ध्यान नाद</Text>
                <Pressable onPress={() => router.push('/music')}>
                  <Text style={styles.linkText}>सभी ट्रैक →</Text>
                </Pressable>
              </View>
              <Text style={[COMMON_STYLES.bodyText, { marginTop: 8, fontWeight: '700' }]}>
                {activeAudioItem.titleHindi}
              </Text>
              <Text style={COMMON_STYLES.mutedText}>
                {activeAudioItem.deityNameHindi} • {activeAudioItem.durationLabel}
              </Text>
              <View style={[styles.rowGap, { marginTop: 12 }]}>
                <Pressable onPress={toggleMusicPlay} style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}>
                  <Ionicons
                    name={audioStatus === 'playing' ? 'pause' : 'play'}
                    size={18}
                    color="#FFFFFF"
                  />
                  <Text style={COMMON_STYLES.primaryBtnText}>
                    {audioStatus === 'playing' ? 'रोकें (Pause)' : 'सुनें (Play)'}
                  </Text>
                </Pressable>
                <Pressable onPress={openFullPlayer} style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}>
                  <Text style={COMMON_STYLES.outlineBtnText}>फुल प्लेयर</Text>
                </Pressable>
              </View>
            </View>
          </LockedFeatureWrapper>
        )}

        {/* Section 7: Daily Rashifal Preview (Protected) */}
        <LockedFeatureWrapper
          variant="card"
          titleHindi="दैनिक राशिफल (12 राशियाँ) अनलॉक करें"
          descriptionHindi="करियर, वित्त, संबंध व स्वास्थ्य मार्गदर्शन देखने के लिए अनलॉक करें।"
        >
          <Pressable
            onPress={() => router.push('/(tabs)/rashifal')}
            style={COMMON_STYLES.card}
          >
            <View style={styles.sectionHeaderRow}>
              <Text style={[COMMON_STYLES.sectionTitle, { flex: 1 }]}>
                दैनिक राशिफल — {myRashi.nameHindi} ({myRashi.symbol})
              </Text>
              <Ionicons name="chevron-forward" size={20} color={COLORS.secondary} />
            </View>
            <Text style={[COMMON_STYLES.bodyText, { marginTop: 8 }]} numberOfLines={3}>
              {myRashi.overviewHindi}
            </Text>
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 6, fontSize: 12 }]}>
              सभी 12 राशियाँ देखने के लिए स्पर्श करें (पारंपरिक डेमो मार्गदर्शन)
            </Text>
          </Pressable>
        </LockedFeatureWrapper>

        {/* Section 8: Quick Weekdays + Primary Pooja Link (Protected) */}
        <LockedFeatureWrapper
          variant="card"
          titleHindi="वार-वार पूजा एवं पर्व मार्गदर्शिका"
          descriptionHindi="7 वारों की पूजा और प्रमुख व्रत-पर्व निर्देश अनलॉक करें।"
        >
          <View style={COMMON_STYLES.card}>
            <Text style={COMMON_STYLES.sectionTitle}>सप्ताह के 7 वार एवं प्रमुख पर्व</Text>
            {primaryGuide && (
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
                आज की प्रमुख विधि: {primaryGuide.titleHindi}
              </Text>
            )}
            <View style={styles.chipGrid}>
              {WEEKDAYS.map((day) => (
                <Pressable
                  key={day.key}
                  onPress={() => router.push({ pathname: '/(tabs)/pooja', params: { day: day.key } })}
                  style={[
                    styles.catChip,
                    day.key === ist.weekdayKey && { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      day.key === ist.weekdayKey && { color: '#FFFFFF' },
                    ]}
                  >
                    {day.weekdayHindi}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 12 }]}>
              प्रमुख पर्व: {FESTIVAL_GUIDES.slice(0, 4).map((f) => f.nameHindi).join(' • ')}
            </Text>
          </View>
        </LockedFeatureWrapper>

        {!hasPremiumAccess && (
          <Pressable
            onPress={() => router.push(user ? '/subscription' : '/auth')}
            style={COMMON_STYLES.primaryBtn}
          >
            <Ionicons name="sparkles" size={18} color="#FFFFFF" />
            <Text style={COMMON_STYLES.primaryBtnText}>
              {user
                ? '₹1 UPI मैंडेट से 2-दिन ट्रायल अनलॉक करें'
                : 'लॉगिन करें व 2-दिन ट्रायल शुरू करें'}
            </Text>
          </Pressable>
        )}

        {hasPremiumAccess && subscription?.isSimulated && (
          <StateNotice
            variant="info"
            message="Dev Simulation सक्रिय है — प्रीमियम सामग्री अनलॉक मोड में दिख रही है।"
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowGap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hScroll: {
    gap: 12,
    paddingVertical: 4,
  },
  deityCardH: {
    width: 152,
    padding: 10,
    gap: 6,
  },
  deityCardTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  deityCardLabel: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  sourceTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  verifyTag: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.success,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.secondary,
  },
});
