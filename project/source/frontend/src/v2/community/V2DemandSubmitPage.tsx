import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  DEMAND_STATUS_LABELS,
  EnterpriseDemandItem,
  WORK_MODE_LABELS,
  fetchPublicDemandDetail,
  formatShortDate,
  isDeadlineOverdue,
  submitDemandProof,
} from './enterpriseApi';
import ProofSubmissionWorkbench from './ProofSubmissionWorkbench';
import { ContractDownloadRow, ContractStatusBadge } from './ContractWidgets';
import './brain-shell.css';

const V2DemandSubmitPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [demand, setDemand] = useState<EnterpriseDemandItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDemand = useCallback(async () => {
    if (!id) {
      setError('缺少需求包编号');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPublicDemandDetail(id);
      setDemand(data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || '未能加载该企业需求包，可能已下架或不存在');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDemand();
  }, [loadDemand]);

  const currentUserId = currentUser ? String(currentUser.id || currentUser._id || '') : '';
  const detailPath = id ? `/v2/demands/${id}` : '/v2/demands';

  if (loading) {
    return (
      <div className="brain-page">
        <div className="brain-container">
          <div className="brain-empty">加载提交工作台中...</div>
        </div>
      </div>
    );
  }

  if (!demand) {
    return (
      <div className="brain-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/demands')}>
            ← 返回企业需求池
          </button>
          <div className="brain-alert brain-alert--error">{error || '未找到该企业需求包'}</div>
        </div>
      </div>
    );
  }

  const isClaimer = Boolean(demand.claimerId && demand.claimerId === currentUserId);
  const canSubmit = demand.status === 'claimed' && isClaimer;

  if (!canSubmit) {
    let reason = '当前状态暂不可提交交付成果。';
    if (demand.status === 'open') {
      reason = '该需求包尚未认领，请先返回详情页抢单承接后再提交交付成果。';
    } else if (demand.status === 'submitted') {
      reason = isClaimer
        ? '你已提交交付成果，当前正在等待发包企业验收审核（审核期间不可重复提交；若被驳回重交可再次进入此页修改）。'
        : '承接成员已提交交付成果，正在等待发包企业验收。';
    } else if (demand.status === 'completed') {
      reason = '该需求包已验收完成并结算稻米，无需再次提交。';
    } else if (!isClaimer) {
      reason = '只有当前承接该需求包的共创成员才能提交交付成果。';
    }

    return (
      <div className="brain-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate(detailPath)}>
            ← 返回需求详情
          </button>
          <div className="brain-detail-card" data-testid="submit-guard-notice">
            <h2>当前暂无法提交交付</h2>
            <p style={{ margin: '0 0 16px', fontSize: 14.5, color: '#3b5246', lineHeight: 1.7 }}>
              {reason}
            </p>
            <button
              type="button"
              className="brain-btn brain-btn--primary"
              onClick={() => navigate(detailPath)}
            >
              返回需求详情页
            </button>
          </div>
        </div>
      </div>
    );
  }

  const overdue = isDeadlineOverdue(demand.deadline);

  return (
    <ProofSubmissionWorkbench
      draftKind="demand"
      itemId={demand.id}
      backLabel="返回需求详情"
      onBack={() => navigate(detailPath)}
      pageTitle={demand.title}
      statusBadgeClass={`brain-status-badge brain-status-badge--${demand.status}`}
      statusLabel={DEMAND_STATUS_LABELS[demand.status]}
      extraBadges={(
        <>
          <span className="brain-tag">{WORK_MODE_LABELS[demand.workMode]}</span>
          <ContractStatusBadge demand={demand} compact />
          <span
            style={{
              background: '#1c4939',
              color: '#f5f3e9',
              fontSize: 11.5,
              padding: '3px 9px',
              borderRadius: 999,
              fontWeight: 600,
            }}
          >
            {demand.enterprise.name}
          </span>
        </>
      )}
      rewardAmount={demand.rewardAmount}
      rewardSubtitle="发包企业验收通过后，平台托管账本将实时划转至你的稻米余额"
      referenceHeading="期望交付物清单"
      referenceContent={demand.deliverables}
      secondaryRefHeading="企业可提供资源"
      secondaryRefContent={demand.providedResources}
      extraReferenceSlot={(
        <div className="brain-detail-card" data-testid="submit-contracts-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <h2 style={{ margin: 0 }}>已签署合约归档（只读对照）</h2>
            <ContractStatusBadge demand={demand} compact />
          </div>
          <p style={{ margin: '0 0 10px', fontSize: 12.5, color: '#53685c', lineHeight: 1.55 }}>
            交稿前请对照合同内约定的交付形式、验收标准与权利归属进行自检；已生效合约仅支持只读下载，不可单方面替换。
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {demand.claimerCooperationContract ? (
              <ContractDownloadRow
                demandId={demand.id}
                slot="claimer_cooperation"
                title="《项目合作服务协议》（双方已签署）"
                subtitle="企业 ↔ 个人"
                attachment={demand.claimerCooperationContract}
                testId="submit-download-cooperation-contract"
              />
            ) : demand.enterpriseContract ? (
              <ContractDownloadRow
                demandId={demand.id}
                slot="enterprise"
                title="《项目合作服务协议》（企业发包版）"
                subtitle="企业 ↔ 个人"
                attachment={demand.enterpriseContract}
                testId="submit-download-enterprise-contract"
              />
            ) : null}
            {demand.claimerAgencyContract && (
              <ContractDownloadRow
                demandId={demand.id}
                slot="claimer_agency"
                title="《项目中介服务协议》（已签署）"
                subtitle="平台 ↔ 个人"
                attachment={demand.claimerAgencyContract}
                testId="submit-download-agency-contract"
              />
            )}
            {!demand.claimerCooperationContract && !demand.claimerAgencyContract && !demand.enterpriseContract && (
              <div style={{ fontSize: 12.5, color: '#6b7e73' }}>当前暂无归档合同附件。</div>
            )}
          </div>
        </div>
      )}
      referenceMetaRows={[
        { label: '发布企业', value: demand.enterprise.name },
        { label: '验收负责人', value: demand.acceptanceLead },
        { label: '联系方式', value: demand.acceptanceContact },
        {
          label: '期望截止日',
          value: overdue ? `${formatShortDate(demand.deadline)}（已逾期）` : formatShortDate(demand.deadline),
          danger: overdue,
        },
      ]}
      initialProofText={demand.proofText}
      initialProofLink={demand.proofLink}
      initialProofImages={demand.proofImages}
      reviewNote={demand.reviewNote}
      textLabel="交付说明 *"
      textPlaceholder="请逐项对照右侧「期望交付物清单」，说明已完成的工作内容、交付物清单与自检要点..."
      confirmSummary={`提交后将通知「${demand.enterprise.name}」验收负责人（${demand.acceptanceLead}）审核，审核期间不可修改，确认内容无误？`}
      onSubmitProof={async (payload) => {
        await submitDemandProof(demand.id, payload);
        navigate(detailPath, { replace: true, state: { justSubmitted: true } });
      }}
    />
  );
};

export default V2DemandSubmitPage;
