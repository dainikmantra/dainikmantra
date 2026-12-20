import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { getAudioDeityName, getAudioTitle } from '@dainikmantra/shared';
import { useMobileState } from '../context/MobileStateContext';
import { useTranslation } from '../i18n';
import { COLORS, RADIUS } from '../lib/theme';

export function MiniAudioBar() {
  const { language, t } = useTranslation();
  const {
    activeAudioItem,
    audioStatus,
    audioError,
    toggleMusicPlay,
    playNextTrack,
    openFullPlayer,
    stopMusic,
  } = useMobileState();

  const shouldShow =
    audioStatus === 'playing' ||
    audioStatus === 'paused' ||
    audioStatus === 'loading' ||
    audioStatus === 'error' ||
    audioStatus === 'unavailable';

  if (!shouldShow || !activeAudioItem) return null;

  return (
    <View style={styles.wrapper}>
      <Pressable onPress={openFullPlayer} style={styles.infoArea}>
        <Ionicons name="musical-notes" size={20} color={COLORS.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {getAudioTitle(activeAudioItem, language)}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {audioError ? audioError : getAudioDeityName(activeAudioItem, language)}
          </Text>
        </View>
      </Pressable>

      <View style={styles.controls}>
        <Pressable
          onPress={toggleMusicPlay}
          style={styles.playBtn}
          accessibilityLabel={audioStatus === 'playing' ? t('homePauseBtn') : t('homePlayBtn')}
        >
          <Ionicons
            name={audioStatus === 'playing' ? 'pause' : 'play'}
            size={18}
            color="#FFFFFF"
          />
        </Pressable>
        <Pressable
          onPress={() => playNextTrack()}
          style={styles.iconBtn}
          accessibilityLabel={t('next')}
        >
          <Ionicons name="play-skip-forward" size={18} color={COLORS.secondary} />
        </Pressable>
        <Pressable
          onPress={stopMusic}
          style={styles.iconBtn}
          accessibilityLabel={t('musicHideMiniPlayer')}
        >
          <Ionicons name="close" size={18} color={COLORS.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFDF8',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    shadowColor: '#35251F',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
    gap: 10,
  },
  infoArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  subtitle: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
