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
import { BRAND } from '@dainikmantra/shared';
import { BrandHeader } from '../../src/components/BrandHeader';
import { CircularProgressSvg } from '../../src/components/CircularProgressSvg';
import { StateNotice } from '../../src/components/StateNotice';
import { LockedFeatureWrapper } from '../../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../../src/context/ContentContext';
import { useMobileState } from '../../src/context/MobileStateContext';
import { COLORS, COMMON_STYLES, RADIUS } from '../../src/lib/theme';

function formatSecs(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function JaapScreen() {
  const router = useRouter();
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
      'जप रीसेट करें?',
      'क्या आप वर्तमान जप गिनती को शून्य (0) करना चाहते हैं?',
      [
        { text: 'रद्द करें', style: 'cancel' },
        { text: 'हाँ, रीसेट करें', style: 'destructive', onPress: resetJaap },
      ]
    );
  };

  const applyCustomTarget = () => {
    const parsed = Number.parseInt(customInput, 10);
    if (Number.isNaN(parsed) || parsed < 1 || parsed > 10008) {
      setCustomErr('1 से 10008 के बीच मान्य संख्या लिखें।');
      return;
    }
    setCustomErr(null);
    setActiveJaapTarget(parsed);
    setCustomInput('');
  };

  return (
    <SafeAreaView style={COMMON_STYLES.screen} edges={['top']}>
      <BrandHeader title="मंत्र जप काउंटर" showMusicShortcut />
      <LockedFeatureWrapper
        variant="screen"
        titleHindi="मंत्र जप काउंटर अनलॉक करें"
        descriptionHindi="11, 21, 51, 108 व कस्टम लक्ष्य, कंपन फीडबैक एवं क्लाउड इतिहास सहेजने के लिए 2-दिन ट्रायल शुरू करें।"
      >
        <ScrollView
          contentContainerStyle={COMMON_STYLES.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
        <View style={styles.statusRow}>
          <View style={COMMON_STYLES.badge}>
            <Text style={COMMON_STYLES.badgeText}>
              {user ? (isOffline ? 'ऑफ़लाइन स्थानीय कतार' : 'क्लाउड सिंक सक्रिय') : 'अतिथि स्थानीय सत्र'}
            </Text>
          </View>
          {pendingSyncCount > 0 && user && (
            <Pressable onPress={() => void syncPendingNow()} style={COMMON_STYLES.softBtn}>
              <Text style={styles.smallLink}>सिंक लंबित ({pendingSyncCount})</Text>
            </Pressable>
          )}
        </View>

        {syncNotice && <StateNotice variant="info" message={syncNotice} />}

        {wasSessionRestored && activeJaap.count > 0 && (
          <StateNotice
            variant="info"
            message={`पिछला अधूरा सत्र (${currentMantra?.titleHindi}: ${activeJaap.count}/${activeJaap.target}) पुनर्स्थापित हुआ।`}
            actionLabel="जारी रखें"
            onAction={() => {
              resumeJaap();
              dismissRestoredNotice();
            }}
          />
        )}

        {/* Mantra Selector */}
        <View style={COMMON_STYLES.card}>
          <Text style={styles.label}>मंत्र चुनें:</Text>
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
                    {m.titleHindi}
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
                <Text style={{ fontWeight: '700' }}>उच्चारण: </Text>
                {currentMantra.hindiPronunciation}
              </Text>
              <Text style={COMMON_STYLES.mutedText}>
                <Text style={{ fontWeight: '700', color: COLORS.text }}>अर्थ: </Text>
                {currentMantra.hindiMeaning}
              </Text>
              <Pressable
                onPress={() => router.push(`/mantras/${currentMantra.slug}`)}
                style={{ alignSelf: 'flex-start' }}
              >
                <Text style={styles.smallLink}>संपूर्ण विवरण व शब्दार्थ देखें →</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Main Interactive Circular Counter */}
        <View style={[COMMON_STYLES.cardHighlight, { alignItems: 'center', gap: 16 }]}>
          <View style={styles.timerRow}>
            <Ionicons name="time-outline" size={16} color={COLORS.textMuted} />
            <Text style={COMMON_STYLES.mutedText}>अवधि: {formatSecs(displaySeconds)}</Text>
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
            accessibilityLabel="जप गिनती बढ़ाएँ"
          >
            <CircularProgressSvg current={activeJaap.count} target={activeJaap.target} size={208} />
          </Pressable>

          <Text style={styles.tapHint}>
            {activeJaap.isPaused
              ? 'सत्र रुका हुआ है — जारी रखने के लिए Resume दबाएँ'
              : 'प्रत्येक मंत्र उच्चारण पर गोले को स्पर्श करें'}
          </Text>

          {isCompleted && (
            <View style={{ width: '100%', gap: 10 }}>
              <StateNotice
                variant="success"
                message={`साधना पूर्ण! आपने ${activeJaap.target} जप (${formatSecs(displaySeconds)}) पूरे किए।`}
              />
              <Pressable onPress={startFreshJaapRound} style={COMMON_STYLES.primaryBtn}>
                <Text style={COMMON_STYLES.primaryBtnText}>नया जप चक्र शुरू करें</Text>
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
              <Text style={styles.controlText}>Undo</Text>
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
              <Text style={styles.controlText}>{activeJaap.isPaused ? 'Resume' : 'Pause'}</Text>
            </Pressable>

            <Pressable
              onPress={confirmReset}
              disabled={activeJaap.count === 0}
              style={[COMMON_STYLES.softBtn, activeJaap.count === 0 && { opacity: 0.45 }]}
            >
              <Ionicons name="refresh-outline" size={17} color={COLORS.secondary} />
              <Text style={styles.controlText}>Reset</Text>
            </Pressable>

            <Pressable onPress={toggleVibration} style={COMMON_STYLES.softBtn}>
              <Ionicons
                name={vibrationEnabled ? 'phone-portrait' : 'phone-portrait-outline'}
                size={17}
                color={COLORS.secondary}
              />
              <Text style={styles.controlText}>
                कंपन: {vibrationEnabled ? 'ON' : 'OFF'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Target Selection */}
        <View style={COMMON_STYLES.card}>
          <Text style={styles.label}>जप लक्ष्य (11, 21, 51, 108 या कस्टम)</Text>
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
              placeholder="कस्टम संख्या (जैसे 54)"
              keyboardType="number-pad"
              value={customInput}
              onChangeText={setCustomInput}
            />
            <Pressable onPress={applyCustomTarget} style={COMMON_STYLES.outlineBtn}>
              <Text style={COMMON_STYLES.outlineBtnText}>लागू करें</Text>
            </Pressable>
          </View>
          {customErr && <Text style={styles.errText}>{customErr}</Text>}
        </View>

        {/* Recent History */}
        <View style={COMMON_STYLES.card}>
          <Text style={COMMON_STYLES.sectionTitle}>जप इतिहास ({jaapHistory.length})</Text>
          {jaapHistory.length === 0 ? (
            <Text style={[COMMON_STYLES.mutedText, { marginTop: 8 }]}>
              अभी कोई पूर्ण या रुका हुआ जप सत्र दर्ज नहीं है।
            </Text>
          ) : (
            <View style={{ marginTop: 10, gap: 8 }}>
              {jaapHistory.slice(0, 8).map((item) => (
                <View key={item.id} style={styles.historyRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.historyTitle}>{item.mantraTitleHindi}</Text>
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
                    {item.status === 'completed' ? 'पूर्ण' : 'रुका'}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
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
