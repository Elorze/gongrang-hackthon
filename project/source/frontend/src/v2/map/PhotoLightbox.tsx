import React, { useEffect } from 'react';
import { getSource } from './jiuhuaModel';

export interface LightboxPayload {
  title: string;
  src: string;
  alt: string;
  subtitle?: string;
  credit?: string;
  date?: string;
  sourcePage?: string | null;
  originalUrl?: string;
  refs?: string[];
  rights?: string;
}

interface PhotoLightboxProps {
  payload: LightboxPayload | null;
  onClose: () => void;
  onOpenSource?: (sourceId: string) => void;
}

const PhotoLightbox: React.FC<PhotoLightboxProps> = ({ payload, onClose, onOpenSource }) => {
  useEffect(() => {
    if (!payload) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [payload, onClose]);

  if (!payload) return null;

  return (
    <div
      className="jmap-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={payload.title}
      data-testid="jmap-lightbox"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="jmap-lightbox">
        <div className="jmap-lightbox__bar">
          <div>
            <h3>{payload.title}</h3>
            {payload.subtitle && <p>{payload.subtitle}</p>}
          </div>
          <button
            type="button"
            className="jmap-icon-close"
            data-testid="jmap-lightbox-close"
            aria-label="关闭大图"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <div className="jmap-lightbox__body">
          <img src={payload.src} alt={payload.alt} className="jmap-lightbox__img" />
          {(payload.credit || payload.rights || payload.sourcePage || payload.refs?.length) && (
            <div className="jmap-lightbox__meta">
              {payload.credit && (
                <p>
                  {payload.credit}
                  {payload.date ? ` · ${payload.date}` : ''}
                </p>
              )}
              <div className="jmap-lightbox__links">
                {payload.sourcePage && (
                  <a href={payload.sourcePage} target="_blank" rel="noopener noreferrer">
                    查看原文与图片来源 ↗
                  </a>
                )}
                {payload.originalUrl && payload.originalUrl.startsWith('http') && (
                  <a href={payload.originalUrl} target="_blank" rel="noopener noreferrer">
                    原图片 ↗
                  </a>
                )}
                {(payload.refs || []).map((refId) => {
                  const s = getSource(refId);
                  if (!s) return null;
                  return s.url ? (
                    <a key={refId} href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.title} ↗
                    </a>
                  ) : (
                    <button
                      key={refId}
                      type="button"
                      className="jmap-link-btn"
                      onClick={() => {
                        onClose();
                        onOpenSource?.(refId);
                      }}
                    >
                      延伸阅读：{s.title}
                    </button>
                  );
                })}
              </div>
              {payload.rights && <p className="jmap-lightbox__rights">{payload.rights}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PhotoLightbox;
