import React, { useEffect, useRef, useState } from 'react';
import { uploadProofImage } from './bountyApi';
import ProofImage from './ProofImage';

export interface ReferenceMetaRow {
  label: string;
  value: string;
  danger?: boolean;
}

export interface ProofSubmissionPayload {
  proofText: string;
  proofLink?: string;
  proofImages: string[];
}

interface StoredDraft {
  proofText: string;
  proofLink: string;
  proofImages: string[];
  savedAt: string;
}

export interface ProofSubmissionWorkbenchProps {
  /** Namespace key for localStorage draft isolation, e.g. "demand" | "bounty" */
  draftKind: 'demand' | 'bounty';
  itemId: string;
  backLabel: string;
  onBack: () => void;
  pageTitle: string;
  statusBadgeClass: string;
  statusLabel: string;
  extraBadges?: React.ReactNode;
  rewardAmount: number;
  rewardSubtitle: string;
  /** Highlighted deliverable checklist / task requirement shown in right sticky reference panel */
  referenceHeading: string;
  referenceContent: string;
  /** Optional secondary reference block (e.g. enterprise provided resources) */
  secondaryRefHeading?: string;
  secondaryRefContent?: string | null;
  /** Optional extra reference card slot (e.g. read-only signed contracts) */
  extraReferenceSlot?: React.ReactNode;
  referenceMetaRows: ReferenceMetaRow[];
  /** Existing server values (used on resubmission after rejection) */
  initialProofText?: string | null;
  initialProofLink?: string | null;
  initialProofImages?: string[];
  reviewNote?: string | null;
  /** Field copy customization */
  textLabel: string;
  textPlaceholder: string;
  confirmSummary: string;
  onSubmitProof: (payload: ProofSubmissionPayload) => Promise<void>;
}

const MAX_IMAGES = 6;

const getDraftStorageKey = (kind: string, itemId: string) => `gongrang:submit-draft:${kind}:${itemId}`;

function readStoredDraft(key: string): StoredDraft | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredDraft>;
    const proofText = typeof parsed.proofText === 'string' ? parsed.proofText : '';
    const proofLink = typeof parsed.proofLink === 'string' ? parsed.proofLink : '';
    const proofImages = Array.isArray(parsed.proofImages)
      ? parsed.proofImages.filter((x): x is string => typeof x === 'string' && x.length > 0).slice(0, MAX_IMAGES)
      : [];
    if (!proofText.trim() && !proofLink.trim() && proofImages.length === 0) return null;
    return {
      proofText,
      proofLink,
      proofImages,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : '',
    };
  } catch {
    return null;
  }
}

function formatTimeHHMM(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

export const ProofSubmissionWorkbench: React.FC<ProofSubmissionWorkbenchProps> = ({
  draftKind,
  itemId,
  backLabel,
  onBack,
  pageTitle,
  statusBadgeClass,
  statusLabel,
  extraBadges,
  rewardAmount,
  rewardSubtitle,
  referenceHeading,
  referenceContent,
  secondaryRefHeading,
  secondaryRefContent,
  extraReferenceSlot,
  referenceMetaRows,
  initialProofText,
  initialProofLink,
  initialProofImages,
  reviewNote,
  textLabel,
  textPlaceholder,
  confirmSummary,
  onSubmitProof,
}) => {
  const storageKey = getDraftStorageKey(draftKind, itemId);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dirtyRef = useRef(false);

  const [initialDraft] = useState<StoredDraft | null>(() => readStoredDraft(storageKey));
  const [proofText, setProofText] = useState(() => initialDraft?.proofText ?? (initialProofText || ''));
  const [proofLink, setProofLink] = useState(() => initialDraft?.proofLink ?? (initialProofLink || ''));
  const [proofImages, setProofImages] = useState<string[]>(() => initialDraft?.proofImages ?? (initialProofImages || []));

  const [restoredFromDraft, setRestoredFromDraft] = useState(() => Boolean(initialDraft));
  const [draftSavedAt, setDraftSavedAt] = useState<string>(() => initialDraft?.savedAt ?? '');
  const [dragActive, setDragActive] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Auto-save draft to localStorage only after the user actually edits the form
  useEffect(() => {
    if (!dirtyRef.current) return;
    try {
      if (!proofText.trim() && !proofLink.trim() && proofImages.length === 0) {
        localStorage.removeItem(storageKey);
        setDraftSavedAt('');
        return;
      }
      const nowIso = new Date().toISOString();
      const payload: StoredDraft = {
        proofText,
        proofLink,
        proofImages,
        savedAt: nowIso,
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
      setDraftSavedAt(nowIso);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [storageKey, proofText, proofLink, proofImages]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft' && proofImages.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + proofImages.length) % proofImages.length));
      } else if (e.key === 'ArrowRight' && proofImages.length > 1) {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % proofImages.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, proofImages.length]);

  const handleClearDraft = () => {
    dirtyRef.current = false;
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    setProofText(initialProofText || '');
    setProofLink(initialProofLink || '');
    setProofImages(initialProofImages || []);
    setRestoredFromDraft(false);
    setDraftSavedAt('');
    setConfirmOpen(false);
    setError(null);
  };

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const remaining = MAX_IMAGES - proofImages.length;
    if (remaining <= 0) {
      setError(`最多上传 ${MAX_IMAGES} 张成果截图`);
      return;
    }

    const imageFiles = files.filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setError('当前仅支持上传图片格式（PNG / JPG / WebP 等），文档或视频请填写在上方「成果链接」中');
      return;
    }

    const batch = imageFiles.slice(0, remaining);
    if (imageFiles.length > remaining) {
      setError(`最多支持 ${MAX_IMAGES} 张图片，已自动选取前 ${remaining} 张上传`);
    } else {
      setError(null);
    }

    setUploadingCount((c) => c + batch.length);
    const uploadedUrls: string[] = [];
    for (const file of batch) {
      try {
        const url = await uploadProofImage(file);
        uploadedUrls.push(url);
      } catch (err: unknown) {
        const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
        setError(msg || `图片「${file.name}」上传失败，请稍后重试`);
      } finally {
        setUploadingCount((c) => Math.max(0, c - 1));
      }
    }
    if (uploadedUrls.length > 0) {
      dirtyRef.current = true;
      setProofImages((prev) => [...prev, ...uploadedUrls].slice(0, MAX_IMAGES));
    }
  };

  const handleInputFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await uploadFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (proofImages.length >= MAX_IMAGES) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await uploadFiles(e.dataTransfer.files);
    }
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!proofText.trim()) {
      setError(`请填写${textLabel.replace(/\s*\*\s*$/, '')}后再提交`);
      return;
    }
    if (uploadingCount > 0) {
      setError('图片仍在上传中，请稍候片刻再提交');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onSubmitProof({
        proofText: proofText.trim(),
        proofLink: proofLink.trim() || undefined,
        proofImages,
      });
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
      setConfirmOpen(false);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || '提交交付失败，请稍后重试');
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const isUploading = uploadingCount > 0;
  const maxReached = proofImages.length >= MAX_IMAGES;

  return (
    <div className="brain-page">
      <div className="brain-container">
        <button
          type="button"
          className="brain-detail-back"
          data-testid="submit-back-detail-btn"
          onClick={onBack}
        >
          ← {backLabel}
        </button>

        <header className="brain-detail-header">
          <div className="brain-detail-header__badges">
            <span className={statusBadgeClass}>{statusLabel}</span>
            <span className="brain-tag">提交交付成果</span>
            {extraBadges}
            {draftSavedAt && (
              <span
                style={{
                  marginLeft: 'auto',
                  fontSize: 12,
                  color: '#5d6f62',
                }}
                data-testid="draft-saved-indicator"
              >
                草稿已自动暂存 · {formatTimeHHMM(draftSavedAt)}
              </span>
            )}
          </div>
          <h1>{pageTitle}</h1>
        </header>

        {/* Plan B Submission Workbench: Left 65% Form + Right 35% Sticky Reference */}
        <div className="brain-submit-layout" data-testid="submit-workbench-layout">
          <div className="brain-submit-form-col">
            {reviewNote && (
              <div className="brain-reject-callout" data-testid="submit-review-feedback-callout">
                <div className="brain-reject-callout__title">上次验收反馈（请按以下意见修改后重新提交）</div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{reviewNote}</div>
              </div>
            )}

            {restoredFromDraft && (
              <div className="brain-draft-bar" data-testid="draft-restored-banner">
                <span>已自动恢复上次未提交的本地草稿，避免内容丢失。</span>
                <button
                  type="button"
                  className="brain-draft-bar__btn"
                  data-testid="clear-draft-btn"
                  onClick={handleClearDraft}
                >
                  {initialProofText || initialProofLink || (initialProofImages && initialProofImages.length > 0)
                    ? '还原为上次提交版本'
                    : '清空草稿'}
                </button>
              </div>
            )}

            {error && (
              <div className="brain-alert brain-alert--error" data-testid="submit-error-alert">
                {error}
              </div>
            )}

            <form className="brain-detail-card" onSubmit={handleRequestSubmit}>
              <h2>填写交付内容</h2>

              <div className="brain-form-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <label htmlFor="workbench-proof-text">{textLabel}</label>
                  <span style={{ fontSize: 12, color: '#6b7b6f' }}>{proofText.length} 字</span>
                </div>
                <textarea
                  id="workbench-proof-text"
                  data-testid="submit-proof-text"
                  rows={7}
                  value={proofText}
                  onChange={(e) => {
                    dirtyRef.current = true;
                    setProofText(e.target.value);
                    if (confirmOpen) setConfirmOpen(false);
                  }}
                  placeholder={textPlaceholder}
                  required
                />
              </div>

              <div className="brain-form-field">
                <label htmlFor="workbench-proof-link">成果链接（选填）</label>
                <input
                  id="workbench-proof-link"
                  data-testid="submit-proof-link"
                  type="url"
                  value={proofLink}
                  onChange={(e) => {
                    dirtyRef.current = true;
                    setProofLink(e.target.value);
                    if (confirmOpen) setConfirmOpen(false);
                  }}
                  placeholder="https://...（飞书文档、网盘、小红书/B站/GitHub 作品链接等）"
                />
              </div>

              <div className="brain-form-field" style={{ marginBottom: 18 }}>
                <label>
                  成果截图（选填，已传 {proofImages.length} / {MAX_IMAGES} 张）
                </label>

                <div
                  role="button"
                  tabIndex={maxReached ? -1 : 0}
                  data-testid="submit-proof-dropzone"
                  className={`brain-dropzone${dragActive ? ' brain-dropzone--active' : ''}${maxReached ? ' brain-dropzone--disabled' : ''}`}
                  onClick={() => {
                    if (!maxReached && !isUploading) fileInputRef.current?.click();
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !maxReached && !isUploading) {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!maxReached) setDragActive(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                  }}
                  onDrop={handleDrop}
                >
                  <div className="brain-dropzone__title">
                    {isUploading
                      ? `正在上传图片（剩余 ${uploadingCount} 张）...`
                      : maxReached
                        ? `已达 ${MAX_IMAGES} 张上限，可移除已有图片后重新上传`
                        : '点击选择图片，或将成果截图拖拽至此处'}
                  </div>
                  <div className="brain-dropzone__hint">
                    支持 PNG / JPG / WebP，支持一次拖入多张；上传后点击缩略图可全屏放大核对细节
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  data-testid="submit-proof-file-input"
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  disabled={maxReached || isUploading}
                  onChange={handleInputFileChange}
                />

                {proofImages.length > 0 && (
                  <div className="brain-proof-grid" data-testid="submit-proof-grid">
                    {proofImages.map((src, idx) => (
                      <div key={`${src}-${idx}`} className="brain-proof-card">
                        <button
                          type="button"
                          className="brain-proof-card__preview-btn"
                          data-testid={`proof-thumb-preview-${idx}`}
                          title="点击全屏放大预览"
                          onClick={() => setLightboxIndex(idx)}
                        >
                          <ProofImage src={src} alt={`交付截图 ${idx + 1}`} />
                        </button>
                        <span className="brain-proof-card__badge">点击放大</span>
                        <button
                          type="button"
                          className="brain-proof-thumb__remove"
                          aria-label={`移除第 ${idx + 1} 张截图`}
                          data-testid={`proof-thumb-remove-${idx}`}
                          onClick={() => {
                            dirtyRef.current = true;
                            setProofImages((prev) => prev.filter((_, i) => i !== idx));
                            if (lightboxIndex === idx) setLightboxIndex(null);
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {confirmOpen ? (
                <div className="brain-confirm-bar" data-testid="submit-confirm-bar">
                  <div className="brain-confirm-bar__text">
                    <strong>确认正式提交交付成果？</strong>
                    <div style={{ marginTop: 4, color: '#455c4f' }}>{confirmSummary}</div>
                  </div>
                  <div className="brain-confirm-bar__actions">
                    <button
                      type="button"
                      className="brain-btn brain-btn--primary"
                      data-testid="confirm-submit-proof-btn"
                      disabled={submitting || isUploading}
                      onClick={handleConfirmSubmit}
                    >
                      {submitting ? '提交中...' : '确认提交交付'}
                    </button>
                    <button
                      type="button"
                      className="brain-btn brain-btn--ghost"
                      data-testid="cancel-confirm-submit-btn"
                      disabled={submitting}
                      onClick={() => setConfirmOpen(false)}
                    >
                      再检查一下
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  <button
                    type="submit"
                    className="brain-btn brain-btn--primary"
                    data-testid="request-submit-proof-btn"
                    disabled={submitting || isUploading}
                  >
                    {isUploading ? '图片上传中...' : '提交交付并申请验收'}
                  </button>
                  <button
                    type="button"
                    className="brain-btn brain-btn--ghost"
                    onClick={onBack}
                  >
                    稍后再交，返回详情
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Right 35% Sticky Reference Panel */}
          <aside className="brain-submit-ref-col" data-testid="submit-reference-aside">
            <div className="brain-detail-reward-box">
              <div className="brain-detail-reward-box__label">当前任务托管赏金</div>
              <div className="brain-detail-reward-box__amount">
                {rewardAmount}
                <span style={{ fontSize: 15, fontWeight: 500, marginLeft: 6, color: '#f5f3e9' }}>稻米</span>
              </div>
              <div style={{ fontSize: 12.5, color: '#d0ded0', marginTop: 6 }}>{rewardSubtitle}</div>
            </div>

            <div className="brain-detail-card">
              <h2>{referenceHeading}</h2>
              <div className="brain-detail-deliverables">{referenceContent}</div>
            </div>

            {secondaryRefHeading && secondaryRefContent && (
              <div className="brain-detail-card">
                <h2>{secondaryRefHeading}</h2>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 13.5, color: '#213c31' }}>
                  {secondaryRefContent}
                </div>
              </div>
            )}

            {extraReferenceSlot}

            <div className="brain-detail-card">
              <h2>核对与联系信息</h2>
              <div className="brain-detail-meta-list">
                {referenceMetaRows.map((row) => (
                  <div key={row.label} className="brain-detail-meta-row">
                    <span className="brain-detail-meta-row__label">{row.label}</span>
                    <span
                      className="brain-detail-meta-row__value"
                      style={row.danger ? { color: '#9c2f1f' } : undefined}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox Full-Screen Preview */}
      {lightboxIndex !== null && proofImages[lightboxIndex] && (
        <div
          className="brain-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="交付截图全屏预览"
          data-testid="proof-lightbox"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="brain-lightbox-stage" onClick={(e) => e.stopPropagation()}>
            <ProofImage
              className="brain-lightbox-img"
              src={proofImages[lightboxIndex]}
              alt={`交付截图 ${lightboxIndex + 1}`}
            />
            <div className="brain-lightbox-toolbar">
              {proofImages.length > 1 && (
                <button
                  type="button"
                  className="brain-lightbox-btn"
                  onClick={() => setLightboxIndex((lightboxIndex - 1 + proofImages.length) % proofImages.length)}
                >
                  ← 上一张
                </button>
              )}
              <span>
                第 {lightboxIndex + 1} / {proofImages.length} 张
              </span>
              {proofImages.length > 1 && (
                <button
                  type="button"
                  className="brain-lightbox-btn"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % proofImages.length)}
                >
                  下一张 →
                </button>
              )}
              <button
                type="button"
                className="brain-lightbox-btn"
                data-testid="proof-lightbox-close"
                onClick={() => setLightboxIndex(null)}
              >
                关闭预览 (Esc)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProofSubmissionWorkbench;
