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
import { RASHIFAL_LIST, formatSubscriptionStatusHindi } from '@dainikmantra/shared';
import { BrandHeader } from '../../src/components/BrandHeader';
import { DevTestingPanel } from '../../src/components/dev/DevTestingPanel';
import { StateNotice } from '../../src/components/StateNotice';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useMobileState } from '../../src/context/MobileStateContext';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';
import { requestNotificationPermission } from '../../src/services/notificationService';
import { maskIndianPhone } from '../../src/services/phoneAuthService';

const TIME_OPTIONS = ['05:30', '06:30', '07:30', '19:00'] as const;

export default function ProfileScreen() {
  const router = useRouter();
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
  const [langInput, setLangInput] = useState<'hi' | 'en'>(user?.preferredLanguage ?? 'hi');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [reminderMessage, setReminderMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setNameInput(user.fullName);
      setLangInput(user.preferredLanguage);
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
      preferredLanguage: langInput,
      selectedRashi,
    });
    setSaveMessage('आपकी प्रोफ़ाइल और प्राथमिकताएँ सहेज ली गई हैं।');
    setTimeout(() => setSaveMessage(null), 2500);
  };

  const handleToggleReminder = async (
    field: 'dailyPoojaEnabled' | 'dailyMantraEnabled',
    nextVal: boolean
  ) => {
    if (nextVal) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        setReminderMessage(
          'सूचना अनुमति अस्वीकृत है — बिना आपकी अनुमति के कोई सूचना नहीं भेजी जाएगी।'
        );
        return;
      }
    }
    const msg = await updateReminderPrefs({ [field]: nextVal });
    setReminderMessage(msg);
  };

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top']}>
      <BrandHeader title="साधक प्रोफ़ाइल" showMusicShortcut />
      <ScrollView
        contentContainerStyle={COMMON_STYLES.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        {syncNotice && <StateNotice variant="info" message={syncNotice} />}

        {/* Auth Account Card (Phone OTP only) */}
        <View style={COMMON_STYLES.cardHighlight}>
          {authLoading ? (
            <Text style={COMMON_STYLES.mutedText}>सत्र स्थिति जांची जा रही है...</Text>
          ) : user ? (
            <View style={{ gap: 10 }}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={COMMON_STYLES.sectionTitle}>{user.fullName}</Text>
                  <Text style={COMMON_STYLES.mutedText}>
                    {user.phoneNumber
                      ? maskIndianPhone(user.phoneNumber)
                      : user.email || 'मोबाइल सत्यापित साधक'}
                  </Text>
                </View>
                <Pressable onPress={() => void logoutSession()} style={COMMON_STYLES.outlineBtn}>
                  <Ionicons name="log-out-outline" size={18} color={COLORS.secondary} />
                  <Text style={COMMON_STYLES.outlineBtnText}>Logout</Text>
                </Pressable>
              </View>

              {pendingSyncCount > 0 && (
                <Pressable onPress={() => void syncPendingNow()} style={COMMON_STYLES.softBtn}>
                  <Ionicons name="cloud-upload-outline" size={17} color={COLORS.secondary} />
                  <Text style={styles.btnLabel}>ऑफ़लाइन जप अभी सिंक करें ({pendingSyncCount})</Text>
                </Pressable>
              )}
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <Text style={COMMON_STYLES.sectionTitle}>अतिथि मोड (Guest Mode)</Text>
              <Text style={COMMON_STYLES.mutedText}>
                अपने +91 मोबाइल नंबर व OTP से लॉगिन करके सदस्यता, जप इतिहास और पसंदीदा मंत्र सुरक्षित रखें।
              </Text>
              <Pressable onPress={() => router.push('/auth')} style={COMMON_STYLES.primaryBtn}>
                <Ionicons name="call-outline" size={18} color="#FFFFFF" />
                <Text style={COMMON_STYLES.primaryBtnText}>मोबाइल OTP से लॉगिन करें</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Subscription Status & Management Card */}
        <View style={COMMON_STYLES.card}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={COMMON_STYLES.sectionTitle}>मेरी सदस्यता (Subscription)</Text>
              <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
                स्थिति:{' '}
                {subscription
                  ? formatSubscriptionStatusHindi(subscription.subscriptionStatus)
                  : 'निःशुल्क पूर्वावलोकन'}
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
                {hasPremiumAccess ? 'प्रबंधित करें' : 'अनलॉक करें'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Preferences Card */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>प्राथमिकताएँ (Preferences)</Text>
          {user && (
            <View style={{ marginTop: 12, gap: 6 }}>
              <Text style={styles.fieldLabel}>पूरा नाम (Full Name)</Text>
              <TextInput
                style={COMMON_STYLES.input}
                value={nameInput}
                onChangeText={setNameInput}
                placeholder="आपका नाम"
              />
            </View>
          )}

          <Text style={[styles.fieldLabel, { marginTop: 12 }]}>पसंदीदा भाषा (Language)</Text>
          <View style={styles.rowGap}>
            {(['hi', 'en'] as const).map((lang) => (
              <Pressable
                key={lang}
                onPress={() => setLangInput(lang)}
                style={[styles.chip, langInput === lang && styles.chipActive]}
              >
                <Text style={[styles.chipText, langInput === lang && { color: '#FFFFFF' }]}>
                  {lang === 'hi' ? 'हिंदी' : 'English'}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.fieldLabel, { marginTop: 12 }]}>मेरी राशि (Zodiac Sign)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowGap}>
            {RASHIFAL_LIST.map((r) => (
              <Pressable
                key={r.key}
                onPress={() => setSelectedRashi(r.key)}
                style={[styles.chip, selectedRashi === r.key && styles.chipActive]}
              >
                <Text style={[styles.chipText, selectedRashi === r.key && { color: '#FFFFFF' }]}>
                  {r.symbol} {r.nameHindi}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <Pressable onPress={handleSavePrefs} style={[COMMON_STYLES.primaryBtn, { marginTop: 14 }]}>
            <Text style={COMMON_STYLES.primaryBtnText}>प्राथमिकताएँ सहेजें</Text>
          </Pressable>

          {saveMessage && (
            <View style={{ marginTop: 10 }}>
              <StateNotice variant="success" message={saveMessage} />
            </View>
          )}
        </View>

        {/* Daily Reminder Notification Preferences */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>दैनिक रिमाइंडर (Opt-In Notifications)</Text>
          <Text style={[COMMON_STYLES.mutedText, { marginTop: 4 }]}>
            बिना आपकी अनुमति के कोई सूचना नहीं भेजी जाएगी।
          </Text>

          <View style={styles.switchRow}>
            <Text style={COMMON_STYLES.bodyText}>दैनिक पूजा रिमाइंडर</Text>
            <Switch
              value={reminderPrefs.dailyPoojaEnabled}
              onValueChange={(v) => void handleToggleReminder('dailyPoojaEnabled', v)}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={COMMON_STYLES.bodyText}>दैनिक मंत्र जप रिमाइंडर</Text>
            <Switch
              value={reminderPrefs.dailyMantraEnabled}
              onValueChange={(v) => void handleToggleReminder('dailyMantraEnabled', v)}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
            />
          </View>

          <Text style={[styles.fieldLabel, { marginTop: 10 }]}>रिमाइंडर समय (IST):</Text>
          <View style={styles.rowGap}>
            {TIME_OPTIONS.map((t) => (
              <Pressable
                key={t}
                onPress={() => void updateReminderPrefs({ preferredTime: t }).then(setReminderMessage)}
                style={[styles.chip, reminderPrefs.preferredTime === t && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    reminderPrefs.preferredTime === t && { color: '#FFFFFF' },
                  ]}
                >
                  {t}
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
          <Text style={COMMON_STYLES.sectionTitle}>पसंदीदा मंत्र ({favoriteMantras.length})</Text>
          {favoriteMantras.length === 0 ? (
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
              अभी कोई मंत्र पसंदीदा में नहीं है।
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
                    <Text style={styles.btnLabel}>{m.titleHindi}</Text>
                    <Text style={COMMON_STYLES.mutedText}>{m.deityHindi}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Favorite Audio */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>पसंदीदा भक्ति ऑडियो ({favoriteAudios.length})</Text>
          {favoriteAudios.length === 0 ? (
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
              भक्ति संगीत से किसी ट्रैक को ❤️ करके यहाँ सहेजें।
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
                    <Text style={styles.btnLabel}>{a.titleHindi}</Text>
                    <Text style={COMMON_STYLES.mutedText}>{a.deityNameHindi}</Text>
                  </View>
                  <Ionicons name="play-circle-outline" size={22} color={COLORS.primary} />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Jaap History */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>मेरा जप इतिहास ({jaapHistory.length})</Text>
          {jaapHistory.length === 0 ? (
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 6 }]}>
              अभी कोई जप सत्र सहेजा नहीं गया है।
            </Text>
          ) : (
            <View style={{ marginTop: 10, gap: 8 }}>
              {jaapHistory.slice(0, 8).map((item) => (
                <View key={item.id} style={styles.listRow}>
                  <Text style={[styles.btnLabel, { flex: 1 }]}>
                    {item.mantraTitleHindi} ({item.completedCount}/{item.targetCount})
                  </Text>
                  <Text style={COMMON_STYLES.mutedText}>{item.dateIst}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <DevTestingPanel />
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
