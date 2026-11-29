import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  BountyItem,
  POINTS_UPDATED_EVENT,
  STATUS_LABELS,
  extractApiError,
  fetchBounties,
  fetchMyPoints,
  formatDateTime,
} from './bountyApi';
import BountyDetailDrawer from './BountyDetailDrawer';
import CreateBountyModal from './CreateBountyModal';
import './brain-shell.css';

const FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: '全部任务' },
  { value: 'open', label: '开放中' },
  { value: 'claimed', label: '进行中' },
  { value: 'submitted', label: '待审核' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
];

const V2TasksPlazaPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [bounties, setBounties] = useState<BountyItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [availableBalance, setAvailableBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBounty, setSelectedBounty] = useState<BountyItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [list, pts] = await Promise.all([
        fetchBounties({
          scope: 'all',
          status: statusFilter === 'all' ? undefined : statusFilter,
          q: searchQuery.trim() || undefined,
        }),
        fetchMyPoints(1),
      ]);
      setBounties(list);
      setAvailableBalance(pts.wallet.availableBalance);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载任务列表失败'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const handler = () => void loadData();
    window.addEventListener(POINTS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, handler);
  }, [loadData]);

  const userId = currentUser?._id || currentUser?.id || '';

  return (
    <div className="brain-page" data-testid="tasks-plaza-page">
      <div className="brain-container">
        <div className="brain-page-head">
          <div>
            <div className="brain-eyebrow">MUTUAL PROMISE POOL · 社区互助</div>
            <h1>互助承诺池</h1>
            <p>
              社区成员之间互相发布单人互助任务，赏金将在发布时自动托管，验收通过后自动结算到完成者账本。
            </p>
          </div>
          <button
            type="button"
            className="brain-btn brain-btn--primary"
            data-testid="open-create-bounty-btn"
            onClick={() => setCreateOpen(true)}
          >
            + 发布悬赏任务
          </button>
        </div>

        <div className="brain-toolbar">
          <div className="brain-filter-pills" role="group" aria-label="状态筛选">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`brain-chip${statusFilter === opt.value ? ' brain-chip--active' : ''}`}
                data-testid={`filter-status-${opt.value}`}
                onClick={() => setStatusFilter(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="brain-search">
            <input
              type="search"
              placeholder="搜索任务标题、描述或标签..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 18 }}>{error}</div>}

        {loading ? (
          <div className="brain-empty">加载互助承诺池中...</div>
        ) : bounties.length === 0 ? (
          <div className="brain-empty">
            <h3 style={{ margin: '0 0 8px' }}>暂无符合条件的任务</h3>
            <p style={{ margin: '0 0 14px', fontSize: 13.5 }}>试试切换状态筛选，或点击右上角发布一个新的悬赏任务。</p>
            <button type="button" className="brain-btn brain-btn--primary" onClick={() => setCreateOpen(true)}>
              + 发布悬赏任务
            </button>
          </div>
        ) : (
          <div className="brain-task-grid">
            {bounties.map((bounty) => (
              <button
                key={bounty.id}
                type="button"
                className="brain-task-card"
                data-testid={`bounty-card-${bounty.id}`}
                onClick={() => setSelectedBounty(bounty)}
              >
                <div className="brain-task-card__top">
                  <span className={`brain-status-badge brain-status-badge--${bounty.status}`}>
                    {STATUS_LABELS[bounty.status]}
                  </span>
                  <span className="brain-reward-tag">{bounty.rewardAmount} 稻米</span>
                </div>
                <h3 className="brain-task-card__title">{bounty.title}</h3>
                <p className="brain-task-card__desc">{bounty.description}</p>
                {bounty.tags.length > 0 && (
                  <div className="brain-tags">
                    {bounty.tags.map((tag) => (
                      <span key={tag} className="brain-tag">#{tag}</span>
                    ))}
                  </div>
                )}
                <div className="brain-task-card__foot">
                  <span>
                    发布：{bounty.creator?.displayName || bounty.creator?.username || '成员'}
                    {bounty.claimer ? ` · 领取：${bounty.claimer.displayName || bounty.claimer.username}` : ''}
                  </span>
                  <span>{formatDateTime(bounty.createdAt)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <CreateBountyModal
        open={createOpen}
        availableBalance={availableBalance}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          void loadData();
        }}
      />

      <BountyDetailDrawer
        bounty={selectedBounty}
        currentUserId={userId}
        onClose={() => setSelectedBounty(null)}
        onUpdated={(updated) => {
          setSelectedBounty(updated);
          void loadData();
        }}
      />
    </div>
  );
};

export default V2TasksPlazaPage;
