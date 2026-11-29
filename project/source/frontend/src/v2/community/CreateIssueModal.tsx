import React, { useState } from 'react';
import { IssueDetailResponse, createIssue, extractApiError } from './issueApi';

interface CreateIssueModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (detail: IssueDetailResponse) => void;
}

const CreateIssueModal: React.FC<CreateIssueModalProps> = ({ open, onClose, onCreated }) => {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [verifiedFacts, setVerifiedFacts] = useState('');
  const [discussionScope, setDiscussionScope] = useState('');
  const [stakeholdersText, setStakeholdersText] = useState('');
  const [withInitialProposal, setWithInitialProposal] = useState(false);
  const [proposalTitle, setProposalTitle] = useState('');
  const [proposalDescription, setProposalDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const reset = () => {
    setTitle('');
    setSummary('');
    setVerifiedFacts('');
    setDiscussionScope('');
    setStakeholdersText('');
    setWithInitialProposal(false);
    setProposalTitle('');
    setProposalDescription('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('请填写议题标题');
      return;
    }
    if (!verifiedFacts.trim()) {
      setError('请填写已核实的情况，帮助大家在共同事实上商量');
      return;
    }
    if (!discussionScope.trim()) {
      setError('请填写本次商量的范围');
      return;
    }
    if (withInitialProposal && (!proposalTitle.trim() || !proposalDescription.trim())) {
      setError('若附带初始方案 A，请完整填写方案标题与具体做法');
      return;
    }

    setBusy(true);
    try {
      const detail = await createIssue({
        title: title.trim(),
        summary: summary.trim(),
        verifiedFacts: verifiedFacts.trim(),
        discussionScope: discussionScope.trim(),
        stakeholders: stakeholdersText.trim(),
        initialProposalTitle: withInitialProposal ? proposalTitle.trim() : undefined,
        initialProposalDescription: withInitialProposal ? proposalDescription.trim() : undefined,
      });
      reset();
      onCreated(detail);
      onClose();
    } catch (err) {
      setError(extractApiError(err, '发起议题失败'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="brain-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="发起新议题"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <form className="brain-modal brain-modal--wide" data-testid="create-issue-modal" onSubmit={handleSubmit}>
        <div className="brain-drawer__head" style={{ marginBottom: 14 }}>
          <div>
            <div className="brain-eyebrow">NEW DELIBERATION · 公共议事</div>
            <h2 style={{ margin: '6px 0 0', fontSize: 22 }}>发起新的社区议题</h2>
          </div>
          <button type="button" className="brain-close-btn" onClick={onClose} aria-label="关闭弹窗">
            ×
          </button>
        </div>

        <div className="brain-alert brain-alert--info" style={{ marginBottom: 14 }}>
          发起后你将自动担任该议题的 <strong>召集人</strong>，负责汇总邻里关切、推进方案修订与记录试行决定；所有社区成员都可补充备选方案、表达关切与自愿认领行动单。
        </div>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{error}</div>}

        <div className="brain-form-field">
          <label htmlFor="create-issue-title">议题标题 *</label>
          <input
            id="create-issue-title"
            data-testid="create-issue-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：村口共享书架怎么轮值管理？"
            maxLength={120}
            required
          />
        </div>

        <div className="brain-form-field">
          <label htmlFor="create-issue-summary">一句话导语（选填）</label>
          <input
            id="create-issue-summary"
            data-testid="create-issue-summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="一句话说明为什么需要大家一起商量这件事"
            maxLength={280}
          />
        </div>

        <div className="brain-form-field">
          <label htmlFor="create-issue-facts">已核实的情况 *</label>
          <textarea
            id="create-issue-facts"
            data-testid="create-issue-facts"
            rows={3}
            value={verifiedFacts}
            onChange={(e) => setVerifiedFacts(e.target.value)}
            placeholder="写清楚大家目前已经确认的现状、场地条件和边界限制..."
            required
          />
        </div>

        <div className="brain-form-field">
          <label htmlFor="create-issue-scope">本次商量的范围 *</label>
          <textarea
            id="create-issue-scope"
            data-testid="create-issue-scope"
            rows={3}
            value={discussionScope}
            onChange={(e) => setDiscussionScope(e.target.value)}
            placeholder="这次重点商量什么，哪些事情先留待后续另议..."
            required
          />
        </div>

        <div className="brain-form-field">
          <label htmlFor="create-issue-stakeholders">涉及的人（选填，用顿号或逗号分隔）</label>
          <input
            id="create-issue-stakeholders"
            data-testid="create-issue-stakeholders"
            value={stakeholdersText}
            onChange={(e) => setStakeholdersText(e.target.value)}
            placeholder="例如：附近住户、日常使用者、场地管理方、志愿者"
          />
        </div>

        <div className="brain-issue-collapse-box">
          <label className="brain-issue-checkbox-row" style={{ fontWeight: 600 }}>
            <input
              type="checkbox"
              data-testid="create-issue-with-proposal"
              checked={withInitialProposal}
              onChange={(e) => setWithInitialProposal(e.target.checked)}
            />
            <span>顺便填一个初始方案 A（第 1 版，选填）</span>
          </label>
          {withInitialProposal && (
            <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
              <div className="brain-form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="create-issue-proposal-title">方案 A 标题</label>
                <input
                  id="create-issue-proposal-title"
                  data-testid="create-issue-proposal-title"
                  value={proposalTitle}
                  onChange={(e) => setProposalTitle(e.target.value)}
                  placeholder="例如：先做两周白天试行"
                  maxLength={120}
                />
              </div>
              <div className="brain-form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="create-issue-proposal-desc">方案 A 具体做法</label>
                <textarea
                  id="create-issue-proposal-desc"
                  data-testid="create-issue-proposal-desc"
                  rows={3}
                  value={proposalDescription}
                  onChange={(e) => setProposalDescription(e.target.value)}
                  placeholder="写明开放时段、使用边界、需要大家核对的关键点..."
                />
              </div>
            </div>
          )}
        </div>

        <div className="brain-form-actions" style={{ marginTop: 18 }}>
          <button type="button" className="brain-btn" onClick={onClose} disabled={busy}>
            取消
          </button>
          <button
            type="submit"
            className="brain-btn brain-btn--primary"
            data-testid="submit-create-issue-btn"
            disabled={busy}
          >
            {busy ? '发起中...' : '发起议题'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateIssueModal;
