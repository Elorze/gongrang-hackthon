import React, { useState } from 'react';
import { BountyItem, createBountyTask, extractApiError } from './bountyApi';

interface CreateBountyModalProps {
  open: boolean;
  availableBalance: number;
  riceMode?: boolean;
  onClose: () => void;
  onCreated: (bounty: BountyItem) => void;
}

const CreateBountyModal: React.FC<CreateBountyModalProps> = ({
  open,
  availableBalance,
  riceMode = false,
  onClose,
  onCreated,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [rewardAmount, setRewardAmount] = useState('10');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const parsedAmount = /^[1-9]\d*$/.test(rewardAmount.trim()) ? Number(rewardAmount.trim()) : 0;
  const insufficient = !riceMode && parsedAmount > availableBalance;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !description.trim()) {
      setError('请填写任务标题与详细说明');
      return;
    }
    if (parsedAmount <= 0) {
      setError('任务赏金必须为正整数');
      return;
    }
    if (insufficient) {
      setError(`可用稻米余额不足（当前可用 ${availableBalance}，需要 ${parsedAmount}）`);
      return;
    }

    setBusy(true);
    try {
      const tags = tagsText
        .split(/[,，\s]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      const { bounty } = await createBountyTask({
        title: title.trim(),
        description: description.trim(),
        tags,
        rewardAmount: parsedAmount,
      });
      setTitle('');
      setDescription('');
      setTagsText('');
      setRewardAmount('10');
      onCreated(bounty);
      onClose();
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="brain-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="发布悬赏任务"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="brain-modal" data-testid="create-bounty-modal" onSubmit={handleSubmit}>
        <div className="brain-drawer__head" style={{ marginBottom: 16 }}>
          <div>
            <div className="brain-eyebrow">新悬赏任务</div>
            <h2 style={{ margin: '6px 0 0', fontSize: 22 }}>发布社区共创任务</h2>
          </div>
          <button type="button" className="brain-close-btn" onClick={onClose} aria-label="关闭弹窗">
            ×
          </button>
        </div>

        <div className="brain-alert brain-alert--info" style={{ marginBottom: 14 }}>
          {riceMode ? (
            <>
              <strong>共壤稻米发奖池已启用：</strong>发布互助任务无需预扣个人余额，验收通过时可按建议赏金或实际贡献动态发放真实稻米至完成者 Rice / Semi 钱包。
            </>
          ) : (
            <>
              当前可用余额：<strong>{availableBalance} 稻米</strong>。发布后将立即冻结对应赏金，待审核通过后自动转给完成者；未领取前取消将全额退回。
            </>
          )}
        </div>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{error}</div>}

        <div className="brain-form-field">
          <label htmlFor="create-bounty-title">任务标题</label>
          <input
            id="create-bounty-title"
            data-testid="create-bounty-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：整理大理黑客松共创纪要"
            maxLength={120}
            required
          />
        </div>

        <div className="brain-form-field">
          <label htmlFor="create-bounty-desc">任务说明与验收标准</label>
          <textarea
            id="create-bounty-desc"
            data-testid="create-bounty-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="写清楚具体交付物、完成标准和提交凭证要求..."
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="brain-form-field">
            <label htmlFor="create-bounty-reward">赏金（正整数稻米）</label>
            <input
              id="create-bounty-reward"
              data-testid="create-bounty-reward"
              type="number"
              min={1}
              step={1}
              value={rewardAmount}
              onChange={(e) => setRewardAmount(e.target.value)}
              required
            />
            {insufficient && (
              <small style={{ color: '#a3412b' }}>余额不足，可先联系管理员发放或等待稻米充值</small>
            )}
          </div>
          <div className="brain-form-field">
            <label htmlFor="create-bounty-tags">标签（空格或逗号分隔）</label>
            <input
              id="create-bounty-tags"
              data-testid="create-bounty-tags"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="共创 设计 文档"
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
          <button type="button" className="brain-btn" onClick={onClose}>
            取消
          </button>
          <button
            type="submit"
            className="brain-btn brain-btn--primary"
            disabled={busy || insufficient}
            data-testid="create-bounty-submit"
          >
            {busy
              ? '发布中...'
              : riceMode
                ? `发布任务（参考赏金 ${parsedAmount || 0} 稻米）`
                : `发布并托管 ${parsedAmount || 0} 稻米`}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBountyModal;
