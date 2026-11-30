import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  BountyItem,
  STATUS_LABELS,
  SemiJumpUrls,
  abandonBountyTask,
  cancelBountyTask,
  claimBountyTask,
  extractApiError,
  fetchBountyDetailFull,
  formatDateTime,
  issueBountyBonusApi,
  reviewBountyTask,
} from './bountyApi';
import { useDemoGuest } from '../hooks/useDemoGuest';
import { GUEST_WRITE_BLOCKED_MESSAGE } from '../utils/demoGuest';
import './brain-shell.css';
import ProofImage, { useResolvedProofUrl } from './ProofImage';
import RicePayoutReceiptCard from './RicePayoutReceiptCard';

const SignedProofThumbLink: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const resolved = useResolvedProofUrl(src);
  return (
    <a href={resolved} target="_blank" rel="noreferrer" className="brain-proof-thumb">
      <ProofImage src={src} alt={alt} />
    </a>
  );
};

const V2BountyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const isGuest = useDemoGuest();

  const [bounty, setBounty] = useState<BountyItem | null>(null);
  const [riceMode, setRiceMode] = useState(false);
  const [semiUrls, setSemiUrls] = useState<SemiJumpUrls | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewNote, setReviewNote] = useState('');
  const [payoutAmountInput, setPayoutAmountInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    (location.state as { justSubmitted?: boolean } | null)?.justSubmitted
      ? '完成凭证已提交，请等待任务发布者验收结算稻米。'
      : null,
  );

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await fetchBountyDetailFull(id);
      setBounty(data.bounty);
      setRiceMode(data.riceMode);
      setSemiUrls(data.semiUrls);
      setPayoutAmountInput(String(data.bounty.rewardAmount));
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载互助任务详情失败'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const currentUserId = currentUser?._id || currentUser?.id || '';

  const handleAction = async (fn: () => Promise<BountyItem>, successMsg: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await fn();
      setBounty(updated);
      setNotice(successMsg);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="brain-page" data-testid="bounty-detail-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/tasks')}>
            ← 返回互助承诺池
          </button>
          <div className="brain-empty">加载互助任务详情中...</div>
        </div>
      </div>
    );
  }

  if (!bounty) {
    return (
      <div className="brain-page" data-testid="bounty-detail-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/tasks')}>
            ← 返回互助承诺池
          </button>
          <div className="brain-alert brain-alert--error">{error || '未找到该互助任务'}</div>
        </div>
      </div>
    );
  }

  const isCreator = bounty.creatorId === currentUserId;
  const isClaimer = bounty.claimerId === currentUserId;
  const isAdmin = currentUser?.role === 'admin';
  const parsedPayoutAmount = /^[1-9]\d*$/.test(payoutAmountInput.trim())
    ? Number(payoutAmountInput.trim())
    : bounty.rewardAmount;

  return (
    <div className="brain-page" data-testid="bounty-detail-page">
      <div className="brain-container">
        <button
          type="button"
          className="brain-detail-back"
          data-testid="back-to-tasks-btn"
          onClick={() => navigate('/v2/tasks')}
        >
          ← 返回互助承诺池
        </button>

        {/* Top Full-Width Header */}
        <header className="brain-detail-header">
          <div className="brain-detail-header__badges">
            <span className={`brain-status-badge brain-status-badge--${bounty.status}`}>
              {STATUS_LABELS[bounty.status]}
            </span>
            <span className="brain-tag">社区成员互助承诺</span>
          </div>
          <h1>{bounty.title}</h1>
          {bounty.tags.length > 0 && (
            <div className="brain-tag-list" style={{ marginTop: 12, marginBottom: 0 }}>
              {bounty.tags.map((tag) => (
                <span key={tag} className="brain-tag">#{tag}</span>
              ))}
            </div>
          )}
        </header>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{error}</div>}
        {notice && <div className="brain-alert brain-alert--info" style={{ marginBottom: 16 }}>{notice}</div>}

        {/* Plan B: Two-Column Layout */}
        <div className="brain-detail-layout">
          {/* Left Reading Column */}
          <div className="brain-detail-main">
            <section className="brain-detail-card">
              <h2>任务说明与完成要求</h2>
              <div className="brain-detail-deliverables">{bounty.description}</div>
            </section>

            {(bounty.proofText || bounty.proofLink || bounty.proofImages.length > 0 || bounty.reviewNote) && (
              <section className="brain-detail-card">
                <h2>已提交完成凭证与审核记录</h2>
                {bounty.reviewNote && (
                  <div className="brain-alert brain-alert--warn" style={{ marginBottom: 12 }}>
                    <strong>最新审核备注：</strong>{bounty.reviewNote}
                  </div>
                )}
                {bounty.submittedAt && (
                  <div style={{ fontSize: 12.5, color: '#5d6f62', marginBottom: 8 }}>
                    提交时间：{formatDateTime(bounty.submittedAt)}
                  </div>
                )}
                {bounty.proofText && (
                  <p style={{ margin: '0 0 10px', whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 14 }}>
                    {bounty.proofText}
                  </p>
                )}
                {bounty.proofLink && (
                  <p style={{ margin: '0 0 10px', fontSize: 13.5 }}>
                    相关链接：
                    <a href={bounty.proofLink} target="_blank" rel="noreferrer" style={{ color: '#1c4939', wordBreak: 'break-all' }}>
                      {bounty.proofLink}
                    </a>
                  </p>
                )}
                {bounty.proofImages.length > 0 && (
                  <div className="brain-proof-images">
                    {bounty.proofImages.map((src) => (
                      <SignedProofThumbLink key={src} src={src} alt="完成凭证截图" />
                    ))}
                  </div>
                )}
              </section>
            )}

            {bounty.status === 'completed' && (riceMode || (bounty.payouts && bounty.payouts.length > 0)) && (
              <section className="brain-detail-card">
                <RicePayoutReceiptCard
                  payouts={bounty.payouts || []}
                  semiUrls={semiUrls}
                  canBonus={riceMode && (isCreator || isAdmin)}
                  isClaimer={isClaimer}
                  onIssueBonus={async (amount, note) => {
                    const res = await issueBountyBonusApi(bounty.id, { amount, note });
                    setBounty(res.bounty);
                    setNotice(
                      res.payout.status === 'succeeded'
                        ? `追加发奖成功！已向承接人发放 ${res.payout.amount} 稻米（交易号 ${res.payout.riceTxId || ''}）`
                        : `已登记追加奖励 ${res.payout.amount} 稻米，等待承接人绑定稻米账户后领取`,
                    );
                  }}
                  onRefresh={load}
                />
              </section>
            )}
          </div>

          {/* Right Sticky Summary & Action Column */}
          <aside className="brain-detail-aside">
            <div className="brain-detail-reward-box">
              <div className="brain-detail-reward-box__label">
                {riceMode ? '共壤稻米发奖池 · 任务赏金' : '发布者托管互助赏金'}
              </div>
              <div className="brain-detail-reward-box__amount">
                {bounty.rewardAmount}
                <span style={{ fontSize: 15, fontWeight: 500, marginLeft: 6, color: '#f5f3e9' }}>稻米</span>
              </div>
              <div style={{ fontSize: 12.5, color: '#d0ded0', marginTop: 6 }}>
                {riceMode
                  ? '验收通过后由共壤发奖池实时发往完成者 Rice / Semi 钱包（支持动态调额与追加发奖）'
                  : '赏金已冻结托管，发布者验收通过后实时转入完成者账本'}
              </div>
            </div>

            <div className="brain-detail-card">
              <h2>任务摘要</h2>
              <div className="brain-detail-meta-list">
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">发布者</span>
                  <span className="brain-detail-meta-row__value">
                    {bounty.creator?.displayName || bounty.creator?.username || bounty.creatorId}
                  </span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">当前领取人</span>
                  <span className="brain-detail-meta-row__value">
                    {bounty.claimer ? (bounty.claimer.displayName || bounty.claimer.username) : '暂未领取'}
                  </span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">发布时间</span>
                  <span className="brain-detail-meta-row__value">{formatDateTime(bounty.createdAt)}</span>
                </div>
                {bounty.deadline && (
                  <div className="brain-detail-meta-row">
                    <span className="brain-detail-meta-row__label">截止时间</span>
                    <span className="brain-detail-meta-row__value">{formatDateTime(bounty.deadline)}</span>
                  </div>
                )}
                {bounty.completedAt && (
                  <div className="brain-detail-meta-row">
                    <span className="brain-detail-meta-row__label">验收结算</span>
                    <span className="brain-detail-meta-row__value">{formatDateTime(bounty.completedAt)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="brain-detail-card">
              <h2>操作区</h2>

              {bounty.status === 'open' && !isCreator && (
                <div>
                  <p style={{ margin: '0 0 12px', fontSize: 13.5, color: '#53685c', lineHeight: 1.6 }}>
                    {isGuest
                      ? '游客可查看任务详情；认领与提交需正式登录后操作。'
                      : '点击下方按钮即可领取该互助任务，完成后提交文字说明、截图或链接等待验收。'}
                  </p>
                  <button
                    type="button"
                    className="brain-btn brain-btn--primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                    disabled={busy || isGuest}
                    data-testid="claim-bounty-btn"
                    title={isGuest ? GUEST_WRITE_BLOCKED_MESSAGE : undefined}
                    onClick={() => {
                      if (isGuest) {
                        setError(GUEST_WRITE_BLOCKED_MESSAGE);
                        return;
                      }
                      void handleAction(() => claimBountyTask(bounty.id), '已成功领取任务！完成后点击右侧「前往提交完成凭证」即可交稿');
                    }}
                  >
                    {isGuest
                      ? `游客不可领取（${bounty.rewardAmount} 稻米）`
                      : (busy ? '处理中...' : `立即领取此任务（${bounty.rewardAmount} 稻米）`)}
                  </button>
                </div>
              )}

              {bounty.status === 'open' && isCreator && (
                <div>
                  <p style={{ margin: '0 0 12px', fontSize: 13.5, color: '#53685c', lineHeight: 1.6 }}>
                    当前无人领取，你可以取消任务并立即退回托管中的 {bounty.rewardAmount} 稻米。
                  </p>
                  <button
                    type="button"
                    className="brain-btn brain-btn--danger"
                    style={{ width: '100%', justifyContent: 'center' }}
                    disabled={busy}
                    data-testid="cancel-bounty-btn"
                    onClick={() => handleAction(
                      async () => (await cancelBountyTask(bounty.id)).bounty,
                      '任务已取消，托管稻米已原路退回你的可用余额',
                    )}
                  >
                    {busy ? '处理中...' : '取消任务并退回稻米'}
                  </button>
                </div>
              )}

              {bounty.status === 'claimed' && isClaimer && (
                <div>
                  <p style={{ margin: '0 0 12px', fontSize: 13, color: '#53685c', lineHeight: 1.6 }}>
                    {bounty.reviewNote
                      ? '任务发布者已退回修改，请进入独立提交页查看反馈意见并重新提交完成凭证。'
                      : '你已领取该互助任务，完成后点击下方按钮进入独立提交页上传说明、链接或截图。'}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button
                      type="button"
                      className="brain-btn brain-btn--primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={busy}
                      data-testid="goto-submit-bounty-btn"
                      onClick={() => navigate(`/v2/tasks/${bounty.id}/submit`)}
                    >
                      {bounty.reviewNote ? '去修改并重新提交凭证' : '前往提交完成凭证'}
                    </button>
                    <button
                      type="button"
                      className="brain-btn brain-btn--danger"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={busy}
                      data-testid="abandon-bounty-btn"
                      onClick={() => handleAction(() => abandonBountyTask(bounty.id), '已放弃该任务，任务已重新开放')}
                    >
                      {busy ? '处理中...' : '放弃领取'}
                    </button>
                  </div>
                </div>
              )}

              {bounty.status === 'claimed' && !isClaimer && (
                <div className="brain-alert brain-alert--info">
                  该任务正由 <strong>{bounty.claimer?.displayName || bounty.claimer?.username || '成员'}</strong> 执行中。
                </div>
              )}

              {bounty.status === 'submitted' && isCreator && (
                <div>
                  {riceMode && (
                    <div className="brain-form-field">
                      <label htmlFor="bounty-payout-amount">实发稻米金额（默认按建议赏金，可动态调整）</label>
                      <input
                        id="bounty-payout-amount"
                        data-testid="review-payout-amount-input"
                        type="number"
                        min={1}
                        step={1}
                        value={payoutAmountInput}
                        onChange={(e) => setPayoutAmountInput(e.target.value)}
                      />
                    </div>
                  )}
                  <div className="brain-form-field">
                    <label htmlFor="bounty-review-note">审核意见（退回或释放时必填）</label>
                    <textarea
                      id="bounty-review-note"
                      data-testid="review-note-input"
                      rows={3}
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      placeholder="写明通过评语或需要补充修改的内容..."
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <button
                      type="button"
                      className="brain-btn brain-btn--primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={busy}
                      data-testid="review-approve-btn"
                      onClick={() => handleAction(
                        async () => {
                          const res = await reviewBountyTask(bounty.id, {
                            action: 'approve',
                            reviewNote: reviewNote.trim() || undefined,
                            ...(riceMode ? { payoutAmount: parsedPayoutAmount } : {}),
                          });
                          return res.bounty;
                        },
                        `验收通过！已发起 ${riceMode ? parsedPayoutAmount : bounty.rewardAmount} 稻米结算`,
                      )}
                    >
                      {busy ? '结算中...' : `验收通过并实发 ${riceMode ? parsedPayoutAmount : bounty.rewardAmount} 稻米`}
                    </button>
                    <button
                      type="button"
                      className="brain-btn"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={busy}
                      data-testid="review-resubmit-btn"
                      onClick={() => handleAction(
                        async () => (await reviewBountyTask(bounty.id, { action: 'reject_resubmit', reviewNote: reviewNote.trim() || undefined })).bounty,
                        '已退回给领取人补充修改',
                      )}
                    >
                      退回修改
                    </button>
                    <button
                      type="button"
                      className="brain-btn brain-btn--danger"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={busy}
                      data-testid="review-release-btn"
                      onClick={() => handleAction(
                        async () => (await reviewBountyTask(bounty.id, { action: 'reject_release', reviewNote: reviewNote.trim() || undefined })).bounty,
                        '已驳回并重新开放任务名额',
                      )}
                    >
                      驳回并重新开放
                    </button>
                  </div>
                </div>
              )}

              {bounty.status === 'submitted' && !isCreator && (
                <div className="brain-alert brain-alert--info">
                  完成凭证已提交，等待任务发布者验收结算 {bounty.rewardAmount} 稻米。
                </div>
              )}

              {bounty.status === 'completed' && (
                <div className="brain-alert brain-alert--info">
                  任务已于 {formatDateTime(bounty.completedAt)} 验收完成，{bounty.rewardAmount} 稻米已结算。
                </div>
              )}

              {bounty.status === 'cancelled' && (
                <div className="brain-alert brain-alert--info">该互助任务已由发布者取消，托管稻米已退回。</div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default V2BountyDetailPage;
