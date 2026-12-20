import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FESTIVAL_GUIDES, WEEKDAYS, type WeekdayInfo } from '@dainikmantra/shared';
import { DeityPortraitView } from '../../src/components/DeityPortraitView';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

export default function DeitiesDirectoryScreen() {
  const router = useRouter();
  const { deities, weekdayRelations } = useDevotionalContent();

  return (
    <LockedFeatureWrapper
      variant="screen"
      titleHindi="प्रमुख देवी-देवता परिचय अनलॉक करें"
      descriptionHindi="सभी देवताओं का पौराणिक महत्व, व्रत व पूजा निर्देश देखने के लिए 2-दिन ट्रायल शुरू करें।"
    >
      <ScrollView style={COMMON_STYLES.screen} contentContainerStyle={COMMON_STYLES.contentContainer}>
      <Text style={COMMON_STYLES.sectionSubtitle}>
        अपनी श्रद्धा के अनुसार किसी भी देवता का संपूर्ण विवरण, पूजा विधि और मंत्र देखें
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
                  deityNameHindi={deity.nameHindi}
                />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.title}>{deity.nameHindi}</Text>
                <Text style={COMMON_STYLES.mutedText}>{deity.nameEnglish}</Text>
                <Text style={COMMON_STYLES.bodyText} numberOfLines={3}>
                  {deity.shortDescriptionHindi}
                </Text>
                <View style={styles.badges}>
                  {days.map((w) => (
                    <View key={w.id} style={styles.dayTag}>
                      <Text style={styles.dayTagText}>{w.weekdayHindi}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={COMMON_STYLES.card}>
        <Text style={COMMON_STYLES.sectionTitle}>प्रमुख हिंदू पर्व एवं व्रत परिचय</Text>
        <View style={{ marginTop: 12, gap: 12 }}>
          {FESTIVAL_GUIDES.map((fest) => (
            <View key={fest.id} style={styles.festBox}>
              <Text style={styles.title}>{fest.nameHindi} ({fest.nameEnglish})</Text>
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 2 }]}>{fest.timingNoteHindi}</Text>
              <Text style={[COMMON_STYLES.bodyText, { marginTop: 4 }]}>{fest.descriptionHindi}</Text>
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
