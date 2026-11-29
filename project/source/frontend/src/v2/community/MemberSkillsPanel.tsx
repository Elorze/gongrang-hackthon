import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { extractApiError, formatDateTime } from './bountyApi';
import {
  MEMBER_SKILLS_UPDATED_EVENT,
  MemberSkillProfileItem,
  SKILL_AVAILABILITY_LABELS,
  SKILL_EXCHANGE_MODE_LABELS,
  SKILL_WORK_MODE_LABELS,
  copyTextToClipboard,
  fetchMemberSkills,
  fetchMyMemberSkill,
  patchMyMemberSkillStatus,
} from './memberSkillApi';
import MemberSkillDetailModal from './MemberSkillDetailModal';
import MemberSkillEditorModal from './MemberSkillEditorModal';
import { EmptyMushroomArt } from './StickerDecor';

interface MemberSkillsPanelProps {
  editorOpen: boolean;
  onOpenEditor: () => void;
  onCloseEditor: () => void;
  onMySkillLoaded?: (skill: MemberSkillProfileItem | null) => void;
}

const AVAILABILITY_FILTERS: Array<{ value: string; label: string }> = [
  { value: 'all', label: '全部成员' },
  { value: 'available', label: '仅看可约' },
  { value: 'busy', label: '暂不可约' },
];

const WORK_MODE_FILTERS: Array<{ value: string; label: string }> = [
  { value: 'all', label: '不限方式' },
  { value: 'remote', label: '线上远程' },
  { value: 'onsite', label: '线下驻地' },
  { value: 'hybrid', label: '线上线下均可' },
];

const MemberSkillsPanel: React.FC<MemberSkillsPanelProps> = ({
  editorOpen,
  onOpenEditor,
  onCloseEditor,
  onMySkillLoaded,
}) => {
  const { currentUser } = useAuth();
  const currentUserId = currentUser?._id || currentUser?.id || '';

  const [skills, setSkills] = useState<MemberSkillProfileItem[]>([]);
  const [mySkill, setMySkill] = useState<MemberSkillProfileItem | null>(null);
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');
  const [workModeFilter, setWorkModeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [statusBusy, setStatusBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedUserId, setCopiedUserId] = useState<string | null>(null);
  const [detailSkill, setDetailSkill] = useState<MemberSkillProfileItem | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [list, mine] = await Promise.all([
        fetchMemberSkills({
          availabilityStatus: availabilityFilter === 'all' ? undefined : availabilityFilter,
          workMode: workModeFilter === 'all' ? undefined : workModeFilter,
          q: searchQuery.trim() || undefined,
          tag: activeTag || undefined,
        }),
        fetchMyMemberSkill(),
      ]);
      setSkills(list);
      setMySkill(mine);
      onMySkillLoaded?.(mine);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载成员技能池失败'));
    } finally {
      setLoading(false);
    }
  }, [availabilityFilter, workModeFilter, searchQuery, activeTag, onMySkillLoaded]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const onUpdated = () => void loadData();
    window.addEventListener(MEMBER_SKILLS_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(MEMBER_SKILLS_UPDATED_EVENT, onUpdated);
  }, [loadData]);

  const handleToggleAvailability = async () => {
    if (!mySkill) return;
    setStatusBusy(true);
    setError(null);
    try {
      const nextStatus = mySkill.availabilityStatus === 'available' ? 'busy' : 'available';
      const updated = await patchMyMemberSkillStatus({ availabilityStatus: nextStatus });
      setMySkill(updated);
      onMySkillLoaded?.(updated);
      await loadData();
    } catch (err) {
      setError(extractApiError(err, '切换状态失败'));
    } finally {
      setStatusBusy(false);
    }
  };

  const handleTogglePublished = async () => {
    if (!mySkill) return;
    setStatusBusy(true);
    setError(null);
    try {
      const updated = await patchMyMemberSkillStatus({ isPublished: !mySkill.isPublished });
      setMySkill(updated);
      onMySkillLoaded?.(updated);
      await loadData();
    } catch (err) {
      setError(extractApiError(err, '切换可见状态失败'));
    } finally {
      setStatusBusy(false);
    }
  };

  const handleCopyContact = async (e: React.MouseEvent, item: MemberSkillProfileItem) => {
    e.stopPropagation();
    const ok = await copyTextToClipboard(item.contactInfo);
    if (ok) {
      setCopiedUserId(item.userId);
      window.setTimeout(() => {
        setCopiedUserId((prev) => (prev === item.userId ? null : prev));
      }, 1800);
    }
  };

  return (
    <div data-testid="member-skills-panel">
      {/* My skill profile status bar */}
      <section className="brain-skill-my-bar" data-testid="my-skill-status-bar">
        {mySkill ? (
          <>
            <div className="brain-skill-my-bar__info">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="brain-eyebrow" style={{ margin: 0 }}>我的技能档案卡</span>
                <span className={`brain-status-badge brain-skill-status--${mySkill.availabilityStatus}`}>
                  {SKILL_AVAILABILITY_LABELS[mySkill.availabilityStatus]}
                </span>
                {!mySkill.isPublished && (
                  <span className="brain-status-badge brain-status-badge--cancelled" data-testid="my-skill-hidden-badge">
                    已隐藏（仅自己可见）
                  </span>
                )}
              </div>
              <div className="brain-skill-my-bar__headline" data-testid="my-skill-bar-headline">
                {mySkill.headline}
              </div>
              <div className="brain-skill-my-bar__meta">
                联系方式：{mySkill.contactInfo} · {SKILL_WORK_MODE_LABELS[mySkill.workMode]} · {SKILL_EXCHANGE_MODE_LABELS[mySkill.exchangeMode]}
              </div>
            </div>
            <div className="brain-skill-my-bar__actions">
              <button
                type="button"
                className="brain-btn brain-btn--sm"
                data-testid="my-skill-toggle-availability-btn"
                disabled={statusBusy}
                onClick={handleToggleAvailability}
              >
                {mySkill.availabilityStatus === 'available' ? '设为暂不可约' : '恢复可约'}
              </button>
              <button
                type="button"
                className="brain-btn brain-btn--sm"
                data-testid="my-skill-toggle-publish-btn"
                disabled={statusBusy}
                onClick={handleTogglePublished}
              >
                {mySkill.isPublished ? '暂时隐藏' : '重新上架'}
              </button>
              <button
                type="button"
                className="brain-btn brain-btn--sm brain-btn--primary"
                data-testid="my-skill-edit-btn"
                onClick={onOpenEditor}
              >
                编辑档案卡
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="brain-skill-my-bar__info">
              <div className="brain-eyebrow" style={{ margin: 0 }}>晒出你的拿手好戏</div>
              <div className="brain-skill-my-bar__headline">你还没有发布技能档案卡</div>
              <div className="brain-skill-my-bar__meta">
                一人一张档案卡，随时可更新或隐藏；填好擅长方向与联系方式，社区伙伴就能直接找到你一起共创。
              </div>
            </div>
            <div className="brain-skill-my-bar__actions">
              <button
                type="button"
                className="brain-btn brain-btn--primary"
                data-testid="my-skill-create-banner-btn"
                onClick={onOpenEditor}
              >
                + 上传我的技能卡
              </button>
            </div>
          </>
        )}
      </section>

      {/* Filter & search toolbar */}
      <div className="brain-toolbar">
        <div className="brain-filter-pills" role="group" aria-label="可约状态筛选">
          {AVAILABILITY_FILTERS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`brain-chip${availabilityFilter === opt.value ? ' brain-chip--active' : ''}`}
              data-testid={`skill-filter-availability-${opt.value}`}
              onClick={() => setAvailabilityFilter(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="brain-filter-pills" role="group" aria-label="协作方式筛选">
          {WORK_MODE_FILTERS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`brain-chip${workModeFilter === opt.value ? ' brain-chip--active' : ''}`}
              data-testid={`skill-filter-workmode-${opt.value}`}
              onClick={() => setWorkModeFilter(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="brain-search">
          <input
            type="search"
            data-testid="skill-search-input"
            placeholder="搜索成员、技能头衔、标签或地点..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {activeTag && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <span style={{ fontSize: 12.5, color: 'var(--brain-muted)' }}>当前按标签筛选：</span>
          <button
            type="button"
            className="brain-chip brain-chip--active"
            data-testid="skill-clear-tag-filter"
            onClick={() => setActiveTag('')}
          >
            #{activeTag} ×
          </button>
        </div>
      )}

      {error && (
        <div className="brain-alert brain-alert--error" style={{ marginBottom: 18 }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="brain-empty">加载成员技能池中...</div>
      ) : skills.length === 0 ? (
        <div className="brain-empty">
          <EmptyMushroomArt width={116} />
          <h3 style={{ margin: '0 0 8px' }}>暂无符合条件的成员技能卡</h3>
          <p style={{ margin: '0 0 14px', fontSize: 13.5 }}>
            试试放宽筛选条件，或上传你的技能档案卡让更多社区伙伴发现你。
          </p>
          <button type="button" className="brain-btn brain-btn--primary" onClick={onOpenEditor}>
            {mySkill ? '编辑我的技能卡' : '+ 上传我的技能卡'}
          </button>
        </div>
      ) : (
        <div className="brain-task-grid" data-testid="member-skills-grid">
          {skills.map((item) => {
            const memberName = item.user?.displayName || item.user?.username || '社区成员';
            const avatarChar = memberName.slice(0, 1).toUpperCase();
            const isOwn = item.userId === currentUserId;
            const isCopied = copiedUserId === item.userId;

            return (
              <article
                key={item.userId}
                className="brain-task-card brain-skill-card"
                data-testid={`skill-card-${item.userId}`}
                data-skill-owner={item.user?.username || item.userId}
                role="button"
                tabIndex={0}
                onClick={() => setDetailSkill(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDetailSkill(item);
                  }
                }}
              >
                <div className="brain-task-card__top">
                  <div className="brain-skill-author">
                    <div className="brain-skill-avatar" aria-hidden="true">
                      {avatarChar}
                    </div>
                    <div>
                      <div className="brain-skill-author__name">
                        {memberName}
                        {isOwn && <span className="brain-skill-own-pill">我自己</span>}
                      </div>
                      <div className="brain-skill-author__sub">
                        {item.location ? `${item.location} · ` : ''}
                        {SKILL_WORK_MODE_LABELS[item.workMode]}
                      </div>
                    </div>
                  </div>
                  <span className={`brain-status-badge brain-skill-status--${item.availabilityStatus}`}>
                    {SKILL_AVAILABILITY_LABELS[item.availabilityStatus]}
                  </span>
                </div>

                {item.ccti && (
                  <div className="brain-skill-ccti-inline" data-testid={`skill-ccti-badge-${item.userId}`}>
                    <span className="brain-skill-ccti-chip">
                      CCTI · {item.ccti.primaryName}
                      {item.ccti.primaryCode ? ` ${item.ccti.primaryCode}` : ''}
                    </span>
                    {typeof item.ccti.energy === 'number' && (
                      <span className="brain-skill-ccti-energy">电量 {item.ccti.energy}%</span>
                    )}
                  </div>
                )}

                <h3 className="brain-task-card__title">{item.headline}</h3>
                <p className="brain-task-card__desc">{item.bio}</p>

                {item.tags.length > 0 && (
                  <div className="brain-tags">
                    {item.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className="brain-tag brain-tag--clickable"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTag((prev) => (prev === tag ? '' : tag));
                        }}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                )}

                <div className="brain-skill-card__meta">
                  <span>
                    {SKILL_EXCHANGE_MODE_LABELS[item.exchangeMode]}
                    {item.riceReference ? ` · ${item.riceReference} 稻米` : ''}
                  </span>
                  <span>{item.availabilityNote || formatDateTime(item.updatedAt)}</span>
                </div>

                {/* Direct contact strip displayed on card */}
                <div
                  className="brain-skill-contact-strip"
                  data-testid={`skill-contact-strip-${item.userId}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="brain-skill-contact-strip__text" title={item.contactInfo}>
                    <span className="brain-skill-contact-strip__label">联系：</span>
                    <span className="brain-skill-contact-strip__val">{item.contactInfo}</span>
                  </div>
                  <button
                    type="button"
                    className="brain-skill-copy-btn"
                    data-testid={`skill-copy-contact-${item.userId}`}
                    onClick={(e) => void handleCopyContact(e, item)}
                  >
                    {isCopied ? '已复制' : '复制'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <MemberSkillEditorModal
        open={editorOpen}
        existing={mySkill}
        onClose={onCloseEditor}
        onSaved={(saved) => {
          setMySkill(saved);
          onMySkillLoaded?.(saved);
          void loadData();
        }}
        onDeleted={() => {
          setMySkill(null);
          onMySkillLoaded?.(null);
          void loadData();
        }}
      />

      <MemberSkillDetailModal
        skill={detailSkill}
        isOwn={Boolean(detailSkill && detailSkill.userId === currentUserId)}
        onClose={() => setDetailSkill(null)}
        onEditOwn={() => onOpenEditor()}
      />
    </div>
  );
};

export default MemberSkillsPanel;
