import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  BRAND,
  getMantraMeaning,
  getMantraTitle,
} from '@dainikmantra/shared';
import { BrandHeader } from '../../src/components/BrandHeader';
import { CircularProgressSvg } from '../../src/components/CircularProgressSvg';
import { StateNotice } from '../../src/components/StateNotice';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useMobileState } from '../../src/context/MobileStateContext';
import { useTranslation } from '../../src/i18n';
import { JaapStreakCard } from '../../src/components/JaapStreakCard';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

function formatSecs(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function JaapScreen() {
  const router = useRouter();
  const { language, t } = useTranslation();
  const params = useLocalSearchParams<{ slug?: string }>();
  const { mantras, getMantraBySlug } = useDevotionalContent();

  const {
    user,
    isOffline,
    syncNotice,
    pendingSyncCount,
    activeJaap,
    jaapHistory,
    wasSessionRestored,
    vibrationEnabled,
    setActiveJaapMantra,
    setActiveJaapTarget,
    incrementJaap,
    undoJaap,
    resetJaap,
    pauseJaap,
    resumeJaap,
    startFreshJaapRound,
    toggleVibration,
    dismissRestoredNotice,
    syncPendingNow,
  } = useMobileState();

  const [customInput, setCustomInput] = useState('');
  const [customErr, setCustomErr] = useState<string | null>(null);
  const [displaySeconds, setDisplaySeconds] = useState(activeJaap.elapsedSeconds);

  useEffect(() => {
    if (params.slug) {
      const found = getMantraBySlug(params.slug);
      if (found) {
        setActiveJaapMantra(found.slug, found.suggestedCount);
      }
    }
  }, [params.slug, getMantraBySlug, setActiveJaapMantra]);

  useEffect(() => {
    const syncTimer = () => {
      if (activeJaap.isPaused || !activeJaap.lastResumedAtMs) {
        setDisplaySeconds(activeJaap.elapsedSeconds);
      } else {
        const delta = Math.max(0, Math.round((Date.now() - activeJaap.lastResumedAtMs) / 1000));
        setDisplaySeconds(activeJaap.elapsedSeconds + delta);
      }
    };
    syncTimer();

    if (activeJaap.isPaused || !activeJaap.lastResumedAtMs || activeJaap.isCompleted) {
      return;
    }
    const id = setInterval(syncTimer, 1000);
    return () => clearInterval(id);
  }, [activeJaap.elapsedSeconds, activeJaap.isCompleted, activeJaap.isPaused, activeJaap.lastResumedAtMs]);

  const currentMantra = getMantraBySlug(activeJaap.mantraSlug) ?? mantras[0];
  const isCompleted = activeJaap.count >= activeJaap.target;

  const confirmReset = () => {
    if (activeJaap.count === 0) return;
    Alert.alert(
      t('jaapResetDialogTitle'),
      t('jaapResetDialogBody'),
      [
        { text: t('cancel'), style: 'cancel' },
        { text: t('jaapResetConfirm'), style: 'destructive', onPress: resetJaap },
      ]
    );
  };

  const applyCustomTarget = () => {
    const parsed = Number.parseInt(customInput, 10);
    if (Number.isNaN(parsed) || parsed < 1 || parsed > 10008) {
      setCustomErr(t('jaapCustomTargetError'));
      return;
    }
    setCustomErr(null);
    setActiveJaapTarget(parsed);
    setCustomInput('');
  };

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top']}>
      <BrandHeader title={t('jaapHeaderTitle')} showMusicShortcut />
      <LockedFeatureWrapper
        variant="screen"
        titleHindi={t('lockJaapTitle')}
        descriptionHindi={t('lockJaapDesc')}
      >
        <ScrollView
          contentContainerStyle={COMMON_STYLES.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
        <View style={styles.statusRow}>
          <View style={COMMON_STYLES.badge}>
            <Text style={COMMON_STYLES.badgeText}>
              {user
                ? isOffline
                  ? t('jaapLocalOffline')
                  : t('jaapCloudSynced')
                : t('jaapGuestLocal')}
            </Text>
          </View>
          {pendingSyncCount > 0 && user && (
            <Pressable onPress={() => void syncPendingNow()} style={COMMON_STYLES.softBtn}>
              <Text style={styles.smallLink}>
                {t('jaapHistorySyncBtn', { count: pendingSyncCount })}
              </Text>
            </Pressable>
          )}
        </View>

        {syncNotice && <StateNotice variant="info" message={syncNotice} />}

        {wasSessionRestored && activeJaap.count > 0 && (
          <StateNotice
            variant="info"
            message={`${t('jaapSessionRestored')} (${currentMantra ? getMantraTitle(currentMantra, language) : ''}: ${activeJaap.count}/${activeJaap.target})`}
            actionLabel={t('jaapResume')}
            onAction={() => {
              resumeJaap();
              dismissRestoredNotice();
            }}
          />
        )}

        {/* Mantra Selector */}
        <View style={COMMON_STYLES.card}>
          <Text style={styles.label}>{t('jaapSelectMantra')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mantraPills}>
            {mantras.slice(0, 14).map((m) => {
              const active = m.slug === currentMantra?.slug;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setActiveJaapMantra(m.slug, m.suggestedCount)}
                  style={[styles.mantraPill, active && styles.mantraPillActive]}
                >
                  <Text style={[styles.mantraPillText, active && { color: '#FFFFFF' }]}>
                    {getMantraTitle(m, language)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {currentMantra && (
            <View style={{ marginTop: 12, gap: 10 }}>
              <View style={COMMON_STYLES.sanskritBox}>
                <Text style={COMMON_STYLES.sanskritText}>{currentMantra.sanskritDevanagari}</Text>
              </View>
              <Text style={COMMON_STYLES.bodyText}>
                <Text style={{ fontWeight: '700' }}>{t('homePronunciationLabel')}: </Text>
                {currentMantra.hindiPronunciation}
              </Text>
              <Text style={COMMON_STYLES.mutedText}>
                <Text style={{ fontWeight: '700', color: COLORS.text }}>
                  {t('homeMeaningLabel')}:{' '}
                </Text>
                {getMantraMeaning(currentMantra, language)}
              </Text>
              <Pressable
                onPress={() => router.push(`/mantras/${currentMantra.slug}`)}
                style={{ alignSelf: 'flex-start' }}
              >
                <Text style={styles.smallLink}>{t('mantraFullDetailsBtn')} →</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Main Interactive Circular Counter */}
        <View style={[COMMON_STYLES.cardHighlight, { alignItems: 'center', gap: 16 }]}>
          <View style={styles.timerRow}>
            <Ionicons name="time-outline" size={16} color={COLORS.textMuted} />
            <Text style={COMMON_STYLES.mutedText}>
              {t('jaapDurationLabel')} {formatSecs(displaySeconds)}
            </Text>
          </View>

          <Pressable
            onPress={() => {
              if (currentMantra) {
                incrementJaap(currentMantra.titleHindi);
              }
            }}
            disabled={activeJaap.isPaused}
            style={({ pressed }) => [
              styles.tapRing,
              pressed && { transform: [{ scale: 0.97 }] },
              activeJaap.isPaused && { opacity: 0.55 },
            ]}
            accessibilityLabel={t('jaapTapA11y')}
          >
            <CircularProgressSvg current={activeJaap.count} target={activeJaap.target} size={208} />
          </Pressable>

          <Text style={styles.tapHint}>
            {activeJaap.isPaused ? t('jaapTapPausedHint') : t('jaapTapHint')}
          </Text>

          {isCompleted && (
            <View style={{ width: '100%', gap: 10 }}>
              <StateNotice
                variant="success"
                message={`${t('jaapCompletionMessage', { target: activeJaap.target })} (${formatSecs(displaySeconds)})`}
              />
              <Pressable onPress={startFreshJaapRound} style={COMMON_STYLES.primaryBtn}>
                <Text style={COMMON_STYLES.primaryBtnText}>{t('jaapStartFreshRound')}</Text>
              </Pressable>
            </View>
          )}

          {/* Counter Control Buttons */}
          <View style={styles.controlsGrid}>
            <Pressable
              onPress={undoJaap}
              disabled={activeJaap.count === 0}
              style={[COMMON_STYLES.softBtn, activeJaap.count === 0 && { opacity: 0.45 }]}
            >
              <Ionicons name="arrow-undo-outline" size={17} color={COLORS.secondary} />
              <Text style={styles.controlText}>{t('jaapUndo')}</Text>
            </Pressable>

            <Pressable
              onPress={activeJaap.isPaused ? resumeJaap : pauseJaap}
              style={COMMON_STYLES.softBtn}
            >
              <Ionicons
                name={activeJaap.isPaused ? 'play-outline' : 'pause-outline'}
                size={17}
                color={COLORS.secondary}
              />
              <Text style={styles.controlText}>
                {activeJaap.isPaused ? t('jaapResume') : t('jaapPause')}
              </Text>
            </Pressable>

            <Pressable
              onPress={confirmReset}
              disabled={activeJaap.count === 0}
              style={[COMMON_STYLES.softBtn, activeJaap.count === 0 && { opacity: 0.45 }]}
            >
              <Ionicons name="refresh-outline" size={17} color={COLORS.secondary} />
              <Text style={styles.controlText}>{t('jaapReset')}</Text>
            </Pressable>

            <Pressable onPress={toggleVibration} style={COMMON_STYLES.softBtn}>
              <Ionicons
                name={vibrationEnabled ? 'phone-portrait' : 'phone-portrait-outline'}
                size={17}
                color={COLORS.secondary}
              />
              <Text style={styles.controlText}>
                {vibrationEnabled ? t('jaapVibrationOn') : t('jaapVibrationOff')}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Target Selection */}
        <View style={COMMON_STYLES.card}>
          <Text style={styles.label}>{t('jaapTargetHeading')}</Text>
          <View style={styles.targetsRow}>
            {BRAND.jaapPresets.map((preset) => {
              const selected = activeJaap.target === preset;
              return (
                <Pressable
                  key={preset}
                  onPress={() => setActiveJaapTarget(preset)}
                  style={[styles.targetChip, selected && styles.targetChipActive]}
                >
                  <Text style={[styles.targetChipText, selected && { color: '#FFFFFF' }]}>
                    {preset}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.customRow}>
            <TextInput
              style={[COMMON_STYLES.input, { flex: 1 }]}
              placeholder={t('jaapCustomPlaceholder')}
              keyboardType="number-pad"
              value={customInput}
              onChangeText={setCustomInput}
            />
            <Pressable onPress={applyCustomTarget} style={COMMON_STYLES.outlineBtn}>
              <Text style={COMMON_STYLES.outlineBtnText}>{t('jaapApplyTargetBtn')}</Text>
            </Pressable>
          </View>
          {customErr && <Text style={styles.errText}>{customErr}</Text>}
        </View>

        {/* Recent History */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>
            {t('jaapHistoryTitle', { count: jaapHistory.length })}
          </Text>
          {jaapHistory.length === 0 ? (
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
              {t('jaapHistoryEmpty')}
            </Text>
          ) : (
            <View style={{ marginTop: 10, gap: 8 }}>
              {jaapHistory.slice(0, 8).map((item) => {
                const linked = getMantraBySlug(item.mantraSlug);
                const label = linked ? getMantraTitle(linked, language) : item.mantraTitleHindi;
                return (
                  <View key={item.id} style={styles.historyRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.historyTitle}>{label}</Text>
                      <Text style={COMMON_STYLES.mutedText}>
                        {item.completedCount}/{item.targetCount} • {formatSecs(item.durationSeconds)} • {item.dateIst}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.statusBadge,
                        item.status === 'completed' ? { color: COLORS.success } : { color: COLORS.warning },
                      ]}
                    >
                      {item.status === 'completed' ? t('jaapStatusCompleted') : t('jaapStatusPaused')}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <JaapStreakCard />
        </ScrollView>
      </LockedFeatureWrapper>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  mantraPills: {
    gap: 8,
    paddingTop: 10,
  },
  mantraPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  mantraPillActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  mantraPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  smallLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tapRing: {
    borderRadius: 110,
    padding: 6,
    backgroundColor: COLORS.card,
  },
  tapHint: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  controlsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  controlText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  targetsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  targetChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  targetChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  targetChipText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  customRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  errText: {
    marginTop: 6,
    color: COLORS.error,
    fontSize: 12.5,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  statusBadge: {
    fontSize: 12.5,
    fontWeight: '800',
  },
});
