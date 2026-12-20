import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  FESTIVAL_GUIDES,
  getDeityName,
  getDeityShortDescription,
  getFestivalDescription,
  getFestivalName,
  getFestivalTiming,
  getWeekdayName,
  WEEKDAYS,
  type WeekdayInfo,
} from '@dainikmantra/shared';
import { DeityPortraitView } from '../../src/components/DeityPortraitView';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useTranslation } from '../../src/i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

export default function DeitiesDirectoryScreen() {
  const router = useRouter();
  const { language, t } = useTranslation();
  const { deities, weekdayRelations } = useDevotionalContent();

  return (
    <LockedFeatureWrapper
      variant="screen"
      titleHindi={t('lockDeitiesTitle')}
      descriptionHindi={t('lockDeitiesDesc')}
    >
      <ScrollView style={COMMON_STYLES.screen} contentContainerStyle={COMMON_STYLES.contentContainer}>
      <Text style={COMMON_STYLES.sectionSubtitle}>
        {t('deitiesSubtitle')}
      </Text>

      <View style={{ gap: 14 }}>
        {deities.map((deity) => {
          const days = weekdayRelations
            .filter((r) => r.deityId === deity.id && r.publicationStatus === 'PUBLISHED')
            .map((r) => WEEKDAYS.find((w) => w.key === r.weekdayKey))
            .filter((w): w is WeekdayInfo => Boolean(w));

          return (
            <Pressable
              key={deity.id}
              onPress={() => router.push(`/deities/${deity.slug}`)}
              style={[COMMON_STYLES.card, styles.rowCard]}
            >
              <View style={{ width: 88 }}>
                <DeityPortraitView
                  deityId={deity.id}
                  theme={deity.theme}
                  deityNameHindi={getDeityName(deity, language)}
                />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.title}>{getDeityName(deity, language)}</Text>
                <Text style={COMMON_STYLES.mutedText}>
                  {language === 'en' ? deity.nameHindi : deity.nameEnglish}
                </Text>
                <Text style={COMMON_STYLES.bodyText} numberOfLines={3}>
                  {getDeityShortDescription(deity, language)}
                </Text>
                <View style={styles.badges}>
                  {days.map((w) => (
                    <View key={w.id} style={styles.dayTag}>
                      <Text style={styles.dayTagText}>{getWeekdayName(w, language)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={COMMON_STYLES.card}>
        <Text style={COMMON_STYLES.sectionTitle}>{t('deitiesFestivalsTitle')}</Text>
        <View style={{ marginTop: 12, gap: 12 }}>
          {FESTIVAL_GUIDES.map((fest) => (
            <View key={fest.id} style={styles.festBox}>
              <Text style={styles.title}>
                {getFestivalName(fest, language)} ({language === 'en' ? fest.nameHindi : fest.nameEnglish})
              </Text>
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 2 }]}>
                {getFestivalTiming(fest, language)}
              </Text>
              <Text style={[COMMON_STYLES.bodyText, { marginTop: 4 }]}>
                {getFestivalDescription(fest, language)}
              </Text>
            </View>
          ))}
        </View>
      </View>
      </ScrollView>
    </LockedFeatureWrapper>
  );
}

const styles = StyleSheet.create({
  rowCard: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  title: {
    fontSize: 16.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dayTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
  },
  dayTagText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  festBox: {
    padding: 12,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});
