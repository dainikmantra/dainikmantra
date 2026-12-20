import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { getAudioDeityName, getAudioTitle } from '@dainikmantra/shared';
import { DeityPortraitView } from './DeityPortraitView';
import { StateNotice } from './StateNotice';
import { useMobileState } from '../context/MobileStateContext';
import { useTranslation } from '../i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../lib/theme';

function formatSecs(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const SPEEDS = [0.75, 1, 1.25, 1.5] as const;

export function FullAudioModal() {
  const { language, t } = useTranslation();
  const {
    activeAudioItem,
    audioStatus,
    audioError,
    audioCurrentTime,
    audioDuration,
    musicVolume,
    repeatMode,
    shuffleOn,
    playbackRate,
    isFullPlayerOpen,
    closeFullPlayer,
    toggleMusicPlay,
    playNextTrack,
    playPrevTrack,
    seekMusic,
    setMusicVolume,
    cycleRepeatMode,
    toggleShuffle,
    setPlaybackRate,
    isFavoriteAudio,
    toggleFavoriteAudio,
    downloadAudioTrack,
  } = useMobileState();

  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [barWidth, setBarWidth] = useState(1);

  if (!activeAudioItem) return null;

  const totalDur = audioDuration > 0 ? audioDuration : activeAudioItem.durationSeconds || 1;
  const progressRatio = Math.min(1, Math.max(0, audioCurrentTime / totalDur));
  const favored = isFavoriteAudio(activeAudioItem.id);

  const handleSave = async () => {
    const res = await downloadAudioTrack(activeAudioItem);
    setSaveFeedback(res.message);
  };

  return (
    <Modal
      visible={isFullPlayerOpen}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={closeFullPlayer}
    >
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.topRow}>
            <Pressable onPress={closeFullPlayer} style={styles.closeBtn}>
              <Ionicons name="chevron-down" size={24} color={COLORS.secondary} />
              <Text style={styles.closeText}>{t('musicCollapsePlayer')}</Text>
            </Pressable>
            <View style={COMMON_STYLES.badge}>
              <Text style={COMMON_STYLES.badgeText}>
                {activeAudioItem.category.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.portraitWrap}>
            <DeityPortraitView
              deityId={activeAudioItem.deityId}
              theme={activeAudioItem.deityTheme}
              deityNameHindi={getAudioDeityName(activeAudioItem, language)}
              width={230}
            />
          </View>

          <View style={styles.metaWrap}>
            <Text style={styles.title}>{getAudioTitle(activeAudioItem, language)}</Text>
            <Text style={styles.subTitle}>
              {getAudioDeityName(activeAudioItem, language)} • {activeAudioItem.sourceInfo}
            </Text>
          </View>

          {audioError && <StateNotice variant="warning" message={audioError} />}

          {/* Interactive Seek Bar */}
          <View style={styles.progressSection}>
            <Pressable
              onLayout={(e) => setBarWidth(Math.max(1, e.nativeEvent.layout.width))}
              onPress={(e) => {
                const ratio = Math.min(1, Math.max(0, e.nativeEvent.locationX / barWidth));
                seekMusic(ratio * totalDur);
              }}
              style={styles.trackBar}
            >
              <View style={[styles.trackFill, { width: `${progressRatio * 100}%` }]} />
            </Pressable>
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatSecs(audioCurrentTime)}</Text>
              <Text style={styles.timeText}>{formatSecs(totalDur)}</Text>
            </View>
          </View>

          {/* Main Playback Controls */}
          <View style={styles.mainControls}>
            <Pressable onPress={toggleShuffle} style={[styles.smallBtn, shuffleOn && styles.activePill]}>
              <Ionicons name="shuffle" size={20} color={shuffleOn ? '#FFFFFF' : COLORS.secondary} />
            </Pressable>

            <Pressable onPress={() => playPrevTrack()} style={styles.skipBtn}>
              <Ionicons name="play-skip-back" size={24} color={COLORS.secondary} />
            </Pressable>

            <Pressable onPress={toggleMusicPlay} style={styles.bigPlayBtn}>
              <Ionicons
                name={audioStatus === 'playing' ? 'pause' : 'play'}
                size={32}
                color="#FFFFFF"
              />
            </Pressable>

            <Pressable onPress={() => playNextTrack()} style={styles.skipBtn}>
              <Ionicons name="play-skip-forward" size={24} color={COLORS.secondary} />
            </Pressable>

            <Pressable onPress={cycleRepeatMode} style={[styles.smallBtn, repeatMode !== 'off' && styles.activePill]}>
              <Ionicons
                name="repeat"
                size={20}
                color={repeatMode !== 'off' ? '#FFFFFF' : COLORS.secondary}
              />
              <Text style={[styles.repeatText, repeatMode !== 'off' && { color: '#FFFFFF' }]}>
                {repeatMode === 'one' ? '1' : repeatMode === 'all' ? 'All' : 'Off'}
              </Text>
            </Pressable>
          </View>

          {/* Volume + Speed + Favorite + Download */}
          <View style={COMMON_STYLES.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.controlLabel}>
                {language === 'en' ? 'Volume' : 'ध्वनि'}: {Math.round(musicVolume * 100)}%
              </Text>
              <View style={styles.rowGap}>
                <Pressable
                  onPress={() => setMusicVolume(Math.max(0, musicVolume - 0.15))}
                  style={COMMON_STYLES.softBtn}
                >
                  <Ionicons name="volume-low" size={18} color={COLORS.secondary} />
                  <Text style={styles.softBtnText}>-</Text>
                </Pressable>
                <Pressable
                  onPress={() => setMusicVolume(Math.min(1, musicVolume + 0.15))}
                  style={COMMON_STYLES.softBtn}
                >
                  <Ionicons name="volume-high" size={18} color={COLORS.secondary} />
                  <Text style={styles.softBtnText}>+</Text>
                </Pressable>
              </View>
            </View>

            <View style={[styles.rowBetween, { marginTop: 14 }]}>
              <Text style={styles.controlLabel}>{t('musicSpeedLabel')}</Text>
              <View style={styles.rowGap}>
                {SPEEDS.map((sp) => (
                  <Pressable
                    key={sp}
                    onPress={() => setPlaybackRate(sp)}
                    style={[
                      styles.speedChip,
                      playbackRate === sp && styles.speedChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.speedChipText,
                        playbackRate === sp && { color: '#FFFFFF' },
                      ]}
                    >
                      {sp}x
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={[styles.rowGap, { marginTop: 16, flexWrap: 'wrap' }]}>
              <Pressable
                onPress={() => toggleFavoriteAudio(activeAudioItem.id)}
                style={[COMMON_STYLES.outlineBtn, { flex: 1 }]}
              >
                <Ionicons
                  name={favored ? 'heart' : 'heart-outline'}
                  size={18}
                  color={COLORS.secondary}
                />
                <Text style={COMMON_STYLES.outlineBtnText}>
                  {favored ? t('mantraRemoveFavorite') : t('mantraAddFavorite')}
                </Text>
              </Pressable>

              {activeAudioItem.downloadPermitted && (
                <Pressable
                  onPress={() => void handleSave()}
                  style={[COMMON_STYLES.primaryBtn, { flex: 1 }]}
                >
                  <Ionicons name="download-outline" size={18} color="#FFFFFF" />
                  <Text style={COMMON_STYLES.primaryBtnText}>{t('musicSaveOfflineBtn')}</Text>
                </Pressable>
              )}
            </View>

            {saveFeedback && (
              <View style={{ marginTop: 12 }}>
                <StateNotice variant="info" message={saveFeedback} />
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: 18,
    gap: 18,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  closeText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  portraitWrap: {
    alignItems: 'center',
    marginTop: 4,
  },
  metaWrap: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.secondary,
    textAlign: 'center',
  },
  subTitle: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  progressSection: {
    gap: 8,
  },
  trackBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  mainControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  bigPlayBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  skipBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallBtn: {
    paddingHorizontal: 10,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activePill: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  repeatText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowGap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  controlLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  softBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  speedChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  speedChipActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  speedChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
});
