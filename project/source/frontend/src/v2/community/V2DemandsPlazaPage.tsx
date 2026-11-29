import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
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
import DemandDetailDrawer from './DemandDetailDrawer';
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
  const { currentUser } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>('open');
  const [workModeFilter, setWorkModeFilter] = useState<'all' | DemandWorkMode>('all');
  const [query, setQuery] = useState('');
  const [demands, setDemands] = useState<EnterpriseDemandItem[]>([]);
  const [summary, setSummary] = useState<PublicDemandsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<EnterpriseDemandItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, sum] = await Promise.all([
        fetchPublicDemands({
          status: statusFilter === 'all' ? undefined : statusFilter,
          workMode: workModeFilter === 'all' ? undefined : workModeFilter,
          q: query.trim() || undefined,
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
  }, [statusFilter, workModeFilter, query]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const handler = () => void load();
    window.addEventListener(POINTS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, handler);
  }, [load]);

  const userId = currentUser?._id || currentUser?.id || '';

  return (
    <div className="brain-page" data-testid="demands-plaza-page">
      <div className="brain-container">
        <div className="brain-page-head">
          <div>
            <div className="brain-eyebrow">ENTERPRISE DEMANDS · 企业需求池</div>
            <h1>在地商户与合作企业共创需求</h1>
            <p>
              所有上架需求包均已由平台初审并全额托管稻米悬赏。社区成员可直接查看验收联系方式并抢单承接，验收通过即实时结算。
            </p>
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

        <div className="brain-filter-pills" style={{ marginBottom: 20 }}>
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

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{error}</div>}

        {loading ? (
          <div className="brain-empty">加载企业需求包中...</div>
        ) : demands.length === 0 ? (
          <div className="brain-empty">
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
                  onClick={() => setSelected(d)}
                >
                  <div className="brain-task-card__top">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className={`brain-status-badge brain-status-badge--${d.status}`}>
                        {DEMAND_STATUS_LABELS[d.status]}
                      </span>
                      <span className="brain-tag">{WORK_MODE_LABELS[d.workMode]}</span>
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

      <DemandDetailDrawer
        demand={selected}
        currentUserId={userId}
        onClose={() => setSelected(null)}
        onUpdated={(updated) => {
          setSelected(updated);
          void load();
        }}
      />
    </div>
  );
};

export default V2DemandsPlazaPage;
