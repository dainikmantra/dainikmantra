import { useState } from 'react';
import {
  getDeityImageMeta,
  resolveMediaUrl,
  selectDailyDeityImage,
  type DeityThemeKey,
} from '@dainikmantra/shared';
import { useDevotionalContent } from '../context/ContentContext';
import { useTranslation } from '../i18n';
import { DeityEmblem } from './DevotionalArt';

interface DeityPortraitProps {
  deityId?: string;
  theme: DeityThemeKey;
  deityNameHindi: string;
  variant?: 'thumb' | 'card' | 'feature';
  priority?: boolean;
  showDisclosure?: boolean;
}

const VARIANT_WIDTH: Record<NonNullable<DeityPortraitProps['variant']>, string> = {
  thumb: '64px',
  card: '100%',
  feature: '240px',
};

export function DeityPortrait({
  deityId,
  theme,
  deityNameHindi,
  variant = 'card',
  priority = false,
  showDisclosure = false,
}: DeityPortraitProps) {
  const { language } = useTranslation();
  const { darshanImages } = useDevotionalContent();
  const resolvedDeityId = deityId ?? `deity-${theme}`;
  const darshan = selectDailyDeityImage(resolvedDeityId, { collection: darshanImages });
  const summaryMeta = getDeityImageMeta(theme);

  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const activeImage = darshan.image;
  const resolvedImageUrl = resolveMediaUrl(activeImage?.storagePath);
  const hasImage = Boolean(resolvedImageUrl) && !errored;
  const maxWidth = VARIANT_WIDTH[variant];

  return (
    <div
      style={{
        width: variant === 'card' ? '100%' : maxWidth,
        maxWidth,
        flexShrink: 0,
      }}
    >
      <div
        className="deity-portrait-frame"
        style={{
          borderRadius: variant === 'thumb' ? '10px' : '14px',
          borderWidth: variant === 'thumb' ? '1.5px' : '2px',
        }}
      >
        {hasImage && activeImage ? (
          <>
            {!loaded && (
              <div
                aria-hidden="true"
                className="deity-portrait-skeleton"
              />
            )}
            <img
              src={resolvedImageUrl}
              alt={language === 'en' ? activeImage.altEnglish : activeImage.altHindi}
              title={language === 'en' ? activeImage.titleEnglish : activeImage.titleHindi}
              width={activeImage.width}
              height={activeImage.height}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setErrored(true)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 14%',
                opacity: loaded || priority ? 1 : 0,
                transition: 'opacity 0.25s ease',
              }}
            />
          </>
        ) : (
          <div className="deity-portrait-pending">
            <DeityEmblem theme={theme} size={variant === 'thumb' ? 42 : 74} />
            {variant !== 'thumb' && (
              <div style={{ textAlign: 'center', paddingInline: 10 }}>
                <div style={{ fontWeight: 700, color: 'var(--color-secondary)', fontSize: '0.92rem' }}>
                  {deityNameHindi}
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                  {errored
                    ? language === 'en'
                      ? 'Portrait could not load'
                      : 'चित्र लोड नहीं हो सका'
                    : language === 'en'
                      ? 'Devotional portrait pending'
                      : 'भक्ति चित्र प्रतीक्षारत'}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showDisclosure && (
        <div
          className="font-hindi"
          style={{
            marginTop: 8,
            fontSize: '0.76rem',
            lineHeight: 1.4,
            color: 'var(--color-text-muted)',
          }}
        >
          {language === 'en'
            ? 'AI-generated devotional illustration'
            : activeImage?.disclosureNoteHindi ?? summaryMeta.disclosureNoteHindi}
        </div>
      )}
    </div>
  );
}
