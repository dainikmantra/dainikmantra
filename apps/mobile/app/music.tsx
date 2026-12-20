import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  AARTI_CATALOG,
  BHAKTI_AUDIO_CATEGORIES,
  getAartiDeityName,
  getAartiNote,
  getAartiTitle,
  getAudioDeityName,
  getAudioTitle,
  getBhaktiCategoryLabel,
  getDeityName,
  type AudioItem,
  type BhaktiAudioCategoryKey,
} from '@dainikmantra/shared';
import { DeityPortraitView } from '../src/components/DeityPortraitView';
import { StateNotice } from '../src/components/StateNotice';
import { LockedFeatureWrapper } from '../src/components/subscription/LockedFeatureWrapper';
import { useDevotionalContent } from '../src/context/ContentContext';
import { useMobileState } from '../src/context/MobileStateContext';
import { useTranslation } from '../src/i18n';
import { COLORS, COMMON_STYLES, RADIUS } from '../src/lib/theme';

export default function MusicScreen() {
  const router = useRouter();
  const { language, t } = useTranslation();
  const { deities, audioTracks, getAudioById } = useDevotionalContent();

  const {
    activeTrackId,
    activeAudioItem,
    audioStatus,
    audioError,
    isFavoriteAudio,
    selectTrack,
    toggleMusicPlay,
    openFullPlayer,
    toggleFavoriteAudio,
    downloadAudioTrack,
  } = useMobileState();

  const [selectedCategory, setSelectedCategory] = useState<BhaktiAudioCategoryKey | 'all'>('all');
  const [selectedDeityId, setSelectedDeityId] = useState<string>('deity-shiva');
  const [query, setQuery] = useState('');
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);

  const filteredAudio = useMemo(() => {
    const q = query.trim().toLowerCase();
    return audioTracks.filter((item) => {
      if (item.publicationStatus !== 'PUBLISHED' || item.availabilityStatus !== 'AVAILABLE') {
        return false;
      }
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.titleHindi.toLowerCase().includes(q) ||
        item.titleEnglish.toLowerCase().includes(q) ||
        item.deityNameHindi.toLowerCase().includes(q)
      );
    });
  }, [audioTracks, query, selectedCategory]);

  const filteredAartis = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AARTI_CATALOG.filter((entry) => {
      if (!q) return true;
      return (
        entry.aartiTitleHindi.toLowerCase().includes(q) ||
        entry.aartiTitleEnglish.toLowerCase().includes(q) ||
        entry.deityNameHindi.toLowerCase().includes(q)
      );
    });
  }, [query]);

  const selectedDeity = deities.find((d) => d.id === selectedDeityId) ?? deities[0];
  const deityAudio = audioTracks.filter(
    (a) =>
      a.deityId === selectedDeity?.id &&
      a.publicationStatus === 'PUBLISHED' &&
      a.availabilityStatus === 'AVAILABLE'
  );

  const handleSave = async (item: AudioItem) => {
    const res = await downloadAudioTrack(item);
    setDownloadMsg(res.message);
  };

  return (
    <LockedFeatureWrapper
      variant="screen"
      titleHindi={t('lockAudioTitle')}
      descriptionHindi={t('lockAudioDesc')}
    >
      <ScrollView
        style={COMMON_STYLES.screen}
        contentContainerStyle={COMMON_STYLES.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
      <StateNotice
        variant="info"
        message={t('musicAvailabilityBanner', { count: audioTracks.length })}
      />

      {audioError && <StateNotice variant="warning" message={audioError} />}
      {downloadMsg && <StateNotice variant="info" message={downloadMsg} />}

      {/* Active Player Card */}
      {activeAudioItem && (
        <View style={COMMON_STYLES.cardHighlight}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.activeLabel}>{t('musicCurrentPlayer')}</Text>
              <Text style={COMMON_STYLES.sectionTitle}>
                {getAudioTitle(activeAudioItem, language)}
              </Text>
              <Text style={COMMON_STYLES.mutedText}>
                {getAudioDeityName(activeAudioItem, language)} • {activeAudioItem.durationLabel}
              </Text>
            </View>
            <Pressable onPress={toggleMusicPlay} style={styles.bigPlay}>
              <Ionicons
                name={audioStatus === 'playing' ? 'pause' : 'play'}
                size={24}
                color="#FFFFFF"
              />
            </Pressable>
          </View>
          <Pressable
            onPress={openFullPlayer}
            style={[COMMON_STYLES.outlineBtn, { marginTop: 12 }]}
          >
            <Ionicons name="expand-outline" size={18} color={COLORS.secondary} />
            <Text style={COMMON_STYLES.outlineBtnText}>{t('homeFullPlayerBtn')}</Text>
          </Pressable>
        </View>
      )}

      {/* Search & Category Filter */}
      <View style={COMMON_STYLES.card}>
        <TextInput
          style={COMMON_STYLES.input}
          placeholder={t('musicSearchPlaceholder')}
          value={query}
          onChangeText={setQuery}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
          <Pressable
            onPress={() => setSelectedCategory('all')}
            style={[styles.pill, selectedCategory === 'all' && styles.pillActive]}
          >
            <Text style={[styles.pillText, selectedCategory === 'all' && { color: '#FFFFFF' }]}>
              {t('musicAllCategories')} ({audioTracks.length})
            </Text>
          </Pressable>
          {BHAKTI_AUDIO_CATEGORIES.map((cat) => (
            <Pressable
              key={cat.key}
              onPress={() => setSelectedCategory(cat.key)}
              style={[styles.pill, selectedCategory === cat.key && styles.pillActive]}
            >
              <Text style={[styles.pillText, selectedCategory === cat.key && { color: '#FFFFFF' }]}>
                {getBhaktiCategoryLabel(cat, language)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Available Tracks */}
      <View style={COMMON_STYLES.card}>
        <Text style={COMMON_STYLES.sectionTitle}>
          {t('musicAvailableTracksTitle', { count: filteredAudio.length })}
        </Text>
        {filteredAudio.length === 0 ? (
          <View style={{ marginTop: 10 }}>
            <StateNotice
              variant="info"
              message={t('musicAudioUnavailableNotice')}
            />
          </View>
        ) : (
          <View style={{ marginTop: 12, gap: 12 }}>
            {filteredAudio.map((item) => {
              const isPlayingThis = item.id === activeTrackId && audioStatus === 'playing';
              const favored = isFavoriteAudio(item.id);
              return (
                <View key={item.id} style={styles.trackCard}>
                  <View style={styles.trackHeader}>
                    <View style={{ width: 52 }}>
                      <DeityPortraitView
                        deityId={item.deityId}
                        theme={item.deityTheme}
                        deityNameHindi={getAudioDeityName(item, language)}
                        height={64}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.trackTitle}>{getAudioTitle(item, language)}</Text>
                      <Text style={COMMON_STYLES.mutedText}>
                        {getAudioDeityName(item, language)} • {item.durationLabel}
                      </Text>
                      <Text style={[COMMON_STYLES.mutedText, { fontSize: 11.5 }]}>
                        {item.sourceInfo}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.btnRow}>
                    <Pressable
                      onPress={() =>
                        item.id === activeTrackId ? toggleMusicPlay() : selectTrack(item.id, true)
                      }
                      style={[COMMON_STYLES.primaryBtn, { flex: 1, minHeight: 40, paddingVertical: 8 }]}
                    >
                      <Ionicons
                        name={isPlayingThis ? 'pause' : 'play'}
                        size={16}
                        color="#FFFFFF"
                      />
                      <Text style={COMMON_STYLES.primaryBtnText}>
                        {isPlayingThis ? t('homePauseBtn') : t('homePlayBtn')}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => toggleFavoriteAudio(item.id)}
                      style={[COMMON_STYLES.softBtn, { paddingHorizontal: 12 }]}
                    >
                      <Ionicons
                        name={favored ? 'heart' : 'heart-outline'}
                        size={18}
                        color={COLORS.secondary}
                      />
                    </Pressable>

                    {item.downloadPermitted && (
                      <Pressable
                        onPress={() => void handleSave(item)}
                        style={[COMMON_STYLES.softBtn, { paddingHorizontal: 12 }]}
                      >
                        <Ionicons name="download-outline" size={18} color={COLORS.secondary} />
                      </Pressable>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* God-Wise Playlists */}
      <View style={COMMON_STYLES.card}>
        <Text style={COMMON_STYLES.sectionTitle}>{t('musicDeityPlaylistTitle')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
          {deities.slice(0, 10).map((d) => (
            <Pressable
              key={d.id}
              onPress={() => setSelectedDeityId(d.id)}
              style={[styles.pill, selectedDeityId === d.id && styles.pillActive]}
            >
              <Text style={[styles.pillText, selectedDeityId === d.id && { color: '#FFFFFF' }]}>
                {getDeityName(d, language)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {selectedDeity && (
          <View style={{ marginTop: 12, gap: 8 }}>
            <Text style={styles.trackTitle}>{getDeityName(selectedDeity, language)}</Text>
            {deityAudio.length === 0 ? (
              <Text style={COMMON_STYLES.mutedText}>
                {t('musicNoDeityTracks', { deity: getDeityName(selectedDeity, language) })}
              </Text>
            ) : (
              deityAudio.map((a) => (
                <Pressable
                  key={a.id}
                  onPress={() => selectTrack(a.id, true)}
                  style={styles.playlistItem}
                >
                  <Text style={styles.trackTitle}>{getAudioTitle(a, language)}</Text>
                  <Ionicons name="play-circle" size={24} color={COLORS.primary} />
                </Pressable>
              ))
            )}
          </View>
        )}
      </View>

      {/* God-Wise Aarti Catalog */}
      <View style={COMMON_STYLES.card}>
        <Text style={COMMON_STYLES.sectionTitle}>
          {t('musicAartiCatalogTitle', { count: filteredAartis.length })}
        </Text>
        <View style={{ marginTop: 12, gap: 10 }}>
          {filteredAartis.map((entry) => {
            const linked = entry.audioId ? getAudioById(entry.audioId) : undefined;
            return (
              <View key={entry.id} style={styles.trackCard}>
                <Text style={styles.trackTitle}>{getAartiTitle(entry, language)}</Text>
                <Text style={COMMON_STYLES.mutedText}>{getAartiDeityName(entry, language)}</Text>
                <Text style={[COMMON_STYLES.mutedText, { fontSize: 12 }]}>
                  {getAartiNote(entry, language)}
                </Text>
                {linked ? (
                  <Pressable
                    onPress={() => selectTrack(linked.id, true)}
                    style={[COMMON_STYLES.primaryBtn, { marginTop: 6 }]}
                  >
                    <Text style={COMMON_STYLES.primaryBtnText}>
                      {t('musicPlayWithDuration', { duration: linked.durationLabel })}
                    </Text>
                  </Pressable>
                ) : (
                  <View style={styles.btnRow}>
                    <View style={COMMON_STYLES.badge}>
                      <Text style={COMMON_STYLES.badgeText}>
                        {t('musicAudioUnavailableNotice')}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => router.push(`/deities/${entry.deitySlug}`)}
                      style={COMMON_STYLES.softBtn}
                    >
                      <Text style={styles.pillText}>{t('musicDeityPageLink')}</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </View>
      </ScrollView>
    </LockedFeatureWrapper>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  activeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  bigPlay: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillsRow: {
    gap: 8,
    paddingTop: 10,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.backgroundSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  pillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  trackCard: {
    padding: 12,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  trackHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  trackTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});
