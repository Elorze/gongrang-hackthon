import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SemiJumpUrls, extractApiError, formatDateTime } from './bountyApi';
import {
  CONTRACT_TEMPLATE_FILENAMES,
  ContractAttachment,
  DEMAND_STATUS_LABELS,
  EnterpriseDemandItem,
  ORG_TYPE_LABELS,
  WORK_MODE_LABELS,
  abandonDemand,
  claimDemand,
  downloadContractTemplate,
  downloadDemandContract,
  fetchPublicDemandDetailFull,
  formatShortDate,
  isDeadlineOverdue,
  issueEnterpriseDemandBonusApi,
} from './enterpriseApi';
import {
  ContractDownloadRow,
  ContractFileUploader,
  ContractKeyPointsAccordion,
  ContractStatusBadge,
  ContractToolboxButton,
} from './ContractWidgets';
import { useDemoGuest } from '../hooks/useDemoGuest';
import { GUEST_WRITE_BLOCKED_MESSAGE } from '../utils/demoGuest';
import './brain-shell.css';
import ProofImage, { useResolvedProofUrl } from './ProofImage';
import RicePayoutReceiptCard from './RicePayoutReceiptCard';

const SignedProofThumbLink: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const resolved = useResolvedProofUrl(src);
  return (
    <a href={resolved} target="_blank" rel="noreferrer" className="brain-proof-thumb">
      <ProofImage src={src} alt={alt} />
    </a>
  );
};

/* ==================== Claim Contract Signing Modal ==================== */

const ClaimContractModal: React.FC<{
  open: boolean;
  demand: EnterpriseDemandItem;
  onClose: () => void;
  onClaimed: (updated: EnterpriseDemandItem) => void;
}> = ({ open, demand, onClose, onClaimed }) => {
  const [cooperationContract, setCooperationContract] = useState<ContractAttachment | null>(null);
  const [agencyContract, setAgencyContract] = useState<ContractAttachment | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [downloadingStep, setDownloadingStep] = useState<'enterprise' | 'agency' | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setCooperationContract(null);
    setAgencyContract(null);
    setAgreed(false);
    setErr(null);
  }, [open, demand.id]);

  if (!open) return null;

  const handleDownloadEnterpriseContract = async () => {
    setErr(null);
    setDownloadingStep('enterprise');
    try {
      if (demand.enterpriseContract) {
        await downloadDemandContract(demand.id, 'enterprise', demand.enterpriseContract.fileName);
      } else {
        await downloadContractTemplate('cooperation', CONTRACT_TEMPLATE_FILENAMES.cooperation);
      }
    } catch (dlErr) {
      setErr(extractApiError(dlErr, '下载企业合作协议失败'));
    } finally {
      setDownloadingStep(null);
    }
  };

  const handleDownloadAgencyTemplate = async () => {
    setErr(null);
    setDownloadingStep('agency');
    try {
      await downloadContractTemplate('agency', CONTRACT_TEMPLATE_FILENAMES.agency);
    } catch (dlErr) {
      setErr(extractApiError(dlErr, '下载项目中介服务协议模板失败'));
    } finally {
      setDownloadingStep(null);
    }
  };

  const canSubmit = Boolean(cooperationContract && agencyContract && agreed && !busy);

  const handleConfirmClaim = async () => {
    setErr(null);
    if (!cooperationContract) {
      setErr('请先上传双方已签署的《项目合作服务协议》附件');
      return;
    }
    if (!agencyContract) {
      setErr('请先上传已签署的《项目中介服务协议》附件');
      return;
    }
    if (!agreed) {
      setErr('请勾选确认已阅读并签署两份协议');
      return;
    }
    setBusy(true);
    try {
      const updated = await claimDemand(demand.id, {
        cooperationContract,
        agencyContract,
      });
      onClaimed(updated);
      onClose();
    } catch (claimErr) {
      setErr(extractApiError(claimErr, '提交合同并承接失败'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="签署双协议并承接需求包"
      data-testid="claim-contract-modal"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(17, 36, 28, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 1200,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div
        style={{
          background: '#fdfcf8',
          borderRadius: 16,
          border: '1px solid #d4dfd5',
          maxWidth: 740,
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '22px 24px',
          boxShadow: '0 24px 60px rgba(17, 36, 28, 0.24)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.08em', color: '#4c705d' }}>
              STEP-BY-STEP CONTRACT SIGNING · 接包签约闭环
            </div>
            <h2 style={{ margin: '4px 0 0', fontSize: 20, color: '#16382b' }}>
              签署两份协议并承接：{demand.title}
            </h2>
          </div>
          <button
            type="button"
            className="brain-btn brain-btn--sm"
            data-testid="claim-modal-close-btn"
            disabled={busy}
            onClick={onClose}
          >
            关闭
          </button>
        </div>

        <div className="brain-alert brain-alert--info" style={{ marginBottom: 16 }}>
          为保障发包企业与承接成员双方权益，请先下载查阅并签署以下两份合同附件。<strong>两份附件全部上传并勾选确认后</strong>，即可一键完成接包进入「进行中」。
        </div>

        {err && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{err}</div>}

        {/* Step 1: Cooperation Agreement with Enterprise */}
        <section
          style={{
            border: '1px solid #d5e0d7',
            borderRadius: 12,
            padding: '14px 16px',
            background: '#ffffff',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: '#1c4939',
                  color: '#f5f3e9',
                  marginRight: 8,
                }}
              >
                步骤 1
              </span>
              <strong style={{ fontSize: 14.5, color: '#173c2e' }}>
                与发包企业签署《项目合作服务协议（含项目确认单）》
              </strong>
            </div>
            <button
              type="button"
              className="brain-btn brain-btn--sm"
              data-testid="claim-download-enterprise-contract"
              disabled={downloadingStep !== null}
              onClick={handleDownloadEnterpriseContract}
            >
              {downloadingStep === 'enterprise'
                ? '下载中...'
                : demand.enterpriseContract
                  ? '下载企业已签合作协议'
                  : '下载标准合作协议模板'}
            </button>
          </div>

          <p style={{ margin: '8px 0 4px', fontSize: 12.5, color: '#4d6357', lineHeight: 1.6 }}>
            {demand.enterpriseContract
              ? `请先下载「${demand.enterprise.name}」上传的合同附件（${demand.enterpriseContract.fileName}），核对条款后在乙方处签字（请勿擅自修改甲方条款），再上传双签版附件。`
              : '该历史需求暂未附带企业定制件，已为你提供标准《项目合作服务协议》模板下载，请与验收负责人核对条款并签字后上传。'}
          </p>

          <ContractKeyPointsAccordion kind="cooperation" />

          <ContractFileUploader
            testIdPrefix="claim-cooperation"
            label="上传双方已签署《项目合作服务协议》*"
            helperText="单文件上传（推荐 PDF / Word / 清晰签字扫描图），作为双方履约与验收依据。"
            value={cooperationContract}
            onChange={setCooperationContract}
            disabled={busy}
          />
        </section>

        {/* Step 2: Agency Agreement with Platform */}
        <section
          style={{
            border: '1px solid #d5e0d7',
            borderRadius: 12,
            padding: '14px 16px',
            background: '#ffffff',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: '#1c4939',
                  color: '#f5f3e9',
                  marginRight: 8,
                }}
              >
                步骤 2
              </span>
              <strong style={{ fontSize: 14.5, color: '#173c2e' }}>
                与共享平台签署《项目中介服务协议（含项目介绍确认单）》
              </strong>
            </div>
            <button
              type="button"
              className="brain-btn brain-btn--sm"
              data-testid="claim-download-agency-template"
              disabled={downloadingStep !== null}
              onClick={handleDownloadAgencyTemplate}
            >
              {downloadingStep === 'agency' ? '下载中...' : '下载平台中介协议模板'}
            </button>
          </div>

          <p style={{ margin: '8px 0 4px', fontSize: 12.5, color: '#4d6357', lineHeight: 1.6 }}>
            请下载平台提供的原版《项目中介服务协议（含项目介绍确认单）》，完成乙方信息填写与签字后上传归档。该协议仅对你本人与平台运营管理员可见。
          </p>

          <ContractKeyPointsAccordion kind="agency" />

          <ContractFileUploader
            testIdPrefix="claim-agency"
            label="上传已签署《项目中介服务协议》*"
            helperText="单文件上传（支持 .docx / .doc / .pdf / .jpg / .png / .webp）。"
            value={agencyContract}
            onChange={setAgencyContract}
            disabled={busy}
          />
        </section>

        <label
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            fontSize: 13,
            color: '#213c31',
            cursor: 'pointer',
            marginBottom: 16,
            lineHeight: 1.55,
          }}
        >
          <input
            type="checkbox"
            data-testid="claim-agree-checkbox"
            checked={agreed}
            disabled={busy}
            onChange={(e) => setAgreed(e.target.checked)}
            style={{ marginTop: 3 }}
          />
          <span>
            我已仔细阅读并确认签署上述《项目合作服务协议（含项目确认单）》与《项目中介服务协议（含项目介绍确认单）》，确认上传的附件真实有效。
          </span>
        </label>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ fontSize: 12, color: '#5b6f63' }}>
            {!cooperationContract || !agencyContract
              ? '请先上传齐全两份已签署合同附件后再确认承接'
              : !agreed
                ? '请勾选上方签署确认框'
                : '两份协议已齐备，点击右侧按钮即可锁定承接'}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="brain-btn"
              disabled={busy}
              onClick={onClose}
            >
              取消
            </button>
            <button
              type="button"
              className="brain-btn brain-btn--primary"
              data-testid="claim-confirm-submit-btn"
              disabled={!canSubmit}
              onClick={handleConfirmClaim}
            >
              {busy ? '提交签约中...' : `提交两份合同并确认承接（${demand.rewardAmount} 稻米）`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const V2DemandDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const isGuest = useDemoGuest();

  const [demand, setDemand] = useState<EnterpriseDemandItem | null>(null);
  const [riceMode, setRiceMode] = useState(false);
  const [semiUrls, setSemiUrls] = useState<SemiJumpUrls | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    (location.state as { justSubmitted?: boolean } | null)?.justSubmitted
      ? '交付成果已提交，请等待发包企业验收结算稻米。'
      : null,
  );
  const [busy, setBusy] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await fetchPublicDemandDetailFull(id);
      setDemand(data.demand);
      setRiceMode(data.riceMode);
      setSemiUrls(data.semiUrls);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载企业需求包详情失败'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const currentUserId = currentUser?._id || currentUser?.id || '';

  const handleAbandon = async () => {
    if (!demand) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await abandonDemand(demand.id);
      setDemand(updated);
      setNotice('已放弃该企业需求包，名额已重新释放，你的接包合同记录已清空（企业原合同已保留）。');
    } catch (err) {
      setError(extractApiError(err, '放弃认领失败'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="brain-page" data-testid="demand-detail-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/demands')}>
            ← 返回企业需求池
          </button>
          <div className="brain-empty">加载企业需求包详情中...</div>
        </div>
      </div>
    );
  }

  if (!demand) {
    return (
      <div className="brain-page" data-testid="demand-detail-page">
        <div className="brain-container">
          <button type="button" className="brain-detail-back" onClick={() => navigate('/v2/demands')}>
            ← 返回企业需求池
          </button>
          <div className="brain-alert brain-alert--error">{error || '未找到该企业需求包'}</div>
        </div>
      </div>
    );
  }

  const isOwner = Boolean(currentUserId && demand.ownerUserId === currentUserId);
  const isClaimer = Boolean(currentUserId && demand.claimerId === currentUserId);
  const overdue = demand.status !== 'completed' && isDeadlineOverdue(demand.deadline);

  return (
    <div className="brain-page" data-testid="demand-detail-page">
      <div className="brain-container">
        <button
          type="button"
          className="brain-detail-back"
          data-testid="back-to-demands-btn"
          onClick={() => navigate('/v2/demands')}
        >
          ← 返回企业需求池
        </button>

        {/* Top Full-Width Header */}
        <header className="brain-detail-header">
          <div className="brain-detail-header__badges">
            <span className={`brain-status-badge brain-status-badge--${demand.status}`}>
              {DEMAND_STATUS_LABELS[demand.status]}
            </span>
            <span className="brain-tag">{WORK_MODE_LABELS[demand.workMode]}</span>
            <ContractStatusBadge demand={demand} />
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
              认证企业 · {demand.enterprise.name}
            </span>
            {overdue && (
              <span
                style={{
                  fontSize: 12,
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: '#fdf0ed',
                  color: '#9c2f1f',
                  border: '1px solid #ecc6be',
                  fontWeight: 600,
                }}
              >
                已过期望截止日
              </span>
            )}
          </div>
          <h1>{demand.title}</h1>
          {demand.tags.length > 0 && (
            <div className="brain-tag-list" style={{ marginTop: 12, marginBottom: 0 }}>
              {demand.tags.map((t) => (
                <span key={t} className="brain-tag">#{t}</span>
              ))}
            </div>
          )}
        </header>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{error}</div>}
        {notice && <div className="brain-alert brain-alert--info" style={{ marginBottom: 16 }}>{notice}</div>}

        {/* Plan B: Two-Column Layout (Left Reading 65% + Right Sticky Summary/Action 35%) */}
        <div className="brain-detail-layout">
          {/* Left Reading Column */}
          <div className="brain-detail-main">
            <section className="brain-detail-card">
              <h2>需求背景与详细说明</h2>
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: 14.5, color: '#213c31' }}>
                {demand.background}
              </div>
            </section>

            <section className="brain-detail-card">
              <h2>期望交付物</h2>
              <div className="brain-detail-deliverables">{demand.deliverables}</div>
            </section>

            {demand.providedResources && (
              <section className="brain-detail-card">
                <h2>企业可提供资源</h2>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: 14.5, color: '#213c31' }}>
                  {demand.providedResources}
                </div>
              </section>
            )}

            {/* Contract & Compliance Archive Section */}
            <section className="brain-detail-card" data-testid="demand-contracts-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0 }}>项目合约与签约归档</h2>
                  <ContractStatusBadge demand={demand} compact />
                </div>
                <ContractToolboxButton label="协议指南与模板工具箱" compact />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {demand.enterpriseContract ? (
                  <ContractDownloadRow
                    demandId={demand.id}
                    slot="enterprise"
                    title="发包企业已签《项目合作服务协议（含项目确认单）》"
                    subtitle={`发包方：${demand.enterprise.name}`}
                    attachment={demand.enterpriseContract}
                    testId="detail-download-enterprise-contract"
                  />
                ) : (
                  <div className="brain-alert brain-alert--info" style={{ marginBottom: 0 }}>
                    该历史需求包未附带企业定制合同原件，承接时可直接使用平台标准《项目合作服务协议》模板签署。
                  </div>
                )}

                {demand.claimerCooperationContract && (
                  <ContractDownloadRow
                    demandId={demand.id}
                    slot="claimer_cooperation"
                    title="双方已签署《项目合作服务协议》（归档件）"
                    subtitle="企业 ↔ 承接人（仅签约双方与管理员可见）"
                    attachment={demand.claimerCooperationContract}
                    testId="detail-download-claimer-cooperation"
                  />
                )}

                {demand.claimerAgencyContract && (
                  <ContractDownloadRow
                    demandId={demand.id}
                    slot="claimer_agency"
                    title="已签署《项目中介服务协议》（归档件）"
                    subtitle="共享平台 ↔ 承接人（仅承接人本人与管理员可见）"
                    attachment={demand.claimerAgencyContract}
                    testId="detail-download-claimer-agency"
                  />
                )}
              </div>

              <ContractKeyPointsAccordion kind="cooperation" />
              <ContractKeyPointsAccordion kind="agency" />
            </section>

            {(demand.proofText || demand.proofLink || demand.proofImages.length > 0 || demand.reviewNote) && (
              <section className="brain-detail-card">
                <h2>已提交交付成果与审核记录</h2>
                {demand.reviewNote && (
                  <div className="brain-alert brain-alert--warn" style={{ marginBottom: 12 }}>
                    <strong>验收反馈：</strong>{demand.reviewNote}
                  </div>
                )}
                {demand.submittedAt && (
                  <div style={{ fontSize: 12.5, color: '#5d6f62', marginBottom: 8 }}>
                    最近提交时间：{formatDateTime(demand.submittedAt)}
                  </div>
                )}
                {demand.proofText && (
                  <p style={{ margin: '0 0 10px', whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: 14 }}>
                    {demand.proofText}
                  </p>
                )}
                {demand.proofLink && (
                  <p style={{ margin: '0 0 10px', fontSize: 13.5 }}>
                    交付链接：
                    <a href={demand.proofLink} target="_blank" rel="noreferrer" style={{ color: '#1c4939', wordBreak: 'break-all' }}>
                      {demand.proofLink}
                    </a>
                  </p>
                )}
                {demand.proofImages.length > 0 && (
                  <div className="brain-proof-images">
                    {demand.proofImages.map((src) => (
                      <SignedProofThumbLink key={src} src={src} alt="交付截图" />
                    ))}
                  </div>
                )}
              </section>
            )}

            {demand.status === 'completed' && (riceMode || (demand.payouts && demand.payouts.length > 0)) && (
              <section className="brain-detail-card">
                <RicePayoutReceiptCard
                  payouts={demand.payouts || []}
                  semiUrls={semiUrls}
                  canBonus={riceMode && (isOwner || currentUser?.role === 'admin')}
                  isClaimer={isClaimer}
                  onIssueBonus={async (amount, note) => {
                    const res = await issueEnterpriseDemandBonusApi(demand.id, { amount, note });
                    setDemand(res.demand);
                    setNotice(
                      res.payout.status === 'succeeded'
                        ? `追加发奖成功！已向承接人发放 ${res.payout.amount} 稻米（交易号 ${res.payout.riceTxId || ''}）`
                        : `已登记追加奖励 ${res.payout.amount} 稻米，等待承接人绑定稻米账户后领取`,
                    );
                  }}
                  onRefresh={load}
                />
              </section>
            )}
          </div>

          {/* Right Sticky Summary & Action Column */}
          <aside className="brain-detail-aside">
            <div className="brain-detail-reward-box">
              <div className="brain-detail-reward-box__label">
                {riceMode ? '共壤稻米发奖池 · 需求赏金' : '企业全额托管悬赏'}
              </div>
              <div className="brain-detail-reward-box__amount">
                {demand.rewardAmount}
                <span style={{ fontSize: 15, fontWeight: 500, marginLeft: 6, color: '#f5f3e9' }}>稻米</span>
              </div>
              <div style={{ fontSize: 12.5, color: '#d0ded0', marginTop: 6 }}>
                {riceMode
                  ? '验收通过后由共壤发奖池实时发往承接人 Rice / Semi 钱包（支持动态调额与追加发奖）'
                  : '验收通过后由平台托管账本实时划转至承接人余额'}
              </div>
            </div>

            {/* Dynamic Action Card */}
            <div className="brain-detail-card">
              <h2>操作区</h2>

              {demand.status === 'open' && !isOwner && (
                <div>
                  <p style={{ margin: '0 0 10px', fontSize: 13, color: '#53685c', lineHeight: 1.55 }}>
                    {isGuest
                      ? '游客可查看需求详情；签署承接需正式登录后操作。'
                      : '接包需完成两份协议签署（回传企业《项目合作服务协议》双签件 + 签署平台《项目中介服务协议》），上传齐全即可立即锁定承接。'}
                  </p>
                  <button
                    type="button"
                    className="brain-btn brain-btn--primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                    disabled={busy || isGuest}
                    data-testid="claim-demand-btn"
                    title={isGuest ? GUEST_WRITE_BLOCKED_MESSAGE : undefined}
                    onClick={() => {
                      if (isGuest) {
                        setError(GUEST_WRITE_BLOCKED_MESSAGE);
                        return;
                      }
                      setError(null);
                      setClaimModalOpen(true);
                    }}
                  >
                    {isGuest
                      ? `游客不可承接（${demand.rewardAmount} 稻米）`
                      : `签署双协议并抢单承接（${demand.rewardAmount} 稻米）`}
                  </button>
                </div>
              )}

              {demand.status === 'open' && isOwner && (
                <div className="brain-alert brain-alert--info">
                  这是你所在企业发布的需求包，发包企业不可认领自身需求。如需管理或撤回请前往企业工作台。
                </div>
              )}

              {demand.status === 'claimed' && isClaimer && (
                <div>
                  <p style={{ margin: '0 0 12px', fontSize: 13, color: '#53685c', lineHeight: 1.6 }}>
                    {demand.reviewNote
                      ? '发包企业已退回修改，请进入独立提交页对照已签合同与反馈意见重新提交交付成果。'
                      : '你已完成双协议签署并承接该需求包。完成后点击下方按钮进入交稿工作台（右侧可随时对照已签合同）。'}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button
                      type="button"
                      className="brain-btn brain-btn--primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={busy}
                      data-testid="goto-submit-demand-btn"
                      onClick={() => navigate(`/v2/demands/${demand.id}/submit`)}
                    >
                      {demand.reviewNote ? '去修改并重新提交交付' : '前往提交交付成果'}
                    </button>
                    <button
                      type="button"
                      className="brain-btn brain-btn--danger"
                      style={{ width: '100%', justifyContent: 'center' }}
                      disabled={busy}
                      data-testid="abandon-demand-btn"
                      onClick={handleAbandon}
                    >
                      {busy ? '处理中...' : '放弃认领'}
                    </button>
                  </div>
                </div>
              )}

              {demand.status === 'claimed' && !isClaimer && (
                <div className="brain-alert brain-alert--info">
                  该需求包已由 <strong>{demand.claimer?.displayName || demand.claimer?.username || '其他成员'}</strong> 完成签约并承接进行中。
                </div>
              )}

              {demand.status === 'submitted' && (
                <div className="brain-alert brain-alert--info">
                  {isClaimer
                    ? `你已提交交付成果，等待「${demand.enterprise.name}」验收后自动划转 ${demand.rewardAmount} 稻米至你的余额。`
                    : '承接成员已提交交付成果，正在等待发包企业验收结算。'}
                </div>
              )}

              {demand.status === 'completed' && (
                <div className="brain-alert brain-alert--info">
                  该企业需求包已于 {formatDateTime(demand.completedAt)} 验收完成，{demand.rewardAmount} 稻米已结算。
                </div>
              )}
            </div>

            <div className="brain-detail-card" data-testid="demand-acceptance-contact-box">
              <h2>核心信息与联系方式</h2>
              <div className="brain-detail-meta-list">
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">发布企业</span>
                  <span className="brain-detail-meta-row__value">{demand.enterprise.name}</span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">主体类型</span>
                  <span className="brain-detail-meta-row__value">{ORG_TYPE_LABELS[demand.enterprise.orgType]}</span>
                </div>
                {demand.enterprise.location && (
                  <div className="brain-detail-meta-row">
                    <span className="brain-detail-meta-row__label">所在位置</span>
                    <span className="brain-detail-meta-row__value">{demand.enterprise.location}</span>
                  </div>
                )}
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">工作方式</span>
                  <span className="brain-detail-meta-row__value">{WORK_MODE_LABELS[demand.workMode]}</span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">验收负责人</span>
                  <span className="brain-detail-meta-row__value">{demand.acceptanceLead}</span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">联系方式</span>
                  <span className="brain-detail-meta-row__value">{demand.acceptanceContact}</span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">期望截止日</span>
                  <span
                    className="brain-detail-meta-row__value"
                    style={overdue ? { color: '#9c2f1f' } : undefined}
                  >
                    {formatShortDate(demand.deadline)}
                  </span>
                </div>
                <div className="brain-detail-meta-row">
                  <span className="brain-detail-meta-row__label">当前承接人</span>
                  <span className="brain-detail-meta-row__value">
                    {demand.claimer ? (demand.claimer.displayName || demand.claimer.username) : '暂未认领'}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <ClaimContractModal
        open={claimModalOpen}
        demand={demand}
        onClose={() => setClaimModalOpen(false)}
        onClaimed={(updated) => {
          setDemand(updated);
          setNotice('双协议签署归档并承接成功！你可随时对照已签合同，完成后点击「前往提交交付成果」交稿。');
        }}
      />
    </div>
  );
};

export default V2DemandDetailPage;
