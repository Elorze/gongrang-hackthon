import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ISSUE_STATUS_LABELS,
  IssueListItem,
  extractApiError,
  fetchIssues,
  formatDateTime,
} from './issueApi';
import CreateIssueModal from './CreateIssueModal';
import { EmptyMushroomArt, StickerBadge } from './StickerDecor';
import { useDemoGuest } from '../hooks/useDemoGuest';
import { GUEST_WRITE_BLOCKED_MESSAGE } from '../utils/demoGuest';
import './brain-shell.css';

const STATUS_FILTERS: Array<{ value: string; label: string }> = [
  { value: 'all', label: '全部议题' },
  { value: 'discussing', label: '协商中' },
  { value: 'trialing', label: '试行中' },
  { value: 'archived', label: '已归档' },
];

const V2IssuesPlazaPage: React.FC = () => {
  const navigate = useNavigate();
  const isGuest = useDemoGuest();
  const [issues, setIssues] = useState<IssueListItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const openCreate = () => {
    if (isGuest) {
      setError(GUEST_WRITE_BLOCKED_MESSAGE);
      return;
    }
    setCreateOpen(true);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchIssues({
        status: statusFilter === 'all' ? undefined : statusFilter,
        q: searchQuery.trim() || undefined,
      });
      setIssues(list);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载公共议事列表失败'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <div className="brain-page" data-testid="issues-plaza-page">
      <div className="brain-container">
        <div className="brain-page-head">
          <div>
            <div className="brain-eyebrow">COMMUNITY DELIBERATION · 公共议事</div>
            <h1>公共议事</h1>
            <p>
              涉及公共空间、共享资源与多方利益的事情，一起把事实讲清、把关切放进方案版本里，再分别确认试行决定与自愿行动单。
            </p>
          </div>
          <div className="brain-page-head__aside">
            <div className="sym-head-cluster sym-head-cluster--compact">
              <StickerBadge name="cocreate" width={66} rotate={-5} title="协商共创 Co-create" />
              <StickerBadge name="mycelium-net" width={74} rotate={6} title="菌丝网络" />
            </div>
            <button
              type="button"
              className="brain-btn brain-btn--primary"
              data-testid="open-create-issue-btn"
              disabled={isGuest}
              title={isGuest ? GUEST_WRITE_BLOCKED_MESSAGE : undefined}
              onClick={openCreate}
            >
              + 发起新议题
            </button>
          </div>
        </div>

        <div className="brain-toolbar">
          <div className="brain-filter-pills" role="group" aria-label="议题状态筛选">
            {STATUS_FILTERS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`brain-chip${statusFilter === opt.value ? ' brain-chip--active' : ''}`}
                data-testid={`issue-filter-${opt.value}`}
                onClick={() => setStatusFilter(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="brain-search">
            <input
              type="search"
              data-testid="issues-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索议题标题、现状或商量范围..."
            />
          </div>
        </div>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{error}</div>}

        {loading ? (
          <div className="brain-empty">加载公共议题中...</div>
        ) : issues.length === 0 ? (
          <div className="brain-empty">
            <EmptyMushroomArt width={116} />
            <p style={{ margin: '0 0 12px' }}>当前筛选下暂无议题，可以发起一件需要社区一起商量的事。</p>
            <button
              type="button"
              className="brain-btn brain-btn--primary brain-btn--sm"
              disabled={isGuest}
              onClick={openCreate}
            >
              + 发起新议题
            </button>
          </div>
        ) : (
          <div className="brain-issue-list" data-testid="issues-list">
            {issues.map((item) => (
              <button
                key={item.id}
                type="button"
                className="brain-task-card brain-issue-plaza-card"
                data-testid={`issue-card-${item.id}`}
                onClick={() => navigate(`/v2/issues/${item.id}`)}
              >
                <div className="brain-task-card__top">
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className={`brain-issue-status brain-issue-status--${item.status}`}>
                      {ISSUE_STATUS_LABELS[item.status]}
                    </span>
                    <span className="brain-tag">{item.latestVersionLabel}</span>
                    {item.openActionCount > 0 && (
                      <span className="brain-issue-open-pill">
                        待认领行动 {item.openActionCount}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: 12.5, color: '#5d6f62' }}>
                    召集人：{item.convener?.displayName || item.convener?.username || '社区成员'}
                  </span>
                </div>

                <h3 className="brain-task-card__title" style={{ fontSize: 19, marginTop: 4 }}>
                  {item.title}
                </h3>
                {item.summary && (
                  <p className="brain-task-card__desc">{item.summary}</p>
                )}

                <div className="brain-issue-plaza-card__meta">
                  <span>{item.progressSummary}</span>
                  <span>
                    {item.proposalCount} 个方案 · {item.concernCount} 条关切
                    {item.nextReviewDate ? ` · 回看：${item.nextReviewDate}` : ''}
                  </span>
                  <span>更新于 {formatDateTime(item.updatedAt)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <CreateIssueModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(detail) => {
          navigate(`/v2/issues/${detail.issue.id}`);
        }}
      />
    </div>
  );
};

export default V2IssuesPlazaPage;
