import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { extractApiError, formatDateTime } from './bountyApi';
import {
  DEMAND_STATUS_LABELS,
  EnterpriseDemandItem,
  ORG_TYPE_LABELS,
  WORK_MODE_LABELS,
  abandonDemand,
  claimDemand,
  fetchPublicDemandDetail,
  formatShortDate,
  isDeadlineOverdue,
} from './enterpriseApi';
import './brain-shell.css';
import ProofImage, { useResolvedProofUrl } from './ProofImage';

const SignedProofThumbLink: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const resolved = useResolvedProofUrl(src);
  return (
    <a href={resolved} target="_blank" rel="noreferrer" className="brain-proof-thumb">
      <ProofImage src={src} alt={alt} />
    </a>
  );
};

const V2DemandDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  const [demand, setDemand] = useState<EnterpriseDemandItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    (location.state as { justSubmitted?: boolean } | null)?.justSubmitted
      ? '交付成果已提交，请等待发包企业验收结算稻米。'
      : null,
  );
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await fetchPublicDemandDetail(id);
      setDemand(data);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载企业需求包详情失败'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const currentUserId = currentUser?._id || currentUser?.id || '';

  const handleClaim = async () => {
    if (!demand) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await claimDemand(demand.id);
      setDemand(updated);
      setNotice('抢单认领成功！你可以先通过右侧联系方式与验收负责人确认细节，完成后点击「前往提交交付成果」交稿。');
    } catch (err) {
      setError(extractApiError(err, '抢单认领失败'));
    } finally {
      setBusy(false);
    }
  };

  const handleAbandon = async () => {
    if (!demand) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await abandonDemand(demand.id);
      setDemand(updated);
      setNotice('已放弃该企业需求包，名额已重新释放。');
    } catch (err) {
      setError(extractApiError(err, '放弃认领失败'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="brain-page" data-testid="demand-detail-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/demands')}>
            ← 返回企业需求池
          </button>
          <div className="brain-empty">加载企业需求包详情中...</div>
        </div>
      </div>
    );
  }

  if (!demand) {
    return (
      <div className="brain-page" data-testid="demand-detail-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/demands')}>
            ← 返回企业需求池
          </button>
          <div className="brain-alert brain-alert--error">{error || '未找到该企业需求包'}</div>
        </div>
      </div>
    );
  }

  const isOwner = Boolean(currentUserId && demand.ownerUserId === currentUserId);
  const isClaimer = Boolean(currentUserId && demand.claimerId === currentUserId);
  const overdue = demand.status !== 'completed' && isDeadlineOverdue(demand.deadline);

  return (
    <div className="brain-page" data-testid="demand-detail-page">
      <div className="brain-container">
        <button
          type="button"
          className="brain-detail-back"
          data-testid="back-to-demands-btn"
          onClick={() => navigate('/v2/demands')}
        >
          ← 返回企业需求池
        </button>

        {/* Top Full-Width Header */}
        <header className="brain-detail-header">
          <div className="brain-detail-header__badges">
            <span className={`brain-status-badge brain-status-badge--${demand.status}`}>
              {DEMAND_STATUS_LABELS[demand.status]}
            </span>
            <span className="brain-tag">{WORK_MODE_LABELS[demand.workMode]}</span>
            <span
              style={{
                background: '#1c4939',
                color: '#f5f3e9',
                fontSize: 11.5,
                padding: '3px 9px',
                borderRadius: 999,
                fontWeight: 600,
              }}
            >
              认证企业 · {demand.enterprise.name}
            </span>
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
          <h1>{demand.title}</h1>
          {demand.tags.length > 0 && (
            <div className="brain-tag-list" style={{ marginTop: 12, marginBottom: 0 }}>
              {demand.tags.map((t) => (
                <span key={t} className="brain-tag">#{t}</span>
              ))}
            </div>
          )}
        </header>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{error}</div>}
        {notice && <div className="brain-alert brain-alert--info" style={{ marginBottom: 16 }}>{notice}</div>}

        {/* Plan B: Two-Column Layout (Left Reading 65% + Right Sticky Summary/Action 35%) */}
        <div className="brain-detail-layout">
          {/* Left Reading Column */}
          <div className="brain-detail-main">
            <section className="brain-detail-card">
              <h2>需求背景与详细说明</h2>
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: 14.5, color: '#213c31' }}>
                {demand.background}
              </div>
            </section>

            <section className="brain-detail-card">
              <h2>期望交付物</h2>
              <div className="brain-detail-deliverables">{demand.deliverables}</div>
            </section>

            {demand.providedResources && (
              <section className="brain-detail-card">
                <h2>企业可提供资源</h2>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: 14.5, color: '#213c31' }}>
                  {demand.providedResources}
                </div>
              </section>
            )}

            {(demand.proofText || demand.proofLink || demand.proofImages.length > 0 || demand.reviewNote) && (
              <section className="brain-detail-card">
                <h2>已提交交付成果与审核记录</h2>
                {demand.reviewNote && (
                  <div className="brain-alert brain-alert--warn" style={{ marginBottom: 12 }}>
                    <strong>验收反馈：</strong>{demand.reviewNote}
                  </div>
                )}
                {demand.submittedAt && (
                  <div style={{ fontSize: 12.5, color: '#5d6f62', marginBottom: 8 }}>
                    最近提交时间：{formatDateTime(demand.submittedAt)}
                  </div>
                )}
                {demand.proofText && (
                  <p style={{ margin: '0 0 10px', whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 14 }}>
                    {demand.proofText}
                  </p>
                )}
                {demand.proofLink && (
                  <p style={{ margin: '0 0 10px', fontSize: 13.5 }}>
                    交付链接：
                    <a href={demand.proofLink} target="_blank" rel="noreferrer" style={{ color: '#1c4939', wordBreak: 'break-all' }}>
                      {demand.proofLink}
                    </a>
                  </p>
                )}
                {demand.proofImages.length > 0 && (
                  <div className="brain-proof-images">
                    {demand.proofImages.map((src) => (
                      <SignedProofThumbLink key={src} src={src} alt="交付截图" />
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right Sticky Summary & Action Column */}
          <aside className="brain-detail-aside">
            <div className="brain-detail-reward-box">
              <div className="brain-detail-reward-box__label">企业全额托管悬赏</div>
              <div className="brain-detail-reward-box__amount">
                {demand.rewardAmount}
                <span style={{ fontSize: 15, fontWeight: 500, marginLeft: 6, color: '#f5f3e9' }}>稻米</span>
              </div>
              <div style={{ fontSize: 12.5, color: '#d0ded0', marginTop: 6 }}>
                验收通过后由平台托管账本实时划转至承接人余额
              </div>
            </div>

            {/* Dynamic Action Card */}
            <div className="brain-detail-card">
              <h2>操作区</h2>

              {demand.status === 'open' && !isOwner && (
                <div>
                  <p style={{ margin: '0 0 10px', fontSize: 13, color: '#53685c', lineHeight: 1.55 }}>
                    可先通过下方联系方式与验收负责人确认细节，确认后直接抢单锁定该需求包。
                  </p>
                  <button
                    type="button"
                    className="brain-btn brain-btn--primary"
                    style={{ width: '100%', justifyContent: 'center' }}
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
                  这是你所在企业发布的需求包，发包企业不可认领自身需求。如需管理或撤回请前往企业工作台。
                </div>
              )}

              {demand.status === 'claimed' && isClaimer && (
                <div>
                  <p style={{ margin: '0 0 12px', fontSize: 13, color: '#53685c', lineHeight: 1.6 }}>
                    {demand.reviewNote
                      ? '发包企业已退回修改，请进入独立提交页查看反馈意见并重新提交交付成果。'
                      : '你已承接该需求包。可先通过下方联系方式对接细节，完成后点击按钮进入宽屏提交工作台交稿。'}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button
                      type="button"
                      className="brain-btn brain-btn--primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={busy}
                      data-testid="goto-submit-demand-btn"
                      onClick={() => navigate(`/v2/demands/${demand.id}/submit`)}
                    >
                      {demand.reviewNote ? '去修改并重新提交交付' : '前往提交交付成果'}
                    </button>
                    <button
                      type="button"
                      className="brain-btn brain-btn--danger"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={busy}
                      data-testid="abandon-demand-btn"
                      onClick={handleAbandon}
                    >
                      {busy ? '处理中...' : '放弃认领'}
                    </button>
                  </div>
                </div>
              )}

              {demand.status === 'claimed' && !isClaimer && (
                <div className="brain-alert brain-alert--info">
                  该需求包已由 <strong>{demand.claimer?.displayName || demand.claimer?.username || '其他成员'}</strong> 承接进行中。
                </div>
              )}

              {demand.status === 'submitted' && (
                <div className="brain-alert brain-alert--info">
                  {isClaimer
                    ? `你已提交交付成果，等待「${demand.enterprise.name}」验收后自动划转 ${demand.rewardAmount} 稻米至你的余额。`
                    : '承接成员已提交交付成果，正在等待发包企业验收结算。'}
                </div>
              )}

              {demand.status === 'completed' && (
                <div className="brain-alert brain-alert--info">
                  该企业需求包已于 {formatDateTime(demand.completedAt)} 验收完成，{demand.rewardAmount} 稻米已结算。
                </div>
              )}
            </div>

            <div className="brain-detail-card" data-testid="demand-acceptance-contact-box">
              <h2>核心信息与联系方式</h2>
              <div className="brain-detail-meta-list">
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">发布企业</span>
                  <span className="brain-detail-meta-row__value">{demand.enterprise.name}</span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">主体类型</span>
                  <span className="brain-detail-meta-row__value">{ORG_TYPE_LABELS[demand.enterprise.orgType]}</span>
                </div>
                {demand.enterprise.location && (
                  <div className="brain-detail-meta-row">
                    <span className="brain-detail-meta-row__label">所在位置</span>
                    <span className="brain-detail-meta-row__value">{demand.enterprise.location}</span>
                  </div>
                )}
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">工作方式</span>
                  <span className="brain-detail-meta-row__value">{WORK_MODE_LABELS[demand.workMode]}</span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">验收负责人</span>
                  <span className="brain-detail-meta-row__value">{demand.acceptanceLead}</span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">联系方式</span>
                  <span className="brain-detail-meta-row__value">{demand.acceptanceContact}</span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">期望截止日</span>
                  <span
                    className="brain-detail-meta-row__value"
                    style={overdue ? { color: '#9c2f1f' } : undefined}
                  >
                    {formatShortDate(demand.deadline)}
                  </span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">当前承接人</span>
                  <span className="brain-detail-meta-row__value">
                    {demand.claimer ? (demand.claimer.displayName || demand.claimer.username) : '暂未认领'}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default V2DemandDetailPage;
