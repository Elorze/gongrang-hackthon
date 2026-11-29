import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { POINTS_UPDATED_EVENT, extractApiError } from './bountyApi';
import {
  DEMAND_STATUS_LABELS,
  DemandWorkMode,
  EnterpriseDemandItem,
  PublicDemandsSummary,
  WORK_MODE_LABELS,
  fetchPublicDemands,
  fetchPublicDemandsSummary,
  formatShortDate,
  isDeadlineOverdue,
} from './enterpriseApi';
import { EmptyMushroomArt, StickerBadge } from './StickerDecor';
import { ContractStatusBadge, ContractToolboxButton } from './ContractWidgets';
import './brain-shell.css';

const STATUS_FILTERS = [
  { key: 'open', label: '开放抢单' },
  { key: 'all', label: '全部状态' },
  { key: 'claimed', label: '进行中' },
  { key: 'submitted', label: '待验收' },
  { key: 'completed', label: '已完成' },
] as const;

const WORK_MODE_FILTERS: Array<{ key: 'all' | DemandWorkMode; label: string }> = [
  { key: 'all', label: '全部方式' },
  { key: 'remote', label: '远程协作' },
  { key: 'onsite', label: '九华在地' },
  { key: 'hybrid', label: '线上线下结合' },
];

const V2DemandsPlazaPage: React.FC = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('open');
  const [workModeFilter, setWorkModeFilter] = useState<'all' | DemandWorkMode>('all');
  const [enterpriseFilter, setEnterpriseFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [demands, setDemands] = useState<EnterpriseDemandItem[]>([]);
  const [summary, setSummary] = useState<PublicDemandsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, sum] = await Promise.all([
        fetchPublicDemands({
          status: statusFilter === 'all' ? undefined : statusFilter,
          workMode: workModeFilter === 'all' ? undefined : workModeFilter,
          enterpriseId: enterpriseFilter === 'all' ? undefined : enterpriseFilter,
          q: query.trim() || undefined,
          limit: 100,
        }),
        fetchPublicDemandsSummary(),
      ]);
      setDemands(list);
      setSummary(sum);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载企业需求池失败'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, workModeFilter, enterpriseFilter, query]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const handler = () => void load();
    window.addEventListener(POINTS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, handler);
  }, [load]);

  return (
    <div className="brain-page" data-testid="demands-plaza-page">
      <div className="brain-container">
        <div className="brain-page-head">
          <div>
            <div className="brain-eyebrow">ENTERPRISE DEMANDS · 企业需求池</div>
            <h1>在地商户与合作企业共创需求</h1>
            <p>
              所有上架需求包均已由平台初审、全额托管稻米悬赏并附企业合作协议。点开任意需求包即可查看条款、签署双协议承接项目。
            </p>
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <ContractToolboxButton label="协议指南与合同工具箱（场景介绍 / 协议模板下载）" />
            </div>
          </div>
          <div className="sym-head-cluster">
            <StickerBadge name="localism" width={112} rotate={-3} title="世界本地主义" />
            <StickerBadge name="dao-village" width={72} rotate={6} title="DAO 乡村" />
          </div>
        </div>

        <section className="brain-stat-row" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">当前开放需求包</div>
            <div className="brain-stat-box__value" data-testid="demands-open-count">{summary?.openCount ?? 0}</div>
          </div>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">开放池总悬赏</div>
            <div className="brain-stat-box__value">
              {summary?.openRewardSum ?? 0}
              <span style={{ fontSize: 13, fontWeight: 500, marginLeft: 4 }}>稻米</span>
            </div>
          </div>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">累计验收交付</div>
            <div className="brain-stat-box__value">{summary?.completedCount ?? 0}</div>
          </div>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">我承接进行中</div>
            <div className="brain-stat-box__value">
              {(summary?.myClaimedActiveCount ?? 0) + (summary?.mySubmittedCount ?? 0)}
            </div>
          </div>
        </section>

        <div className="brain-filter-bar" style={{ marginBottom: 12 }}>
          <div className="brain-filter-pills">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                data-testid={`demand-status-filter-${f.key}`}
                className={`brain-pill${statusFilter === f.key ? ' brain-pill--active' : ''}`}
                onClick={() => setStatusFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="brain-search"
            data-testid="demand-search-input"
            placeholder="搜索需求标题、背景或企业名称..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="brain-filter-pills" style={{ marginBottom: 12 }}>
          {WORK_MODE_FILTERS.map((w) => (
            <button
              key={w.key}
              type="button"
              data-testid={`demand-workmode-filter-${w.key}`}
              className={`brain-pill${workModeFilter === w.key ? ' brain-pill--active' : ''}`}
              onClick={() => setWorkModeFilter(w.key)}
            >
              {w.label}
            </button>
          ))}
        </div>

        {(summary?.enterprises?.length ?? 0) > 0 && (
          <div className="brain-filter-pills" style={{ marginBottom: 20 }} data-testid="demand-enterprise-filters">
            <button
              type="button"
              data-testid="demand-enterprise-filter-all"
              className={`brain-pill${enterpriseFilter === 'all' ? ' brain-pill--active' : ''}`}
              onClick={() => setEnterpriseFilter('all')}
            >
              全部企业 ({summary?.openCount ?? 0})
            </button>
            {summary?.enterprises?.map((ent) => (
              <button
                key={ent.id}
                type="button"
                data-testid={`demand-enterprise-filter-${ent.id}`}
                data-enterprise-name={ent.name}
                className={`brain-pill${enterpriseFilter === ent.id ? ' brain-pill--active' : ''}`}
                onClick={() => setEnterpriseFilter(ent.id)}
              >
                {ent.name} ({ent.openCount})
              </button>
            ))}
          </div>
        )}

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{error}</div>}

        {loading ? (
          <div className="brain-empty">加载企业需求包中...</div>
        ) : demands.length === 0 ? (
          <div className="brain-empty">
            <EmptyMushroomArt width={116} />
            当前筛选条件下暂无企业需求包。你可以切换状态或工作方式查看更多内容。
          </div>
        ) : (
          <div className="brain-task-grid" data-testid="demands-grid">
            {demands.map((d) => {
              const overdue = d.status !== 'completed' && isDeadlineOverdue(d.deadline);
              return (
                <button
                  key={d.id}
                  type="button"
                  className="brain-task-card"
                  data-testid={`demand-card-${d.id}`}
                  onClick={() => navigate(`/v2/demands/${d.id}`)}
                >
                  <div className="brain-task-card__top">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className={`brain-status-badge brain-status-badge--${d.status}`}>
                        {DEMAND_STATUS_LABELS[d.status]}
                      </span>
                      <span className="brain-tag">{WORK_MODE_LABELS[d.workMode]}</span>
                      <ContractStatusBadge demand={d} compact />
                    </div>
                    <span className="brain-reward-tag">{d.rewardAmount} 稻米</span>
                  </div>

                  <div style={{ fontSize: 12.5, color: '#1c4939', fontWeight: 600, marginBottom: 4 }}>
                    {d.enterprise.name}
                    {d.enterprise.location ? ` · ${d.enterprise.location}` : ''}
                  </div>

                  <h3 className="brain-task-card__title">{d.title}</h3>
                  <p className="brain-task-card__desc">{d.background}</p>

                  {d.tags.length > 0 && (
                    <div className="brain-tag-list">
                      {d.tags.map((t) => (
                        <span key={t} className="brain-tag">#{t}</span>
                      ))}
                    </div>
                  )}

                  <div className="brain-task-card__foot">
                    <span>验收人：{d.acceptanceLead}</span>
                    <span style={overdue ? { color: '#9c2f1f', fontWeight: 600 } : undefined}>
                      {overdue ? `已过截止 ${formatShortDate(d.deadline)}` : `截止：${formatShortDate(d.deadline)}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default V2DemandsPlazaPage;
