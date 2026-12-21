import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTranslation } from '../src/i18n';
import { COMMON_STYLES } from '../src/lib/theme';

/** Branded fallback for unknown deep links / routes (instead of Expo Router's default screen). */
export default function NotFoundScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <View style={[COMMON_STYLES.screen, { alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
      <Stack.Screen options={{ title: t('notFoundTitle') }} />
      <View style={[COMMON_STYLES.card, { alignItems: 'center', gap: 12, maxWidth: 420 }]}>
        <Text style={COMMON_STYLES.sectionTitle} accessibilityRole="header">
          {t('notFoundTitle')}
        </Text>
        <Text style={[COMMON_STYLES.bodyText, { textAlign: 'center' }]}>{t('notFoundBody')}</Text>
        <Pressable
          style={COMMON_STYLES.primaryBtn}
          onPress={() => router.replace('/(tabs)')}
          accessibilityRole="button"
        >
          <Text style={COMMON_STYLES.primaryBtnText}>{t('backToHome')}</Text>
        </Pressable>
      </View>
    </View>
  );
}
