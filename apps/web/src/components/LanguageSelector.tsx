import { Check } from 'lucide-react';
import { SUPPORTED_LANGUAGES, type AppLanguage } from '@dainikmantra/shared';
import { useTranslation } from '../i18n';

interface LanguageSelectorProps {
  onSelect?: (language: AppLanguage) => void;
}

export function LanguageSelector({ onSelect }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useTranslation();

  const handleChoose = (next: AppLanguage) => {
    setLanguage(next);
    onSelect?.(next);
  };

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div>
        <h2 style={{ fontSize: '1.15rem', margin: 0, color: 'var(--color-secondary)' }}>
          {t('appLanguageHeading')}
        </h2>
        <p style={{ margin: '6px 0 0', fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
          {t('appLanguageSubtitle')}
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label={t('appLanguageHeading')}
        style={{ display: 'grid', gap: 10 }}
      >
        {SUPPORTED_LANGUAGES.map((opt) => {
          const selected = language === opt.code;
          return (
            <button
              key={opt.code}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => handleChoose(opt.code)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                border: selected
                  ? '2px solid var(--color-primary)'
                  : '1px solid var(--color-border)',
                background: selected ? '#FFF4E2' : '#FFFFFF',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  border: selected
                    ? '2px solid var(--color-primary)'
                    : '2px solid var(--color-accent)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  background: '#FFFFFF',
                }}
              >
                {selected && (
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: 'var(--color-primary)',
                    }}
                  />
                )}
              </span>

              <span style={{ flex: 1 }}>
                <strong
                  style={{
                    display: 'block',
                    fontSize: '1.05rem',
                    color: selected ? 'var(--color-secondary)' : 'var(--color-text)',
                  }}
                >
                  {opt.nativeLabel}
                </strong>
                <span style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                  {language === 'en' ? opt.subtitleEn : opt.subtitleHi}
                </span>
              </span>

              {selected && (
                <Check
                  size={20}
                  aria-hidden="true"
                  style={{ color: 'var(--color-primary)', flexShrink: 0 }}
                />
              )}
            </button>
          );
        })}
      </div>

      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
        {t('languageUpdatedInstant')}
      </p>
    </div>
  );
}
