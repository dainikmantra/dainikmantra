import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BRAND_LOGO_ASSET } from '../lib/mediaAssets';
import { useTranslation } from '../i18n';
import { COLORS, RADIUS } from '../lib/theme';

interface BrandHeaderProps {
  title?: string;
  subtitle?: string;
  showMusicShortcut?: boolean;
  showDeitiesShortcut?: boolean;
  showSettingsShortcut?: boolean;
}

export function BrandHeader({
  title,
  subtitle,
  showMusicShortcut = true,
  showDeitiesShortcut = false,
  showSettingsShortcut = true,
}: BrandHeaderProps) {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.leftRow}>
        <Image source={BRAND_LOGO_ASSET} style={styles.logo} resizeMode="contain" />
        <View style={{ flex: 1 }}>
          <Text style={styles.brandName}>{title ?? t('brandName')}</Text>
          <Text style={styles.tagline} numberOfLines={1}>
            {subtitle ?? t('brandTagline')}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        {showDeitiesShortcut && (
          <Pressable
            onPress={() => router.push('/deities')}
            style={styles.iconBtn}
            accessibilityLabel={t('navDeities')}
          >
            <Ionicons name="sparkles-outline" size={20} color={COLORS.secondary} />
          </Pressable>
        )}
        {showMusicShortcut && (
          <Pressable
            onPress={() => router.push('/music')}
            style={styles.iconBtn}
            accessibilityLabel={t('navMusic')}
          >
            <Ionicons name="musical-notes-outline" size={20} color={COLORS.secondary} />
          </Pressable>
        )}
        {showSettingsShortcut && (
          <Pressable
            onPress={() => router.push('/settings')}
            style={styles.iconBtn}
            accessibilityLabel={t('navSettings')}
          >
            <Ionicons name="settings-outline" size={20} color={COLORS.secondary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 10,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  tagline: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
