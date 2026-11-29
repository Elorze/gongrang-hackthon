import React, { useState, useEffect } from 'react';
import {
  BountyItem,
  STATUS_LABELS,
  abandonBountyTask,
  cancelBountyTask,
  claimBountyTask,
  extractApiError,
  formatDateTime,
  reviewBountyTask,
  submitBountyProof,
  uploadProofImage,
} from './bountyApi';

interface BountyDetailDrawerProps {
  bounty: BountyItem | null;
  currentUserId: string;
  onClose: () => void;
  onUpdated: (bounty: BountyItem) => void;
}

const BountyDetailDrawer: React.FC<BountyDetailDrawerProps> = ({
  bounty,
  currentUserId,
  onClose,
  onUpdated,
}) => {
  const [proofText, setProofText] = useState('');
  const [proofLink, setProofLink] = useState('');
  const [proofImages, setProofImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [reviewNote, setReviewNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!bounty) return;
    setProofText(bounty.proofText || '');
    setProofLink(bounty.proofLink || '');
    setProofImages(bounty.proofImages || []);
  }, [bounty?.id, bounty?.status]);

  useEffect(() => {
    setReviewNote('');
    setError(null);
    setNotice(null);
  }, [bounty?.id]);

  if (!bounty) return null;

  const isCreator = bounty.creatorId === currentUserId;
  const isClaimer = bounty.claimerId === currentUserId;

  const handleAction = async (fn: () => Promise<BountyItem>, successMsg: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await fn();
      setNotice(successMsg);
      onUpdated(updated);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadProofImage(file);
      setProofImages((prev) => [...prev, url].slice(0, 6));
    } catch (err) {
      setError(extractApiError(err, '图片上传失败'));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofText.trim()) {
      setError('请填写完成说明');
      return;
    }
    await handleAction(
      () => submitBountyProof(bounty.id, {
        proofText: proofText.trim(),
        proofImages,
        proofLink: proofLink.trim() || undefined,
      }),
      '凭证已提交，等待任务发布者审核',
    );
  };

  return (
    <div
      className="brain-overlay brain-overlay--drawer"
      role="dialog"
      aria-modal="true"
      aria-label="任务详情"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="brain-drawer" data-testid="bounty-detail-drawer">
        <div className="brain-drawer__head">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className={`brain-status-badge brain-status-badge--${bounty.status}`}>
                {STATUS_LABELS[bounty.status]}
              </span>
              <span className="brain-reward-tag">{bounty.rewardAmount} 稻米</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 22, lineHeight: 1.35 }}>{bounty.title}</h2>
          </div>
          <button type="button" className="brain-close-btn" onClick={onClose} aria-label="关闭抽屉">
            ×
          </button>
        </div>

        {error && <div className="brain-alert brain-alert--error">{error}</div>}
        {notice && <div className="brain-alert brain-alert--info">{notice}</div>}

        <div className="brain-section-box">
          <h3>任务说明</h3>
          <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.75, fontSize: 14 }}>
            {bounty.description}
          </p>
          {bounty.tags.length > 0 && (
            <div className="brain-tags" style={{ marginTop: 12 }}>
              {bounty.tags.map((tag) => (
                <span key={tag} className="brain-tag">#{tag}</span>
              ))}
            </div>
          )}
          <div style={{ marginTop: 14, fontSize: 12.5, color: '#5d6f62', display: 'grid', gap: 6 }}>
            <div>发布者：{bounty.creator?.displayName || bounty.creator?.username || bounty.creatorId}</div>
            <div>领取人：{bounty.claimer ? (bounty.claimer.displayName || bounty.claimer.username) : '暂未领取'}</div>
            <div>发布时间：{formatDateTime(bounty.createdAt)}</div>
            {bounty.deadline && <div>截止时间：{formatDateTime(bounty.deadline)}</div>}
            {bounty.completedAt && <div>完成结算：{formatDateTime(bounty.completedAt)}</div>}
          </div>
        </div>

        {bounty.reviewNote && (
          <div className="brain-alert brain-alert--warn">
            <strong>最新审核备注：</strong>{bounty.reviewNote}
          </div>
        )}

        {/* Open task actions */}
        {bounty.status === 'open' && !isCreator && (
          <div className="brain-section-box">
            <h3>参与共创</h3>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: '#5d6f62' }}>
              赏金 {bounty.rewardAmount} 稻米已由发布者托管，审核通过后自动转入你的余额。
            </p>
            <button
              type="button"
              className="brain-btn brain-btn--primary"
              disabled={busy}
              data-testid="claim-bounty-btn"
              onClick={() => handleAction(() => claimBountyTask(bounty.id), '已成功领取任务，完成后记得提交凭证')}
            >
              {busy ? '处理中...' : '领取此任务'}
            </button>
          </div>
        )}

        {bounty.status === 'open' && isCreator && (
          <div className="brain-section-box">
            <h3>发布者管理</h3>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: '#5d6f62' }}>
              任务尚未被人领取，若需调整可取消任务，托管的 {bounty.rewardAmount} 稻米将立即退回可用余额。
            </p>
            <button
              type="button"
              className="brain-btn brain-btn--danger"
              disabled={busy}
              data-testid="cancel-bounty-btn"
              onClick={() => handleAction(
                async () => (await cancelBountyTask(bounty.id)).bounty,
                '任务已取消，冻结稻米已退回你的可用余额',
              )}
            >
              {busy ? '处理中...' : '取消任务并退回赏金'}
            </button>
          </div>
        )}

        {/* Claimed task: claimer proof submission + abandon */}
        {bounty.status === 'claimed' && isClaimer && (
          <form className="brain-section-box" onSubmit={handleSubmitProof}>
            <h3>提交完成凭证</h3>
            <div className="brain-form-field">
              <label htmlFor="bounty-proof-text">完成说明（必填）</label>
              <textarea
                id="bounty-proof-text"
                data-testid="proof-text-input"
                value={proofText}
                onChange={(e) => setProofText(e.target.value)}
                placeholder="描述你的完成过程、产出内容或验收方式..."
                required
              />
            </div>
            <div className="brain-form-field">
              <label htmlFor="bounty-proof-link">成果链接（选填，http/https）</label>
              <input
                id="bounty-proof-link"
                data-testid="proof-link-input"
                type="url"
                value={proofLink}
                onChange={(e) => setProofLink(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="brain-form-field">
              <label htmlFor="bounty-proof-file">上传凭证图片（选填，最多 6 张）</label>
              <input
                id="bounty-proof-file"
                type="file"
                accept="image/*"
                disabled={uploading || proofImages.length >= 6}
                onChange={handleFileChange}
              />
              {uploading && <small style={{ color: '#5d6f62' }}>图片上传中...</small>}
              {proofImages.length > 0 && (
                <div className="brain-proof-images">
                  {proofImages.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="brain-proof-thumb">
                      <img src={url} alt={`凭证图片 ${idx + 1}`} />
                      <button
                        type="button"
                        className="brain-proof-thumb__remove"
                        onClick={() => setProofImages((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="移除图片"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="submit"
                className="brain-btn brain-btn--primary"
                disabled={busy || uploading}
                data-testid="submit-proof-btn"
              >
                {busy ? '提交中...' : '提交凭证等待审核'}
              </button>
              <button
                type="button"
                className="brain-btn brain-btn--danger"
                disabled={busy}
                data-testid="abandon-bounty-btn"
                onClick={() => handleAction(() => abandonBountyTask(bounty.id), '已放弃任务，任务重新回到开放状态')}
              >
                放弃任务
              </button>
            </div>
          </form>
        )}

        {/* Submitted / Completed proof display */}
        {(bounty.status === 'submitted' || bounty.status === 'completed') && (
          <div className="brain-section-box">
            <h3>已提交的完成凭证</h3>
            <p style={{ margin: '0 0 10px', whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 14 }}>
              {bounty.proofText || '（无文字说明）'}
            </p>
            {bounty.proofLink && (
              <div style={{ marginBottom: 10, fontSize: 13 }}>
                成果链接：
                <a href={bounty.proofLink} target="_blank" rel="noreferrer" style={{ color: '#1c4939', textDecoration: 'underline' }}>
                  {bounty.proofLink}
                </a>
              </div>
            )}
            {bounty.proofImages.length > 0 && (
              <div className="brain-proof-images">
                {bounty.proofImages.map((url, idx) => (
                  <a key={`${url}-${idx}`} href={url} target="_blank" rel="noreferrer" className="brain-proof-thumb">
                    <img src={url} alt={`凭证 ${idx + 1}`} />
                  </a>
                ))}
              </div>
            )}
            <div style={{ marginTop: 10, fontSize: 12, color: '#5d6f62' }}>
              提交时间：{formatDateTime(bounty.submittedAt)}
            </div>
          </div>
        )}

        {/* Creator review panel */}
        {bounty.status === 'submitted' && isCreator && (
          <div className="brain-section-box">
            <h3>审核凭证与赏金结算</h3>
            <div className="brain-form-field">
              <label htmlFor="bounty-review-note">审核意见（通过可留空，驳回建议填写原因）</label>
              <textarea
                id="bounty-review-note"
                data-testid="review-note-input"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="例如：成果很棒，已验收 / 请补充现场照片后重新提交"
              />
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="brain-btn brain-btn--primary"
                disabled={busy}
                data-testid="approve-bounty-btn"
                onClick={() => handleAction(
                  async () => (await reviewBountyTask(bounty.id, { action: 'approve', reviewNote })).bounty,
                  `审核通过！已向领取人自动划转 ${bounty.rewardAmount} 稻米`,
                )}
              >
                通过并发放 {bounty.rewardAmount} 稻米
              </button>
              <button
                type="button"
                className="brain-btn"
                disabled={busy}
                data-testid="reject-resubmit-btn"
                onClick={() => handleAction(
                  async () => (await reviewBountyTask(bounty.id, { action: 'reject_resubmit', reviewNote })).bounty,
                  '已退回修改，等待领取人补充重交',
                )}
              >
                退回修改
              </button>
              <button
                type="button"
                className="brain-btn brain-btn--danger"
                disabled={busy}
                data-testid="reject-release-btn"
                onClick={() => handleAction(
                  async () => (await reviewBountyTask(bounty.id, { action: 'reject_release', reviewNote })).bounty,
                  '已驳回并释放名额，任务重新开放领取',
                )}
              >
                驳回并释放名额
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BountyDetailDrawer;
