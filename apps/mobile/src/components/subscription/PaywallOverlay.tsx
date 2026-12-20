import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from '../../i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../../lib/theme';

interface PaywallOverlayProps {
  titleHindi?: string;
  descriptionHindi?: string;
  ctaLabelHindi?: string;
  compact?: boolean;
  onUnlock: () => void;
  onBackHome?: () => void;
}

export function PaywallOverlay({
  titleHindi,
  descriptionHindi,
  ctaLabelHindi,
  compact = false,
  onUnlock,
  onBackHome,
}: PaywallOverlayProps) {
  const { t } = useTranslation();
  const titleText = titleHindi ?? t('paywallDefaultTitle');
  const descText = descriptionHindi ?? t('paywallDefaultDesc');
  const ctaText = ctaLabelHindi ?? t('paywallCtaTrial');

  return (
    <View style={styles.container} pointerEvents="auto">
      <BlurView
        intensity={26}
        tint="light"
        experimentalBlurMethod="dimezisBlurView"
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.warmScrim} />

      <View style={[styles.card, compact && styles.cardCompact]}>
        <View style={styles.lockBadge}>
          <Ionicons name="lock-closed" size={compact ? 18 : 22} color={COLORS.secondary} />
        </View>
        <Text style={[styles.title, compact && { fontSize: 15 }]}>{titleText}</Text>
        <Text style={[styles.desc, compact && { fontSize: 12.5, lineHeight: 18 }]}>
          {descText}
        </Text>

        <Pressable
          onPress={onUnlock}
          style={[COMMON_STYLES.primaryBtn, compact && { paddingVertical: 10, paddingHorizontal: 14 }]}
        >
          <Ionicons name="sparkles" size={16} color="#FFFFFF" />
          <Text style={[COMMON_STYLES.primaryBtnText, compact && { fontSize: 13.5 }]}>
            {ctaText}
          </Text>
        </Pressable>

        {!compact && onBackHome && (
          <Pressable onPress={onBackHome} style={[COMMON_STYLES.softBtn, { marginTop: 8 }]}>
            <Ionicons name="home-outline" size={16} color={COLORS.secondary} />
            <Text style={styles.homeText}>{t('paywallBackHome')}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  warmScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255, 249, 240, 0.72)',
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1.2,
    borderColor: COLORS.accent,
    padding: 18,
    alignItems: 'center',
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 4,
    gap: 8,
  },
  cardCompact: {
    padding: 14,
    gap: 6,
  },
  lockBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.secondary,
    textAlign: 'center',
  },
  desc: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 4,
  },
  homeText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
