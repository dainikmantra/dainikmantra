import React from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { getLegalPage, isLegalPageKey, SUPPORT_EMAIL } from '@dainikmantra/shared';
import { useTranslation } from '../../src/i18n';
import { COMMON_STYLES } from '../../src/lib/theme';

export default function LegalScreen() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const { language, t } = useTranslation();

  if (!isLegalPageKey(page)) return <Redirect href="/settings" />;
  const content = getLegalPage(page, language);

  return (
    <>
      <Stack.Screen options={{ title: content.title }} />
      <ScrollView style={COMMON_STYLES.screen} contentContainerStyle={COMMON_STYLES.contentContainer}>
        <View style={[COMMON_STYLES.card, { gap: 14 }]}>
          {content.isDraft && (
            <View style={COMMON_STYLES.badge}>
              <Text style={COMMON_STYLES.badgeText}>{t('legalDraftBadge')}</Text>
            </View>
          )}
          {content.updatedAt && (
            <Text style={COMMON_STYLES.mutedText}>
              {t('legalUpdatedLabel', { date: content.updatedAt })}
            </Text>
          )}
          {content.sections.map((section, index) => (
            <View key={index} style={{ gap: 6 }}>
              {section.heading && <Text style={COMMON_STYLES.sectionTitle}>{section.heading}</Text>}
              {section.paragraphs.map((text, i) => (
                <Text key={i} style={COMMON_STYLES.bodyText}>
                  {text}
                </Text>
              ))}
            </View>
          ))}
          {content.showContact &&
            (SUPPORT_EMAIL ? (
              <Pressable
                onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
                style={COMMON_STYLES.outlineBtn}
              >
                <Text style={COMMON_STYLES.outlineBtnText}>{SUPPORT_EMAIL}</Text>
              </Pressable>
            ) : (
              <Text style={COMMON_STYLES.mutedText}>{t('supportEmailPending')}</Text>
            ))}
        </View>
      </ScrollView>
    </>
  );
}
