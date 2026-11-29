import React, { useEffect, useState } from 'react';
import { extractApiError, formatDateTime, uploadProofImage } from './bountyApi';
import {
  DEMAND_STATUS_LABELS,
  EnterpriseDemandItem,
  ORG_TYPE_LABELS,
  WORK_MODE_LABELS,
  abandonDemand,
  claimDemand,
  formatShortDate,
  isDeadlineOverdue,
  submitDemandProof,
} from './enterpriseApi';

interface DemandDetailDrawerProps {
  demand: EnterpriseDemandItem | null;
  currentUserId: string;
  onClose: () => void;
  onUpdated: (demand: EnterpriseDemandItem) => void;
}

const DemandDetailDrawer: React.FC<DemandDetailDrawerProps> = ({
  demand,
  currentUserId,
  onClose,
  onUpdated,
}) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [proofText, setProofText] = useState('');
  const [proofLink, setProofLink] = useState('');
  const [proofImages, setProofImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setError(null);
    setNotice(null);
  }, [demand?.id]);

  useEffect(() => {
    setProofText(demand?.proofText || '');
    setProofLink(demand?.proofLink || '');
    setProofImages(demand?.proofImages || []);
  }, [demand?.id, demand?.status]);

  if (!demand) return null;

  const isOwner = Boolean(currentUserId && demand.ownerUserId === currentUserId);
  const isClaimer = Boolean(currentUserId && demand.claimerId === currentUserId);
  const overdue = demand.status !== 'completed' && isDeadlineOverdue(demand.deadline);

  const handleClaim = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await claimDemand(demand.id);
      setNotice('抢单认领成功！完成后可在本页或「我的」中提交交付凭证。');
      onUpdated(updated);
    } catch (err) {
      setError(extractApiError(err, '抢单认领失败'));
    } finally {
      setBusy(false);
    }
  };

  const handleAbandon = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await abandonDemand(demand.id);
      setNotice('已放弃该企业需求包，名额已重新释放。');
      onUpdated(updated);
    } catch (err) {
      setError(extractApiError(err, '放弃认领失败'));
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadProofImage(file);
      setProofImages((prev) => [...prev, url].slice(0, 6));
    } catch (err) {
      setError(extractApiError(err, '上传截图失败'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await submitDemandProof(demand.id, {
        proofText: proofText.trim(),
        proofImages,
        proofLink: proofLink.trim() || undefined,
      });
      setNotice('交付成果已提交，请等待发包企业验收结算稻米。');
      onUpdated(updated);
    } catch (err) {
      setError(extractApiError(err, '提交交付凭证失败'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="brain-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="企业需求包详情"
      data-testid="demand-detail-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="brain-drawer">
        <div className="brain-drawer__head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className={`brain-status-badge brain-status-badge--${demand.status}`}>
              {DEMAND_STATUS_LABELS[demand.status]}
            </span>
            <span className="brain-reward-tag">{demand.rewardAmount} 稻米</span>
            <span className="brain-tag">{WORK_MODE_LABELS[demand.workMode]}</span>
            {overdue && (
              <span
                style={{
                  fontSize: 12,
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: '#fdf0ed',
                  color: '#9c2f1f',
                  border: '1px solid #ecc6be',
                  fontWeight: 600,
                }}
              >
                已过期望截止日
              </span>
            )}
          </div>
          <button type="button" className="brain-btn brain-btn--sm" onClick={onClose} data-testid="close-demand-drawer">
            关闭
          </button>
        </div>

        <h2 style={{ margin: '0 0 8px', fontSize: 22, lineHeight: 1.3 }}>{demand.title}</h2>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
            padding: '10px 14px',
            borderRadius: 12,
            background: '#f5f3e9',
            border: '1px solid #d5ddd2',
            marginBottom: 16,
            fontSize: 13,
          }}
        >
          <span
            style={{
              background: '#1c4939',
              color: '#f5f3e9',
              fontSize: 11.5,
              padding: '2px 8px',
              borderRadius: 999,
              fontWeight: 600,
            }}
          >
            认证企业
          </span>
          <strong>{demand.enterprise.name}</strong>
          <span style={{ color: '#5d6f62' }}>· {ORG_TYPE_LABELS[demand.enterprise.orgType]}</span>
          {demand.enterprise.location && <span style={{ color: '#5d6f62' }}>· {demand.enterprise.location}</span>}
        </div>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{error}</div>}
        {notice && <div className="brain-alert brain-alert--info" style={{ marginBottom: 14 }}>{notice}</div>}

        <div style={{ display: 'grid', gap: 14, marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#5d6f62', marginBottom: 4 }}>需求背景说明</div>
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 14 }}>{demand.background}</div>
          </div>

          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#5d6f62', marginBottom: 4 }}>期望交付物</div>
            <div
              style={{
                whiteSpace: 'pre-wrap',
                lineHeight: 1.7,
                fontSize: 14,
                background: '#fff',
                border: '1px solid #e1e6db',
                borderRadius: 10,
                padding: '10px 14px',
              }}
            >
              {demand.deliverables}
            </div>
          </div>

          {demand.providedResources && (
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#5d6f62', marginBottom: 4 }}>企业可提供资源</div>
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 14 }}>{demand.providedResources}</div>
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 12,
              background: '#fff',
              border: '1px solid #d8e0d4',
              fontSize: 13.5,
            }}
            data-testid="demand-acceptance-contact-box"
          >
            <div>
              <div style={{ fontSize: 12, color: '#5d6f62' }}>验收负责人</div>
              <strong>{demand.acceptanceLead}</strong>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#5d6f62' }}>联系方式（抢单前即可沟通）</div>
              <strong>{demand.acceptanceContact}</strong>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#5d6f62' }}>期望截止日期</div>
              <span>{formatShortDate(demand.deadline)}</span>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#5d6f62' }}>当前承接人</div>
              <span>{demand.claimer ? (demand.claimer.displayName || demand.claimer.username) : '暂未认领'}</span>
            </div>
          </div>

          {demand.tags.length > 0 && (
            <div className="brain-tag-list">
              {demand.tags.map((t) => (
                <span key={t} className="brain-tag">#{t}</span>
              ))}
            </div>
          )}
        </div>

        {demand.reviewNote && (
          <div className="brain-alert brain-alert--info" style={{ marginBottom: 14 }}>
            <strong>验收反馈：</strong>{demand.reviewNote}
          </div>
        )}

        {(demand.proofText || demand.proofLink || demand.proofImages.length > 0) && (
          <div
            style={{
              border: '1px solid #d5ddd2',
              borderRadius: 12,
              padding: 14,
              background: '#fff',
              marginBottom: 16,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
              已提交交付成果（{formatDateTime(demand.submittedAt)}）
            </div>
            {demand.proofText && <p style={{ margin: '0 0 8px', whiteSpace: 'pre-wrap', fontSize: 14 }}>{demand.proofText}</p>}
            {demand.proofLink && (
              <p style={{ margin: '0 0 8px', fontSize: 13.5 }}>
                交付链接：
                <a href={demand.proofLink} target="_blank" rel="noreferrer" style={{ color: '#1c4939', wordBreak: 'break-all' }}>
                  {demand.proofLink}
                </a>
              </p>
            )}
            {demand.proofImages.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {demand.proofImages.map((src) => (
                  <a key={src} href={src} target="_blank" rel="noreferrer">
                    <img
                      src={src}
                      alt="交付截图"
                      style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 8, border: '1px solid #d5ddd2' }}
                    />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Open demand: direct claim */}
        {demand.status === 'open' && !isOwner && (
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="brain-btn brain-btn--primary"
              disabled={busy}
              data-testid="claim-demand-btn"
              onClick={handleClaim}
            >
              {busy ? '抢单中...' : `直接抢单承接（${demand.rewardAmount} 稻米）`}
            </button>
          </div>
        )}

        {demand.status === 'open' && isOwner && (
          <div className="brain-alert brain-alert--info">
            这是你所在企业发布的需求包，发包企业不可认领自身需求。如需管理请前往企业工作台。
          </div>
        )}

        {/* Claimed by current user: submit proof or abandon */}
        {demand.status === 'claimed' && isClaimer && (
          <form onSubmit={handleSubmitProof} style={{ borderTop: '1px solid #dce2d8', paddingTop: 16 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>提交交付成果</h3>
            <div className="brain-form-field">
              <label htmlFor="demand-proof-text">交付说明</label>
              <textarea
                id="demand-proof-text"
                data-testid="demand-proof-text"
                rows={4}
                value={proofText}
                onChange={(e) => setProofText(e.target.value)}
                placeholder="说明已完成的内容、交付清单及验收要点..."
              />
            </div>
            <div className="brain-form-field">
              <label htmlFor="demand-proof-link">成果链接（选填，网盘 / Figma / 飞书 / GitHub 等）</label>
              <input
                id="demand-proof-link"
                data-testid="demand-proof-link"
                value={proofLink}
                onChange={(e) => setProofLink(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="brain-form-field">
              <label htmlFor="demand-proof-upload">成果截图（选填，最多 6 张）</label>
              <input
                id="demand-proof-upload"
                type="file"
                accept="image/*"
                disabled={uploading || proofImages.length >= 6}
                onChange={handleFileChange}
              />
              {proofImages.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  {proofImages.map((src, idx) => (
                    <div key={src} style={{ position: 'relative' }}>
                      <img
                        src={src}
                        alt={`交付图 ${idx + 1}`}
                        style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, border: '1px solid #d5ddd2' }}
                      />
                      <button
                        type="button"
                        onClick={() => setProofImages((prev) => prev.filter((u) => u !== src))}
                        style={{
                          position: 'absolute',
                          top: -6,
                          right: -6,
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          border: 0,
                          background: '#9c2f1f',
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: 12,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                className="brain-btn brain-btn--danger"
                disabled={busy}
                data-testid="abandon-demand-btn"
                onClick={handleAbandon}
              >
                放弃认领
              </button>
              <button
                type="submit"
                className="brain-btn brain-btn--primary"
                disabled={busy || uploading}
                data-testid="submit-demand-proof-btn"
              >
                {busy ? '提交中...' : '提交交付并申请验收'}
              </button>
            </div>
          </form>
        )}

        {demand.status === 'submitted' && isClaimer && (
          <div className="brain-alert brain-alert--info">
            已提交交付成果，等待发包企业（{demand.enterprise.name}）验收后自动划转 {demand.rewardAmount} 稻米至你的余额。
          </div>
        )}
      </div>
    </div>
  );
};

export default DemandDetailDrawer;
