import React, { memo, useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  getDeityImageMeta,
  selectDailyDeityImage,
  type DeityThemeKey,
} from '@dainikmantra/shared';
import { useDevotionalContent } from '../context/ContentContext';
import { useTranslation } from '../i18n';
import { resolveMobileImageSource } from '../lib/mediaAssets';
import { COLORS } from '../lib/theme';

interface DeityPortraitViewProps {
  deityId?: string;
  theme: DeityThemeKey;
  deityNameHindi: string;
  width?: number | `${number}%`;
  height?: number;
  aspectRatio?: number;
  showDisclosure?: boolean;
}

export const DeityPortraitView = memo(function DeityPortraitView({
  deityId,
  theme,
  deityNameHindi,
  width = '100%',
  height,
  aspectRatio = 3 / 4,
  showDisclosure = false,
}: DeityPortraitViewProps) {
  const { language } = useTranslation();
  const { darshanImages } = useDevotionalContent();
  const resolvedId = deityId ?? `deity-${theme}`;
  const darshan = selectDailyDeityImage(resolvedId, { collection: darshanImages });
  const meta = getDeityImageMeta(theme);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
  }, [resolvedId, darshan.image?.storagePath]);

  const source = !errored ? resolveMobileImageSource(darshan.image?.storagePath) : null;

  return (
    <View style={{ width }}>
      <View
        style={[
          styles.frame,
          height ? { height } : { aspectRatio },
        ]}
      >
        {source ? (
          <Image
            source={source}
            accessibilityLabel={darshan.image?.altHindi ?? deityNameHindi}
            style={styles.image}
            resizeMode="cover"
            onError={() => setErrored(true)}
          />
        ) : (
          <View style={styles.fallback}>
            <MaterialCommunityIcons name="om" size={38} color={COLORS.secondary} />
            <Text style={styles.fallbackName} numberOfLines={2}>
              {deityNameHindi}
            </Text>
            <Text style={styles.fallbackSub}>
              {errored
                ? language === 'en'
                  ? 'Portrait could not load'
                  : 'चित्र लोड नहीं हो सका'
                : language === 'en'
                  ? 'Devotional portrait pending'
                  : 'भक्ति चित्र प्रतीक्षारत'}
            </Text>
          </View>
        )}
      </View>

      {showDisclosure && (
        <Text style={styles.disclosure}>
          {language === 'en'
            ? 'AI-generated devotional illustration'
            : darshan.image?.disclosureNoteHindi ?? meta.disclosureNoteHindi}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.accent,
    overflow: 'hidden',
    backgroundColor: COLORS.backgroundSoft,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 6,
  },
  fallbackName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
    textAlign: 'center',
  },
  fallbackSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  disclosure: {
    marginTop: 6,
    fontSize: 11.5,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
});
