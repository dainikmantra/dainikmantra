import { useEffect, useRef, useState } from 'react';
import { Download, MessageCircle, Share2, X } from 'lucide-react';
import type { ShareCardModel } from '@dainikmantra/shared';
import { useTranslation } from '../i18n';
import { renderShareCard } from '../lib/shareCardCanvas';

interface ShareButtonProps {
  /** Builds the card content when the user taps share (so it always uses current data). */
  getModel: () => ShareCardModel;
  className?: string;
  label?: string;
}

/** Opens a preview of the share card with share-image, download and WhatsApp options. */
export function ShareButton({ getModel, className = 'btn btn-soft btn-sm', label }: ShareButtonProps) {
  const { t } = useTranslation();
  const [model, setModel] = useState<ShareCardModel | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const open = async () => {
    const next = getModel();
    setModel(next);
    setError(null);
    setFile(null);
    try {
      const blob = await renderShareCard(next);
      setFile(new File([blob], `${next.fileName}.png`, { type: 'image/png' }));
      setPreviewUrl(URL.createObjectURL(blob));
    } catch {
      setError(t('shareFailed'));
    }
  };

  const close = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setModel(null);
    setFile(null);
  };

  useEffect(() => {
    if (!model) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model]);

  const canShareFile = Boolean(file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }));

  const shareImage = async () => {
    if (!file || !model) return;
    try {
      await navigator.share({ files: [file], text: model.text });
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') setError(t('shareFailed'));
    }
  };

  const download = () => {
    if (!previewUrl || !model) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = `${model.fileName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <>
      <button type="button" className={className} onClick={() => void open()}>
        <Share2 size={15} aria-hidden="true" /> {label ?? t('shareBtn')}
      </button>

      {model && (
        <div className="share-overlay" role="presentation" onClick={close}>
          <div
            className="share-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={t('shareModalTitle')}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="share-dialog-head">
              <h2 className="app-title">{t('shareModalTitle')}</h2>
              <button ref={closeRef} type="button" className="app-icon-btn" onClick={close} aria-label={t('shareClose')}>
                <X size={18} />
              </button>
            </div>

            <div className="share-preview">
              {previewUrl ? (
                <img src={previewUrl} alt={`${model.eyebrow} — ${model.dateLabel}`} />
              ) : (
                <p className="app-muted">{error ?? t('sharePreparing')}</p>
              )}
            </div>
            {error && previewUrl && <p className="share-error">{error}</p>}

            <div className="share-actions">
              {canShareFile && (
                <button type="button" className="btn btn-primary" onClick={() => void shareImage()}>
                  <Share2 size={17} /> {t('shareImageBtn')}
                </button>
              )}
              <a
                className="btn btn-whatsapp"
                href={`https://wa.me/?text=${encodeURIComponent(model.text)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={17} /> {t('shareWhatsAppBtn')}
              </a>
              <button type="button" className="btn btn-outline" onClick={download} disabled={!previewUrl}>
                <Download size={17} /> {t('shareDownloadBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
