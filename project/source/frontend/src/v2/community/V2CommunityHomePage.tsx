import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useDemoGuest } from '../hooks/useDemoGuest';
import { GUEST_WRITE_BLOCKED_MESSAGE } from '../utils/demoGuest';
import {
  BountySummaryResponse,
  POINTS_UPDATED_EVENT,
  STATUS_LABELS,
  extractApiError,
  fetchBountySummary,
  formatDateTime,
} from './bountyApi';
import {
  DEMAND_STATUS_LABELS,
  EnterpriseDemandItem,
  PublicDemandsSummary,
  WORK_MODE_LABELS,
  fetchPublicDemands,
  fetchPublicDemandsSummary,
} from './enterpriseApi';
import {
  ISSUE_STATUS_LABELS,
  IssueListItem,
  fetchIssues,
} from './issueApi';
import CreateBountyModal from './CreateBountyModal';
import { EmptyMushroomArt, MushroomLineArt, StickerBadge } from './StickerDecor';
import './brain-shell.css';

const V2CommunityHomePage: React.FC = () => {
  const { currentUser } = useAuth();
  const isGuest = useDemoGuest();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<BountySummaryResponse | null>(null);
  const [demandSummary, setDemandSummary] = useState<PublicDemandsSummary | null>(null);
  const [openDemands, setOpenDemands] = useState<EnterpriseDemandItem[]>([]);
  const [recentIssues, setRecentIssues] = useState<IssueListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const [bountySum, demSum, latestDemands, latestIssues] = await Promise.all([
        fetchBountySummary(),
        fetchPublicDemandsSummary(),
        fetchPublicDemands({ status: 'open', limit: 4 }),
        fetchIssues({ limit: 4 }).catch(() => [] as IssueListItem[]),
      ]);
      setSummary(bountySum);
      setDemandSummary(demSum);
      setOpenDemands(latestDemands);
      setRecentIssues(latestIssues.filter((it) => it.status !== 'archived').slice(0, 2));
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载社区首页数据失败'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const handler = () => void load();
    window.addEventListener(POINTS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, handler);
  }, [load]);

  const displayName = isGuest
    ? '游客'
    : ((currentUser?.displayName as string) || currentUser?.username || '共创者');

  const openCreate = () => {
    if (isGuest) {
      setError(GUEST_WRITE_BLOCKED_MESSAGE);
      return;
    }
    setCreateOpen(true);
  };

  return (
    <div className="brain-page" data-testid="community-home-page">
      <div className="brain-container">
        <div className="brain-hero-wrap">
          <StickerBadge
            name="starburst"
            width={46}
            rotate={-12}
            className="sym-hero-sticker sym-hero-sticker--star"
          />
          <StickerBadge
            name="sprout-countryside"
            width={92}
            rotate={7}
            className="sym-hero-sticker sym-hero-sticker--top-right"
            title="在乡村长出来"
          />
          <section className="brain-hero-banner">
            <MushroomLineArt
              tone="cream"
              width={154}
              className="brain-hero-decor-mushrooms"
            />
            <div>
            <div className="brain-eyebrow" style={{ color: '#c9d7c5' }}>SYMSOIL · 共壤社区</div>
            <h1>你好，{displayName}。<br />从这里进入智脑协作与社区共创。</h1>
            <p>
              在社区智脑中与伙伴和智能体协作沉淀想法，在互助承诺池参与成员互助，
              在企业需求池承接在地商户与合作企业真实共创需求，每一份被验收的贡献都会记入你的稻米账本。
            </p>
            <div className="brain-hero-actions">
              <button
                type="button"
                className="brain-btn brain-btn--sun"
                onClick={() => navigate('/v2/demands')}
              >
                浏览企业需求池
              </button>
              <button
                type="button"
                className="brain-btn"
                style={{ borderColor: '#b5c8b6', color: '#f5f3e9' }}
                onClick={() => navigate('/v2/issues')}
              >
                参与公共议事
              </button>
              <button
                type="button"
                className="brain-btn"
                style={{ borderColor: '#b5c8b6', color: '#f5f3e9' }}
                onClick={() => navigate('/v2/tasks')}
              >
                进入互助承诺池
              </button>
              <button
                type="button"
                className="brain-btn"
                style={{ borderColor: '#b5c8b6', color: '#f5f3e9' }}
                onClick={() => navigate('/v2/legal')}
                data-testid="home-legal-toolkit-btn"
              >
                社区法律工具包
              </button>
              <button
                type="button"
                className="brain-btn"
                style={{ borderColor: '#b5c8b6', color: '#f5f3e9' }}
                onClick={() => navigate('/v2')}
              >
                进入社区智脑
              </button>
              <button
                type="button"
                className="brain-btn"
                style={{ borderColor: '#b5c8b6', color: '#f5f3e9' }}
                onClick={openCreate}
              >
                + 发布互助任务
              </button>
            </div>
          </div>

          <div className="brain-hero-wallet">
            <div className="brain-hero-wallet__label">我的可用稻米</div>
            <div className="brain-hero-wallet__amount" data-testid="home-available-balance">
              {summary ? summary.wallet.availableBalance : '—'}
              <span style={{ fontSize: 15, marginLeft: 6, fontWeight: 500 }}>稻米</span>
            </div>
            <div style={{ fontSize: 12.5, color: '#d0ded0' }}>
              任务托管冻结中：{summary ? summary.wallet.frozenBalance : 0} 稻米
            </div>
            <div className="brain-hero-wallet__sub">
              <span>待我审核：{summary?.stats.myPendingReviewCount ?? 0}</span>
              <span>
                待我提交：{(summary?.stats.myPendingSubmitCount ?? 0) + (demandSummary?.myClaimedActiveCount ?? 0)}
              </span>
              <button
                type="button"
                style={{
                  border: 0,
                  background: 'transparent',
                  color: '#e5c85b',
                  cursor: 'pointer',
                  padding: 0,
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
                onClick={() => navigate('/v2/me')}
              >
                查看账本 →
              </button>
            </div>
          </div>
          </section>
        </div>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 18 }}>{error}</div>}

        <section className="brain-stat-row">
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">企业需求池开放中</div>
            <div className="brain-stat-box__value" data-testid="home-open-demands-count">
              {demandSummary?.openCount ?? 0}
              <span style={{ fontSize: 13, fontWeight: 500, color: '#5d6f62', marginLeft: 6 }}>
                ({demandSummary?.openRewardSum ?? 0} 稻米)
              </span>
            </div>
          </div>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">互助承诺池开放中</div>
            <div className="brain-stat-box__value">{summary?.stats.openCount ?? 0}</div>
          </div>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">累计验收交付</div>
            <div className="brain-stat-box__value">
              {(summary?.stats.completedCount ?? 0) + (demandSummary?.completedCount ?? 0)}
            </div>
          </div>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">我的待提交任务</div>
            <div className="brain-stat-box__value">
              {(summary?.stats.myPendingSubmitCount ?? 0) + (demandSummary?.myClaimedActiveCount ?? 0)}
            </div>
          </div>
        </section>

        <section className="brain-card" data-testid="home-issues-section" style={{ marginBottom: 20 }}>
          <div className="brain-card__head">
            <h2>正在商量的公共议题</h2>
            <button
              type="button"
              className="brain-btn brain-btn--sm"
              data-testid="home-goto-issues-btn"
              onClick={() => navigate('/v2/issues')}
            >
              进入公共议事 →
            </button>
          </div>
          {loading ? (
            <div className="brain-empty">加载公共议题中...</div>
          ) : recentIssues.length === 0 ? (
            <div className="brain-empty">
              <EmptyMushroomArt width={98} />
              当前暂无进行中的公共议题，去「公共议事」发起第一件大家一起商量的事吧。
            </div>
          ) : (
            <div className="brain-issue-proposal-grid">
              {recentIssues.map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  className="brain-task-card"
                  data-testid={`home-issue-card-${issue.id}`}
                  style={{ padding: 16, textAlign: 'left' }}
                  onClick={() => navigate(`/v2/issues/${issue.id}`)}
                >
                  <div className="brain-task-card__top">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className={`brain-issue-status brain-issue-status--${issue.status}`}>
                        {ISSUE_STATUS_LABELS[issue.status]}
                      </span>
                      <span className="brain-tag">{issue.latestVersionLabel}</span>
                    </div>
                    {issue.openActionCount > 0 && (
                      <span className="brain-issue-open-pill">待认领行动 {issue.openActionCount}</span>
                    )}
                  </div>
                  <h3 className="brain-task-card__title" style={{ marginTop: 4 }}>{issue.title}</h3>
                  {issue.summary && <p className="brain-task-card__desc">{issue.summary}</p>}
                  <div className="brain-task-card__foot">
                    <span>{issue.progressSummary}</span>
                    <span>进入商量 →</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="brain-home-grid" style={{ marginBottom: 20 }}>
          <div className="brain-card">
            <div className="brain-card__head">
              <h2>最新企业需求包</h2>
              <button type="button" className="brain-btn brain-btn--sm" onClick={() => navigate('/v2/demands')}>
                进入企业需求池
              </button>
            </div>
            {loading ? (
              <div className="brain-empty">加载企业需求包中...</div>
            ) : openDemands.length === 0 ? (
              <div className="brain-empty">
                <EmptyMushroomArt width={104} />
                当前暂无开放中的企业需求包。
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {openDemands.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className="brain-task-card"
                    style={{ padding: 16 }}
                    onClick={() => navigate(`/v2/demands/${d.id}`)}
                  >
                    <div className="brain-task-card__top">
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span className={`brain-status-badge brain-status-badge--${d.status}`}>
                          {DEMAND_STATUS_LABELS[d.status]}
                        </span>
                        <span className="brain-tag">{WORK_MODE_LABELS[d.workMode]}</span>
                      </div>
                      <span className="brain-reward-tag">{d.rewardAmount} 稻米</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: '#1c4939', fontWeight: 600, marginBottom: 3 }}>
                      {d.enterprise.name}
                    </div>
                    <h3 className="brain-task-card__title">{d.title}</h3>
                    <p className="brain-task-card__desc">{d.background}</p>
                    <div className="brain-task-card__foot">
                      <span>验收人：{d.acceptanceLead}</span>
                      <span>{formatDateTime(d.createdAt)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="brain-card">
              <div className="brain-card__head">
                <h2>最新互助承诺任务</h2>
                <button type="button" className="brain-btn brain-btn--sm" onClick={() => navigate('/v2/tasks')}>
                  查看全部
                </button>
              </div>
              {loading ? (
                <div className="brain-empty">加载互助任务中...</div>
              ) : !summary || summary.latestOpenBounties.length === 0 ? (
                <div className="brain-empty">
                  <EmptyMushroomArt width={104} />
                  <p style={{ margin: '0 0 12px' }}>当前还没有开放中的互助任务，发布第一条社区互助吧。</p>
                  <button type="button" className="brain-btn brain-btn--primary brain-btn--sm" onClick={openCreate}>
                    发布互助任务
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 12 }}>
                  {summary.latestOpenBounties.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="brain-task-card"
                      style={{ padding: 14 }}
                      onClick={() => navigate(`/v2/tasks/${item.id}`)}
                    >
                      <div className="brain-task-card__top">
                        <span className={`brain-status-badge brain-status-badge--${item.status}`}>
                          {STATUS_LABELS[item.status]}
                        </span>
                        <span className="brain-reward-tag">{item.rewardAmount} 稻米</span>
                      </div>
                      <h3 className="brain-task-card__title">{item.title}</h3>
                      <div className="brain-task-card__foot">
                        <span>发布者：{item.creator?.displayName || item.creator?.username || '成员'}</span>
                        <span>{formatDateTime(item.createdAt)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="brain-card">
              <div className="brain-card__head">
                <h2>快捷入口</h2>
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                <button type="button" className="brain-btn" style={{ justifyContent: 'space-between' }} onClick={() => navigate('/v2/demands')}>
                  <span>企业需求池 · 抢单承接真实项目</span>
                  <span>→</span>
                </button>
                <button type="button" className="brain-btn" style={{ justifyContent: 'space-between' }} onClick={() => navigate('/v2')}>
                  <span>社区智脑 · 交流空间</span>
                  <span>→</span>
                </button>
                <button type="button" className="brain-btn" style={{ justifyContent: 'space-between' }} onClick={() => navigate('/v2/me')}>
                  <span>我的稻米账本与已领任务</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <CreateBountyModal
        open={createOpen}
        availableBalance={summary?.wallet.availableBalance ?? 0}
        riceMode={Boolean(summary?.riceMode)}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => {
          void load();
          navigate(`/v2/tasks/${created.id}`);
        }}
      />
    </div>
  );
};

export default V2CommunityHomePage;
