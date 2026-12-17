import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SymsoilLogo from '../../v2/components/SymsoilLogo';
import { MushroomLineArt } from '../../v2/community/StickerDecor';
import {
  LEDGER_KIND_LABELS,
  POINTS_UPDATED_EVENT,
  ReviewAction,
  WalletSnapshot,
  extractApiError,
  formatDateTime,
  uploadProofImage,
} from '../../v2/community/bountyApi';
import {
  CONTRACT_TEMPLATE_FILENAMES,
  ContractAttachment,
  DEMAND_STATUS_LABELS,
  DemandFormPayload,
  DemandWorkMode,
  ENTERPRISE_STATUS_LABELS,
  EnterpriseDemandItem,
  EnterpriseOrgType,
  EnterpriseOverviewResponse,
  EnterpriseProfileItem,
  ORG_TYPE_LABELS,
  WORK_MODE_LABELS,
  applyEnterprise,
  archiveEnterpriseDemandApi,
  createEnterpriseDemandApi,
  downloadContractTemplate,
  downloadDemandContract,
  fetchEnterpriseDemands,
  fetchEnterpriseOverview,
  fetchMyEnterprise,
  formatShortDate,
  isDeadlineOverdue,
  issueEnterpriseDemandBonusApi,
  reviewEnterpriseDemandApi,
  submitDemandForReviewApi,
  updateEnterpriseDemandApi,
  updateEnterpriseProfile,
  withdrawEnterpriseDemandApi,
} from '../../v2/community/enterpriseApi';
import {
  DEMO_ENTERPRISE_EMAIL,
  DEMO_ENTERPRISE_PASSWORD,
  markRealLoginSession,
} from '../../v2/utils/demoGuest';
import { notifyDemoGuestChanged } from '../../v2/hooks/useDemoGuest';
import {
  ContractDownloadRow,
  ContractFileUploader,
  ContractKeyPointsAccordion,
  ContractStatusBadge,
  ContractToolboxButton,
} from '../../v2/community/ContractWidgets';
import RicePayoutReceiptCard from '../../v2/community/RicePayoutReceiptCard';
import '../../v2/community/brain-shell.css';
import '../portal-shell.css';

/* ==================== Dedicated /enterprise/login (Login + Register) ==================== */

const EnterpriseLoginPage: React.FC = () => {
  const { isAuthenticated, login, register, loading, logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep the login card visible (same as admin): if we auto-redirect any
  // authenticated session, roadshow users coming from guest/community never see
  // the one-click enterprise enter button.

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'register') {
        await register({
          username: username.trim(),
          email: email.trim(),
          password,
        });
      }
      await login(email.trim(), password);
      markRealLoginSession();
      notifyDemoGuestChanged();
      navigate('/enterprise', { replace: true });
    } catch (err) {
      setError(extractApiError(err, mode === 'register' ? '注册失败，请检查账号或邮箱' : '登录失败，请检查邮箱与密码'));
    } finally {
      setBusy(false);
    }
  };

  const handleRoadshowEnter = async () => {
    setError(null);
    setBusy(true);
    try {
      await login(DEMO_ENTERPRISE_EMAIL, DEMO_ENTERPRISE_PASSWORD);
      markRealLoginSession();
      notifyDemoGuestChanged();
      navigate('/enterprise', { replace: true });
    } catch (err) {
      setError(extractApiError(err, '路演企业工作台进入失败，请检查本机后端演示账号'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="portal-auth-page" data-testid="enterprise-login-page">
      <div className="portal-auth-card">
        <div style={{ marginBottom: 14 }}>
          <SymsoilLogo variant="lockup" tone="green" height={32} />
        </div>
        <div className="brain-eyebrow">SYMSOIL · 企业合作工作台</div>
        <h1>{mode === 'login' ? '企业工作台登录' : '受邀企业注册账号'}</h1>
        <p className="portal-subtitle">
          {mode === 'login'
            ? '使用共壤账号登录企业工作台，管理需求包发布、稻米悬赏托管与交付验收。'
            : '首次受邀入驻的在地商户与合作企业可先注册账号，随后填写企业入驻申请表等待平台审核。'}
        </p>

        {!loading && isAuthenticated && currentUser?.email !== DEMO_ENTERPRISE_EMAIL && (
          <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>
            当前已登录账号 <strong>{currentUser?.email}</strong> 不是路演企业账号，请先退出或直接点「路演一键进入企业工作台」。
            <div style={{ marginTop: 8 }}>
              <button
                type="button"
                className="brain-btn brain-btn--sm"
                onClick={() => logout()}
              >
                退出当前账号
              </button>
            </div>
          </div>
        )}

        {mode === 'login' && (
          <div style={{ marginBottom: 18 }}>
            <button
              type="button"
              className="brain-btn brain-btn--primary"
              style={{ width: '100%', justifyContent: 'center' }}
              disabled={busy || loading}
              data-testid="enterprise-roadshow-enter"
              onClick={() => { void handleRoadshowEnter(); }}
            >
              {busy ? '进入中...' : '路演一键进入企业工作台'}
            </button>
            <p className="portal-subtitle" style={{ marginTop: 10, marginBottom: 0, fontSize: 12.5 }}>
              路演账号：{DEMO_ENTERPRISE_EMAIL}（一亩耘心 · 已认证）· 可看需求包发布与验收。
            </p>
          </div>
        )}

        <div className="brain-tabs" style={{ marginBottom: 18 }}>
          <button
            type="button"
            data-testid="enterprise-auth-tab-login"
            className={`brain-tab${mode === 'login' ? ' brain-tab--active' : ''}`}
            onClick={() => { setMode('login'); setError(null); }}
          >
            账号登录
          </button>
          <button
            type="button"
            data-testid="enterprise-auth-tab-register"
            className={`brain-tab${mode === 'register' ? ' brain-tab--active' : ''}`}
            onClick={() => { setMode('register'); setError(null); }}
          >
            注册新账号
          </button>
        </div>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="brain-form-field">
              <label htmlFor="ent-reg-username">用户名（英文/数字/下划线）</label>
              <input
                id="ent-reg-username"
                data-testid="enterprise-register-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="例如 jiuhua_inn"
                required
              />
            </div>
          )}
          <div className="brain-form-field">
            <label htmlFor="ent-login-email">邮箱</label>
            <input
              id="ent-login-email"
              data-testid="enterprise-login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="enterprise@gongrang.local"
              required
            />
          </div>
          <div className="brain-form-field">
            <label htmlFor="ent-login-password">密码</label>
            <input
              id="ent-login-password"
              data-testid="enterprise-login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              required
              minLength={6}
            />
          </div>
          <button
            type="submit"
            className="brain-btn"
            style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}
            disabled={busy}
            data-testid="enterprise-login-submit"
          >
            {busy ? '提交中...' : (mode === 'login' ? '登录企业工作台' : '注册并进入入驻申请')}
          </button>
        </form>
      </div>
    </div>
  );
};

/* ==================== Enterprise Onboarding / Profile Form ==================== */

const EnterpriseProfileForm: React.FC<{
  initial?: EnterpriseProfileItem | null;
  submitLabel: string;
  onSubmit: (payload: {
    name: string;
    orgType: EnterpriseOrgType;
    contactName: string;
    contactInfo: string;
    location?: string;
    description?: string;
    qualificationImages?: string[];
  }) => Promise<void>;
}> = ({ initial, submitLabel, onSubmit }) => {
  const [name, setName] = useState(initial?.name || '');
  const [orgType, setOrgType] = useState<EnterpriseOrgType>(initial?.orgType || 'local_merchant');
  const [contactName, setContactName] = useState(initial?.contactName || '');
  const [contactInfo, setContactInfo] = useState(initial?.contactInfo || '');
  const [location, setLocation] = useState(initial?.location || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [images, setImages] = useState<string[]>(initial?.qualificationImages || []);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initial) {
      setName(initial.name);
      setOrgType(initial.orgType);
      setContactName(initial.contactName);
      setContactInfo(initial.contactInfo);
      setLocation(initial.location || '');
      setDescription(initial.description || '');
      setImages(initial.qualificationImages || []);
    }
  }, [initial?.id, initial?.updatedAt]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr(null);
    try {
      const url = await uploadProofImage(file);
      setImages((prev) => [...prev, url].slice(0, 6));
    } catch (uploadErr) {
      setErr(extractApiError(uploadErr, '图片上传失败'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setOkMsg(null);
    setBusy(true);
    try {
      await onSubmit({
        name: name.trim(),
        orgType,
        contactName: contactName.trim(),
        contactInfo: contactInfo.trim(),
        location: location.trim() || undefined,
        description: description.trim() || undefined,
        qualificationImages: images,
      });
      setOkMsg('已保存并提交。');
    } catch (submitErr) {
      setErr(extractApiError(submitErr, '保存失败'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {err && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{err}</div>}
      {okMsg && <div className="brain-alert brain-alert--info" style={{ marginBottom: 14 }}>{okMsg}</div>}

      <div className="portal-form-grid">
        <div className="brain-form-field">
          <label htmlFor="ent-name">企业 / 商户名称 *</label>
          <input
            id="ent-name"
            data-testid="enterprise-form-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：九华山居文创合作社"
            required
          />
        </div>
        <div className="brain-form-field">
          <label htmlFor="ent-org-type">主体类型 *</label>
          <select
            id="ent-org-type"
            data-testid="enterprise-form-orgtype"
            value={orgType}
            onChange={(e) => setOrgType(e.target.value as EnterpriseOrgType)}
          >
            {Object.entries(ORG_TYPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
        </div>
        <div className="brain-form-field">
          <label htmlFor="ent-contact-name">联系人姓名 *</label>
          <input
            id="ent-contact-name"
            data-testid="enterprise-form-contact-name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="负责对接共壤的联系人"
            required
          />
        </div>
        <div className="brain-form-field">
          <label htmlFor="ent-contact-info">联系方式（手机或微信）*</label>
          <input
            id="ent-contact-info"
            data-testid="enterprise-form-contact-info"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            placeholder="手机号或微信号"
            required
          />
        </div>
      </div>

      <div className="brain-form-field">
        <label htmlFor="ent-location">所在位置（选填）</label>
        <input
          id="ent-location"
          data-testid="enterprise-form-location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="例如：衢州九华乡沐一村 / 远程"
        />
      </div>

      <div className="brain-form-field">
        <label htmlFor="ent-desc">机构简介（选填）</label>
        <textarea
          id="ent-desc"
          data-testid="enterprise-form-description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="简要介绍你们的业务与希望在共壤社区开展的合作方向"
        />
      </div>

      <div className="brain-form-field">
        <label htmlFor="ent-qual-upload">门店 / 资质照片（选填，最多 6 张）</label>
        <input
          id="ent-qual-upload"
          type="file"
          accept="image/*"
          disabled={uploading || images.length >= 6}
          onChange={handleUpload}
        />
        {images.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {images.map((src) => (
              <div key={src} style={{ position: 'relative' }}>
                <img
                  src={src}
                  alt="资质图"
                  style={{ width: 68, height: 68, objectFit: 'cover', borderRadius: 8, border: '1px solid #d5ddd2' }}
                />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((u) => u !== src))}
                  style={{
                    position: 'absolute',
                    top: -6,
                    right: -6,
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: 0,
                    background: '#9c2f1f',
                    color: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="submit"
        className="brain-btn brain-btn--primary"
        disabled={busy || uploading}
        data-testid="enterprise-form-submit"
      >
        {busy ? '提交中...' : submitLabel}
      </button>
    </form>
  );
};

/* ==================== Demand Create / Edit Modal ==================== */

const DemandEditorModal: React.FC<{
  open: boolean;
  editing: EnterpriseDemandItem | null;
  enterprise: EnterpriseProfileItem;
  availableBalance: number;
  riceMode?: boolean;
  poolAvailable?: number | null;
  onClose: () => void;
  onSaved: () => void;
}> = ({ open, editing, enterprise, availableBalance, riceMode = false, poolAvailable = null, onClose, onSaved }) => {
  const [title, setTitle] = useState('');
  const [background, setBackground] = useState('');
  const [workMode, setWorkMode] = useState<DemandWorkMode>('remote');
  const [deliverables, setDeliverables] = useState('');
  const [providedResources, setProvidedResources] = useState('');
  const [acceptanceLead, setAcceptanceLead] = useState('');
  const [acceptanceContact, setAcceptanceContact] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [rewardAmount, setRewardAmount] = useState('100');
  const [deadline, setDeadline] = useState('');
  const [enterpriseContract, setEnterpriseContract] = useState<ContractAttachment | null>(null);
  const [downloadingTpl, setDownloadingTpl] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErr(null);
    if (editing) {
      setTitle(editing.title);
      setBackground(editing.background);
      setWorkMode(editing.workMode);
      setDeliverables(editing.deliverables);
      setProvidedResources(editing.providedResources || '');
      setAcceptanceLead(editing.acceptanceLead);
      setAcceptanceContact(editing.acceptanceContact);
      setTagsText(editing.tags.join(', '));
      setRewardAmount(String(editing.rewardAmount));
      setDeadline(editing.deadline ? editing.deadline.slice(0, 10) : '');
      setEnterpriseContract(editing.enterpriseContract || null);
    } else {
      setTitle('');
      setBackground('');
      setWorkMode('remote');
      setDeliverables('');
      setProvidedResources('');
      setAcceptanceLead(enterprise.contactName || '');
      setAcceptanceContact(enterprise.contactInfo || '');
      setTagsText('');
      setRewardAmount('100');
      setDeadline('');
      setEnterpriseContract(null);
    }
  }, [open, editing, enterprise]);

  if (!open) return null;

  const buildPayload = (submitForReview: boolean): DemandFormPayload => {
    const parsedReward = /^[1-9]\d*$/.test(rewardAmount.trim()) ? Number(rewardAmount.trim()) : 0;
    const tags = tagsText
      .split(/[,，\s]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    return {
      title: title.trim(),
      background: background.trim(),
      workMode,
      deliverables: deliverables.trim(),
      providedResources: providedResources.trim() || undefined,
      acceptanceLead: acceptanceLead.trim(),
      acceptanceContact: acceptanceContact.trim(),
      tags,
      rewardAmount: parsedReward,
      deadline: deadline ? `${deadline}T23:59:59.000Z` : null,
      enterpriseContract,
      submitForReview,
    };
  };

  const handleDownloadCooperationTemplate = async () => {
    setErr(null);
    setDownloadingTpl(true);
    try {
      await downloadContractTemplate('cooperation', CONTRACT_TEMPLATE_FILENAMES.cooperation);
    } catch (dlErr) {
      setErr(extractApiError(dlErr, '协议模板下载失败'));
    } finally {
      setDownloadingTpl(false);
    }
  };

  const handleSave = async (submitForReview: boolean) => {
    setErr(null);
    if (submitForReview && !enterpriseContract) {
      setErr('提交运营审核前，请先下载模板填写签章并上传《项目合作服务协议》附件（保存草稿可暂不上传）。');
      return;
    }
    setBusy(true);
    try {
      const payload = buildPayload(submitForReview);
      if (editing) {
        await updateEnterpriseDemandApi(editing.id, payload);
        if (submitForReview) {
          await submitDemandForReviewApi(editing.id);
        }
      } else {
        await createEnterpriseDemandApi(payload);
      }
      onSaved();
      onClose();
    } catch (saveErr) {
      setErr(extractApiError(saveErr, '保存需求包失败'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="portal-modal-backdrop"
      role="dialog"
      aria-modal="true"
      data-testid="demand-editor-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="portal-modal">
        <div className="portal-card__head">
          <h2>{editing ? '编辑企业需求包' : '新建企业需求包'}</h2>
          <button type="button" className="brain-btn brain-btn--sm" onClick={onClose}>关闭</button>
        </div>

        <div className="brain-alert brain-alert--info" style={{ marginBottom: 14 }}>
          {riceMode ? (
            <>
              <strong>共壤稻米发奖池已启用：</strong>
              提交运营审核无需冻结企业余额；验收通过时由共壤发奖池实时发放真实稻米（当前发奖池可用{' '}
              <strong>{poolAvailable ?? 0} 稻米</strong>，支持验收时动态调额及追加发奖）。
            </>
          ) : (
            <>
              当前可用稻米：<strong>{availableBalance} 稻米</strong>。保存为草稿不冻结稻米；提交运营审核时将冻结对应悬赏额，退回或撤回自动原路退还。
            </>
          )}
        </div>

        {err && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{err}</div>}

        <div className="brain-form-field">
          <label htmlFor="dem-title">需求包标题 *</label>
          <input
            id="dem-title"
            data-testid="demand-input-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：九华立春茶礼盒主视觉与明信片套装设计"
          />
        </div>

        <div className="portal-form-grid">
          <div className="brain-form-field">
            <label htmlFor="dem-workmode">工作方式 *</label>
            <select
              id="dem-workmode"
              data-testid="demand-input-workmode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value as DemandWorkMode)}
            >
              {Object.entries(WORK_MODE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>
          <div className="brain-form-field">
            <label htmlFor="dem-reward">稻米悬赏金额（正整数）*</label>
            <input
              id="dem-reward"
              data-testid="demand-input-reward"
              type="number"
              min={1}
              step={1}
              value={rewardAmount}
              onChange={(e) => setRewardAmount(e.target.value)}
            />
          </div>
          <div className="brain-form-field">
            <label htmlFor="dem-lead">验收负责人 *</label>
            <input
              id="dem-lead"
              data-testid="demand-input-lead"
              value={acceptanceLead}
              onChange={(e) => setAcceptanceLead(e.target.value)}
            />
          </div>
          <div className="brain-form-field">
            <label htmlFor="dem-contact">验收联系方式（公开可见）*</label>
            <input
              id="dem-contact"
              data-testid="demand-input-contact"
              value={acceptanceContact}
              onChange={(e) => setAcceptanceContact(e.target.value)}
            />
          </div>
          <div className="brain-form-field">
            <label htmlFor="dem-deadline">期望截止日期（选填）</label>
            <input
              id="dem-deadline"
              data-testid="demand-input-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
          <div className="brain-form-field">
            <label htmlFor="dem-tags">标签（逗号分隔，选填）</label>
            <input
              id="dem-tags"
              data-testid="demand-input-tags"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="视觉设计, 在地文创"
            />
          </div>
        </div>

        <div className="brain-form-field">
          <label htmlFor="dem-bg">需求背景说明 *</label>
          <textarea
            id="dem-bg"
            data-testid="demand-input-background"
            rows={3}
            value={background}
            onChange={(e) => setBackground(e.target.value)}
            placeholder="说明项目背景、目标受众与核心诉求..."
          />
        </div>

        <div className="brain-form-field">
          <label htmlFor="dem-deliv">期望交付物 *</label>
          <textarea
            id="dem-deliv"
            data-testid="demand-input-deliverables"
            rows={3}
            value={deliverables}
            onChange={(e) => setDeliverables(e.target.value)}
            placeholder="明确列出交付格式、数量与验收标准..."
          />
        </div>

        <div className="brain-form-field">
          <label htmlFor="dem-res">企业可提供资源（选填）</label>
          <textarea
            id="dem-res"
            data-testid="demand-input-resources"
            rows={2}
            value={providedResources}
            onChange={(e) => setProvidedResources(e.target.value)}
            placeholder="例如：提供品牌源文件、在地食宿体验、物料支持等"
          />
        </div>

        <div
          className="brain-form-field"
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid #d4dfd5',
            background: '#f8faf7',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
            <label style={{ margin: 0, fontWeight: 700, color: '#173c2e' }}>
              企业发包合同附件（提交审核必传）*
            </label>
            <button
              type="button"
              className="brain-btn brain-btn--sm"
              data-testid="demand-download-coop-template-btn"
              disabled={downloadingTpl}
              onClick={handleDownloadCooperationTemplate}
            >
              {downloadingTpl ? '下载中...' : '下载《项目合作服务协议》参考模板 (.docx)'}
            </button>
          </div>
          <div style={{ fontSize: 12.5, color: '#4d6357', lineHeight: 1.55, marginBottom: 6 }}>
            请先下载原版《项目合作服务协议（含项目确认单）》，填妥甲方信息、项目交付与验收条款并完成甲方签章（建议导出 PDF 或清晰扫描件），再上传附件。个人接包时将下载您上传的这份合同完成乙方签字回传。
          </div>
          <ContractKeyPointsAccordion kind="cooperation" />
          <ContractFileUploader
            testIdPrefix="enterprise-demand"
            label="甲方已签署《项目合作服务协议》附件"
            helperText="保存草稿可暂不上传；提交运营审核/发布时必须上传单文件附件。"
            value={enterpriseContract}
            onChange={setEnterpriseContract}
            onDownloadExisting={
              editing && enterpriseContract && editing.enterpriseContract?.url === enterpriseContract.url
                ? () => downloadDemandContract(editing.id, 'enterprise', enterpriseContract.fileName)
                : undefined
            }
            disabled={busy}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
          <button type="button" className="brain-btn" onClick={onClose} disabled={busy}>
            取消
          </button>
          <button
            type="button"
            className="brain-btn"
            disabled={busy}
            data-testid="demand-save-draft-btn"
            onClick={() => handleSave(false)}
          >
            {busy ? '处理中...' : '保存草稿（不冻结）'}
          </button>
          <button
            type="button"
            className="brain-btn brain-btn--primary"
            disabled={busy}
            data-testid="demand-submit-review-btn"
            onClick={() => handleSave(true)}
          >
            {busy ? '处理中...' : (riceMode ? '保存并提交运营审核' : '保存并提交审核（冻结稻米）')}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== Enterprise Acceptance Review Modal ==================== */

const AcceptanceReviewModal: React.FC<{
  demand: EnterpriseDemandItem | null;
  riceMode?: boolean;
  onClose: () => void;
  onDone: (msg?: string) => void;
}> = ({ demand, riceMode = false, onClose, onDone }) => {
  const [note, setNote] = useState('');
  const [payoutAmountInput, setPayoutAmountInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setNote('');
    setPayoutAmountInput(demand ? String(demand.rewardAmount) : '');
    setErr(null);
  }, [demand?.id, demand?.rewardAmount]);

  if (!demand) return null;

  const parsedPayoutAmount = /^[1-9]\d*$/.test(payoutAmountInput.trim())
    ? Number(payoutAmountInput.trim())
    : demand.rewardAmount;

  const act = async (action: ReviewAction) => {
    setErr(null);
    setBusy(true);
    try {
      const res = await reviewEnterpriseDemandApi(demand.id, {
        action,
        reviewNote: note.trim() || undefined,
        ...(action === 'approve' && riceMode ? { payoutAmount: parsedPayoutAmount } : {}),
      });
      if (action === 'approve') {
        if (res.payout) {
          const msg = res.payout.status === 'succeeded'
            ? `验收通过！已发放 ${res.payout.amount} 稻米给承接人`
            : `验收通过！已登记 ${res.payout.amount} 稻米待领取`;
          onDone(msg);
        } else {
          const paidAmount = Number(res.demand?.rewardAmount) || demand.rewardAmount;
          onDone(`验收通过！${paidAmount} 稻米已从企业托管账户实时转入承接人账本`);
        }
      } else {
        onDone();
      }
      onClose();
    } catch (e) {
      setErr(extractApiError(e, '验收操作失败'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="portal-modal-backdrop"
      role="dialog"
      aria-modal="true"
      data-testid="enterprise-acceptance-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="portal-modal">
        <div className="portal-card__head">
          <h2>验收交付成果：{demand.title}</h2>
          <button type="button" className="brain-btn brain-btn--sm" onClick={onClose}>关闭</button>
        </div>

        <div className="portal-item__meta" style={{ marginBottom: 14 }}>
          <span>承接成员：<strong>{demand.claimer?.displayName || demand.claimer?.username || '成员'}</strong></span>
          <span>托管赏金：<strong>{demand.rewardAmount} 稻米</strong></span>
          <span>提交时间：{formatDateTime(demand.submittedAt)}</span>
        </div>

        {err && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{err}</div>}

        {(demand.claimerCooperationContract || demand.enterpriseContract) && (
          <div style={{ marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 8 }} data-testid="enterprise-acceptance-contracts">
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1c4939' }}>对照已签署合同</div>
            {demand.claimerCooperationContract && (
              <ContractDownloadRow
                demandId={demand.id}
                slot="claimer_cooperation"
                title="双方已签署《项目合作服务协议》（承接人回传双签版）"
                subtitle="用于核对交付物与验收标准"
                attachment={demand.claimerCooperationContract}
                testId="enterprise-acceptance-download-coop"
              />
            )}
            {demand.enterpriseContract && (
              <ContractDownloadRow
                demandId={demand.id}
                slot="enterprise"
                title="企业发包原件《项目合作服务协议》"
                attachment={demand.enterpriseContract}
                testId="enterprise-acceptance-download-ent"
              />
            )}
          </div>
        )}

        <div className="portal-item" style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#5a6d62', marginBottom: 6 }}>成员交付内容</div>
          {demand.proofText && <p style={{ margin: '0 0 8px', whiteSpace: 'pre-wrap' }}>{demand.proofText}</p>}
          {demand.proofLink && (
            <p style={{ margin: '0 0 8px' }}>
              链接：
              <a href={demand.proofLink} target="_blank" rel="noreferrer" style={{ color: '#1c4939', wordBreak: 'break-all' }}>
                {demand.proofLink}
              </a>
            </p>
          )}
          {demand.proofImages.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {demand.proofImages.map((src) => (
                <a key={src} href={src} target="_blank" rel="noreferrer">
                  <img
                    src={src}
                    alt="交付图"
                    style={{ width: 92, height: 92, objectFit: 'cover', borderRadius: 8, border: '1px solid #d5ddd2' }}
                  />
                </a>
              ))}
            </div>
          )}
        </div>

        {riceMode && (
          <div className="brain-form-field">
            <label htmlFor="ent-review-payout-amount">实发稻米金额（默认按需求悬赏额，可按实际交付动态调整）</label>
            <input
              id="ent-review-payout-amount"
              data-testid="enterprise-review-payout-amount"
              type="number"
              min={1}
              step={1}
              value={payoutAmountInput}
              onChange={(e) => setPayoutAmountInput(e.target.value)}
            />
          </div>
        )}

        <div className="brain-form-field">
          <label htmlFor="ent-review-note">验收意见（退回修改或驳回释放时必填）</label>
          <textarea
            id="ent-review-note"
            data-testid="enterprise-review-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="写明通过评语，或需要补充修改的具体要点..."
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 10 }}>
          <button
            type="button"
            className="brain-btn brain-btn--danger"
            disabled={busy}
            data-testid="enterprise-review-reject-release"
            onClick={() => act('reject_release')}
          >
            驳回并重新开放抢单
          </button>
          <button
            type="button"
            className="brain-btn"
            disabled={busy}
            data-testid="enterprise-review-reject-resubmit"
            onClick={() => act('reject_resubmit')}
          >
            退回修改
          </button>
          <button
            type="button"
            className="brain-btn brain-btn--primary"
            disabled={busy}
            data-testid="enterprise-review-approve"
            onClick={() => act('approve')}
          >
            {busy ? '结算中...' : `验收通过并实发 ${riceMode ? parsedPayoutAmount : demand.rewardAmount} 稻米`}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== Approved Enterprise Workbench Shell ==================== */

const EnterpriseWorkbench: React.FC<{
  enterprise: EnterpriseProfileItem;
  onRefreshProfile: () => Promise<void>;
}> = ({ enterprise, onRefreshProfile }) => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [overview, setOverview] = useState<EnterpriseOverviewResponse | null>(null);
  const [demands, setDemands] = useState<EnterpriseDemandItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [riceHintOpen, setRiceHintOpen] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingDemand, setEditingDemand] = useState<EnterpriseDemandItem | null>(null);
  const [reviewingDemand, setReviewingDemand] = useState<EnterpriseDemandItem | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, list] = await Promise.all([
        fetchEnterpriseOverview(),
        fetchEnterpriseDemands(statusFilter),
      ]);
      setOverview(ov);
      setDemands(list);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载企业工作台数据失败'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const activeSection = location.pathname.startsWith('/enterprise/demands')
    ? 'demands'
    : location.pathname.startsWith('/enterprise/profile')
      ? 'profile'
      : 'overview';

  useEffect(() => {
    void loadData();
  }, [loadData, activeSection]);

  useEffect(() => {
    const handler = () => void loadData();
    window.addEventListener(POINTS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, handler);
  }, [loadData]);

  const handleSubmitReview = async (d: EnterpriseDemandItem) => {
    setError(null);
    setNotice(null);
    if (!d.enterpriseContract) {
      setError(`需求包「${d.title}」尚未上传甲方已签署的《项目合作服务协议》附件，请先点击「编辑」上传合同后再提交审核。`);
      return;
    }
    try {
      await submitDemandForReviewApi(d.id);
      setNotice(`已提交「${d.title}」审核，并冻结 ${d.rewardAmount} 稻米。`);
      await loadData();
    } catch (err) {
      setError(extractApiError(err, '提交审核失败'));
    }
  };

  const handleWithdraw = async (d: EnterpriseDemandItem) => {
    setError(null);
    setNotice(null);
    try {
      await withdrawEnterpriseDemandApi(d.id);
      setNotice(`已撤回「${d.title}」至草稿，托管的 ${d.rewardAmount} 稻米已原路退回可用余额。`);
      await loadData();
    } catch (err) {
      setError(extractApiError(err, '撤回需求包失败'));
    }
  };

  const handleArchive = async (d: EnterpriseDemandItem) => {
    setError(null);
    setNotice(null);
    try {
      await archiveEnterpriseDemandApi(d.id);
      setNotice(`已归档删除草稿「${d.title}」。`);
      await loadData();
    } catch (err) {
      setError(extractApiError(err, '删除草稿失败'));
    }
  };

  const wallet: WalletSnapshot = overview?.wallet || {
    userId: enterprise.userId,
    availableBalance: 0,
    frozenBalance: 0,
    updatedAt: null,
  };

  return (
    <div className="portal-shell" data-testid="enterprise-workbench">
      <aside className="portal-sidebar">
        <div>
          <div className="portal-brand">
            <SymsoilLogo variant="mark" tone="sun" height={34} decorative />
            <div>
              <div className="portal-brand__title">企业工作台</div>
              <div className="portal-brand__sub">SYMSOIL PARTNER</div>
            </div>
          </div>

          <nav className="portal-nav" aria-label="企业工作台导航">
            <button
              type="button"
              data-testid="enterprise-nav-overview"
              className={`portal-nav__item${activeSection === 'overview' ? ' portal-nav__item--active' : ''}`}
              onClick={() => navigate('/enterprise')}
            >
              <span>概览与稻米余额</span>
            </button>
            <button
              type="button"
              data-testid="enterprise-nav-demands"
              className={`portal-nav__item${activeSection === 'demands' ? ' portal-nav__item--active' : ''}`}
              onClick={() => navigate('/enterprise/demands')}
            >
              <span>需求包管理</span>
              {(overview?.counts.submitted || 0) > 0 && (
                <span className="portal-nav__badge">{overview?.counts.submitted} 待验收</span>
              )}
            </button>
            <button
              type="button"
              data-testid="enterprise-nav-profile"
              className={`portal-nav__item${activeSection === 'profile' ? ' portal-nav__item--active' : ''}`}
              onClick={() => navigate('/enterprise/profile')}
            >
              <span>企业资料</span>
            </button>
          </nav>
        </div>

        <div className="portal-sidebar__footer">
          <div className="portal-sidebar__art" aria-hidden="true">
            <MushroomLineArt tone="cream" width={92} />
          </div>
          <button
            type="button"
            className="portal-sidebar__link"
            data-testid="enterprise-back-community"
            onClick={() => navigate('/v2/home')}
          >
            ← 返回社区前台
          </button>
          <button
            type="button"
            className="portal-sidebar__link"
            onClick={() => {
              logout();
              navigate('/enterprise/login', { replace: true });
            }}
          >
            退出登录
          </button>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div>
            <div className="portal-topbar__title">{enterprise.name}</div>
          </div>
          <div className="portal-topbar__meta">
            <span className="portal-badge portal-badge--approved">已认证企业</span>
            <span data-testid="enterprise-topbar-balance">
              可用 <strong>{wallet.availableBalance}</strong> 稻米 · 冻结 <strong>{wallet.frozenBalance}</strong> 稻米
            </span>
            <span>{currentUser?.email}</span>
            <ContractToolboxButton label="协议模板与指南" compact />
            <button
              type="button"
              className="brain-btn brain-btn--primary brain-btn--sm"
              data-testid="enterprise-new-demand-btn"
              onClick={() => {
                setEditingDemand(null);
                setEditorOpen(true);
              }}
            >
              + 新建需求包
            </button>
          </div>
        </header>

        <main className="portal-content">
          {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{error}</div>}
          {notice && <div className="brain-alert brain-alert--info" style={{ marginBottom: 16 }}>{notice}</div>}

          {activeSection === 'overview' && (
            <div data-testid="enterprise-overview-section">
              <div className="portal-kpi-grid">
                <div className="portal-kpi">
                  <div className="portal-kpi__label">
                    {overview?.riceMode ? '共壤发奖池可用预算' : '可用稻米余额'}
                  </div>
                  <div className="portal-kpi__value" data-testid="enterprise-available-balance">
                    {overview?.riceMode ? (overview.ricePool?.available ?? 0) : wallet.availableBalance}
                  </div>
                  <div className="portal-kpi__sub">
                    {overview?.riceMode
                      ? `单笔上限 ${overview.ricePool?.maxPerPayout ?? '不限'} 稻米 · 提交审核免冻结`
                      : '可直接用于提交新需求包审核'}
                  </div>
                </div>
                <div className="portal-kpi">
                  <div className="portal-kpi__label">托管冻结中</div>
                  <div className="portal-kpi__value" data-testid="enterprise-frozen-balance">{wallet.frozenBalance}</div>
                  <div className="portal-kpi__sub">待审/已上架/进行中/待验收需求</div>
                </div>
                <div className="portal-kpi">
                  <div className="portal-kpi__label">待我验收交付</div>
                  <div className="portal-kpi__value">{overview?.counts.submitted ?? 0}</div>
                  <div className="portal-kpi__sub">审核退回：{overview?.counts.rejected ?? 0} · 待运营审核：{overview?.counts.pendingReview ?? 0}</div>
                </div>
                <div className="portal-kpi">
                  <div className="portal-kpi__label">已上架 / 已完成</div>
                  <div className="portal-kpi__value">
                    {overview?.counts.open ?? 0} / {overview?.counts.completed ?? 0}
                  </div>
                  <div className="portal-kpi__sub">进行中：{overview?.counts.claimed ?? 0} · 草稿：{overview?.counts.draft ?? 0}</div>
                </div>
              </div>

              <div className="portal-card">
                <div className="portal-card__head">
                  <h2>稻米预算与托管说明</h2>
                  {overview?.riceMode && (
                    <button
                      type="button"
                      className="brain-btn brain-btn--sun brain-btn--sm"
                      onClick={() => setRiceHintOpen((v) => !v)}
                    >
                      通过 Rice 稻米充值（即将接入）
                    </button>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: 13.5, color: '#53685c', lineHeight: 1.7 }}>
                  企业提交需求包初审时系统自动冻结对应悬赏稻米，运营退回或企业撤回时实时解冻退还，成员交付并通过验收后实时划转至成员钱包。如需补充演示预算，可联系平台运营管理员在运营后台发放稻米。
                </p>
                {overview?.riceMode && riceHintOpen && (
                  <div className="brain-alert brain-alert--info" style={{ marginTop: 12 }}>
                    Rice（xjdao.net）收银台通道已在后端账本预留 <code>rice_deposit</code> 与外部交易幂等约束。现阶段请由运营管理员在运营后台为企业账户发放演示稻米预算。
                  </div>
                )}
              </div>

              <div className="portal-card">
                <div className="portal-card__head">
                  <h2>最近稻米账本流水</h2>
                  <button type="button" className="brain-btn brain-btn--sm" onClick={() => navigate('/enterprise/demands')}>
                    前往需求包管理 →
                  </button>
                </div>
                {loading ? (
                  <div className="brain-empty">加载中...</div>
                ) : !overview || overview.ledger.length === 0 ? (
                  <div className="brain-empty">暂无稻米流水记录。</div>
                ) : (
                  <table className="brain-table" data-testid="enterprise-ledger-table">
                    <thead>
                      <tr>
                        <th>时间</th>
                        <th>类型</th>
                        <th>金额变动</th>
                        <th>关联事项 / 说明</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.ledger.map((row) => (
                        <tr key={row.id}>
                          <td>{formatDateTime(row.createdAt)}</td>
                          <td>{LEDGER_KIND_LABELS[row.kind] || row.kind}</td>
                          <td className={row.amount >= 0 ? 'brain-amount--pos' : 'brain-amount--neg'}>
                            {row.amount >= 0 ? `+${row.amount}` : row.amount} 稻米
                          </td>
                          <td>{row.note || row.demandTitle || row.bountyTitle || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeSection === 'demands' && (
            <div data-testid="enterprise-demands-section">
              <div className="portal-card">
                <div className="portal-card__head">
                  <h2>企业需求包管理</h2>
                  <button
                    type="button"
                    className="brain-btn brain-btn--primary brain-btn--sm"
                    onClick={() => {
                      setEditingDemand(null);
                      setEditorOpen(true);
                    }}
                  >
                    + 新建需求包
                  </button>
                </div>

                <div className="brain-filter-pills" style={{ marginBottom: 16 }}>
                  {[
                    { key: 'all', label: '全部' },
                    { key: 'submitted', label: '待验收' },
                    { key: 'draft', label: '草稿' },
                    { key: 'pending_review', label: '待运营审核' },
                    { key: 'rejected', label: '审核退回' },
                    { key: 'open', label: '开放抢单' },
                    { key: 'claimed', label: '进行中' },
                    { key: 'completed', label: '已完成' },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      data-testid={`ent-demand-filter-${f.key}`}
                      className={`brain-pill${statusFilter === f.key ? ' brain-pill--active' : ''}`}
                      onClick={() => setStatusFilter(f.key)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {loading ? (
                  <div className="brain-empty">加载需求包中...</div>
                ) : demands.length === 0 ? (
                  <div className="brain-empty">当前筛选下暂无需求包，点击右上角「+ 新建需求包」创建。</div>
                ) : (
                  <div className="portal-list" data-testid="enterprise-demands-list">
                    {demands.map((d) => {
                      const overdue = d.status !== 'completed' && isDeadlineOverdue(d.deadline);
                      return (
                        <div key={d.id} className="portal-item" data-testid={`ent-demand-row-${d.id}`}>
                          <div className="portal-item__top">
                            <div>
                              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                                <span className={`portal-badge portal-badge--${d.status}`}>
                                  {DEMAND_STATUS_LABELS[d.status]}
                                </span>
                                <span className="brain-tag">{WORK_MODE_LABELS[d.workMode]}</span>
                                <ContractStatusBadge demand={d} compact />
                                {overdue && (
                                  <span className="portal-badge portal-badge--rejected">已过期望截止日</span>
                                )}
                              </div>
                              <div className="portal-item__title">{d.title}</div>
                            </div>
                            <span className="brain-reward-tag">{d.rewardAmount} 稻米</span>
                          </div>

                          <div className="portal-item__meta">
                            <span>验收负责人：{d.acceptanceLead}（{d.acceptanceContact}）</span>
                            <span>期望截止：{formatShortDate(d.deadline)}</span>
                            <span>托管中：{d.escrowAmount} 稻米</span>
                            {d.claimer && (
                              <span>承接成员：{d.claimer.displayName || d.claimer.username}</span>
                            )}
                          </div>

                          {d.adminReviewNote && (
                            <div className="brain-alert brain-alert--error" style={{ marginBottom: 8 }}>
                              <strong>运营说明：</strong>{d.adminReviewNote}
                            </div>
                          )}

                          <p style={{ margin: 0, fontSize: 13.5, color: '#42564a', whiteSpace: 'pre-wrap' }}>
                            {d.background}
                          </p>

                          {(d.enterpriseContract || d.claimerCooperationContract) && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                              {d.enterpriseContract && (
                                <ContractDownloadRow
                                  demandId={d.id}
                                  slot="enterprise"
                                  title="企业已上传《项目合作服务协议》"
                                  attachment={d.enterpriseContract}
                                  testId={`ent-download-enterprise-contract-${d.id}`}
                                />
                              )}
                              {d.claimerCooperationContract && (
                                <ContractDownloadRow
                                  demandId={d.id}
                                  slot="claimer_cooperation"
                                  title="双方已签署《项目合作服务协议》（承接人回传）"
                                  attachment={d.claimerCooperationContract}
                                  testId={`ent-download-claimer-cooperation-${d.id}`}
                                />
                              )}
                            </div>
                          )}

                          <div className="portal-item__actions">
                            {(d.status === 'draft' || d.status === 'rejected') && (
                              <>
                                <button
                                  type="button"
                                  className="brain-btn brain-btn--sm"
                                  data-testid={`ent-edit-demand-${d.id}`}
                                  onClick={() => {
                                    setEditingDemand(d);
                                    setEditorOpen(true);
                                  }}
                                >
                                  编辑
                                </button>
                                <button
                                  type="button"
                                  className="brain-btn brain-btn--primary brain-btn--sm"
                                  data-testid={`ent-submit-review-${d.id}`}
                                  onClick={() => handleSubmitReview(d)}
                                >
                                  {overview?.riceMode ? '提交运营审核' : `提交运营审核（冻结 ${d.rewardAmount} 稻米）`}
                                </button>
                                <button
                                  type="button"
                                  className="brain-btn brain-btn--danger brain-btn--sm"
                                  data-testid={`ent-archive-demand-${d.id}`}
                                  onClick={() => handleArchive(d)}
                                >
                                  删除归档
                                </button>
                              </>
                            )}
                            {(d.status === 'pending_review' || d.status === 'open') && (
                              <button
                                type="button"
                                className="brain-btn brain-btn--sm"
                                data-testid={`ent-withdraw-demand-${d.id}`}
                                onClick={() => handleWithdraw(d)}
                              >
                                撤回至草稿（退还 {d.escrowAmount} 稻米）
                              </button>
                            )}
                            {d.status === 'submitted' && (
                              <button
                                type="button"
                                className="brain-btn brain-btn--primary brain-btn--sm"
                                data-testid={`ent-review-submission-${d.id}`}
                                onClick={() => setReviewingDemand(d)}
                              >
                                验收成员交付成果
                              </button>
                            )}
                          </div>

                          {d.status === 'completed' && overview?.riceMode && (
                            <RicePayoutReceiptCard
                              compact
                              payouts={d.payouts || []}
                              semiUrls={
                                overview?.ricePool
                                  ? {
                                      baseUrl: overview.ricePool.semiDetailUrl || '',
                                      detailUrl: overview.ricePool.semiDetailUrl,
                                      transferUrl: overview.ricePool.semiTransferUrl,
                                    }
                                  : null
                              }
                              canBonus={Boolean(overview?.riceMode)}
                              onIssueBonus={async (amount, bonusNote) => {
                                const res = await issueEnterpriseDemandBonusApi(d.id, { amount, note: bonusNote });
                                setNotice(
                                  res.payout.status === 'succeeded'
                                    ? `已追加发放 ${res.payout.amount} 稻米给承接人（Rice 交易号 ${res.payout.riceTxId || ''}）`
                                    : `已登记追加奖励 ${res.payout.amount} 稻米，等待承接人绑定稻米账户后领取`,
                                );
                                await loadData();
                              }}
                              onRefresh={loadData}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'profile' && (
            <div className="portal-card" data-testid="enterprise-profile-section">
              <div className="portal-card__head">
                <h2>企业资料（修改后直接生效）</h2>
                <span className="portal-badge portal-badge--approved">
                  {ENTERPRISE_STATUS_LABELS[enterprise.status]}
                </span>
              </div>
              <EnterpriseProfileForm
                initial={enterprise}
                submitLabel="保存企业资料"
                onSubmit={async (payload) => {
                  await updateEnterpriseProfile(payload);
                  await onRefreshProfile();
                }}
              />
            </div>
          )}
        </main>
      </div>

      <DemandEditorModal
        open={editorOpen}
        editing={editingDemand}
        enterprise={enterprise}
        availableBalance={wallet.availableBalance}
        riceMode={Boolean(overview?.riceMode)}
        poolAvailable={overview?.ricePool?.available ?? null}
        onClose={() => setEditorOpen(false)}
        onSaved={() => {
          setNotice(editingDemand ? '需求包已更新。' : '需求包已创建。');
          void loadData();
        }}
      />

      <AcceptanceReviewModal
        demand={reviewingDemand}
        riceMode={Boolean(overview?.riceMode)}
        onClose={() => setReviewingDemand(null)}
        onDone={(msg) => {
          setNotice(msg || '已完成交付验收操作。');
          void loadData();
        }}
      />
    </div>
  );
};

/* ==================== Enterprise Gate & Router ==================== */

const EnterprisePortalGuard: React.FC = () => {
  const { isAuthenticated, loading: authLoading, currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [enterprise, setEnterprise] = useState<EnterpriseProfileItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMe = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await fetchMyEnterprise();
      setEnterprise(data.enterprise);
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '获取企业认证状态失败'));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      void loadMe();
    }
  }, [authLoading, isAuthenticated, loadMe]);

  if (authLoading) {
    return <div className="portal-auth-page"><div className="portal-auth-card">正在校验登录态...</div></div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/enterprise/login" replace />;
  }
  if (loading) {
    return <div className="portal-auth-page"><div className="portal-auth-card">正在加载企业工作台...</div></div>;
  }

  if (enterprise && enterprise.status === 'approved') {
    return <EnterpriseWorkbench enterprise={enterprise} onRefreshProfile={loadMe} />;
  }

  return (
    <div className="portal-auth-page" data-testid="enterprise-onboarding-gate">
      <div className="portal-auth-card portal-auth-card--wide">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div className="brain-eyebrow">SYMSOIL · 企业入驻与认证</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="brain-btn brain-btn--sm" onClick={() => navigate('/v2/home')}>
              返回社区前台
            </button>
            <button
              type="button"
              className="brain-btn brain-btn--sm"
              onClick={() => {
                logout();
                navigate('/enterprise/login', { replace: true });
              }}
            >
              切换账号
            </button>
          </div>
        </div>

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{error}</div>}

        {!enterprise && (
          <>
            <h1>提交企业入驻申请</h1>
            <p className="portal-subtitle">
              当前登录账号：<strong>{currentUser?.email}</strong>。请填写基础机构与联系信息，平台运营审核通过后即可进入企业工作台发布需求包。
            </p>
            <EnterpriseProfileForm
              submitLabel="提交入驻申请"
              onSubmit={async (payload) => {
                const created = await applyEnterprise(payload);
                setEnterprise(created);
              }}
            />
          </>
        )}

        {enterprise && enterprise.status === 'pending' && (
          <div data-testid="enterprise-status-pending">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ margin: 0 }}>入驻申请审核中</h1>
              <span className="portal-badge portal-badge--pending">待运营审核</span>
            </div>
            <p className="portal-subtitle" style={{ marginTop: 8 }}>
              「{enterprise.name}」的入驻申请已提交，共壤运营管理员审核通过后即可使用企业工作台。等待期间如需更正资料可直接修改保存。
            </p>
            <div style={{ marginBottom: 18 }}>
              <button type="button" className="brain-btn brain-btn--sun brain-btn--sm" onClick={() => void loadMe()}>
                刷新审核状态
              </button>
            </div>
            <EnterpriseProfileForm
              initial={enterprise}
              submitLabel="更新申请资料"
              onSubmit={async (payload) => {
                const updated = await applyEnterprise(payload);
                setEnterprise(updated);
              }}
            />
          </div>
        )}

        {enterprise && enterprise.status === 'rejected' && (
          <div data-testid="enterprise-status-rejected">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ margin: 0 }}>入驻申请需补充修改</h1>
              <span className="portal-badge portal-badge--rejected">已驳回</span>
            </div>
            {enterprise.reviewNote && (
              <div className="brain-alert brain-alert--error" style={{ margin: '12px 0 16px' }}>
                <strong>驳回原因：</strong>{enterprise.reviewNote}
              </div>
            )}
            <EnterpriseProfileForm
              initial={enterprise}
              submitLabel="修改并重新提交申请"
              onSubmit={async (payload) => {
                const updated = await applyEnterprise(payload);
                setEnterprise(updated);
              }}
            />
          </div>
        )}

        {enterprise && enterprise.status === 'disabled' && (
          <div data-testid="enterprise-status-disabled">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ margin: 0 }}>企业资质已停用</h1>
              <span className="portal-badge portal-badge--disabled">已停用</span>
            </div>
            <div className="brain-alert brain-alert--error" style={{ margin: '14px 0' }}>
              <strong>停用说明：</strong>{enterprise.reviewNote || '平台运营已暂停当前企业发包资格。'}
            </div>
            <p className="portal-subtitle">
              停用期间您暂无法进入工作台发包。此前待审核及未被认领的开放需求包已自动下架退回草稿，托管稻米已原路退回至您的可用余额；已有成员承接并提交交付的需求包将由平台运营代为验收结算，保护社区成员权益。
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const EnterpriseApp: React.FC = () => {
  useEffect(() => {
    document.body.classList.add('v2-canvas');
    return () => {
      document.body.classList.remove('v2-canvas');
    };
  }, []);

  return (
    <Routes>
      <Route path="login" element={<EnterpriseLoginPage />} />
      <Route path="*" element={<EnterprisePortalGuard />} />
    </Routes>
  );
};

export default EnterpriseApp;
