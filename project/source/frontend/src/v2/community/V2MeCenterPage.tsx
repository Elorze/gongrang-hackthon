import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  BountyItem,
  LEDGER_KIND_LABELS,
  LedgerItem,
  LiveRiceWalletInfo,
  POINTS_UPDATED_EVENT,
  RicePayoutRecord,
  RiceRecipientPreview,
  STATUS_LABELS,
  WalletSnapshot,
  claimPendingPayoutApi,
  extractApiError,
  fetchBounties,
  fetchMyPoints,
  formatDateTime,
  previewRiceBindingApi,
  saveRiceBindingApi,
  startSemiAccountLink,
} from './bountyApi';
import {
  DEMAND_STATUS_LABELS,
  EnterpriseDemandItem,
  WORK_MODE_LABELS,
  fetchPublicDemands,
} from './enterpriseApi';
import {
  ACTION_STATUS_LABELS,
  ISSUE_STATUS_LABELS,
  MyIssuesAndActionsResponse,
  fetchMyIssuesAndActions,
} from './issueApi';
import {
  CCTI_UPDATED_EVENT,
  CctiProfileRecord,
  fetchMyCcti,
} from '../ccti/cctiApi';
import {
  MEMBER_SKILLS_UPDATED_EVENT,
  MemberSkillProfileItem,
  SKILL_AVAILABILITY_LABELS,
  SKILL_WORK_MODE_LABELS,
  fetchMyMemberSkill,
} from './memberSkillApi';
import { LINKAGE_LABELS, LinkageKey, STAGE_LABELS, StageKey } from '../ccti/cctiData';
import { energyLabel, getArchetypeById } from '../ccti/cctiEngine';
import { useLocation, useNavigate } from 'react-router-dom';
import { EmptyMushroomArt, StickerBadge } from './StickerDecor';
import './brain-shell.css';
import '../ccti/ccti.css';

type MeTab = 'wallet' | 'created' | 'claimed';
type ClaimedFilter = 'all' | 'bounty' | 'demand';

const V2MeCenterPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<MeTab>('wallet');
  const [claimedFilter, setClaimedFilter] = useState<ClaimedFilter>('all');
  const [wallet, setWallet] = useState<WalletSnapshot>({
    userId: '',
    availableBalance: 0,
    frozenBalance: 0,
    updatedAt: null,
  });
  const [riceMode, setRiceMode] = useState(false);
  const [riceWallet, setRiceWallet] = useState<LiveRiceWalletInfo | null>(null);
  const [bindInput, setBindInput] = useState('');
  const [bindPreview, setBindPreview] = useState<RiceRecipientPreview | null>(null);
  const [bindBusy, setBindBusy] = useState(false);
  const [bindErr, setBindErr] = useState<string | null>(null);
  const [bindNotice, setBindNotice] = useState<string | null>(() => {
    const params = new URLSearchParams(location.search);
    return params.get('semiLinked') === '1' ? 'Semi 账号已成功关联，真实稻米余额已同步！' : null;
  });
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [ledger, setLedger] = useState<LedgerItem[]>([]);
  const [createdBounties, setCreatedBounties] = useState<BountyItem[]>([]);
  const [claimedBounties, setClaimedBounties] = useState<BountyItem[]>([]);
  const [claimedDemands, setClaimedDemands] = useState<EnterpriseDemandItem[]>([]);
  const [myIssuesData, setMyIssuesData] = useState<MyIssuesAndActionsResponse>({
    convenedIssues: [],
    claimedActions: [],
  });
  const [cctiRecord, setCctiRecord] = useState<CctiProfileRecord | null>(null);
  const [mySkill, setMySkill] = useState<MemberSkillProfileItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [riceInfoOpen, setRiceInfoOpen] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pts, created, claimedB, claimedD, myIssues, myCcti, mySkillRes] = await Promise.all([
        fetchMyPoints(60),
        fetchBounties({ scope: 'created' }),
        fetchBounties({ scope: 'claimed' }),
        fetchPublicDemands({ scope: 'claimed' }),
        fetchMyIssuesAndActions().catch(() => ({ convenedIssues: [], claimedActions: [] })),
        fetchMyCcti().catch(() => ({ hasCompleted: false, record: null, history: [] })),
        fetchMyMemberSkill().catch(() => null),
      ]);
      setWallet(pts.wallet);
      setRiceMode(Boolean(pts.riceMode));
      setRiceWallet(pts.riceWallet || null);
      setLedger(pts.ledger);
      setCreatedBounties(created);
      setClaimedBounties(claimedB);
      setClaimedDemands(claimedD);
      setMyIssuesData(myIssues);
      setCctiRecord(myCcti.record);
      setMySkill(mySkillRes);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载个人中心失败'));
    } finally {
      setLoading(false);
    }
  }, []);

  const handlePreviewBinding = async (e: React.FormEvent) => {
    e.preventDefault();
    setBindErr(null);
    setBindNotice(null);
    setBindPreview(null);
    if (!bindInput.trim()) {
      setBindErr('请输入 Rice 用户名（如 xiaobo.web5.together.li）或手机号');
      return;
    }
    setBindBusy(true);
    try {
      const preview = await previewRiceBindingApi(bindInput.trim());
      setBindPreview(preview);
    } catch (err) {
      setBindErr(extractApiError(err, '未找到对应的 Rice 稻米账户，请检查输入'));
    } finally {
      setBindBusy(false);
    }
  };

  const handleConfirmBinding = async () => {
    if (!bindInput.trim()) return;
    setBindErr(null);
    setBindNotice(null);
    setBindBusy(true);
    try {
      const res = await saveRiceBindingApi(bindInput.trim());
      setBindNotice(`已绑定稻米账户：${res.preview.displayName}${res.preview.handle ? ` (@${res.preview.handle})` : ''}，当前可用 ${res.preview.available} 稻米！`);
      setBindPreview(null);
      setBindInput('');
      await loadAll();
    } catch (err) {
      setBindErr(extractApiError(err, '保存绑定失败'));
    } finally {
      setBindBusy(false);
    }
  };

  const handleStartSemiLink = async () => {
    setBindErr(null);
    setBindBusy(true);
    try {
      const authorizeUrl = await startSemiAccountLink('/v2/me');
      window.location.href = authorizeUrl;
    } catch (err) {
      setBindErr(extractApiError(err, '当前环境未开启 Semi OAuth 关联'));
      setBindBusy(false);
    }
  };

  const handleClaimPending = async (p: RicePayoutRecord) => {
    setBindErr(null);
    setBindNotice(null);
    setClaimingId(p.id);
    try {
      const res = await claimPendingPayoutApi(p.id);
      setBindNotice(`领取成功！+${res.payout.amount} 稻米已实时到账（Rice 交易号：${res.payout.riceTxId || '已确认'}）`);
      await loadAll();
    } catch (err) {
      setBindErr(extractApiError(err, '领取失败，请先确认已绑定稻米账户'));
    } finally {
      setClaimingId(null);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    const handler = () => void loadAll();
    window.addEventListener(POINTS_UPDATED_EVENT, handler);
    window.addEventListener(CCTI_UPDATED_EVENT, handler);
    window.addEventListener(MEMBER_SKILLS_UPDATED_EVENT, handler);
    return () => {
      window.removeEventListener(POINTS_UPDATED_EVENT, handler);
      window.removeEventListener(CCTI_UPDATED_EVENT, handler);
      window.removeEventListener(MEMBER_SKILLS_UPDATED_EVENT, handler);
    };
  }, [loadAll]);

  const pendingReviewCount = createdBounties.filter((b) => b.status === 'submitted').length;
  const pendingSubmitCount =
    claimedBounties.filter((b) => b.status === 'claimed').length
    + claimedDemands.filter((d) => d.status === 'claimed').length;

  const showBounties = claimedFilter === 'all' || claimedFilter === 'bounty';
  const showDemands = claimedFilter === 'all' || claimedFilter === 'demand';
  const hasAnyClaimed =
    (showBounties && claimedBounties.length > 0) || (showDemands && claimedDemands.length > 0);

  return (
    <div className="brain-page" data-testid="me-center-page">
      <div className="brain-container">
        <div className="brain-page-head">
          <div>
            <div className="brain-eyebrow">MY GARDEN · 我的共壤</div>
            <h1>{(currentUser?.displayName as string) || currentUser?.username || '个人中心'}</h1>
            <p>查看稻米账本余额、托管流水，以及你发布的互助任务与领取的互助/企业需求包。</p>
          </div>
          <div className="brain-page-head__aside">
            <div className="sym-head-cluster sym-head-cluster--compact">
              <StickerBadge name="mycelium-root" width={62} rotate={-6} title="菌丝根系" />
              <StickerBadge name="symsoil-stamp" width={74} rotate={4} title="SYMSOIL" />
            </div>
            {riceMode && riceWallet?.semiUrls?.detailUrl ? (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <a
                  href={riceWallet.semiUrls.detailUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="brain-btn brain-btn--sm"
                  data-testid="me-semi-detail-link"
                  style={{ textDecoration: 'none' }}
                >
                  去 Semi 查明细 →
                </a>
                {riceWallet.semiUrls.transferUrl && (
                  <a
                    href={riceWallet.semiUrls.transferUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="brain-btn brain-btn--sun brain-btn--sm"
                    data-testid="me-semi-transfer-link"
                    style={{ textDecoration: 'none' }}
                  >
                    去 Semi 转稻米 →
                  </a>
                )}
              </div>
            ) : (
              <button
                type="button"
                className="brain-btn brain-btn--sun"
                data-testid="rice-deposit-btn"
                onClick={() => setRiceInfoOpen((v) => !v)}
              >
                真稻米充值（即将接入 xjdao.net）
              </button>
            )}
          </div>
        </div>

        {riceInfoOpen && (
          <div className="brain-alert brain-alert--info" style={{ marginBottom: 18 }}>
            <strong>乡建稻（Rice）充值通道已预留：</strong>
            当前账本已按正整数稻米规范设计，并预留 <code>rice_deposit</code> 流水与外部交易幂等键。待配置收款应用凭证后，用户可直接跳转 <code>xjdao.net</code> 收银台充值入账。
          </div>
        )}

        <section className="brain-stat-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">
              {riceMode ? '实时可用稻米（Rice 钱包）' : '可用余额'}
            </div>
            <div className="brain-stat-box__value" data-testid="me-available-balance">
              {wallet.availableBalance} <span style={{ fontSize: 14, fontWeight: 500 }}>稻米</span>
            </div>
          </div>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">
              {riceMode ? 'Rice 冻结中 / 待领取' : '任务托管冻结中'}
            </div>
            <div className="brain-stat-box__value" data-testid="me-frozen-balance">
              {riceMode && (riceWallet?.pendingPayouts?.length || 0) > 0
                ? `${wallet.frozenBalance} / 待领 ${riceWallet!.pendingPayouts.reduce((s, p) => s + p.amount, 0)}`
                : wallet.frozenBalance}{' '}
              <span style={{ fontSize: 14, fontWeight: 500 }}>稻米</span>
            </div>
          </div>
          <div className="brain-stat-box">
            <div className="brain-stat-box__label">待处理任务</div>
            <div className="brain-stat-box__value" style={{ fontSize: 20, marginTop: 10 }}>
              待审核 {pendingReviewCount} · 待提交 {pendingSubmitCount}
            </div>
          </div>
        </section>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{error}</div>}
        {bindErr && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{bindErr}</div>}
        {bindNotice && <div className="brain-alert brain-alert--info" style={{ marginBottom: 16 }} data-testid="rice-bind-notice">{bindNotice}</div>}

        {/* Pending Rice Payout Claims Banner */}
        {riceMode && riceWallet && riceWallet.pendingPayouts.length > 0 && (
          <section
            className="brain-card"
            data-testid="me-pending-payouts-banner"
            style={{
              marginBottom: 20,
              background: '#fffaf0',
              border: '1px solid #e6c675',
            }}
          >
            <div className="brain-card__head">
              <h2 style={{ color: '#7a4b00' }}>
                你有 {riceWallet.pendingPayouts.length} 笔待领取稻米奖励（共{' '}
                {riceWallet.pendingPayouts.reduce((s, p) => s + p.amount, 0)} 稻米）
              </h2>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: '#6b4f1d', lineHeight: 1.6 }}>
              {riceWallet.riceLinked
                ? '你的稻米账户已绑定，点击下方按钮即可实时领取到你的 Rice / Semi 钱包：'
                : '请先在下方绑定你的 Rice 用户名/手机号或关联 Semi 账号，绑定完成后一键领取：'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {riceWallet.pendingPayouts.map((p) => (
                <div
                  key={p.id}
                  data-testid={`pending-payout-row-${p.id}`}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #eed9a2',
                    borderRadius: 10,
                    padding: '10px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: 15, color: '#7a4b00' }}>+{p.amount} 稻米</strong>
                    <span style={{ fontSize: 13, color: '#53685c', marginLeft: 10 }}>
                      {p.note || '任务验收奖励'}
                    </span>
                    <div style={{ fontSize: 12, color: '#8a6d3b', marginTop: 2 }}>
                      {formatDateTime(p.createdAt)} · {p.errorMessage || '等待收款人绑定并领取'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="brain-btn brain-btn--primary brain-btn--sm"
                    data-testid={`claim-pending-payout-btn-${p.id}`}
                    disabled={claimingId === p.id || !riceWallet.riceLinked}
                    onClick={() => handleClaimPending(p)}
                  >
                    {claimingId === p.id ? '领取中...' : `领取 ${p.amount} 稻米`}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Rice / Semi Account Binding Card */}
        {riceMode && (
          <section className="brain-card" data-testid="rice-binding-card" style={{ marginBottom: 20 }}>
            <div className="brain-card__head">
              <h2>稻米收款账户（Rice / Semi 钱包互通）</h2>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="brain-btn brain-btn--sm"
                  data-testid="rice-link-semi-btn"
                  disabled={bindBusy}
                  onClick={handleStartSemiLink}
                >
                  {riceWallet?.binding?.semiSub ? '重新关联 Semi 账号' : '一键关联 Semi 账号'}
                </button>
              </div>
            </div>

            {riceWallet?.riceLinked && riceWallet.binding ? (
              <div
                data-testid="rice-bound-status"
                style={{
                  background: '#f2faf5',
                  border: '1px solid #b8dec5',
                  borderRadius: 10,
                  padding: '12px 14px',
                  marginBottom: 14,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#14492f' }}>
                    已绑定稻米账户：{riceWallet.binding.riceDisplayName || '稻米用户'}
                    {riceWallet.binding.riceHandle ? ` (@${riceWallet.binding.riceHandle})` : ''}
                  </div>
                  <div style={{ fontSize: 12.5, color: '#476b58', marginTop: 3 }}>
                    绑定方式：{riceWallet.binding.boundVia === 'semi_oauth' ? 'Semi OAuth 自动互通' : '手动绑定 Rice 账户'}
                    {' · '}当前 Rice 实时余额：<strong>{riceWallet.availableBalance} 稻米</strong>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {riceWallet.semiUrls.detailUrl && (
                    <a
                      href={riceWallet.semiUrls.detailUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="brain-btn brain-btn--sm"
                      style={{ textDecoration: 'none' }}
                    >
                      去 Semi 查明细
                    </a>
                  )}
                  {riceWallet.semiUrls.transferUrl && (
                    <a
                      href={riceWallet.semiUrls.transferUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="brain-btn brain-btn--sun brain-btn--sm"
                      style={{ textDecoration: 'none' }}
                    >
                      去 Semi 转稻米
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <p style={{ margin: '0 0 12px', fontSize: 13.5, color: '#56685f', lineHeight: 1.6 }}>
                尚未绑定稻米收款账户。输入你的 Rice 用户名（如 <code>xiaobo.web5.together.li</code>）或手机号查询确认，或直接关联 Semi 账号，即可实时接收共壤任务发奖池的真稻米。
              </p>
            )}

            <form
              onSubmit={handlePreviewBinding}
              style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}
            >
              <input
                type="text"
                data-testid="rice-bind-identifier-input"
                value={bindInput}
                onChange={(e) => {
                  setBindInput(e.target.value);
                  setBindPreview(null);
                }}
                placeholder="输入 Rice 用户名或手机号（例如 xiaobo.web5.together.li 或 13800138002）"
                style={{
                  flex: 1,
                  minWidth: 260,
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: '1px solid #cbd7cf',
                  fontSize: 13.5,
                }}
              />
              <button
                type="submit"
                className="brain-btn brain-btn--sm"
                data-testid="rice-bind-preview-btn"
                disabled={bindBusy}
              >
                {bindBusy ? '查询中...' : '查询并预览'}
              </button>
            </form>

            {bindPreview && (
              <div
                data-testid="rice-bind-preview-box"
                style={{
                  marginTop: 12,
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '1px solid #b5d5c1',
                  background: '#ffffff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#143829' }}>
                    查找到稻米账户：{bindPreview.displayName}
                    {bindPreview.handle ? ` (@${bindPreview.handle})` : ''}
                  </div>
                  <div style={{ fontSize: 12.5, color: '#53685c', marginTop: 2 }}>
                    当前 Rice 钱包可用余额：{bindPreview.available} {bindPreview.pointName}（确认后任务奖励将直接发放至此账户）
                  </div>
                </div>
                <button
                  type="button"
                  className="brain-btn brain-btn--primary brain-btn--sm"
                  data-testid="rice-bind-confirm-btn"
                  disabled={bindBusy}
                  onClick={handleConfirmBinding}
                >
                  {bindBusy ? '绑定中...' : '确认绑定此账户'}
                </button>
              </div>
            )}
          </section>
        )}

        {/* Bound CCTI Rural-Innovation Personality Card */}
        <section className="brain-card" data-testid="me-ccti-section" style={{ marginBottom: 20 }}>
          <div className="brain-card__head">
            <h2>我的乡创人格名片（CCTI）</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="brain-btn brain-btn--sm"
                onClick={() => navigate('/v2/members')}
              >
                打开成员图 →
              </button>
              <button
                type="button"
                className="brain-btn brain-btn--sm brain-btn--sun"
                onClick={() => navigate(cctiRecord ? '/v2/members/ccti?tab=result' : '/v2/members/ccti?tab=test')}
              >
                {cctiRecord ? '查看完整报告 / 编辑档案' : '去做 CCTI 测试（选填）'}
              </button>
            </div>
          </div>

          {(() => {
            if (loading && !cctiRecord) {
              return (
                <p style={{ margin: 0, fontSize: 13.5, color: '#6b7b70', padding: '6px 0' }}>
                  正在读取你的 CCTI 乡创人格名片…
                </p>
              );
            }
            const arch = cctiRecord
              ? getArchetypeById(cctiRecord.personality?.primaryId || cctiRecord.personality?.primaryCode)
              : undefined;
            if (!cctiRecord || !arch) {
              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', padding: '6px 0' }}>
                  <p style={{ margin: 0, fontSize: 13.5, color: '#56685f', lineHeight: 1.6 }}>
                    你尚未完成 CCTI 乡创人格测试（非强制）。完成后，你的 27 类乡创人格立绘、精神电量、适配村格与个人技能档案会自动绑定在你的账号下。
                  </p>
                  <button
                    type="button"
                    className="ccti-btn-primary"
                    onClick={() => navigate('/v2/members/ccti?tab=test')}
                  >
                    立即测一测 →
                  </button>
                </div>
              );
            }
            const stageText = cctiRecord.stage && cctiRecord.stage in STAGE_LABELS
              ? STAGE_LABELS[cctiRecord.stage as StageKey]
              : '—';
            const linkageText = cctiRecord.linkage && cctiRecord.linkage in LINKAGE_LABELS
              ? LINKAGE_LABELS[cctiRecord.linkage as LinkageKey]
              : '—';
            const energyVal = typeof cctiRecord.energy === 'number' ? cctiRecord.energy : null;

            return (
              <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <img
                  src={arch.figUrl}
                  alt={arch.name}
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: 14,
                    objectFit: 'contain',
                    background: '#f5f8f4',
                    border: '1px solid rgba(36, 88, 69, 0.16)',
                    padding: 6,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 19, color: '#163026' }}>{arch.name}</strong>
                    <span className="member-ccti-chip">{arch.code}</span>
                    <span className="member-ccti-chip">{arch.faction}</span>
                    {energyVal !== null ? (
                      <span className="member-ccti-chip is-gold">
                        精神电量 {energyVal}%（{energyLabel(energyVal)}）
                      </span>
                    ) : null}
                  </div>
                  <p style={{ margin: '6px 0 10px', fontSize: 13.5, color: '#455950', lineHeight: 1.6 }}>
                    {arch.tagline}
                  </p>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                      gap: '6px 14px',
                      fontSize: 12.5,
                      color: '#3f534a',
                      background: '#f7f9f7',
                      padding: '10px 12px',
                      borderRadius: 10,
                    }}
                  >
                    <div><strong>成长阶段：</strong>{stageText}</div>
                    <div><strong>联结方式：</strong>{linkageText}</div>
                    <div><strong>常驻地区：</strong>{cctiRecord.profile.city || '未填写'}</div>
                    <div><strong>职业/年龄：</strong>{[cctiRecord.profile.occupation, cctiRecord.profile.age].filter(Boolean).join(' · ') || '未填写'}</div>
                    <div><strong>可投入节奏：</strong>{cctiRecord.profile.availability || '未填写'}</div>
                    <div><strong>联系方式：</strong>{cctiRecord.profile.contact || '未填写'}</div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <strong>擅长技能：</strong>{cctiRecord.profile.skills || '未填写（可在 CCTI 报告页补充）'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </section>

        {/* My Member Skill Card Entry */}
        <section className="brain-card" data-testid="me-skill-section" style={{ marginBottom: 20 }}>
          <div className="brain-card__head">
            <h2>我的技能档案卡（互助承诺池）</h2>
            <button
              type="button"
              className="brain-btn brain-btn--sm brain-btn--primary"
              data-testid="me-skill-manage-btn"
              onClick={() => navigate('/v2/tasks?tab=skills')}
            >
              {mySkill ? '前往管理 / 更新 →' : '去上传技能卡 →'}
            </button>
          </div>
          {mySkill ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 15, color: 'var(--brain-ink)' }}>{mySkill.headline}</strong>
                <span className={`brain-status-badge brain-skill-status--${mySkill.availabilityStatus}`}>
                  {SKILL_AVAILABILITY_LABELS[mySkill.availabilityStatus]}
                </span>
                {!mySkill.isPublished && (
                  <span className="brain-status-badge brain-status-badge--cancelled">已隐藏</span>
                )}
              </div>
              <div style={{ fontSize: 13, color: 'var(--brain-muted)' }}>
                {SKILL_WORK_MODE_LABELS[mySkill.workMode]}
                {mySkill.location ? ` · ${mySkill.location}` : ''}
                {' · '}联系方式：{mySkill.contactInfo}
              </div>
              {mySkill.tags.length > 0 && (
                <div className="brain-tags">
                  {mySkill.tags.map((tag) => (
                    <span key={tag} className="brain-tag">#{tag}</span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: 13.5, color: '#56685f', lineHeight: 1.6 }}>
              尚未在「互助承诺池 · 成员技能」公开你的技能档案卡。发布后，社区伙伴可以直接看到你的擅长领域与联系方式来找你合作（支持从 CCTI 档案一键预填）。
            </p>
          )}
        </section>

        <section className="brain-card" data-testid="me-issues-section" style={{ marginBottom: 20 }}>
          <div className="brain-card__head">
            <h2>我的议事与行动</h2>
            <button
              type="button"
              className="brain-btn brain-btn--sm"
              onClick={() => navigate('/v2/issues')}
            >
              进入公共议事 →
            </button>
          </div>
          <div className="brain-me-issues-grid">
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#395547', marginBottom: 8 }}>
                我发起的议题（{myIssuesData.convenedIssues.length}）
              </div>
              {myIssuesData.convenedIssues.length === 0 ? (
                <div style={{ fontSize: 13, color: '#6b7b70', padding: '10px 0' }}>
                  暂未发起公共议题。
                </div>
              ) : (
                <div className="brain-issue-compact-list" data-testid="me-convened-issues-list">
                  {myIssuesData.convenedIssues.map((it) => (
                    <button
                      key={it.id}
                      type="button"
                      className="brain-issue-compact-row"
                      data-testid={`me-convened-issue-${it.id}`}
                      onClick={() => navigate(`/v2/issues/${it.id}`)}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: '#173026' }}>{it.title}</div>
                        <div style={{ fontSize: 12, color: '#5d6f62', marginTop: 2 }}>{it.progressSummary}</div>
                      </div>
                      <span className={`brain-issue-status brain-issue-status--${it.status}`}>
                        {ISSUE_STATUS_LABELS[it.status]}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#395547', marginBottom: 8 }}>
                我认领的行动单（{myIssuesData.claimedActions.length}）
              </div>
              {myIssuesData.claimedActions.length === 0 ? (
                <div style={{ fontSize: 13, color: '#6b7b70', padding: '10px 0' }}>
                  暂未认领公共议事行动单。
                </div>
              ) : (
                <div className="brain-issue-compact-list" data-testid="me-claimed-actions-list">
                  {myIssuesData.claimedActions.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      className="brain-issue-compact-row"
                      data-testid={`me-claimed-action-${act.id}`}
                      onClick={() => navigate(`/v2/issues/${act.issueId}`)}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: '#173026' }}>{act.title}</div>
                        <div style={{ fontSize: 12, color: '#5d6f62', marginTop: 2 }}>
                          所属议题：{act.issueTitle}
                        </div>
                      </div>
                      <span
                        className={`brain-issue-prop-badge brain-issue-prop-badge--${
                          act.status === 'completed' ? 'trial_approved' : 'discussing'
                        }`}
                      >
                        {ACTION_STATUS_LABELS[act.status]}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="brain-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'wallet'}
            data-testid="me-tab-wallet"
            className={`brain-tab${activeTab === 'wallet' ? ' brain-tab--active' : ''}`}
            onClick={() => setActiveTab('wallet')}
          >
            我的余额与流水
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'created'}
            data-testid="me-tab-created"
            className={`brain-tab${activeTab === 'created' ? ' brain-tab--active' : ''}`}
            onClick={() => setActiveTab('created')}
          >
            我发布的互助（待审核置顶{pendingReviewCount > 0 ? ` · ${pendingReviewCount}` : ''}）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'claimed'}
            data-testid="me-tab-claimed"
            className={`brain-tab${activeTab === 'claimed' ? ' brain-tab--active' : ''}`}
            onClick={() => setActiveTab('claimed')}
          >
            我领取的（待提交置顶{pendingSubmitCount > 0 ? ` · ${pendingSubmitCount}` : ''}）
          </button>
        </div>

        {activeTab === 'wallet' && (
          <div className="brain-card">
            <div className="brain-card__head">
              <h2>稻米账本流水</h2>
            </div>
            {loading ? (
              <div className="brain-empty">加载流水中...</div>
            ) : ledger.length === 0 ? (
              <div className="brain-empty">
                <EmptyMushroomArt variant="pixel" width={54} />
                暂无稻米流水。完成互助任务或企业需求包验收后会在此记录。
              </div>
            ) : (
              <table className="brain-table" data-testid="points-ledger-table">
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>类型</th>
                    <th>变动</th>
                    <th>关联事项 / 备注</th>
                    <th>渠道</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.map((row) => (
                    <tr key={row.id}>
                      <td>{formatDateTime(row.createdAt)}</td>
                      <td>{LEDGER_KIND_LABELS[row.kind] || row.kind}</td>
                      <td className={row.amount >= 0 ? 'brain-amount--pos' : 'brain-amount--neg'}>
                        {row.amount >= 0 ? `+${row.amount}` : row.amount} 稻米
                      </td>
                      <td>{row.note || row.demandTitle || row.bountyTitle || '—'}</td>
                      <td>
                        {row.provider === 'rice_payout' ? (
                          <span>
                            Rice 发奖池
                            {row.providerTxId ? (
                              <code style={{ marginLeft: 6, fontSize: 11.5 }}>{row.providerTxId}</code>
                            ) : null}
                          </span>
                        ) : row.provider === 'local_db' ? (
                          '站内账本'
                        ) : (
                          row.provider
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'created' && (
          <div>
            {createdBounties.length === 0 ? (
              <div className="brain-empty">
                <EmptyMushroomArt width={108} />
                你还没有发布过互助任务，去「互助承诺池」发布一条吧。
              </div>
            ) : (
              <div className="brain-task-grid">
                {createdBounties.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className="brain-task-card"
                    data-testid={`created-bounty-card-${b.id}`}
                    onClick={() => navigate(`/v2/tasks/${b.id}`)}
                  >
                    <div className="brain-task-card__top">
                      <span className={`brain-status-badge brain-status-badge--${b.status}`}>
                        {STATUS_LABELS[b.status]}
                      </span>
                      <span className="brain-reward-tag">{b.rewardAmount} 稻米</span>
                    </div>
                    <h3 className="brain-task-card__title">{b.title}</h3>
                    <p className="brain-task-card__desc">{b.description}</p>
                    <div className="brain-task-card__foot">
                      <span>领取人：{b.claimer ? (b.claimer.displayName || b.claimer.username) : '暂未领取'}</span>
                      <span>{b.status === 'submitted' ? '点击审核 →' : formatDateTime(b.updatedAt)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'claimed' && (
          <div>
            <div className="brain-filter-pills" style={{ marginBottom: 16 }}>
              {[
                { key: 'all', label: `全部 (${claimedBounties.length + claimedDemands.length})` },
                { key: 'demand', label: `企业需求包 (${claimedDemands.length})` },
                { key: 'bounty', label: `互助任务 (${claimedBounties.length})` },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  data-testid={`me-claimed-filter-${item.key}`}
                  className={`brain-pill${claimedFilter === item.key ? ' brain-pill--active' : ''}`}
                  onClick={() => setClaimedFilter(item.key as ClaimedFilter)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {!hasAnyClaimed ? (
              <div className="brain-empty">
                <EmptyMushroomArt width={108} />
                当前分类下还没有领取的任务，去「企业需求池」或「互助承诺池」看看吧。
              </div>
            ) : (
              <div className="brain-task-grid">
                {showDemands && claimedDemands.map((d) => (
                  <button
                    key={`demand-${d.id}`}
                    type="button"
                    className="brain-task-card"
                    data-testid={`claimed-demand-card-${d.id}`}
                    onClick={() => navigate(`/v2/demands/${d.id}`)}
                  >
                    <div className="brain-task-card__top">
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className="brain-role-chip">企业需求</span>
                        <span className={`brain-status-badge brain-status-badge--${d.status}`}>
                          {DEMAND_STATUS_LABELS[d.status]}
                        </span>
                      </div>
                      <span className="brain-reward-tag">{d.rewardAmount} 稻米</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: '#1c4939', fontWeight: 600, marginBottom: 4 }}>
                      {d.enterprise.name} · {WORK_MODE_LABELS[d.workMode]}
                    </div>
                    <h3 className="brain-task-card__title">{d.title}</h3>
                    <p className="brain-task-card__desc">{d.background}</p>
                    <div className="brain-task-card__foot">
                      <span>验收人：{d.acceptanceLead}</span>
                      <span>{d.status === 'claimed' ? '点击提交交付 →' : formatDateTime(d.updatedAt)}</span>
                    </div>
                  </button>
                ))}

                {showBounties && claimedBounties.map((b) => (
                  <button
                    key={`bounty-${b.id}`}
                    type="button"
                    className="brain-task-card"
                    data-testid={`claimed-bounty-card-${b.id}`}
                    onClick={() => navigate(`/v2/tasks/${b.id}`)}
                  >
                    <div className="brain-task-card__top">
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span className="brain-tag">互助任务</span>
                        <span className={`brain-status-badge brain-status-badge--${b.status}`}>
                          {STATUS_LABELS[b.status]}
                        </span>
                      </div>
                      <span className="brain-reward-tag">{b.rewardAmount} 稻米</span>
                    </div>
                    <h3 className="brain-task-card__title">{b.title}</h3>
                    <p className="brain-task-card__desc">{b.description}</p>
                    <div className="brain-task-card__foot">
                      <span>发布者：{b.creator?.displayName || b.creator?.username || '成员'}</span>
                      <span>{b.status === 'claimed' ? '点击提交凭证 →' : formatDateTime(b.updatedAt)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default V2MeCenterPage;
