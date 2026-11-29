import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ACTION_STATUS_LABELS,
  CONCERN_KIND_LABELS,
  ConcernKind,
  ISSUE_STATUS_LABELS,
  IssueActionItem,
  IssueConcernItem,
  IssueDetailResponse,
  IssueProposalGroup,
  PROPOSAL_STATUS_LABELS,
  REVIEW_OUTCOME_LABELS,
  ReviewOutcome,
  STANCE_LABELS,
  StanceValue,
  addActionFeedback,
  claimActionItem,
  completeActionItem,
  createActionItem,
  createConcern,
  createProposal,
  extractApiError,
  fetchIssueDetail,
  formatDateTime,
  recordDecision,
  recordReviewAndArchive,
  releaseActionItem,
  respondConcern,
  reviseProposal,
  toggleProposalDefer,
  updateIssueProblem,
  upsertProposalStance,
} from './issueApi';
import './brain-shell.css';

type IssueTab = 'problem' | 'proposals' | 'decisions';

const FEEDBACK_KIND_LABELS: Record<string, string> = {
  feedback: '现场反馈',
  claim: '承接记录',
  release: '释放认领',
  complete: '完成记录',
};

const V2IssueDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<IssueDetailResponse | null>(null);
  const [activeTab, setActiveTab] = useState<IssueTab>('problem');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Tab 1: Problem editing (convener only)
  const [editingProblem, setEditingProblem] = useState(false);
  const [editSummary, setEditSummary] = useState('');
  const [editFacts, setEditFacts] = useState('');
  const [editScope, setEditScope] = useState('');
  const [editStakeholders, setEditStakeholders] = useState('');

  // Tab 2: Add new proposal
  const [addProposalOpen, setAddProposalOpen] = useState(false);
  const [newPropTitle, setNewPropTitle] = useState('');
  const [newPropDesc, setNewPropDesc] = useState('');

  // Tab 2: Proposal inline states
  const [expandedHistory, setExpandedHistory] = useState<Record<string, boolean>>({});
  const [inlineConcernProposalId, setInlineConcernProposalId] = useState<string | null>(null);
  const [inlineConcernKind, setInlineConcernKind] = useState<ConcernKind>('concern');
  const [inlineConcernText, setInlineConcernText] = useState('');
  const [inlineConcernAnon, setInlineConcernAnon] = useState(false);

  // Tab 2: Revise proposal
  const [revisingProposalId, setRevisingProposalId] = useState<string | null>(null);
  const [reviseTitle, setReviseTitle] = useState('');
  const [reviseDesc, setReviseDesc] = useState('');
  const [reviseNote, setReviseNote] = useState('');
  const [reviseAdoptedIds, setReviseAdoptedIds] = useState<string[]>([]);
  const [reviseResponseText, setReviseResponseText] = useState('');

  // Tab 2: Defer proposal
  const [deferringProposalId, setDeferringProposalId] = useState<string | null>(null);
  const [deferReason, setDeferReason] = useState('');

  // Tab 2: Standalone concern form
  const [concernText, setConcernText] = useState('');
  const [concernKind, setConcernKind] = useState<ConcernKind>('concern');
  const [concernProposalId, setConcernProposalId] = useState<string>('');
  const [concernAnon, setConcernAnon] = useState(false);

  // Tab 2: Respond to concern
  const [respondingConcernId, setRespondingConcernId] = useState<string | null>(null);
  const [respondText, setRespondText] = useState('');
  const [respondAdoptedProposalId, setRespondAdoptedProposalId] = useState('');

  // Tab 3: Record decision
  const [decisionFormOpen, setDecisionFormOpen] = useState(false);
  const [softWarningAcknowledged, setSoftWarningAcknowledged] = useState(false);
  const [decisionProposalId, setDecisionProposalId] = useState('');
  const [decisionTitle, setDecisionTitle] = useState('');
  const [decisionConditions, setDecisionConditions] = useState('');
  const [decisionReviewDate, setDecisionReviewDate] = useState('试行开始后两周');
  const [decisionHistoryOpen, setDecisionHistoryOpen] = useState(false);

  // Tab 3: Review & Archive
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewOutcome, setReviewOutcome] = useState<ReviewOutcome>('continue');
  const [reviewConclusion, setReviewConclusion] = useState('');
  const [reviewArchive, setReviewArchive] = useState(false);

  // Tab 3: Actions
  const [addActionOpen, setAddActionOpen] = useState(false);
  const [actionTitle, setActionTitle] = useState('');
  const [actionDesc, setActionDesc] = useState('');
  const [actionConditions, setActionConditions] = useState('');
  const [openConditions, setOpenConditions] = useState<Record<string, boolean>>({});
  const [claimNotes, setClaimNotes] = useState<Record<string, string>>({});
  const [releasingActionId, setReleasingActionId] = useState<string | null>(null);
  const [releaseReason, setReleaseReason] = useState('');
  const [completingActionId, setCompletingActionId] = useState<string | null>(null);
  const [completeSummary, setCompleteSummary] = useState('');
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await fetchIssueDetail(id);
      setDetail(data);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载议题详情失败'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const runMutation = async (fn: () => Promise<IssueDetailResponse>, okMsg?: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await fn();
      setDetail(updated);
      if (okMsg) setNotice(okMsg);
      return updated;
    } catch (err) {
      setError(extractApiError(err));
      return null;
    } finally {
      setBusy(false);
    }
  };

  const switchTab = (next: IssueTab) => {
    setActiveTab(next);
    setEditingProblem(false);
    setAddProposalOpen(false);
    setDecisionFormOpen(false);
    setReviewFormOpen(false);
    setAddActionOpen(false);
  };

  if (loading) {
    return (
      <div className="brain-page" data-testid="issue-detail-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/issues')}>
            ← 返回公共议事列表
          </button>
          <div className="brain-empty">加载议题详情中...</div>
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="brain-page" data-testid="issue-detail-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/issues')}>
            ← 返回公共议事列表
          </button>
          <div className="brain-alert brain-alert--error">{error || '未找到该议题'}</div>
        </div>
      </div>
    );
  }

  const { issue, proposalGroups, concerns, activeDecision, decisionHistory, actions, stats, permissions } = detail;
  const latestProposals = proposalGroups.map((g) => g.latest);

  const openEditProblem = () => {
    setEditSummary(issue.summary);
    setEditFacts(issue.verifiedFacts);
    setEditScope(issue.discussionScope);
    setEditStakeholders(issue.stakeholders.join('、'));
    setEditingProblem(true);
  };

  const handleSaveProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await runMutation(
      () => updateIssueProblem(issue.id, {
        summary: editSummary,
        verifiedFacts: editFacts,
        discussionScope: editScope,
        stakeholders: editStakeholders,
      }),
      '已更新问题与商量范围说明。',
    );
    if (res) setEditingProblem(false);
  };

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropTitle.trim() || !newPropDesc.trim()) {
      setError('请填写方案标题与具体做法');
      return;
    }
    const res = await runMutation(
      () => createProposal(issue.id, { title: newPropTitle.trim(), description: newPropDesc.trim() }),
      '已新增备选方案。',
    );
    if (res) {
      setNewPropTitle('');
      setNewPropDesc('');
      setAddProposalOpen(false);
    }
  };

  const openReviseForm = (group: IssueProposalGroup) => {
    setRevisingProposalId(group.latest.id);
    setReviseTitle(group.latest.title);
    setReviseDesc(group.latest.description);
    setReviseNote('');
    setReviseAdoptedIds([]);
    setReviseResponseText('');
  };

  const handleSubmitRevise = async (e: React.FormEvent, proposalId: string) => {
    e.preventDefault();
    const res = await runMutation(
      () => reviseProposal(issue.id, proposalId, {
        title: reviseTitle.trim(),
        description: reviseDesc.trim(),
        revisionNote: reviseNote.trim() || undefined,
        adoptedConcernIds: reviseAdoptedIds,
        adoptionResponse: reviseResponseText.trim() || undefined,
      }),
      '已发布方案新版本，旧版本表态已归入历史记录。',
    );
    if (res) {
      setRevisingProposalId(null);
    }
  };

  const handleToggleDefer = async (proposalId: string, deferred: boolean, reason?: string) => {
    const res = await runMutation(
      () => toggleProposalDefer(issue.id, proposalId, { deferred, deferReason: reason }),
      deferred ? '已将该方案标记为暂缓，并保留暂缓理由。' : '已将该方案恢复为讨论中。',
    );
    if (res) {
      setDeferringProposalId(null);
      setDeferReason('');
    }
  };

  const handleToggleUnderstood = async (proposalId: string, nextVal: boolean) => {
    await runMutation(() => upsertProposalStance(issue.id, proposalId, { understood: nextVal }));
  };

  const handleSelectStance = async (proposalId: string, currentStance: StanceValue | null, target: StanceValue) => {
    const nextStance: StanceValue | null = currentStance === target ? null : target;
    const res = await runMutation(() => upsertProposalStance(issue.id, proposalId, { stance: nextStance }));
    if (res) {
      if (nextStance === 'reserve' || nextStance === 'oppose') {
        setInlineConcernProposalId(proposalId);
        setInlineConcernKind(nextStance === 'oppose' ? 'oppose' : 'concern');
        setInlineConcernText('');
        setInlineConcernAnon(false);
      } else if (inlineConcernProposalId === proposalId) {
        setInlineConcernProposalId(null);
      }
    }
  };

  const handleSubmitInlineConcern = async (e: React.FormEvent, proposalId: string) => {
    e.preventDefault();
    if (!inlineConcernText.trim()) {
      setError('请填写具体顾虑后再提交，或点击「暂不补充」收起');
      return;
    }
    const res = await runMutation(
      () => createConcern(issue.id, {
        proposalId,
        kind: inlineConcernKind,
        isAnonymous: inlineConcernAnon,
        content: inlineConcernText.trim(),
      }),
      inlineConcernAnon ? '已匿名补充关切（对外展示为“社区邻里 · 匿名”）。' : '已补充关切。',
    );
    if (res) {
      setInlineConcernProposalId(null);
      setInlineConcernText('');
      setInlineConcernAnon(false);
    }
  };

  const handleSubmitStandaloneConcern = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concernText.trim()) {
      setError('请填写你的关切或建议');
      return;
    }
    const res = await runMutation(
      () => createConcern(issue.id, {
        proposalId: concernProposalId || null,
        kind: concernKind,
        isAnonymous: concernAnon,
        content: concernText.trim(),
      }),
      concernAnon ? '已匿名提交关切（对外展示为“社区邻里 · 匿名”）。' : '已提交关切，等待方案回应。',
    );
    if (res) {
      setConcernText('');
      setConcernAnon(false);
    }
  };

  const openRespondConcern = (c: IssueConcernItem) => {
    setRespondingConcernId(c.id);
    setRespondText(c.responseText || '');
    setRespondAdoptedProposalId(c.adoptedProposalId || '');
  };

  const handleSubmitConcernResponse = async (e: React.FormEvent, concernId: string) => {
    e.preventDefault();
    if (!respondText.trim()) {
      setError('请填写方案回应说明');
      return;
    }
    const res = await runMutation(
      () => respondConcern(issue.id, concernId, {
        responseText: respondText.trim(),
        adoptedProposalId: respondAdoptedProposalId || null,
      }),
      '已保存方案回应。',
    );
    if (res) {
      setRespondingConcernId(null);
      setRespondText('');
      setRespondAdoptedProposalId('');
    }
  };

  const openDecisionForm = () => {
    const defaultProp = latestProposals.find((p) => p.status === 'trial_approved')
      || latestProposals.find((p) => p.status === 'discussing')
      || latestProposals[0];
    setDecisionProposalId(activeDecision?.proposalId || defaultProp?.id || '');
    setDecisionTitle(activeDecision?.title || (defaultProp ? `同意试行：${defaultProp.title}` : ''));
    setDecisionConditions(activeDecision?.conditions || '');
    setDecisionReviewDate(activeDecision?.nextReviewDate || issue.nextReviewDate || '试行开始后两周');
    setSoftWarningAcknowledged(stats.unrespondedConcernCount === 0);
    setDecisionFormOpen(true);
  };

  const handleSubmitDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (stats.unrespondedConcernCount > 0 && !softWarningAcknowledged) {
      setError('请先确认上方未回应关切提醒后再提交试行决定');
      return;
    }
    if (!decisionProposalId || !decisionTitle.trim() || !decisionConditions.trim()) {
      setError('请选择试行方案并填写决定标题与执行条件');
      return;
    }
    const res = await runMutation(
      () => recordDecision(issue.id, {
        proposalId: decisionProposalId,
        title: decisionTitle.trim(),
        conditions: decisionConditions.trim(),
        nextReviewDate: decisionReviewDate.trim() || '试行开始后两周',
      }),
      '已记录试行决定！议题已进入「试行中」，现在可以拆分添加待承接行动单。',
    );
    if (res) {
      setDecisionFormOpen(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewConclusion.trim()) {
      setError('请填写回看结论说明');
      return;
    }
    const archiveNow = reviewOutcome === 'end_and_archive' || reviewArchive;
    const res = await runMutation(
      () => recordReviewAndArchive(issue.id, {
        outcome: reviewOutcome,
        conclusion: reviewConclusion.trim(),
        archive: archiveNow,
      }),
      archiveNow ? '已记录回看结论并归档本议题（转为只读留存）。' : '已记录试行回看结论。',
    );
    if (res) {
      setReviewFormOpen(false);
    }
  };

  const handleCreateAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionTitle.trim() || !actionDesc.trim() || !actionConditions.trim()) {
      setError('请完整填写行动单标题、具体事项和承接条件');
      return;
    }
    const res = await runMutation(
      () => createActionItem(issue.id, {
        title: actionTitle.trim(),
        description: actionDesc.trim(),
        conditions: actionConditions.trim(),
      }),
      '已添加行动单，所有社区成员均可查看承接条件后自愿认领。',
    );
    if (res) {
      setActionTitle('');
      setActionDesc('');
      setActionConditions('');
      setAddActionOpen(false);
    }
  };

  const handleClaimAction = async (action: IssueActionItem) => {
    const res = await runMutation(
      () => claimActionItem(issue.id, action.id, claimNotes[action.id]?.trim() || undefined),
      `你已自愿承接「${action.title}」，后续可随时在下方记录现场反馈。`,
    );
    if (res) {
      setClaimNotes((prev) => ({ ...prev, [action.id]: '' }));
    }
  };

  const handleReleaseAction = async (e: React.FormEvent, actionId: string) => {
    e.preventDefault();
    const res = await runMutation(
      () => releaseActionItem(issue.id, actionId, releaseReason.trim() || undefined),
      '已退出承接，该行动单已重新开放认领。',
    );
    if (res) {
      setReleasingActionId(null);
      setReleaseReason('');
    }
  };

  const handleCompleteAction = async (e: React.FormEvent, actionId: string) => {
    e.preventDefault();
    const res = await runMutation(
      () => completeActionItem(issue.id, actionId, completeSummary.trim() || undefined),
      '已将该行动单标记为已完成。',
    );
    if (res) {
      setCompletingActionId(null);
      setCompleteSummary('');
    }
  };

  const handleAddFeedback = async (e: React.FormEvent, actionId: string) => {
    e.preventDefault();
    const text = (feedbackDrafts[actionId] || '').trim();
    if (!text) {
      setError('请填写现场反馈或进度记录');
      return;
    }
    const res = await runMutation(
      () => addActionFeedback(issue.id, actionId, text),
      '已记录现场反馈。',
    );
    if (res) {
      setFeedbackDrafts((prev) => ({ ...prev, [actionId]: '' }));
    }
  };

  return (
    <div className="brain-page" data-testid="issue-detail-page">
      <div className="brain-container">
        <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/issues')}>
          ← 返回公共议事列表
        </button>

        <div className="brain-detail-header">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
            <span className="brain-eyebrow" style={{ margin: 0 }}>公共议事 / 社区商量</span>
            <span
              className={`brain-issue-status brain-issue-status--${issue.status}`}
              data-testid="issue-detail-status"
            >
              {ISSUE_STATUS_LABELS[issue.status]}
            </span>
            {permissions.isConvener && (
              <span className="brain-role-chip" data-testid="convener-badge">我是召集人</span>
            )}
          </div>
          <h1 data-testid="issue-detail-title">{issue.title}</h1>
          {issue.summary && (
            <p style={{ margin: '8px 0 0', fontSize: 15, color: '#475b4f', lineHeight: 1.65 }}>
              {issue.summary}
            </p>
          )}
        </div>

        {issue.status === 'archived' && (
          <div className="brain-alert brain-alert--info" data-testid="issue-archived-banner" style={{ marginBottom: 16 }}>
            <strong>本议题已归档留存（只读）：</strong>
            {issue.reviewOutcome ? `回看结论为「${REVIEW_OUTCOME_LABELS[issue.reviewOutcome]}」。` : ''}
            {issue.reviewConclusion ? ` ${issue.reviewConclusion}` : ' 所有讨论、版本、决定与现场反馈均已完整保留。'}
          </div>
        )}

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{error}</div>}
        {notice && <div className="brain-alert brain-alert--success" style={{ marginBottom: 14 }}>{notice}</div>}

        <div className="brain-tabs" role="tablist" style={{ marginBottom: 20 }}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'problem'}
            data-testid="issue-tab-problem"
            className={`brain-tab${activeTab === 'problem' ? ' brain-tab--active' : ''}`}
            onClick={() => switchTab('problem')}
          >
            问题
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'proposals'}
            data-testid="issue-tab-proposals"
            className={`brain-tab${activeTab === 'proposals' ? ' brain-tab--active' : ''}`}
            onClick={() => switchTab('proposals')}
          >
            方案与意见（{stats.proposalCount} 方案 · {stats.concernCount} 关切）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'decisions'}
            data-testid="issue-tab-decisions"
            className={`brain-tab${activeTab === 'decisions' ? ' brain-tab--active' : ''}`}
            onClick={() => switchTab('decisions')}
          >
            决定与行动（{actions.length}）
          </button>
        </div>

        <div className="brain-detail-layout">
          <div className="brain-detail-main">
            {/* ==================== TAB 1: 问题 ==================== */}
            {activeTab === 'problem' && (
              <>
                {editingProblem ? (
                  <form className="brain-detail-card" onSubmit={handleSaveProblem}>
                    <h2>补充与修订问题说明</h2>
                    <div className="brain-form-field">
                      <label htmlFor="edit-issue-summary">一句话导语</label>
                      <input
                        id="edit-issue-summary"
                        value={editSummary}
                        onChange={(e) => setEditSummary(e.target.value)}
                      />
                    </div>
                    <div className="brain-form-field">
                      <label htmlFor="edit-issue-facts">已核实的情况 *</label>
                      <textarea
                        id="edit-issue-facts"
                        rows={4}
                        value={editFacts}
                        onChange={(e) => setEditFacts(e.target.value)}
                        required
                      />
                    </div>
                    <div className="brain-form-field">
                      <label htmlFor="edit-issue-scope">本次商量的范围 *</label>
                      <textarea
                        id="edit-issue-scope"
                        rows={4}
                        value={editScope}
                        onChange={(e) => setEditScope(e.target.value)}
                        required
                      />
                    </div>
                    <div className="brain-form-field">
                      <label htmlFor="edit-issue-stakeholders">涉及的人（用顿号或逗号分隔）</label>
                      <input
                        id="edit-issue-stakeholders"
                        value={editStakeholders}
                        onChange={(e) => setEditStakeholders(e.target.value)}
                      />
                    </div>
                    <div className="brain-form-actions">
                      <button type="button" className="brain-btn" onClick={() => setEditingProblem(false)}>
                        取消
                      </button>
                      <button type="submit" className="brain-btn brain-btn--primary" disabled={busy}>
                        保存修订
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <section className="brain-detail-card" data-testid="issue-verified-facts-card">
                      <div className="brain-card__head" style={{ marginBottom: 8 }}>
                        <div>
                          <div className="brain-eyebrow" style={{ marginBottom: 4 }}>已核实的情况</div>
                          <h2 style={{ margin: 0 }}>先在共同事实上商量</h2>
                        </div>
                        {permissions.canEditProblem && (
                          <button
                            type="button"
                            className="brain-btn brain-btn--sm"
                            onClick={openEditProblem}
                          >
                            补充说明
                          </button>
                        )}
                      </div>
                      <div className="brain-detail-deliverables">{issue.verifiedFacts}</div>
                    </section>

                    <section className="brain-detail-card" data-testid="issue-discussion-scope-card">
                      <div className="brain-eyebrow" style={{ marginBottom: 4 }}>本次商量的范围</div>
                      <h2>这次议什么，哪些另议</h2>
                      <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.75, color: '#243c31', fontSize: 14.5 }}>
                        {issue.discussionScope}
                      </p>
                      {issue.stakeholders.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                          {issue.stakeholders.map((s) => (
                            <span key={s} className="brain-tag">{s}</span>
                          ))}
                        </div>
                      )}
                    </section>

                    <div>
                      <button
                        type="button"
                        className="brain-btn brain-btn--primary"
                        data-testid="goto-proposals-btn"
                        onClick={() => switchTab('proposals')}
                      >
                        查看{stats.proposalCount > 0 ? `当前 ${stats.proposalCount} 种方案与意见` : '方案与意见'} →
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {/* ==================== TAB 2: 方案与意见 ==================== */}
            {activeTab === 'proposals' && (
              <>
                <section className="brain-detail-card">
                  <div className="brain-card__head" style={{ marginBottom: 14 }}>
                    <div>
                      <h2 style={{ margin: 0 }}>备选与演化方案</h2>
                      <div style={{ fontSize: 12.5, color: '#5d6f62', marginTop: 3 }}>
                        任何成员都可以提出备选方案；「理解方案」与「表达态度」分开确认，未表态不计作同意。
                      </div>
                    </div>
                    {permissions.canAddProposal && (
                      <button
                        type="button"
                        className="brain-btn brain-btn--primary brain-btn--sm"
                        data-testid="open-add-proposal-btn"
                        onClick={() => setAddProposalOpen((v) => !v)}
                      >
                        {addProposalOpen ? '收起表单' : '+ 提出新方案'}
                      </button>
                    )}
                  </div>

                  {addProposalOpen && (
                    <form
                      className="brain-issue-inline-concern"
                      data-testid="add-proposal-form"
                      style={{ marginBottom: 16 }}
                      onSubmit={handleCreateProposal}
                    >
                      <div style={{ fontWeight: 700, fontSize: 14, color: '#173026' }}>提出一个备选方案</div>
                      <div className="brain-form-field" style={{ marginBottom: 4 }}>
                        <label htmlFor="new-proposal-title">方案标题 *</label>
                        <input
                          id="new-proposal-title"
                          data-testid="new-proposal-title"
                          value={newPropTitle}
                          onChange={(e) => setNewPropTitle(e.target.value)}
                          placeholder="例如：周末白天加设小型分享区"
                          required
                        />
                      </div>
                      <div className="brain-form-field" style={{ marginBottom: 4 }}>
                        <label htmlFor="new-proposal-desc">具体做法与边界 *</label>
                        <textarea
                          id="new-proposal-desc"
                          data-testid="new-proposal-desc"
                          rows={3}
                          value={newPropDesc}
                          onChange={(e) => setNewPropDesc(e.target.value)}
                          placeholder="写清楚具体怎么实施、开放时段、如何兼顾附近住户和维护..."
                          required
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button type="button" className="brain-btn brain-btn--sm" onClick={() => setAddProposalOpen(false)}>
                          取消
                        </button>
                        <button
                          type="submit"
                          className="brain-btn brain-btn--primary brain-btn--sm"
                          data-testid="submit-new-proposal-btn"
                          disabled={busy}
                        >
                          发布备选方案
                        </button>
                      </div>
                    </form>
                  )}

                  {proposalGroups.length === 0 ? (
                    <div className="brain-empty">
                      目前还没有具体方案，欢迎点击右上角「提出新方案」发起方案 A。
                    </div>
                  ) : (
                    <div className="brain-issue-proposal-grid">
                      {proposalGroups.map((group) => {
                        const p = group.latest;
                        const isHistoryOpen = Boolean(expandedHistory[group.code]);
                        const isRevising = revisingProposalId === p.id;
                        const isDeferring = deferringProposalId === p.id;
                        const isInlineConcernOpen = inlineConcernProposalId === p.id;

                        return (
                          <article
                            key={p.id}
                            data-testid={`proposal-card-${group.code}`}
                            className={`brain-issue-proposal-card${
                              p.status === 'trial_approved'
                                ? ' brain-issue-proposal-card--approved'
                                : p.status === 'deferred'
                                  ? ' brain-issue-proposal-card--deferred'
                                  : ''
                            }`}
                          >
                            <div className="brain-issue-proposal-head">
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                                <span
                                  className="brain-issue-proposal-code"
                                  data-testid={`proposal-version-${group.code}`}
                                >
                                  方案 {p.code} · 第 {p.version} 版
                                </span>
                                <span className={`brain-issue-prop-badge brain-issue-prop-badge--${p.status}`}>
                                  {PROPOSAL_STATUS_LABELS[p.status]}
                                </span>
                                {p.adoptedConcernIds.length > 0 && (
                                  <span className="brain-issue-adopted-badge">
                                    采纳了 {p.adoptedConcernIds.length} 条关切
                                  </span>
                                )}
                              </div>
                              <span style={{ fontSize: 12, color: '#5d6f62' }}>
                                提出：{p.author?.displayName || p.author?.username || '成员'}
                              </span>
                            </div>

                            <h3 style={{ margin: 0, fontSize: 17.5, color: '#173026' }}>{p.title}</h3>
                            <p style={{ margin: 0, fontSize: 14, color: '#2b4338', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                              {p.description}
                            </p>

                            {p.revisionNote && (
                              <div className="brain-issue-revision-note">
                                <strong>第 {p.version} 版修订说明：</strong>
                                {p.revisionNote}
                              </div>
                            )}

                            {p.status === 'deferred' && p.deferReason && (
                              <div className="brain-issue-defer-box">
                                <strong>暂缓原因：</strong>
                                {p.deferReason}
                              </div>
                            )}

                            {(p.canRevise || p.canDefer) && (
                              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                {p.canRevise && (
                                  <button
                                    type="button"
                                    className="brain-btn brain-btn--sm"
                                    data-testid={`proposal-revise-btn-${group.code}`}
                                    onClick={() => (isRevising ? setRevisingProposalId(null) : openReviseForm(group))}
                                  >
                                    {isRevising ? '取消修订' : `升级到第 ${p.version + 1} 版`}
                                  </button>
                                )}
                                {p.canDefer && p.status !== 'deferred' && (
                                  <button
                                    type="button"
                                    className="brain-btn brain-btn--sm"
                                    data-testid={`proposal-defer-btn-${group.code}`}
                                    onClick={() => {
                                      setDeferringProposalId(isDeferring ? null : p.id);
                                      setDeferReason('');
                                    }}
                                  >
                                    标记暂缓
                                  </button>
                                )}
                                {p.canDefer && p.status === 'deferred' && (
                                  <button
                                    type="button"
                                    className="brain-btn brain-btn--sm"
                                    data-testid={`proposal-resume-btn-${group.code}`}
                                    disabled={busy}
                                    onClick={() => void handleToggleDefer(p.id, false)}
                                  >
                                    恢复讨论
                                  </button>
                                )}
                              </div>
                            )}

                            {isDeferring && (
                              <div className="brain-issue-inline-concern" data-testid={`defer-form-${group.code}`}>
                                <div style={{ fontSize: 12.5, fontWeight: 600 }}>填写暂缓理由（保留想法，写明后续重启条件）</div>
                                <textarea
                                  rows={2}
                                  data-testid={`defer-reason-input-${group.code}`}
                                  value={deferReason}
                                  onChange={(e) => setDeferReason(e.target.value)}
                                  placeholder="例如：待补齐散场时间、音量边界与现场值守方案后再议"
                                />
                                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                  <button
                                    type="button"
                                    className="brain-btn brain-btn--sm"
                                    onClick={() => setDeferringProposalId(null)}
                                  >
                                    取消
                                  </button>
                                  <button
                                    type="button"
                                    className="brain-btn brain-btn--primary brain-btn--sm"
                                    data-testid={`defer-submit-btn-${group.code}`}
                                    disabled={busy}
                                    onClick={() => void handleToggleDefer(p.id, true, deferReason.trim())}
                                  >
                                    确认暂缓
                                  </button>
                                </div>
                              </div>
                            )}

                            {isRevising && (
                              <form
                                className="brain-issue-inline-concern"
                                data-testid={`revise-form-${group.code}`}
                                onSubmit={(e) => void handleSubmitRevise(e, p.id)}
                              >
                                <div style={{ fontSize: 13, fontWeight: 700, color: '#173026' }}>
                                  发布方案 {p.code} 第 {p.version + 1} 版（旧版表态将折入历史，新版需重新核对）
                                </div>
                                <input
                                  type="text"
                                  data-testid={`revise-title-input-${group.code}`}
                                  value={reviseTitle}
                                  onChange={(e) => setReviseTitle(e.target.value)}
                                  placeholder="新版本方案标题"
                                  required
                                />
                                <textarea
                                  rows={3}
                                  data-testid={`revise-desc-input-${group.code}`}
                                  value={reviseDesc}
                                  onChange={(e) => setReviseDesc(e.target.value)}
                                  placeholder="修改后的完整做法"
                                  required
                                />
                                <input
                                  type="text"
                                  data-testid={`revise-note-input-${group.code}`}
                                  value={reviseNote}
                                  onChange={(e) => setReviseNote(e.target.value)}
                                  placeholder="本次修订改了什么（选填，例如：限定白天开放并留出推车宽度）"
                                />
                                {concerns.length > 0 && (
                                  <div style={{ display: 'grid', gap: 6 }}>
                                    <div style={{ fontSize: 12, color: '#5d6f62', fontWeight: 600 }}>
                                      勾选本版采纳的邻里关切（选填）：
                                    </div>
                                    {concerns.slice(0, 6).map((c) => {
                                      const checked = reviseAdoptedIds.includes(c.id);
                                      return (
                                        <label key={c.id} className="brain-issue-checkbox-row" style={{ fontSize: 12.5 }}>
                                          <input
                                            type="checkbox"
                                            data-testid={`revise-adopt-concern-${c.id}`}
                                            checked={checked}
                                            onChange={(e) => {
                                              setReviseAdoptedIds((prev) => (
                                                e.target.checked
                                                  ? [...prev, c.id]
                                                  : prev.filter((cid) => cid !== c.id)
                                              ));
                                            }}
                                          />
                                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {c.authorLabel}：{c.content.slice(0, 42)}{c.content.length > 42 ? '…' : ''}
                                          </span>
                                        </label>
                                      );
                                    })}
                                    {reviseAdoptedIds.length > 0 && (
                                      <input
                                        type="text"
                                        data-testid={`revise-adoption-response-${group.code}`}
                                        value={reviseResponseText}
                                        onChange={(e) => setReviseResponseText(e.target.value)}
                                        placeholder="对上述被采纳关切的统一方案回应（选填）"
                                      />
                                    )}
                                  </div>
                                )}
                                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                  <button
                                    type="button"
                                    className="brain-btn brain-btn--sm"
                                    onClick={() => setRevisingProposalId(null)}
                                  >
                                    取消
                                  </button>
                                  <button
                                    type="submit"
                                    className="brain-btn brain-btn--primary brain-btn--sm"
                                    data-testid={`revise-submit-btn-${group.code}`}
                                    disabled={busy}
                                  >
                                    发布第 {p.version + 1} 版
                                  </button>
                                </div>
                              </form>
                            )}

                            {/* Separate confirmation & stance area */}
                            <div className="brain-issue-stance-panel">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <label className="brain-issue-checkbox-row">
                                  <input
                                    type="checkbox"
                                    data-testid={`proposal-understood-${group.code}`}
                                    checked={p.myStance.understood}
                                    disabled={busy || !permissions.canParticipate}
                                    onChange={(e) => void handleToggleUnderstood(p.id, e.target.checked)}
                                  />
                                  <span>我已理解此方案</span>
                                </label>
                                <span
                                  style={{ fontSize: 12, color: '#5d6f62' }}
                                  data-testid={`proposal-understood-count-${group.code}`}
                                >
                                  {p.stanceSummary.understoodCount} 人已理解
                                </span>
                              </div>

                              <div className="brain-issue-stance-btns">
                                {(['support', 'reserve', 'oppose'] as StanceValue[]).map((st) => {
                                  const active = p.myStance.stance === st;
                                  const count = st === 'support'
                                    ? p.stanceSummary.supportCount
                                    : st === 'reserve'
                                      ? p.stanceSummary.reserveCount
                                      : p.stanceSummary.opposeCount;
                                  return (
                                    <button
                                      key={st}
                                      type="button"
                                      data-testid={`proposal-stance-${group.code}-${st}`}
                                      disabled={busy || !permissions.canParticipate}
                                      className={`brain-issue-stance-btn${active ? ` brain-issue-stance-btn--active-${st}` : ''}`}
                                      onClick={() => void handleSelectStance(p.id, p.myStance.stance, st)}
                                    >
                                      {STANCE_LABELS[st]} ({count})
                                    </button>
                                  );
                                })}
                              </div>

                              <div style={{ fontSize: 11.5, color: '#6b7b70' }}>
                                未表态不计作同意；确认理解仍可保留意见或反对。
                              </div>

                              {isInlineConcernOpen && permissions.canParticipate && (
                                <form
                                  className="brain-issue-inline-concern"
                                  data-testid={`inline-concern-form-${group.code}`}
                                  onSubmit={(e) => void handleSubmitInlineConcern(e, p.id)}
                                >
                                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#1c4939' }}>
                                    补充你的具体顾虑，方便大家修改方案（非必填）
                                  </div>
                                  <textarea
                                    rows={2}
                                    data-testid={`inline-concern-input-${group.code}`}
                                    value={inlineConcernText}
                                    onChange={(e) => setInlineConcernText(e.target.value)}
                                    placeholder="例如：希望明确晚上最晚收场时间，避免打扰附近住户休息..."
                                  />
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                                    <label className="brain-issue-checkbox-row" style={{ fontSize: 12.5 }}>
                                      <input
                                        type="checkbox"
                                        data-testid={`inline-concern-anon-${group.code}`}
                                        checked={inlineConcernAnon}
                                        onChange={(e) => setInlineConcernAnon(e.target.checked)}
                                      />
                                      <span>匿名表达（显示为“社区邻里 · 匿名”）</span>
                                    </label>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                      <button
                                        type="button"
                                        className="brain-btn brain-btn--sm"
                                        onClick={() => setInlineConcernProposalId(null)}
                                      >
                                        暂不补充
                                      </button>
                                      <button
                                        type="submit"
                                        className="brain-btn brain-btn--primary brain-btn--sm"
                                        data-testid={`inline-concern-submit-${group.code}`}
                                        disabled={busy}
                                      >
                                        提交顾虑
                                      </button>
                                    </div>
                                  </div>
                                </form>
                              )}

                              {group.history.length > 0 && (
                                <div>
                                  <button
                                    type="button"
                                    className="brain-btn brain-btn--sm"
                                    data-testid={`proposal-history-toggle-${group.code}`}
                                    style={{ width: '100%', justifyContent: 'space-between' }}
                                    onClick={() => setExpandedHistory((prev) => ({
                                      ...prev,
                                      [group.code]: !prev[group.code],
                                    }))}
                                  >
                                    <span>历史版本（共 {group.history.length} 个旧版）</span>
                                    <span>{isHistoryOpen ? '收起 ▲' : '展开查看 ▼'}</span>
                                  </button>
                                  {isHistoryOpen && (
                                    <div
                                      className="brain-issue-history-box"
                                      data-testid={`proposal-history-panel-${group.code}`}
                                      style={{ marginTop: 8 }}
                                    >
                                      <div style={{ fontSize: 11.5, color: '#5d6f62' }}>
                                        旧版本与当时的表态均已归档保留；升级版本后新版本需重新核对。
                                      </div>
                                      {group.history.map((oldVer) => (
                                        <div key={oldVer.id} className="brain-issue-history-item">
                                          <div style={{ fontWeight: 700, color: '#2b4338' }}>
                                            方案 {oldVer.code} · 第 {oldVer.version} 版：{oldVer.title}
                                          </div>
                                          <p style={{ margin: '4px 0 6px', color: '#4d6055', lineHeight: 1.55 }}>
                                            {oldVer.description}
                                          </p>
                                          <div style={{ fontSize: 12, color: '#5d6f62' }}>
                                            当时表态：已理解 {oldVer.stanceSummary.understoodCount} ·
                                            支持 {oldVer.stanceSummary.supportCount} ·
                                            保留 {oldVer.stanceSummary.reserveCount} ·
                                            反对 {oldVer.stanceSummary.opposeCount}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Concerns Section */}
                <section className="brain-detail-card">
                  <div className="brain-card__head" style={{ marginBottom: 14 }}>
                    <div>
                      <h2 style={{ margin: 0 }}>关切怎么进入方案（{concerns.length}）</h2>
                      <div style={{ fontSize: 12.5, color: '#5d6f62', marginTop: 3 }}>
                        所有关切公开透明；如有顾虑可勾选「匿名表达」，对外仅展示为「社区邻里 · 匿名」。
                      </div>
                    </div>
                  </div>

                  {permissions.canParticipate && (
                    <form
                      className="brain-issue-inline-concern"
                      data-testid="standalone-concern-form"
                      style={{ marginBottom: 18 }}
                      onSubmit={handleSubmitStandaloneConcern}
                    >
                      <div style={{ fontWeight: 700, fontSize: 14, color: '#173026' }}>
                        这件事对你有什么影响？补充我的关切或建议
                      </div>
                      <textarea
                        rows={3}
                        data-testid="standalone-concern-input"
                        value={concernText}
                        onChange={(e) => setConcernText(e.target.value)}
                        placeholder="例如：希望留出推车通过的空间，或者明确雨天座椅怎么收纳..."
                      />
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                          <select
                            data-testid="standalone-concern-kind"
                            value={concernKind}
                            onChange={(e) => setConcernKind(e.target.value as ConcernKind)}
                            style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cdd4c5', background: '#fff', fontSize: 13 }}
                          >
                            <option value="concern">态度：关切</option>
                            <option value="supplement">态度：补充建议</option>
                            <option value="oppose">态度：反对意见</option>
                          </select>
                          {latestProposals.length > 0 && (
                            <select
                              data-testid="standalone-concern-proposal"
                              value={concernProposalId}
                              onChange={(e) => setConcernProposalId(e.target.value)}
                              style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cdd4c5', background: '#fff', fontSize: 13 }}
                            >
                              <option value="">针对整个议题</option>
                              {latestProposals.map((lp) => (
                                <option key={lp.id} value={lp.id}>
                                  针对 方案 {lp.code} 第 {lp.version} 版
                                </option>
                              ))}
                            </select>
                          )}
                          <label className="brain-issue-checkbox-row" style={{ fontSize: 13 }}>
                            <input
                              type="checkbox"
                              data-testid="standalone-concern-anon"
                              checked={concernAnon}
                              onChange={(e) => setConcernAnon(e.target.checked)}
                            />
                            <span>匿名表达</span>
                          </label>
                        </div>
                        <button
                          type="submit"
                          className="brain-btn brain-btn--primary brain-btn--sm"
                          data-testid="standalone-concern-submit"
                          disabled={busy}
                        >
                          提交意见
                        </button>
                      </div>
                    </form>
                  )}

                  {concerns.length === 0 ? (
                    <div className="brain-empty">目前还没有邻里关切记录，欢迎在上方提出你的想法。</div>
                  ) : (
                    <div style={{ display: 'grid', gap: 12 }} data-testid="concerns-list">
                      {concerns.map((c) => {
                        const isResponding = respondingConcernId === c.id;
                        return (
                          <div key={c.id} className="brain-issue-concern-card" data-testid={`concern-card-${c.id}`}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                                <strong style={{ fontSize: 13.5, color: '#183f33' }} data-testid={`concern-author-${c.id}`}>
                                  {c.authorLabel}
                                </strong>
                                {c.isAnonymous && c.isMine && (
                                  <span className="brain-tag" style={{ fontSize: 11 }}>我匿名提交</span>
                                )}
                                <span className="brain-tag">{CONCERN_KIND_LABELS[c.kind]}</span>
                                {c.proposalLabel && (
                                  <span style={{ fontSize: 12, color: '#5d6f62' }}>· {c.proposalLabel}</span>
                                )}
                                {c.adoptedProposalLabel && (
                                  <span className="brain-issue-adopted-badge">
                                    已采纳到 {c.adoptedProposalLabel}
                                  </span>
                                )}
                              </div>
                              <span style={{ fontSize: 12, color: '#6b7b70' }}>{formatDateTime(c.createdAt)}</span>
                            </div>

                            <div className="brain-issue-concern-quote">「{c.content}」</div>

                            {c.responseText ? (
                              <div className="brain-issue-concern-response" data-testid={`concern-response-${c.id}`}>
                                <strong>方案回应：</strong>
                                {c.responseText}
                                {c.responseAuthor && (
                                  <div style={{ fontSize: 11.5, color: '#516c5e', marginTop: 4 }}>
                                    回应人：{c.responseAuthor.displayName || c.responseAuthor.username}
                                    {c.respondedAt ? ` · ${formatDateTime(c.respondedAt)}` : ''}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div style={{ fontSize: 12, color: '#8a6d28' }}>等待方案回应</div>
                            )}

                            {c.canRespond && (
                              <div>
                                <button
                                  type="button"
                                  className="brain-btn brain-btn--sm"
                                  data-testid={`concern-respond-btn-${c.id}`}
                                  onClick={() => (isResponding ? setRespondingConcernId(null) : openRespondConcern(c))}
                                >
                                  {isResponding ? '收起回应' : (c.responseText ? '修改回应' : '回应 / 标记采纳')}
                                </button>
                              </div>
                            )}

                            {isResponding && (
                              <form
                                className="brain-issue-inline-concern"
                                data-testid={`concern-respond-form-${c.id}`}
                                onSubmit={(e) => void handleSubmitConcernResponse(e, c.id)}
                              >
                                <textarea
                                  rows={2}
                                  data-testid={`concern-respond-input-${c.id}`}
                                  value={respondText}
                                  onChange={(e) => setRespondText(e.target.value)}
                                  placeholder="说明方案如何吸收这条关切，或为何暂不纳入本轮试行..."
                                  required
                                />
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}>
                                  <select
                                    data-testid={`concern-respond-adopt-select-${c.id}`}
                                    value={respondAdoptedProposalId}
                                    onChange={(e) => setRespondAdoptedProposalId(e.target.value)}
                                    style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #cdd4c5', background: '#fff', fontSize: 12.5 }}
                                  >
                                    <option value="">仅回应（不绑定具体方案版本）</option>
                                    {latestProposals.map((lp) => (
                                      <option key={lp.id} value={lp.id}>
                                        标记已采纳到 方案 {lp.code} 第 {lp.version} 版
                                      </option>
                                    ))}
                                  </select>
                                  <div style={{ display: 'flex', gap: 6 }}>
                                    <button
                                      type="button"
                                      className="brain-btn brain-btn--sm"
                                      onClick={() => setRespondingConcernId(null)}
                                    >
                                      取消
                                    </button>
                                    <button
                                      type="submit"
                                      className="brain-btn brain-btn--primary brain-btn--sm"
                                      data-testid={`concern-respond-submit-${c.id}`}
                                      disabled={busy}
                                    >
                                      保存回应
                                    </button>
                                  </div>
                                </div>
                              </form>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </>
            )}

            {/* ==================== TAB 3: 决定与行动 ==================== */}
            {activeTab === 'decisions' && (
              <>
                <section className="brain-detail-card">
                  <div className="brain-card__head" style={{ marginBottom: 12 }}>
                    <h2 style={{ margin: 0 }}>试行决定</h2>
                    {permissions.canRecordDecision && (
                      <button
                        type="button"
                        className="brain-btn brain-btn--primary brain-btn--sm"
                        data-testid="open-record-decision-btn"
                        onClick={() => (decisionFormOpen ? setDecisionFormOpen(false) : openDecisionForm())}
                      >
                        {decisionFormOpen ? '收起表单' : (activeDecision ? '更新试行决定' : '记录试行决定')}
                      </button>
                    )}
                  </div>

                  {decisionFormOpen && (
                    <form
                      className="brain-issue-inline-concern"
                      data-testid="record-decision-form"
                      style={{ marginBottom: 16 }}
                      onSubmit={handleSubmitDecision}
                    >
                      {stats.unrespondedConcernCount > 0 && (
                        <div className="brain-issue-soft-warning" data-testid="decision-soft-warning">
                          <div>
                            <strong>轻共识提醒：</strong>
                            当前还有 <strong>{stats.unrespondedConcernCount}</strong> 条关切未回应，确认直接形成试行决定吗？
                          </div>
                          <label className="brain-issue-checkbox-row" style={{ marginTop: 8, fontSize: 13 }}>
                            <input
                              type="checkbox"
                              data-testid="decision-soft-warning-confirm"
                              checked={softWarningAcknowledged}
                              onChange={(e) => setSoftWarningAcknowledged(e.target.checked)}
                            />
                            <span>我已知晓尚有未回应关切，仍要记录试行决定</span>
                          </label>
                        </div>
                      )}

                      <div className="brain-form-field" style={{ marginBottom: 6 }}>
                        <label htmlFor="decision-proposal-select">选择进入试行的方案版本 *</label>
                        <select
                          id="decision-proposal-select"
                          data-testid="decision-proposal-select"
                          value={decisionProposalId}
                          onChange={(e) => setDecisionProposalId(e.target.value)}
                          style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: '1px solid #cdd4c5', background: '#fff' }}
                        >
                          {latestProposals.map((lp) => (
                            <option key={lp.id} value={lp.id}>
                              方案 {lp.code} 第 {lp.version} 版 · {lp.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="brain-form-field" style={{ marginBottom: 6 }}>
                        <label htmlFor="decision-title-input">试行决定标题 *</label>
                        <input
                          id="decision-title-input"
                          data-testid="decision-title-input"
                          value={decisionTitle}
                          onChange={(e) => setDecisionTitle(e.target.value)}
                          placeholder="例如：同意试用座椅两周（白天开放）"
                          required
                        />
                      </div>

                      <div className="brain-form-field" style={{ marginBottom: 6 }}>
                        <label htmlFor="decision-conditions-input">适用范围与执行条件 *</label>
                        <textarea
                          id="decision-conditions-input"
                          data-testid="decision-conditions-input"
                          rows={3}
                          value={decisionConditions}
                          onChange={(e) => setDecisionConditions(e.target.value)}
                          placeholder="写清开放时段、启动前提、哪些事项暂缓另议，以及到期要核对什么..."
                          required
                        />
                      </div>

                      <div className="brain-form-field" style={{ marginBottom: 8 }}>
                        <label htmlFor="decision-review-date-input">下次回看时间</label>
                        <input
                          id="decision-review-date-input"
                          data-testid="decision-review-date-input"
                          value={decisionReviewDate}
                          onChange={(e) => setDecisionReviewDate(e.target.value)}
                          placeholder="例如：试行开始后两周 或 2026-12-15"
                        />
                      </div>

                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button type="button" className="brain-btn brain-btn--sm" onClick={() => setDecisionFormOpen(false)}>
                          取消
                        </button>
                        <button
                          type="submit"
                          className="brain-btn brain-btn--primary brain-btn--sm"
                          data-testid="submit-decision-btn"
                          disabled={busy}
                        >
                          确认记录试行决定
                        </button>
                      </div>
                    </form>
                  )}

                  {activeDecision ? (
                    <div className="brain-issue-decision-hero" data-testid="active-decision-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: '#1c4939' }}>
                          召集人确认 · 对应方案 {activeDecision.proposalCode} 第 {activeDecision.proposalVersion} 版
                          {activeDecision.version > 1 ? `（第 ${activeDecision.version} 版决定）` : ''}
                        </span>
                        <span style={{ fontSize: 12, color: '#516b5d' }}>
                          {formatDateTime(activeDecision.createdAt)}
                        </span>
                      </div>
                      <h3 style={{ margin: 0, fontSize: 19, color: '#173026' }}>{activeDecision.title}</h3>
                      <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.7, color: '#213f33', fontSize: 14.5 }}>
                        {activeDecision.conditions}
                      </p>
                      <div style={{ fontSize: 12.5, color: '#456053', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                        <span>记录人：{activeDecision.creator?.displayName || activeDecision.creator?.username || '召集人'}</span>
                        <span>下次回看：{activeDecision.nextReviewDate || '待定'}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="brain-empty" data-testid="no-decision-yet">
                      <p style={{ margin: '0 0 8px' }}>
                        当前尚无生效的试行决定。请先在「方案与意见」充分收集邻里关切并完善方案。
                      </p>
                      {permissions.isConvener && latestProposals.length === 0 && (
                        <button
                          type="button"
                          className="brain-btn brain-btn--sm"
                          onClick={() => setActiveTab('proposals')}
                        >
                          先去提出方案 A →
                        </button>
                      )}
                    </div>
                  )}

                  {decisionHistory.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        className="brain-btn brain-btn--sm"
                        onClick={() => setDecisionHistoryOpen((v) => !v)}
                      >
                        历史决定记录（{decisionHistory.length}）{decisionHistoryOpen ? ' ▲' : ' ▼'}
                      </button>
                      {decisionHistoryOpen && (
                        <div className="brain-issue-history-box" style={{ marginTop: 8 }}>
                          {decisionHistory.map((hd) => (
                            <div key={hd.id} className="brain-issue-history-item">
                              <div style={{ fontWeight: 700 }}>
                                第 {hd.version} 版决定（方案 {hd.proposalCode} 第 {hd.proposalVersion} 版）：{hd.title}
                              </div>
                              <div style={{ marginTop: 4, color: '#4c5f54' }}>{hd.conditions}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Deferred proposals reminder (matches colleague prototype Tab 3 bottom) */}
                  {latestProposals.filter((p) => p.status === 'deferred').map((dp) => (
                    <div key={dp.id} className="brain-issue-defer-box" style={{ marginTop: 14 }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>
                        暂缓 · 方案 {dp.code}：{dp.title}
                      </div>
                      <div>{dp.deferReason || '暂缓另议'}</div>
                    </div>
                  ))}
                </section>

                {/* Actions & Feedback Section */}
                <section className="brain-detail-card">
                  <div className="brain-card__head" style={{ marginBottom: 10 }}>
                    <div>
                      <h2 style={{ margin: 0 }}>行动单与现场反馈</h2>
                      <div style={{ fontSize: 12.5, color: '#5d6f62', marginTop: 3 }}>
                        与决定分开确认 · 确认决定不会自动指派任何人，需查看条件后自愿承接；所有成员皆可补充现场反馈。
                      </div>
                    </div>
                    {permissions.canAddAction && (
                      <button
                        type="button"
                        className="brain-btn brain-btn--primary brain-btn--sm"
                        data-testid="open-add-action-btn"
                        onClick={() => setAddActionOpen((v) => !v)}
                      >
                        {addActionOpen ? '收起表单' : '+ 添加行动单'}
                      </button>
                    )}
                  </div>

                  {!activeDecision && (
                    <div className="brain-alert brain-alert--info" data-testid="actions-locked-hint">
                      记录试行决定并进入「试行中」后，召集人即可在此拆分添加待承接行动单。
                    </div>
                  )}

                  {addActionOpen && permissions.canAddAction && (
                    <form
                      className="brain-issue-inline-concern"
                      data-testid="add-action-form"
                      style={{ marginBottom: 16 }}
                      onSubmit={handleCreateAction}
                    >
                      <div style={{ fontWeight: 700, fontSize: 14, color: '#173026' }}>拆分一条待承接行动单</div>
                      <div className="brain-form-field" style={{ marginBottom: 6 }}>
                        <label htmlFor="action-title-input">行动单标题 *</label>
                        <input
                          id="action-title-input"
                          data-testid="action-title-input"
                          value={actionTitle}
                          onChange={(e) => setActionTitle(e.target.value)}
                          placeholder="例如：试用期间负责每周收尾与清理"
                          required
                        />
                      </div>
                      <div className="brain-form-field" style={{ marginBottom: 6 }}>
                        <label htmlFor="action-desc-input">具体事项与频率 *</label>
                        <textarea
                          id="action-desc-input"
                          data-testid="action-desc-input"
                          rows={2}
                          value={actionDesc}
                          onChange={(e) => setActionDesc(e.target.value)}
                          placeholder="例如：每周一次检查座椅稳固度并清理杂物，完成后在下方记录现场情况"
                          required
                        />
                      </div>
                      <div className="brain-form-field" style={{ marginBottom: 8 }}>
                        <label htmlFor="action-conditions-input">承接条件（成员查看后再决定是否认领）*</label>
                        <textarea
                          id="action-conditions-input"
                          data-testid="action-conditions-input"
                          rows={2}
                          value={actionConditions}
                          onChange={(e) => setActionConditions(e.target.value)}
                          placeholder="例如：每周投入约 20 分钟，纯社区志愿协作，临时有事可随时退出承接"
                          required
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button type="button" className="brain-btn brain-btn--sm" onClick={() => setAddActionOpen(false)}>
                          取消
                        </button>
                        <button
                          type="submit"
                          className="brain-btn brain-btn--primary brain-btn--sm"
                          data-testid="submit-add-action-btn"
                          disabled={busy}
                        >
                          发布待承接行动单
                        </button>
                      </div>
                    </form>
                  )}

                  {activeDecision && actions.length === 0 && (
                    <div className="brain-empty">
                      暂无行动单。{permissions.canAddAction ? '点击右上角「+ 添加行动单」把试行决定拆成可自愿认领的具体事项。' : '等待召集人拆解具体行动单。'}
                    </div>
                  )}

                  {actions.length > 0 && (
                    <div style={{ display: 'grid', gap: 14 }} data-testid="actions-list">
                      {actions.map((action) => {
                        const condOpen = Boolean(openConditions[action.id]);
                        const isReleasing = releasingActionId === action.id;
                        const isCompleting = completingActionId === action.id;

                        return (
                          <article
                            key={action.id}
                            className="brain-issue-action-card"
                            data-testid={`action-card-${action.id}`}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                                <span
                                  className={`brain-issue-prop-badge brain-issue-prop-badge--${
                                    action.status === 'completed'
                                      ? 'trial_approved'
                                      : action.status === 'open'
                                        ? 'deferred'
                                        : 'discussing'
                                  }`}
                                  data-testid={`action-status-${action.id}`}
                                >
                                  {ACTION_STATUS_LABELS[action.status]}
                                </span>
                                <span style={{ fontSize: 12, color: '#5d6f62' }}>与决定分开确认</span>
                              </div>
                              <span style={{ fontSize: 12.5, color: '#1c4939', fontWeight: 600 }} data-testid={`action-claimer-${action.id}`}>
                                {action.claimer
                                  ? `承接人：${action.claimer.displayName || action.claimer.username}`
                                  : '暂无人承接（单人自愿认领）'}
                              </span>
                            </div>

                            <h3 style={{ margin: 0, fontSize: 17, color: '#173026' }}>{action.title}</h3>
                            <p style={{ margin: 0, fontSize: 14, color: '#2b4338', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                              {action.description}
                            </p>

                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="brain-btn brain-btn--sm"
                                data-testid={`action-conditions-toggle-${action.id}`}
                                onClick={() => setOpenConditions((prev) => ({
                                  ...prev,
                                  [action.id]: !prev[action.id],
                                }))}
                              >
                                {condOpen ? '收起承接条件' : '查看承接条件'}
                              </button>

                              {action.canRelease && (
                                <button
                                  type="button"
                                  className="brain-btn brain-btn--sm"
                                  data-testid={`action-release-toggle-${action.id}`}
                                  onClick={() => {
                                    setReleasingActionId(isReleasing ? null : action.id);
                                    setReleaseReason('');
                                  }}
                                >
                                  退出承接（重新开放认领）
                                </button>
                              )}

                              {action.canComplete && (
                                <button
                                  type="button"
                                  className="brain-btn brain-btn--primary brain-btn--sm"
                                  data-testid={`action-complete-toggle-${action.id}`}
                                  onClick={() => {
                                    setCompletingActionId(isCompleting ? null : action.id);
                                    setCompleteSummary('');
                                  }}
                                >
                                  标记已完成
                                </button>
                              )}
                            </div>

                            {condOpen && (
                              <div className="brain-issue-conditions-box" data-testid={`action-conditions-box-${action.id}`}>
                                <div style={{ fontWeight: 700, marginBottom: 6 }}>承接条件</div>
                                <div>{action.conditions}</div>
                                {action.canClaim && (
                                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed #c8d2c2', display: 'grid', gap: 8 }}>
                                    <input
                                      type="text"
                                      data-testid={`action-claim-note-${action.id}`}
                                      value={claimNotes[action.id] || ''}
                                      onChange={(e) => setClaimNotes((prev) => ({ ...prev, [action.id]: e.target.value }))}
                                      placeholder="可顺便留一句承接说明（选填，例如：本周日傍晚去巡看清理）"
                                      style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cdd4c5', background: '#fff', fontSize: 13 }}
                                    />
                                    <div>
                                      <button
                                        type="button"
                                        className="brain-btn brain-btn--primary brain-btn--sm"
                                        data-testid={`action-claim-btn-${action.id}`}
                                        disabled={busy}
                                        onClick={() => void handleClaimAction(action)}
                                      >
                                        我已看清条件，我来承接
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {isReleasing && (
                              <form
                                className="brain-issue-inline-concern"
                                data-testid={`action-release-form-${action.id}`}
                                onSubmit={(e) => void handleReleaseAction(e, action.id)}
                              >
                                <div style={{ fontSize: 12.5, fontWeight: 600 }}>确认退出承接？行动单将重新开放供其他邻里认领</div>
                                <input
                                  type="text"
                                  data-testid={`action-release-reason-${action.id}`}
                                  value={releaseReason}
                                  onChange={(e) => setReleaseReason(e.target.value)}
                                  placeholder="选填退出原因（例如：下周临时外出，交由其他伙伴接力）"
                                />
                                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                  <button type="button" className="brain-btn brain-btn--sm" onClick={() => setReleasingActionId(null)}>
                                    取消
                                  </button>
                                  <button
                                    type="submit"
                                    className="brain-btn brain-btn--primary brain-btn--sm"
                                    data-testid={`action-release-submit-${action.id}`}
                                    disabled={busy}
                                  >
                                    确认退出承接
                                  </button>
                                </div>
                              </form>
                            )}

                            {isCompleting && (
                              <form
                                className="brain-issue-inline-concern"
                                data-testid={`action-complete-form-${action.id}`}
                                onSubmit={(e) => void handleCompleteAction(e, action.id)}
                              >
                                <div style={{ fontSize: 12.5, fontWeight: 600 }}>记录完成说明（选填）</div>
                                <input
                                  type="text"
                                  data-testid={`action-complete-summary-${action.id}`}
                                  value={completeSummary}
                                  onChange={(e) => setCompleteSummary(e.target.value)}
                                  placeholder="例如：两周试行期巡看与收尾已全部完成，座椅状态良好"
                                />
                                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                  <button type="button" className="brain-btn brain-btn--sm" onClick={() => setCompletingActionId(null)}>
                                    取消
                                  </button>
                                  <button
                                    type="submit"
                                    className="brain-btn brain-btn--primary brain-btn--sm"
                                    data-testid={`action-complete-submit-${action.id}`}
                                    disabled={busy}
                                  >
                                    确认标记完成
                                  </button>
                                </div>
                              </form>
                            )}

                            {/* Field feedback timeline */}
                            <div className="brain-issue-timeline" data-testid={`action-timeline-${action.id}`}>
                              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#395547' }}>
                                现场反馈与进度记录（{action.feedbacks.length}）
                              </div>

                              {action.feedbacks.length === 0 ? (
                                <div style={{ fontSize: 12.5, color: '#6b7b70' }}>暂无现场反馈记录。</div>
                              ) : (
                                action.feedbacks.map((fb) => (
                                  <div key={fb.id} className="brain-issue-timeline-item">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4, fontSize: 12, color: '#5d6f62' }}>
                                      <span>
                                        <strong style={{ color: '#183f33' }}>
                                          {fb.author?.displayName || fb.author?.username || '社区成员'}
                                        </strong>
                                        {' · '}
                                        {FEEDBACK_KIND_LABELS[fb.kind] || fb.kind}
                                      </span>
                                      <span>{formatDateTime(fb.createdAt)}</span>
                                    </div>
                                    <div style={{ whiteSpace: 'pre-wrap' }}>{fb.content}</div>
                                  </div>
                                ))
                              )}

                              {permissions.canParticipate && (
                                <form
                                  style={{ display: 'flex', gap: 8, marginTop: 4 }}
                                  onSubmit={(e) => void handleAddFeedback(e, action.id)}
                                >
                                  <input
                                    type="text"
                                    data-testid={`action-feedback-input-${action.id}`}
                                    value={feedbackDrafts[action.id] || ''}
                                    onChange={(e) => setFeedbackDrafts((prev) => ({ ...prev, [action.id]: e.target.value }))}
                                    placeholder="添加一条现场使用情况或维护反馈（所有社区成员均可记录）..."
                                    style={{
                                      flex: 1,
                                      padding: '8px 11px',
                                      borderRadius: 10,
                                      border: '1px solid #cdd4c5',
                                      background: '#fff',
                                      fontSize: 13,
                                    }}
                                  />
                                  <button
                                    type="submit"
                                    className="brain-btn brain-btn--sm"
                                    data-testid={`action-feedback-submit-${action.id}`}
                                    disabled={busy}
                                  >
                                    记录反馈
                                  </button>
                                </form>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Review conclusion & Archive section */}
                {(issue.reviewConclusion || permissions.canReviewOrArchive) && (
                  <section className="brain-detail-card">
                    <div className="brain-card__head" style={{ marginBottom: 10 }}>
                      <h2 style={{ margin: 0 }}>试行回看与归档</h2>
                      {permissions.canReviewOrArchive && (
                        <button
                          type="button"
                          className="brain-btn brain-btn--sm"
                          data-testid="open-review-form-btn"
                          onClick={() => {
                            setReviewOutcome(issue.reviewOutcome || 'continue');
                            setReviewConclusion(issue.reviewConclusion || '');
                            setReviewArchive(false);
                            setReviewFormOpen((v) => !v);
                          }}
                        >
                          {reviewFormOpen ? '收起' : '填写回看结论 / 归档'}
                        </button>
                      )}
                    </div>

                    {issue.reviewConclusion && (
                      <div className="brain-issue-revision-note" data-testid="review-conclusion-display" style={{ marginBottom: 10 }}>
                        <div>
                          <strong>回看结论：</strong>
                          {issue.reviewOutcome ? `【${REVIEW_OUTCOME_LABELS[issue.reviewOutcome]}】` : ''}
                          {issue.reviewConclusion}
                        </div>
                        {issue.reviewedAt && (
                          <div style={{ fontSize: 11.5, color: '#5d6f62', marginTop: 4 }}>
                            记录于 {formatDateTime(issue.reviewedAt)}
                          </div>
                        )}
                      </div>
                    )}

                    {reviewFormOpen && permissions.canReviewOrArchive && (
                      <form
                        className="brain-issue-inline-concern"
                        data-testid="review-archive-form"
                        onSubmit={handleSubmitReview}
                      >
                        <div className="brain-form-field" style={{ marginBottom: 6 }}>
                          <label htmlFor="review-outcome-select">回看结果</label>
                          <select
                            id="review-outcome-select"
                            data-testid="review-outcome-select"
                            value={reviewOutcome}
                            onChange={(e) => {
                              const next = e.target.value as ReviewOutcome;
                              setReviewOutcome(next);
                              if (next === 'end_and_archive') setReviewArchive(true);
                            }}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid #cdd4c5', background: '#fff' }}
                          >
                            <option value="continue">继续沿用现有试行做法</option>
                            <option value="adjust">需要调整（保留后续修订）</option>
                            <option value="end_and_archive">结束试行并归档本议题</option>
                          </select>
                        </div>

                        <div className="brain-form-field" style={{ marginBottom: 6 }}>
                          <label htmlFor="review-conclusion-input">回看结论说明 *</label>
                          <textarea
                            id="review-conclusion-input"
                            data-testid="review-conclusion-input"
                            rows={3}
                            value={reviewConclusion}
                            onChange={(e) => setReviewConclusion(e.target.value)}
                            placeholder="汇总两周试行期间的使用反馈、邻里声音与后续安排..."
                            required
                          />
                        </div>

                        <label className="brain-issue-checkbox-row" style={{ fontSize: 13 }}>
                          <input
                            type="checkbox"
                            data-testid="review-archive-checkbox"
                            checked={reviewOutcome === 'end_and_archive' || reviewArchive}
                            disabled={reviewOutcome === 'end_and_archive'}
                            onChange={(e) => setReviewArchive(e.target.checked)}
                          />
                          <span>同时归档本议题（归档后转为只读留存）</span>
                        </label>

                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button type="button" className="brain-btn brain-btn--sm" onClick={() => setReviewFormOpen(false)}>
                            取消
                          </button>
                          <button
                            type="submit"
                            className="brain-btn brain-btn--primary brain-btn--sm"
                            data-testid="submit-review-btn"
                            disabled={busy}
                          >
                            保存回看结论
                          </button>
                        </div>
                      </form>
                    )}
                  </section>
                )}
              </>
            )}
          </div>

          {/* ==================== Persistent Right Sidebar ==================== */}
          <aside className="brain-detail-aside" data-testid="issue-progress-aside">
            <div className="brain-detail-card">
              <h2>这件事进到哪了</h2>
              <div className="brain-detail-meta-list">
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">当前进度</span>
                  <span className="brain-detail-meta-row__value" data-testid="aside-progress-summary">
                    {stats.progressSummary}
                  </span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">议题召集人</span>
                  <span className="brain-detail-meta-row__value">
                    {issue.convener?.displayName || issue.convener?.username || '社区成员'}
                  </span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">涉及的人</span>
                  <span className="brain-detail-meta-row__value">
                    {issue.stakeholders.length > 0 ? issue.stakeholders.join('、') : '全体社区成员'}
                  </span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">下次回看</span>
                  <span className="brain-detail-meta-row__value">
                    {issue.nextReviewDate || '待形成试行决定'}
                  </span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">方案与关切</span>
                  <span className="brain-detail-meta-row__value">
                    {stats.proposalCount} 方案 · {stats.concernCount} 关切
                    {stats.unrespondedConcernCount > 0 ? `（${stats.unrespondedConcernCount} 待回应）` : ''}
                  </span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">行动单进度</span>
                  <span className="brain-detail-meta-row__value">
                    待承接 {stats.openActionCount} · 跟进 {stats.claimedActionCount} · 完成 {stats.completedActionCount}
                  </span>
                </div>
              </div>
            </div>

            <div className="brain-detail-card" style={{ fontSize: 12.5, color: '#5d6f62', lineHeight: 1.65 }}>
              <strong style={{ color: '#183f33', display: 'block', marginBottom: 4 }}>共壤自组织议事约定</strong>
              <div>1. 「理解方案」与「赞成/保留/反对」分开确认，未表态不计作同意。</div>
              <div>2. 所有关切公开可见，敏感顾虑可匿名表达。</div>
              <div>3. 确认试行决定不会自动指派任何人干活，行动单均由成员自愿认领。</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default V2IssueDetailPage;
