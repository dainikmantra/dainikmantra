import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  FEATURES,
  RASHIFAL_LIST,
  SUPPORTED_LANGUAGES,
  formatSubscriptionStatus,
  getAudioDeityName,
  getAudioTitle,
  getMantraDeityName,
  getMantraTitle,
  getRashiName,
} from '@dainikmantra/shared';
import { BrandHeader } from '../../src/components/BrandHeader';
import { StateNotice } from '../../src/components/StateNotice';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useMobileState } from '../../src/context/MobileStateContext';
import { useTranslation } from '../../src/i18n';
import { JaapStreakCard } from '../../src/components/JaapStreakCard';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';
import { requestNotificationPermission } from '../../src/services/notificationService';
import { maskIndianPhone } from '../../src/services/phoneAuthService';

const TIME_OPTIONS = ['05:30', '06:30', '07:30', '19:00'] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const { language, setLanguage, t } = useTranslation();
  const { getMantraBySlug, getAudioById } = useDevotionalContent();

  const {
    user,
    authLoading,
    subscription,
    hasPremiumAccess,
    syncNotice,
    pendingSyncCount,
    selectedRashi,
    favoriteSlugs,
    favoriteAudioIds,
    jaapHistory,
    reminderPrefs,
    updatePreferences,
    setSelectedRashi,
    updateReminderPrefs,
    logoutSession,
    syncPendingNow,
    selectTrack,
  } = useMobileState();

  const [nameInput, setNameInput] = useState(user?.fullName ?? '');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [reminderMessage, setReminderMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setNameInput(user.fullName);
    }
  }, [user]);

  const favoriteMantras = favoriteSlugs
    .map((slug) => getMantraBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const favoriteAudios = favoriteAudioIds
    .map((id) => getAudioById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const handleSavePrefs = () => {
    updatePreferences({
      fullName: nameInput,
      preferredLanguage: language,
      selectedRashi,
    });
    setSaveMessage(t('profileSavedPrefsNotice'));
    setTimeout(() => setSaveMessage(null), 2500);
  };

  const handleToggleReminder = async (
    field: 'dailyPoojaEnabled' | 'dailyMantraEnabled',
    nextVal: boolean
  ) => {
    if (nextVal) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        setReminderMessage(t('profilePermissionDenied'));
        return;
      }
    }
    const msg = await updateReminderPrefs({ [field]: nextVal });
    setReminderMessage(msg);
  };

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top']}>
      <BrandHeader title={t('profileHeaderTitle')} showMusicShortcut />
      <ScrollView
        contentContainerStyle={COMMON_STYLES.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        {syncNotice && <StateNotice variant="info" message={syncNotice} />}

        {/* Auth Account Card (Phone OTP only) */}
        <View style={COMMON_STYLES.cardHighlight}>
          {authLoading ? (
            <Text style={COMMON_STYLES.mutedText}>{t('profileCheckingSession')}</Text>
          ) : user ? (
            <View style={{ gap: 10 }}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={COMMON_STYLES.sectionTitle}>{user.fullName}</Text>
                  <Text style={COMMON_STYLES.mutedText}>
                    {user.phoneNumber
                      ? maskIndianPhone(user.phoneNumber)
                      : user.email || t('profileVerifiedPhoneMember')}
                  </Text>
                </View>
                <Pressable onPress={() => void logoutSession()} style={COMMON_STYLES.outlineBtn}>
                  <Ionicons name="log-out-outline" size={18} color={COLORS.secondary} />
                  <Text style={COMMON_STYLES.outlineBtnText}>{t('profileLogoutBtn')}</Text>
                </Pressable>
              </View>

              {pendingSyncCount > 0 && (
                <Pressable onPress={() => void syncPendingNow()} style={COMMON_STYLES.softBtn}>
                  <Ionicons name="cloud-upload-outline" size={17} color={COLORS.secondary} />
                  <Text style={styles.btnLabel}>
                    {t('profileSyncOfflineJaap', { count: pendingSyncCount })}
                  </Text>
                </Pressable>
              )}
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <Text style={COMMON_STYLES.sectionTitle}>{t('profileGuestTitle')}</Text>
              <Text style={COMMON_STYLES.mutedText}>{t('profileGuestAndroidDesc')}</Text>
              <Pressable onPress={() => router.push('/auth')} style={COMMON_STYLES.primaryBtn}>
                <Ionicons name="call-outline" size={18} color="#FFFFFF" />
                <Text style={COMMON_STYLES.primaryBtnText}>{t('profileLoginBtn')}</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Settings Menu Card */}
        <View style={COMMON_STYLES.card}>
          <View style={styles.rowBetween}>
            <Text style={COMMON_STYLES.sectionTitle}>{t('settingsTitle')}</Text>
            <Pressable onPress={() => router.push('/settings')}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.primary }}>
                {t('viewAll')}
              </Text>
            </Pressable>
          </View>
          <View style={{ marginTop: 10, gap: 8 }}>
            <Pressable onPress={() => router.push('/settings')} style={styles.listRow}>
              <Ionicons name="language-outline" size={19} color={COLORS.secondary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.btnLabel}>{t('settingsMenuLanguage')}</Text>
                <Text style={COMMON_STYLES.mutedText}>{t('settingsMenuLanguageHint')}</Text>
              </View>
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: COLORS.primary }}>
                {language === 'hi' ? t('hindiNativeName') : t('englishNativeName')}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
            </Pressable>

            <Pressable onPress={() => router.push('/settings')} style={styles.listRow}>
              <Ionicons name="notifications-outline" size={19} color={COLORS.secondary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.btnLabel}>{t('settingsMenuNotifications')}</Text>
                <Text style={COMMON_STYLES.mutedText}>{t('settingsMenuNotificationsHint')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
            </Pressable>

            <Pressable onPress={() => router.push('/settings')} style={styles.listRow}>
              <Ionicons name="person-outline" size={19} color={COLORS.secondary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.btnLabel}>{t('settingsMenuAccount')}</Text>
                <Text style={COMMON_STYLES.mutedText}>{t('settingsMenuAccountHint')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
            </Pressable>

            <Pressable onPress={() => router.push('/settings')} style={styles.listRow}>
              <Ionicons name="shield-checkmark-outline" size={19} color={COLORS.secondary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.btnLabel}>{t('settingsMenuPrivacy')}</Text>
                <Text style={COMMON_STYLES.mutedText}>{t('settingsMenuPrivacyHint')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
            </Pressable>
          </View>
        </View>

        {/* Subscription Status & Management Card */}
        {FEATURES.paidSubscriptions && (
          <View style={COMMON_STYLES.card}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={COMMON_STYLES.sectionTitle}>{t('profileSubscriptionTitle')}</Text>
                <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
                  {t('profileStatusPrefix')}{' '}
                  {subscription
                    ? formatSubscriptionStatus(subscription.subscriptionStatus, language)
                    : t('profileFreePreview')}
                  {subscription?.isSimulated ? ' (Dev Sim)' : ''}
                </Text>
              </View>
              <Pressable
                onPress={() => router.push(user ? '/subscription' : '/auth')}
                style={hasPremiumAccess ? COMMON_STYLES.outlineBtn : COMMON_STYLES.primaryBtn}
              >
                <Text
                  style={
                    hasPremiumAccess ? COMMON_STYLES.outlineBtnText : COMMON_STYLES.primaryBtnText
                  }
                >
                  {hasPremiumAccess ? t('profileManageBtn') : t('profileUnlockBtn')}
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Preferences Card */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>{t('profilePrefsTitle')}</Text>
          {user && (
            <View style={{ marginTop: 12, gap: 6 }}>
              <Text style={styles.fieldLabel}>{t('profileNameLabel')}</Text>
              <TextInput
                style={COMMON_STYLES.input}
                value={nameInput}
                onChangeText={setNameInput}
                placeholder={t('profileNamePlaceholder')}
              />
            </View>
          )}

          <Text style={[styles.fieldLabel, { marginTop: 12 }]}>{t('profileLanguageLabel')}</Text>
          <View style={styles.rowGap}>
            {SUPPORTED_LANGUAGES.map((opt) => (
              <Pressable
                key={opt.code}
                onPress={() => setLanguage(opt.code)}
                style={[styles.chip, language === opt.code && styles.chipActive]}
              >
                <Text style={[styles.chipText, language === opt.code && { color: '#FFFFFF' }]}>
                  {opt.nativeLabel}
                </Text>
              </Pressable>
            ))}
          </View>

          {FEATURES.rashifal && (
            <>
              <Text style={[styles.fieldLabel, { marginTop: 12 }]}>{t('profileRashiLabel')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowGap}>
                {RASHIFAL_LIST.map((r) => (
                  <Pressable
                    key={r.key}
                    onPress={() => setSelectedRashi(r.key)}
                    style={[styles.chip, selectedRashi === r.key && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, selectedRashi === r.key && { color: '#FFFFFF' }]}>
                      {r.symbol} {getRashiName(r, language)}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          )}

          <Pressable onPress={handleSavePrefs} style={[COMMON_STYLES.primaryBtn, { marginTop: 14 }]}>
            <Text style={COMMON_STYLES.primaryBtnText}>{t('profileSavePrefsBtn')}</Text>
          </Pressable>

          {saveMessage && (
            <View style={{ marginTop: 10 }}>
              <StateNotice variant="success" message={saveMessage} />
            </View>
          )}
        </View>

        {/* Daily Reminder Notification Preferences */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>{t('profileRemindersTitle')}</Text>
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
            {t('profileRemindersNote')}
          </Text>

          <View style={styles.switchRow}>
            <Text style={COMMON_STYLES.bodyText}>{t('profilePoojaReminder')}</Text>
            <Switch
              value={reminderPrefs.dailyPoojaEnabled}
              onValueChange={(v) => void handleToggleReminder('dailyPoojaEnabled', v)}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={COMMON_STYLES.bodyText}>{t('profileMantraReminder')}</Text>
            <Switch
              value={reminderPrefs.dailyMantraEnabled}
              onValueChange={(v) => void handleToggleReminder('dailyMantraEnabled', v)}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
            />
          </View>

          <Text style={[styles.fieldLabel, { marginTop: 10 }]}>{t('profileReminderTime')}</Text>
          <View style={styles.rowGap}>
            {TIME_OPTIONS.map((tOpt) => (
              <Pressable
                key={tOpt}
                onPress={() => void updateReminderPrefs({ preferredTime: tOpt }).then(setReminderMessage)}
                style={[styles.chip, reminderPrefs.preferredTime === tOpt && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    reminderPrefs.preferredTime === tOpt && { color: '#FFFFFF' },
                  ]}
                >
                  {tOpt}
                </Text>
              </Pressable>
            ))}
          </View>

          {reminderMessage && (
            <View style={{ marginTop: 10 }}>
              <StateNotice variant="info" message={reminderMessage} />
            </View>
          )}
        </View>

        {/* Favorite Mantras */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>
            {t('profileFavMantrasTitle', { count: favoriteMantras.length })}
          </Text>
          {favoriteMantras.length === 0 ? (
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
              {t('profileFavMantrasEmpty')}
            </Text>
          ) : (
            <View style={{ marginTop: 10, gap: 8 }}>
              {favoriteMantras.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => router.push(`/mantras/${m.slug}`)}
                  style={styles.listRow}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.btnLabel}>{getMantraTitle(m, language)}</Text>
                    <Text style={COMMON_STYLES.mutedText}>{getMantraDeityName(m, language)}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Favorite Audio */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>
            {t('profileFavAudioTitle', { count: favoriteAudios.length })}
          </Text>
          {favoriteAudios.length === 0 ? (
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
              {t('profileFavAudioEmpty')}
            </Text>
          ) : (
            <View style={{ marginTop: 10, gap: 8 }}>
              {favoriteAudios.map((a) => (
                <Pressable
                  key={a.id}
                  onPress={() => selectTrack(a.id, true)}
                  style={styles.listRow}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.btnLabel}>{getAudioTitle(a, language)}</Text>
                    <Text style={COMMON_STYLES.mutedText}>{getAudioDeityName(a, language)}</Text>
                  </View>
                  <Ionicons name="play-circle-outline" size={22} color={COLORS.primary} />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <JaapStreakCard showCta />

        {/* Jaap History */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>
            {t('profileJaapHistoryTitle', { count: jaapHistory.length })}
          </Text>
          {jaapHistory.length === 0 ? (
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
              {t('profileJaapHistoryEmpty')}
            </Text>
          ) : (
            <View style={{ marginTop: 10, gap: 8 }}>
              {jaapHistory.slice(0, 8).map((item) => {
                const linked = getMantraBySlug(item.mantraSlug);
                const label = linked ? getMantraTitle(linked, language) : item.mantraTitleHindi;
                return (
                  <View key={item.id} style={styles.listRow}>
                    <Text style={[styles.btnLabel, { flex: 1 }]}>
                      {label} ({item.completedCount}/{item.targetCount})
                    </Text>
                    <Text style={COMMON_STYLES.mutedText}>{item.dateIst}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowGap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  fieldLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  btnLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
});
