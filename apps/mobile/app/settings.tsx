import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, Pressable, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FEATURES, formatSubscriptionStatus } from '@dainikmantra/shared';
import { useMobileState } from '../src/context/MobileStateContext';
import { useTranslation } from '../src/i18n';
import { LanguageSelectorCard } from '../src/components/settings/LanguageSelectorCard';
import { COLORS, RADIUS } from '../src/lib/theme';
import { requestNotificationPermission } from '../src/services/notificationService';
import { usePanchangNotifyPrefs, type PanchangNotifyPrefs } from '../src/lib/panchangNotifyPrefs';

const LEGAL_LINKS = [
  { page: 'privacy', label: 'footerInfoPrivacy' },
  { page: 'terms', label: 'footerInfoTerms' },
  { page: 'contact', label: 'footerInfoContact' },
  { page: 'about', label: 'footerInfoAbout' },
] as const;

export default function SettingsScreen() {
  const router = useRouter();
  const { language, t } = useTranslation();
  const {
    user,
    subscription,
    reminderPrefs,
    updateReminderPrefs,
    vibrationEnabled,
    toggleVibration,
    deleteAccount,
  } = useMobileState();

  const [notice, setNotice] = useState<string | null>(null);
  const [panchangNotify, updatePanchangNotify] = usePanchangNotifyPrefs();
  const [deleting, setDeleting] = useState(false);

  const handleLanguageSelect = () => {
    setNotice(t('languageUpdatedInstant'));
  };

  const handleReminderToggle = async (field: 'dailyPoojaEnabled' | 'dailyMantraEnabled', value: boolean) => {
    if (value && !(await requestNotificationPermission())) {
      setNotice(t('profilePermissionDenied'));
      return;
    }
    const err = await updateReminderPrefs({ [field]: value });
    setNotice(err ?? t('settingsNotificationsSaved'));
  };

  const handlePanchangNotifyToggle = async (field: keyof PanchangNotifyPrefs, value: boolean) => {
    if (value && !(await requestNotificationPermission())) {
      setNotice(t('profilePermissionDenied'));
      return;
    }
    const next = { ...panchangNotify, [field]: value };
    updatePanchangNotify({ [field]: value });
    setNotice(next.morning || next.festivals ? t('panchangNotifySaved') : t('panchangNotifyOff'));
  };

  const runDeleteAccount = async () => {
    setDeleting(true);
    const res = await deleteAccount();
    setDeleting(false);
    setNotice(null);
    Alert.alert(t('deleteAccountTitle'), res.message);
  };

  const confirmDeleteAccount = () => {
    Alert.alert(t('deleteAccountConfirmTitle'), t('deleteAccountDesc'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('deleteAccountConfirmBtn'),
        style: 'destructive',
        onPress: () => void runDeleteAccount(),
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ title: t('settingsTitle') }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
        <View style={styles.headerBlock}>
          <Text style={styles.title}>{t('settingsTitle')}</Text>
          <Text style={styles.subtitle}>{t('settingsSubtitle')}</Text>
        </View>

        {notice && (
          <View style={styles.noticeBox}>
            <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.success} />
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        )}

        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="language-outline" size={19} color={COLORS.secondary} />
            <Text style={styles.sectionTitle}>{t('settingsMenuLanguage')}</Text>
          </View>
          <LanguageSelectorCard onSelect={handleLanguageSelect} />
        </View>

        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="notifications-outline" size={19} color={COLORS.secondary} />
            <Text style={styles.sectionTitle}>{t('settingsMenuNotifications')}</Text>
          </View>
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>{t('profilePoojaReminder')}</Text>
              <Switch
                value={reminderPrefs.dailyPoojaEnabled}
                onValueChange={(v) => void handleReminderToggle('dailyPoojaEnabled', v)}
                trackColor={{ false: '#D8C9B8', true: COLORS.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>{t('profileMantraReminder')}</Text>
              <Switch
                value={reminderPrefs.dailyMantraEnabled}
                onValueChange={(v) => void handleReminderToggle('dailyMantraEnabled', v)}
                trackColor={{ false: '#D8C9B8', true: COLORS.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>{t('panchangNotifyMorning')}</Text>
              <Switch
                value={panchangNotify.morning}
                onValueChange={(v) => void handlePanchangNotifyToggle('morning', v)}
                trackColor={{ false: '#D8C9B8', true: COLORS.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>{t('panchangNotifyFestivals')}</Text>
              <Switch
                value={panchangNotify.festivals}
                onValueChange={(v) => void handlePanchangNotifyToggle('festivals', v)}
                trackColor={{ false: '#D8C9B8', true: COLORS.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>{t('settingsVibrationLabel')}</Text>
              <Switch
                value={vibrationEnabled}
                onValueChange={toggleVibration}
                trackColor={{ false: '#D8C9B8', true: COLORS.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="person-circle-outline" size={19} color={COLORS.secondary} />
            <Text style={styles.sectionTitle}>{t('settingsMenuAccount')}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.accountName}>
              {user ? user.fullName : t('profileGuestTitle')}
            </Text>
            <Text style={styles.accountMeta}>
              {user?.phoneNumber
                ? user.phoneNumber
                : user?.email
                  ? user.email
                  : t('profileGuestAndroidDesc')}
            </Text>
            {FEATURES.paidSubscriptions && (
              <Text style={styles.accountStatus}>
                {t('subStatusLabel')}: {formatSubscriptionStatus(subscription?.subscriptionStatus ?? 'free', language)}
              </Text>
            )}
            <View style={styles.rowBtns}>
              <Pressable
                onPress={() => router.push(user ? '/(tabs)/profile' : '/auth')}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>
                  {user ? t('settingsOpenProfileBtn') : t('navLoginRegister')}
                </Text>
              </Pressable>
              {FEATURES.paidSubscriptions && (
                <Pressable
                  onPress={() => router.push('/subscription')}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>{t('settingsManageSubBtn')}</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="shield-checkmark-outline" size={19} color={COLORS.secondary} />
            <Text style={styles.sectionTitle}>{t('settingsMenuPrivacy')}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.privacyText}>{t('settingsPrivacyDesc')}</Text>
            {LEGAL_LINKS.map(({ page, label }) => (
              <Pressable
                key={page}
                onPress={() => router.push({ pathname: '/legal/[page]', params: { page } })}
                style={styles.linkRow}
                accessibilityRole="link"
              >
                <Text style={styles.switchLabel}>{t(label)}</Text>
                <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
              </Pressable>
            ))}
          </View>
        </View>

        {user && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="trash-outline" size={19} color={COLORS.error} />
              <Text style={styles.sectionTitle}>{t('deleteAccountTitle')}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.privacyText}>{t('deleteAccountDesc')}</Text>
              <Pressable
                onPress={confirmDeleteAccount}
                disabled={deleting}
                style={[styles.dangerBtn, deleting && { opacity: 0.6 }]}
              >
                <Text style={styles.dangerBtnText}>
                  {deleting ? t('deleteAccountWorking') : t('deleteAccountBtn')}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: 16,
    paddingBottom: 96,
    gap: 16,
  },
  headerBlock: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    lineHeight: 19,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EAF6EC',
    borderColor: '#A9D6B0',
    borderWidth: 1,
    padding: 12,
    borderRadius: RADIUS.md,
  },
  noticeText: {
    flex: 1,
    color: '#205A2B',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionBlock: {
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 10,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 2,
  },
  switchLabel: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  accountMeta: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  accountStatus: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryHover,
  },
  rowBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  secondaryBtn: {
    flex: 1,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.secondary,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSoft,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  primaryBtn: {
    flex: 1,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  dangerBtn: {
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.error,
    paddingVertical: 10,
    alignItems: 'center',
  },
  dangerBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.error,
  },
  privacyText: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textMuted,
  },
});
