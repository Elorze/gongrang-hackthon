import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  BountyItem,
  STATUS_LABELS,
  fetchBountyDetail,
  formatDateTime,
  submitBountyProof,
} from './bountyApi';
import ProofSubmissionWorkbench from './ProofSubmissionWorkbench';
import './brain-shell.css';

const V2BountySubmitPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [bounty, setBounty] = useState<BountyItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBounty = useCallback(async () => {
    if (!id) {
      setError('缺少任务编号');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBountyDetail(id);
      setBounty(data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || '未能加载该互助任务，可能已取消或不存在');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadBounty();
  }, [loadBounty]);

  const currentUserId = currentUser ? String(currentUser.id || currentUser._id || '') : '';
  const detailPath = id ? `/v2/tasks/${id}` : '/v2/tasks';

  if (loading) {
    return (
      <div className="brain-page">
        <div className="brain-container">
          <div className="brain-empty">加载提交工作台中...</div>
        </div>
      </div>
    );
  }

  if (!bounty) {
    return (
      <div className="brain-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/tasks')}>
            ← 返回互助承诺池
          </button>
          <div className="brain-alert brain-alert--error">{error || '未找到该互助任务'}</div>
        </div>
      </div>
    );
  }

  const isClaimer = Boolean(bounty.claimerId && bounty.claimerId === currentUserId);
  const canSubmit = bounty.status === 'claimed' && isClaimer;

  if (!canSubmit) {
    let reason = '当前状态暂不可提交完成凭证。';
    if (bounty.status === 'open') {
      reason = '该互助任务尚未领取，请先返回详情页领取后再提交完成凭证。';
    } else if (bounty.status === 'submitted') {
      reason = isClaimer
        ? '你已提交完成凭证，当前正在等待任务发布者验收（若被退回补充可再次进入此页修改）。'
        : '领取人已提交完成凭证，正在等待任务发布者验收。';
    } else if (bounty.status === 'completed') {
      reason = '该互助任务已验收完成，无需再次提交。';
    } else if (bounty.status === 'cancelled') {
      reason = '该互助任务已取消。';
    } else if (!isClaimer) {
      reason = '只有当前领取该任务的成员才能提交完成凭证。';
    }

    return (
      <div className="brain-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate(detailPath)}>
            ← 返回任务详情
          </button>
          <div className="brain-detail-card" data-testid="submit-guard-notice">
            <h2>当前暂无法提交凭证</h2>
            <p style={{ margin: '0 0 16px', fontSize: 14.5, color: '#3b5246', lineHeight: 1.7 }}>
              {reason}
            </p>
            <button
              type="button"
              className="brain-btn brain-btn--primary"
              onClick={() => navigate(detailPath)}
            >
              返回任务详情页
            </button>
          </div>
        </div>
      </div>
    );
  }

  const creatorName = bounty.creator?.displayName || bounty.creator?.username || '社区成员';
  const metaRows = [
    { label: '任务发布者', value: creatorName },
    { label: '发布时间', value: formatDateTime(bounty.createdAt) },
  ];
  if (bounty.deadline) {
    metaRows.push({ label: '截止时间', value: formatDateTime(bounty.deadline) });
  }

  return (
    <ProofSubmissionWorkbench
      draftKind="bounty"
      itemId={bounty.id}
      backLabel="返回任务详情"
      onBack={() => navigate(detailPath)}
      pageTitle={bounty.title}
      statusBadgeClass={`brain-status-badge brain-status-badge--${bounty.status}`}
      statusLabel={STATUS_LABELS[bounty.status]}
      extraBadges={<span className="brain-tag">社区成员互助承诺</span>}
      rewardAmount={bounty.rewardAmount}
      rewardSubtitle="发布者验收通过后，托管赏金将实时划转至你的稻米账本"
      referenceHeading="任务说明与完成要求"
      referenceContent={bounty.description}
      referenceMetaRows={metaRows}
      initialProofText={bounty.proofText}
      initialProofLink={bounty.proofLink}
      initialProofImages={bounty.proofImages}
      reviewNote={bounty.reviewNote}
      textLabel="完成说明 *"
      textPlaceholder="请对照右侧「任务说明与完成要求」，清晰描述你的完成情况与交付内容..."
      confirmSummary={`提交后将通知任务发布者（${creatorName}）验收，审核期间不可修改，确认凭证信息无误？`}
      onSubmitProof={async (payload) => {
        await submitBountyProof(bounty.id, payload);
        navigate(detailPath, { replace: true, state: { justSubmitted: true } });
      }}
    />
  );
};

export default V2BountySubmitPage;
