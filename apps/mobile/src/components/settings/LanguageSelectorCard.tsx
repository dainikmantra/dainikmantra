import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SUPPORTED_LANGUAGES, type AppLanguage } from '@dainikmantra/shared';
import { useTranslation } from '../../i18n';
import { COLORS, RADIUS } from '../../lib/theme';

interface LanguageSelectorCardProps {
  onSelect?: (language: AppLanguage) => void;
}

export function LanguageSelectorCard({ onSelect }: LanguageSelectorCardProps) {
  const { language, setLanguage, t } = useTranslation();

  const handleChoose = (next: AppLanguage) => {
    setLanguage(next);
    onSelect?.(next);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('appLanguageHeading')}</Text>
      <Text style={styles.subtitle}>{t('appLanguageSubtitle')}</Text>

      <View style={styles.optionsList}>
        {SUPPORTED_LANGUAGES.map((opt) => {
          const selected = language === opt.code;
          return (
            <Pressable
              key={opt.code}
              onPress={() => handleChoose(opt.code)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[styles.optionRow, selected && styles.optionRowActive]}
            >
              <View style={[styles.radioCircle, selected && styles.radioCircleActive]}>
                {selected && <View style={styles.radioDot} />}
              </View>
              <View style={styles.optionTextWrap}>
                <Text style={[styles.optionNative, selected && styles.optionNativeActive]}>
                  {opt.nativeLabel}
                </Text>
                <Text style={styles.optionSub}>
                  {language === 'en' ? opt.subtitleEn : opt.subtitleHi}
                </Text>
              </View>
              {selected && (
                <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />
              )}
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.hint}>{t('languageUpdatedInstant')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 8,
  },
  title: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textMuted,
  },
  optionsList: {
    gap: 10,
    marginTop: 6,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  optionRowActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFF4E2',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
  },
  radioCircleActive: {
    borderColor: COLORS.primary,
  },
  radioDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  optionTextWrap: {
    flex: 1,
  },
  optionNative: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  optionNativeActive: {
    color: COLORS.secondary,
  },
  optionSub: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  hint: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 17,
  },
});
