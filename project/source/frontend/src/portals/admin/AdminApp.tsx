import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SymsoilLogo from '../../v2/components/SymsoilLogo';
import { MushroomLineArt } from '../../v2/community/StickerDecor';
import {
  AdminUserBalance,
  LEDGER_KIND_LABELS,
  LedgerItem,
  POINTS_UPDATED_EVENT,
  extractApiError,
  fetchAdminUsers,
  formatDateTime,
  grantPointsToUser,
} from '../../v2/community/bountyApi';
import {
  AdminOpsOverview,
  DEMAND_STATUS_LABELS,
  ENTERPRISE_STATUS_LABELS,
  EnterpriseDemandItem,
  EnterpriseProfileItem,
  ORG_TYPE_LABELS,
  WORK_MODE_LABELS,
  adminFallbackReviewDemandApi,
  adminReviewDemandApi,
  adminReviewEnterpriseApi,
  adminTakedownDemandApi,
  adminUpdateEnterpriseStatusApi,
  fetchAdminDemands,
  fetchAdminEnterprises,
  fetchAdminOpsOverview,
  fetchAdminPlatformLedger,
  formatShortDate,
} from '../../v2/community/enterpriseApi';
import '../../v2/community/brain-shell.css';
import '../portal-shell.css';
import { AdminCctiDashboard } from './AdminCctiDashboard';
import { ContractDownloadRow, ContractStatusBadge } from '../../v2/community/ContractWidgets';
import {
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  markRealLoginSession,
} from '../../v2/utils/demoGuest';
import { notifyDemoGuestChanged } from '../../v2/hooks/useDemoGuest';

/* ==================== Dedicated /admin/login ==================== */

const AdminLoginPage: React.FC = () => {
  const { isAuthenticated, currentUser, login, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && isAuthenticated && currentUser?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email.trim(), password);
      markRealLoginSession();
      notifyDemoGuestChanged();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(extractApiError(err, '管理员登录失败，请检查邮箱与密码'));
    } finally {
      setBusy(false);
    }
  };

  const handleRoadshowEnter = async () => {
    setError(null);
    setBusy(true);
    try {
      await login(DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD);
      markRealLoginSession();
      notifyDemoGuestChanged();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(extractApiError(err, '路演管理员进入失败，请检查本机后端演示账号'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="portal-auth-page" data-testid="admin-login-page">
      <div className="portal-auth-card">
        <div style={{ marginBottom: 14 }}>
          <SymsoilLogo variant="lockup" tone="green" height={32} />
        </div>
        <div className="brain-eyebrow">SYMSOIL · 平台运营后台</div>
        <h1>运营后台管理员登录</h1>
        <p className="portal-subtitle">
          仅限平台管理员（<code>role === admin</code>）访问，用于审核企业入驻、初审与管理企业需求包及发放稻米积分。
        </p>

        {!loading && isAuthenticated && currentUser?.role !== 'admin' && (
          <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>
            当前已登录账号 <strong>{currentUser?.email}</strong> 不是管理员，请切换为管理员账号登录。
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

        {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="brain-form-field">
            <label htmlFor="admin-login-email">管理员邮箱</label>
            <input
              id="admin-login-email"
              data-testid="admin-login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gongrang.local"
              required
            />
          </div>
          <div className="brain-form-field">
            <label htmlFor="admin-login-password">密码</label>
            <input
              id="admin-login-password"
              data-testid="admin-login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入管理员密码"
              required
            />
          </div>
          <button
            type="submit"
            className="brain-btn brain-btn--primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}
            disabled={busy}
            data-testid="admin-login-submit"
          >
            {busy ? '登录中...' : '登录运营后台'}
          </button>
          <button
            type="button"
            className="brain-btn"
            style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
            disabled={busy || loading}
            data-testid="admin-roadshow-enter"
            onClick={() => { void handleRoadshowEnter(); }}
          >
            路演一键进入运营后台
          </button>
          <p className="portal-subtitle" style={{ marginTop: 12, marginBottom: 0, fontSize: 12.5 }}>
            路演账号：{DEMO_ADMIN_EMAIL} · 可审核企业入驻、需求包与稻米发放。
          </p>
        </form>
      </div>
    </div>
  );
};

/* ==================== Reusable Note Action Modal ==================== */

interface NoteActionState {
  title: string;
  description: string;
  placeholder: string;
  submitLabel: string;
  danger?: boolean;
  required?: boolean;
  onConfirm: (note: string) => Promise<void>;
}

const NoteActionModal: React.FC<{
  state: NoteActionState | null;
  onClose: () => void;
}> = ({ state, onClose }) => {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setNote('');
    setErr(null);
  }, [state]);

  if (!state) return null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state.required && !note.trim()) {
      setErr('请填写具体原因或说明');
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      await state.onConfirm(note.trim());
      onClose();
    } catch (e2) {
      setErr(extractApiError(e2, '操作失败'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="portal-modal-backdrop"
      role="dialog"
      aria-modal="true"
      data-testid="admin-note-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="portal-modal" style={{ maxWidth: 500 }}>
        <div className="portal-card__head">
          <h2>{state.title}</h2>
          <button type="button" className="brain-btn brain-btn--sm" onClick={onClose}>关闭</button>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: '#53685c', lineHeight: 1.6 }}>
          {state.description}
        </p>
        {err && <div className="brain-alert brain-alert--error" style={{ marginBottom: 12 }}>{err}</div>}
        <form onSubmit={handleConfirm}>
          <div className="brain-form-field">
            <label htmlFor="admin-action-note">说明备注{state.required ? ' *' : '（选填）'}</label>
            <textarea
              id="admin-action-note"
              data-testid="admin-action-note-input"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={state.placeholder}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="brain-btn" onClick={onClose} disabled={busy}>取消</button>
            <button
              type="submit"
              className={`brain-btn ${state.danger ? 'brain-btn--danger' : 'brain-btn--primary'}`}
              disabled={busy}
              data-testid="admin-action-confirm-btn"
            >
              {busy ? '处理中...' : state.submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==================== Admin Ops Shell ==================== */

const AdminOpsShell: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [overview, setOverview] = useState<AdminOpsOverview | null>(null);
  const [enterprises, setEnterprises] = useState<EnterpriseProfileItem[]>([]);
  const [entFilter, setEntFilter] = useState('all');
  const [entQuery, setEntQuery] = useState('');

  const [demands, setDemands] = useState<EnterpriseDemandItem[]>([]);
  const [demFilter, setDemFilter] = useState('pending_review');
  const [demQuery, setDemQuery] = useState('');

  const [adminUsers, setAdminUsers] = useState<AdminUserBalance[]>([]);
  const [platformLedger, setPlatformLedger] = useState<LedgerItem[]>([]);
  const [grantUserId, setGrantUserId] = useState('');
  const [grantAmount, setGrantAmount] = useState('200');
  const [grantNote, setGrantNote] = useState('运营演示稻米发放');
  const [grantBusy, setGrantBusy] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [noteModal, setNoteModal] = useState<NoteActionState | null>(null);

  const activeSection = location.pathname.startsWith('/admin/enterprises')
    ? 'enterprises'
    : location.pathname.startsWith('/admin/demands')
      ? 'demands'
      : location.pathname.startsWith('/admin/points')
        ? 'points'
        : location.pathname.startsWith('/admin/ccti')
          ? 'ccti'
          : 'overview';

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, ents, dems, users, ledger] = await Promise.all([
        fetchAdminOpsOverview(),
        fetchAdminEnterprises({
          status: entFilter === 'all' ? undefined : entFilter,
          q: entQuery.trim() || undefined,
        }),
        fetchAdminDemands({
          status: demFilter === 'all' ? undefined : demFilter,
          q: demQuery.trim() || undefined,
        }),
        fetchAdminUsers(),
        fetchAdminPlatformLedger(60),
      ]);
      setOverview(ov);
      setEnterprises(ents);
      setDemands(dems);
      setAdminUsers(users);
      setPlatformLedger(ledger);
      setGrantUserId((prev) => prev || users[0]?.id || '');
      setError(null);
    } catch (err) {
      setError(extractApiError(err, '加载运营后台数据失败'));
    } finally {
      setLoading(false);
    }
  }, [entFilter, entQuery, demFilter, demQuery]);

  useEffect(() => {
    void loadAll();
  }, [loadAll, activeSection]);

  useEffect(() => {
    const handler = () => void loadAll();
    window.addEventListener(POINTS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, handler);
  }, [loadAll]);

  const handleGrantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const amountNum = /^[1-9]\d*$/.test(grantAmount.trim()) ? Number(grantAmount.trim()) : 0;
    if (!grantUserId) {
      setError('请选择目标账号');
      return;
    }
    if (amountNum <= 0) {
      setError('发放稻米数量必须为正整数');
      return;
    }
    setGrantBusy(true);
    try {
      const res = await grantPointsToUser({
        targetUserId: grantUserId,
        amount: amountNum,
        note: grantNote.trim() || undefined,
      });
      const target = adminUsers.find((u) => u.id === grantUserId);
      const targetName = target?.displayName || target?.username || grantUserId;
      if (res.riceMode && res.payout) {
        if (res.payout.status === 'succeeded') {
          setNotice(
            `Rice 实时发奖成功！已从「共壤任务发奖池」向 ${targetName}（${res.payout.riceDisplayName || res.payout.riceHandle || '已绑定'}）发放 ${amountNum} 稻米，Rice 交易号：${res.payout.riceTxId || '已确认'}${res.poolAvailable != null ? `，发奖池剩余：${res.poolAvailable} 稻米` : ''}`,
          );
        } else {
          setNotice(
            `已为 ${targetName} 登记 ${amountNum} 稻米待领取发奖单（对方尚未绑定 Rice / Semi 账户，绑定后可在个人中心一键领取）`,
          );
        }
      } else {
        setNotice(
          `已向 ${targetName} 发放 ${amountNum} 稻米（最新可用余额：${res.wallet.availableBalance} 稻米）`,
        );
      }
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, '发放稻米失败'));
    } finally {
      setGrantBusy(false);
    }
  };

  return (
    <div className="portal-shell" data-testid="admin-ops-portal">
      <aside className="portal-sidebar portal-sidebar--admin">
        <div>
          <div className="portal-brand">
            <SymsoilLogo variant="mark" tone="sun" height={34} decorative />
            <div>
              <div className="portal-brand__title">共壤运营后台</div>
              <div className="portal-brand__sub">SYMSOIL ADMIN OPS</div>
            </div>
          </div>

          <nav className="portal-nav" aria-label="运营后台导航">
            <button
              type="button"
              data-testid="admin-nav-overview"
              className={`portal-nav__item${activeSection === 'overview' ? ' portal-nav__item--active' : ''}`}
              onClick={() => navigate('/admin')}
            >
              <span>运营概览</span>
            </button>
            <button
              type="button"
              data-testid="admin-nav-enterprises"
              className={`portal-nav__item${activeSection === 'enterprises' ? ' portal-nav__item--active' : ''}`}
              onClick={() => navigate('/admin/enterprises')}
            >
              <span>企业入驻审核</span>
              {(overview?.pendingEnterprises || 0) > 0 && (
                <span className="portal-nav__badge">{overview?.pendingEnterprises} 待审</span>
              )}
            </button>
            <button
              type="button"
              data-testid="admin-nav-demands"
              className={`portal-nav__item${activeSection === 'demands' ? ' portal-nav__item--active' : ''}`}
              onClick={() => navigate('/admin/demands')}
            >
              <span>需求包初审与管理</span>
              {((overview?.pendingDemands || 0) + (overview?.fallbackPendingDemands || 0)) > 0 && (
                <span className="portal-nav__badge">
                  {(overview?.pendingDemands || 0) + (overview?.fallbackPendingDemands || 0)} 待办
                </span>
              )}
            </button>
            <button
              type="button"
              data-testid="admin-nav-points"
              className={`portal-nav__item${activeSection === 'points' ? ' portal-nav__item--active' : ''}`}
              onClick={() => navigate('/admin/points')}
            >
              <span>稻米发放与账本</span>
            </button>
            <button
              type="button"
              data-testid="admin-nav-ccti"
              className={`portal-nav__item${activeSection === 'ccti' ? ' portal-nav__item--active' : ''}`}
              onClick={() => navigate('/admin/ccti')}
            >
              <span>CCTI 青年人才看板</span>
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
            data-testid="admin-back-community"
            onClick={() => navigate('/v2/home')}
          >
            ← 返回社区前台
          </button>
          <button
            type="button"
            className="portal-sidebar__link"
            onClick={() => {
              logout();
              navigate('/admin/login', { replace: true });
            }}
          >
            退出登录
          </button>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div className="portal-topbar__title">
            {activeSection === 'overview' && '平台运营概览'}
            {activeSection === 'enterprises' && '企业入驻审核与资质管理'}
            {activeSection === 'demands' && '企业需求包初审、下架与代验收'}
            {activeSection === 'points' && '稻米发放与平台账本'}
            {activeSection === 'ccti' && 'CCTI 青年人才与乡创画像看板'}
          </div>
          <div className="portal-topbar__meta">
            <span className="portal-badge portal-badge--approved">管理员</span>
            <span>{(currentUser?.displayName as string) || currentUser?.username}</span>
            <span>{currentUser?.email}</span>
          </div>
        </header>

        <main className="portal-content">
          {error && <div className="brain-alert brain-alert--error" style={{ marginBottom: 16 }}>{error}</div>}
          {notice && <div className="brain-alert brain-alert--info" style={{ marginBottom: 16 }}>{notice}</div>}

          {/* ==================== Overview ==================== */}
          {activeSection === 'overview' && (
            <div data-testid="admin-overview-section">
              <div className="portal-kpi-grid">
                <div className="portal-kpi">
                  <div className="portal-kpi__label">待审企业入驻</div>
                  <div className="portal-kpi__value" data-testid="admin-kpi-pending-ent">{overview?.pendingEnterprises ?? 0}</div>
                  <div className="portal-kpi__sub">已认证：{overview?.approvedEnterprises ?? 0} · 已停用：{overview?.disabledEnterprises ?? 0}</div>
                </div>
                <div className="portal-kpi">
                  <div className="portal-kpi__label">待初审企业需求包</div>
                  <div className="portal-kpi__value" data-testid="admin-kpi-pending-dem">{overview?.pendingDemands ?? 0}</div>
                  <div className="portal-kpi__sub">停用代验收待办：{overview?.fallbackPendingDemands ?? 0}</div>
                </div>
                <div className="portal-kpi">
                  <div className="portal-kpi__label">已上架 / 进行中需求包</div>
                  <div className="portal-kpi__value">{overview?.openDemands ?? 0} / {overview?.activeDemands ?? 0}</div>
                  <div className="portal-kpi__sub">累计完成交付：{overview?.completedDemands ?? 0}</div>
                </div>
                <div className="portal-kpi">
                  <div className="portal-kpi__label">
                    {overview?.ricePool?.configured ? '共壤稻米发奖池剩余预算' : '平台累计发放稻米'}
                  </div>
                  <div className="portal-kpi__value" data-testid="admin-kpi-rice-pool">
                    {overview?.ricePool?.configured
                      ? overview.ricePool.available
                      : (overview?.totalGrantedPoints ?? 0)}
                  </div>
                  <div className="portal-kpi__sub">
                    {overview?.ricePool?.configured
                      ? `单笔上限 ${overview.ricePool.maxPerPayout ?? '不限'} · 已发 ${overview.ricePool.totalDisbursed}（${overview.ricePool.payoutCount} 笔）`
                      : `当前托管冻结总额：${overview?.totalEscrowFrozen ?? 0} 稻米`}
                  </div>
                </div>
              </div>

              <div className="portal-card">
                <div className="portal-card__head">
                  <h2>快捷运营工作流</h2>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                  <button
                    type="button"
                    className="brain-btn"
                    style={{ justifyContent: 'space-between', padding: '14px 16px' }}
                    onClick={() => {
                      setEntFilter('pending');
                      navigate('/admin/enterprises');
                    }}
                  >
                    <span>审核待处理企业入驻 ({overview?.pendingEnterprises ?? 0})</span>
                    <span>→</span>
                  </button>
                  <button
                    type="button"
                    className="brain-btn"
                    style={{ justifyContent: 'space-between', padding: '14px 16px' }}
                    onClick={() => {
                      setDemFilter('pending_review');
                      navigate('/admin/demands');
                    }}
                  >
                    <span>初审待上架需求包 ({overview?.pendingDemands ?? 0})</span>
                    <span>→</span>
                  </button>
                  <button
                    type="button"
                    className="brain-btn"
                    style={{ justifyContent: 'space-between', padding: '14px 16px' }}
                    onClick={() => navigate('/admin/points')}
                  >
                    <span>手动发放企业 / 成员稻米</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== Enterprises Review & Status ==================== */}
          {activeSection === 'enterprises' && (
            <div className="portal-card" data-testid="admin-enterprises-section">
              <div className="brain-filter-bar" style={{ marginBottom: 16 }}>
                <div className="brain-filter-pills">
                  {[
                    { key: 'all', label: '全部企业' },
                    { key: 'pending', label: '待审核' },
                    { key: 'approved', label: '已认证' },
                    { key: 'rejected', label: '已驳回' },
                    { key: 'disabled', label: '已停用' },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      data-testid={`admin-ent-filter-${f.key}`}
                      className={`brain-pill${entFilter === f.key ? ' brain-pill--active' : ''}`}
                      onClick={() => setEntFilter(f.key)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  className="brain-search"
                  placeholder="搜索企业名称、联系人或联系方式..."
                  value={entQuery}
                  onChange={(e) => setEntQuery(e.target.value)}
                />
              </div>

              {loading ? (
                <div className="brain-empty">加载企业列表中...</div>
              ) : enterprises.length === 0 ? (
                <div className="brain-empty">当前筛选下暂无企业记录。</div>
              ) : (
                <div className="portal-list" data-testid="admin-enterprises-list">
                  {enterprises.map((ent) => (
                    <div key={ent.id} className="portal-item" data-testid={`admin-ent-row-${ent.id}`}>
                      <div className="portal-item__top">
                        <div>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                            <span className={`portal-badge portal-badge--${ent.status}`}>
                              {ENTERPRISE_STATUS_LABELS[ent.status]}
                            </span>
                            <span className="brain-tag">{ORG_TYPE_LABELS[ent.orgType]}</span>
                          </div>
                          <div className="portal-item__title">{ent.name}</div>
                        </div>
                        <div style={{ textAlign: 'right', fontSize: 12.5, color: '#53685c' }}>
                          <div>可用 <strong>{ent.wallet?.availableBalance ?? 0}</strong> 稻米</div>
                          <div>冻结 {ent.wallet?.frozenBalance ?? 0} 稻米 · 需求包 {ent.demandCount ?? 0} 条</div>
                        </div>
                      </div>

                      <div className="portal-item__meta">
                        <span>联系人：{ent.contactName}（{ent.contactInfo}）</span>
                        {ent.location && <span>位置：{ent.location}</span>}
                        {ent.user && <span>绑定账号：{ent.user.displayName} (@{ent.user.username})</span>}
                        <span>更新时间：{formatDateTime(ent.updatedAt)}</span>
                      </div>

                      {ent.description && (
                        <p style={{ margin: '0 0 8px', fontSize: 13.5, color: '#42564a' }}>{ent.description}</p>
                      )}
                      {ent.reviewNote && (
                        <div className="brain-alert brain-alert--info" style={{ marginBottom: 8 }}>
                          审核 / 状态备注：{ent.reviewNote}
                        </div>
                      )}

                      <div className="portal-item__actions">
                        {(ent.status === 'pending' || ent.status === 'rejected') && (
                          <>
                            <button
                              type="button"
                              className="brain-btn brain-btn--primary brain-btn--sm"
                              data-testid={`admin-approve-ent-${ent.id}`}
                              onClick={async () => {
                                setError(null);
                                setNotice(null);
                                try {
                                  await adminReviewEnterpriseApi(ent.id, { action: 'approve' });
                                  setNotice(`已通过企业「${ent.name}」的入驻认证。`);
                                  await loadAll();
                                } catch (e) {
                                  setError(extractApiError(e, '审批失败'));
                                }
                              }}
                            >
                              通过认证
                            </button>
                            <button
                              type="button"
                              className="brain-btn brain-btn--danger brain-btn--sm"
                              data-testid={`admin-reject-ent-${ent.id}`}
                              onClick={() => setNoteModal({
                                title: `驳回入驻：${ent.name}`,
                                description: '驳回后企业可在工作台看到具体原因，修改资料后重新提交申请。',
                                placeholder: '请填写需要补充或修改的原因...',
                                submitLabel: '确认驳回',
                                danger: true,
                                required: true,
                                onConfirm: async (note) => {
                                  await adminReviewEnterpriseApi(ent.id, { action: 'reject', note });
                                  setNotice(`已驳回「${ent.name}」的入驻申请。`);
                                  await loadAll();
                                },
                              })}
                            >
                              驳回申请
                            </button>
                          </>
                        )}

                        {ent.status === 'approved' && (
                          <button
                            type="button"
                            className="brain-btn brain-btn--danger brain-btn--sm"
                            data-testid={`admin-disable-ent-${ent.id}`}
                            onClick={() => setNoteModal({
                              title: `停用企业资质：${ent.name}`,
                              description: '停用后将禁止该企业进入工作台发包，并自动下架其所有「待审核」和未认领「开放中」需求包（托管稻米原路退回其钱包）；已被成员认领进行中/待验收的需求包将予以保留。',
                              placeholder: '请输入停用原因（选填）...',
                              submitLabel: '确认停用并自动下架未认领需求',
                              danger: true,
                              required: false,
                              onConfirm: async (note) => {
                                const res = await adminUpdateEnterpriseStatusApi(ent.id, { status: 'disabled', note: note || undefined });
                                setNotice(
                                  `已停用「${ent.name}」：自动下架 ${res.autoUnpublishedCount} 条需求包，原路退还托管稻米 ${res.refundedAmount} 稻米。`,
                                );
                                await loadAll();
                              },
                            })}
                          >
                            停用资质
                          </button>
                        )}

                        {ent.status === 'disabled' && (
                          <button
                            type="button"
                            className="brain-btn brain-btn--primary brain-btn--sm"
                            data-testid={`admin-enable-ent-${ent.id}`}
                            onClick={async () => {
                              setError(null);
                              setNotice(null);
                              try {
                                await adminUpdateEnterpriseStatusApi(ent.id, { status: 'approved', note: '运营恢复企业资质' });
                                setNotice(`已恢复「${ent.name}」的企业认证资质。`);
                                await loadAll();
                              } catch (e) {
                                setError(extractApiError(e, '恢复资质失败'));
                              }
                            }}
                          >
                            恢复企业资质
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== Demands Review, Takedown & Fallback Review ==================== */}
          {activeSection === 'demands' && (
            <div className="portal-card" data-testid="admin-demands-section">
              <div className="brain-filter-bar" style={{ marginBottom: 16 }}>
                <div className="brain-filter-pills">
                  {[
                    { key: 'pending_review', label: '待初审' },
                    { key: 'fallback', label: `停用代验收${(overview?.fallbackPendingDemands || 0) > 0 ? ` (${overview?.fallbackPendingDemands})` : ''}` },
                    { key: 'open', label: '已上架' },
                    { key: 'claimed', label: '进行中' },
                    { key: 'submitted', label: '待验收' },
                    { key: 'completed', label: '已完成' },
                    { key: 'rejected', label: '已退回' },
                    { key: 'all', label: '全部' },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      data-testid={`admin-dem-filter-${f.key}`}
                      className={`brain-pill${demFilter === f.key ? ' brain-pill--active' : ''}`}
                      onClick={() => setDemFilter(f.key)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  className="brain-search"
                  placeholder="搜索需求标题或企业名..."
                  value={demQuery}
                  onChange={(e) => setDemQuery(e.target.value)}
                />
              </div>

              {loading ? (
                <div className="brain-empty">加载需求包列表中...</div>
              ) : demands.length === 0 ? (
                <div className="brain-empty">当前筛选下暂无企业需求包。</div>
              ) : (
                <div className="portal-list" data-testid="admin-demands-list">
                  {demands.map((d) => {
                    const isFallbackEligible = d.status === 'submitted' && d.enterprise.status === 'disabled';
                    return (
                      <div key={d.id} className="portal-item" data-testid={`admin-dem-row-${d.id}`}>
                        <div className="portal-item__top">
                          <div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                              <span className={`portal-badge portal-badge--${d.status}`}>
                                {DEMAND_STATUS_LABELS[d.status]}
                              </span>
                              <span className="brain-tag">{WORK_MODE_LABELS[d.workMode]}</span>
                              <ContractStatusBadge demand={d} compact />
                              <span className={`portal-badge portal-badge--${d.enterprise.status}`}>
                                {d.enterprise.name}（{ENTERPRISE_STATUS_LABELS[d.enterprise.status]}）
                              </span>
                            </div>
                            <div className="portal-item__title">{d.title}</div>
                          </div>
                          <span className="brain-reward-tag">{d.rewardAmount} 稻米</span>
                        </div>

                        <div className="portal-item__meta">
                          <span>验收人：{d.acceptanceLead}（{d.acceptanceContact}）</span>
                          <span>期望截止：{formatShortDate(d.deadline)}</span>
                          <span>托管中：{d.escrowAmount} 稻米</span>
                          {d.claimer && <span>承接人：{d.claimer.displayName || d.claimer.username}</span>}
                        </div>

                        <div style={{ fontSize: 13.5, color: '#3b4e43', marginBottom: 8 }}>
                          <div><strong>背景：</strong>{d.background}</div>
                          <div style={{ marginTop: 4 }}><strong>交付物：</strong>{d.deliverables}</div>
                          {d.providedResources && <div style={{ marginTop: 4 }}><strong>企业提供资源：</strong>{d.providedResources}</div>}
                        </div>

                        {(d.enterpriseContract || d.claimerCooperationContract || d.claimerAgencyContract) && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }} data-testid={`admin-contracts-box-${d.id}`}>
                            {d.enterpriseContract && (
                              <ContractDownloadRow
                                demandId={d.id}
                                slot="enterprise"
                                title="发包企业上传《项目合作服务协议》"
                                subtitle={`企业：${d.enterprise.name}`}
                                attachment={d.enterpriseContract}
                                testId={`admin-download-enterprise-contract-${d.id}`}
                              />
                            )}
                            {d.claimerCooperationContract && (
                              <ContractDownloadRow
                                demandId={d.id}
                                slot="claimer_cooperation"
                                title="双方签署《项目合作服务协议》（承接人回传）"
                                subtitle={d.claimer ? `承接人：${d.claimer.displayName || d.claimer.username}` : undefined}
                                attachment={d.claimerCooperationContract}
                                testId={`admin-download-claimer-cooperation-${d.id}`}
                              />
                            )}
                            {d.claimerAgencyContract && (
                              <ContractDownloadRow
                                demandId={d.id}
                                slot="claimer_agency"
                                title="承接人签署《项目中介服务协议》"
                                subtitle="共享平台 ↔ 承接人"
                                attachment={d.claimerAgencyContract}
                                testId={`admin-download-claimer-agency-${d.id}`}
                              />
                            )}
                          </div>
                        )}

                        {d.proofText && (
                          <div className="brain-alert brain-alert--info" style={{ marginBottom: 8 }}>
                            <strong>成员已提交交付：</strong>{d.proofText}
                            {d.proofLink && (
                              <div style={{ marginTop: 4 }}>
                                链接：<a href={d.proofLink} target="_blank" rel="noreferrer">{d.proofLink}</a>
                              </div>
                            )}
                          </div>
                        )}

                        {d.adminReviewNote && (
                          <div className="brain-alert brain-alert--error" style={{ marginBottom: 8 }}>
                            <strong>历史运营备注：</strong>{d.adminReviewNote}
                          </div>
                        )}

                        <div className="portal-item__actions">
                          {d.status === 'pending_review' && (
                            <>
                              <button
                                type="button"
                                className="brain-btn brain-btn--primary brain-btn--sm"
                                data-testid={`admin-approve-dem-${d.id}`}
                                onClick={async () => {
                                  setError(null);
                                  setNotice(null);
                                  try {
                                    await adminReviewDemandApi(d.id, { action: 'approve' });
                                    setNotice(`需求包「${d.title}」已初审通过并上架至企业需求池！`);
                                    await loadAll();
                                  } catch (e) {
                                    setError(extractApiError(e, '审核上架失败'));
                                  }
                                }}
                              >
                                初审通过并上架
                              </button>
                              <button
                                type="button"
                                className="brain-btn brain-btn--danger brain-btn--sm"
                                data-testid={`admin-reject-dem-${d.id}`}
                                onClick={() => setNoteModal({
                                  title: `初审退回：${d.title}`,
                                  description: `退回后将立即解冻退还企业 ${d.escrowAmount} 稻米，企业可根据修改意见完善后重新提交审核。`,
                                  placeholder: '请写明缺失信息或具体修改建议...',
                                  submitLabel: '确认退回并退还稻米',
                                  danger: true,
                                  required: true,
                                  onConfirm: async (note) => {
                                    await adminReviewDemandApi(d.id, { action: 'reject', note });
                                    setNotice(`已退回「${d.title}」并原路退还托管稻米。`);
                                    await loadAll();
                                  },
                                })}
                              >
                                退回修改并退款
                              </button>
                            </>
                          )}

                          {d.status === 'open' && (
                            <button
                              type="button"
                              className="brain-btn brain-btn--danger brain-btn--sm"
                              data-testid={`admin-takedown-dem-${d.id}`}
                              onClick={() => setNoteModal({
                                title: `下架需求包：${d.title}`,
                                description: `该需求包尚未被成员认领，下架后将退回企业草稿态并解冻退还 ${d.escrowAmount} 稻米。`,
                                placeholder: '请输入下架原因...',
                                submitLabel: '确认下架并退还稻米',
                                danger: true,
                                required: true,
                                onConfirm: async (note) => {
                                  await adminTakedownDemandApi(d.id, note);
                                  setNotice(`已下架「${d.title}」并退回草稿与托管稻米。`);
                                  await loadAll();
                                },
                              })}
                            >
                              下架并退回草稿
                            </button>
                          )}

                          {isFallbackEligible && (
                            <>
                              <button
                                type="button"
                                className="brain-btn brain-btn--primary brain-btn--sm"
                                data-testid={`admin-fallback-approve-${d.id}`}
                                onClick={() => setNoteModal({
                                  title: `平台代验收通过：${d.title}`,
                                  description: `所属企业已停用，确认成果合格后将直接划转托管中的 ${d.escrowAmount} 稻米给承接成员（${d.claimer?.displayName || d.claimer?.username}）。`,
                                  placeholder: '验收评语（选填）...',
                                  submitLabel: `确认代验收并结算 ${d.escrowAmount} 稻米`,
                                  danger: false,
                                  required: false,
                                  onConfirm: async (note) => {
                                    await adminFallbackReviewDemandApi(d.id, {
                                      action: 'approve',
                                      reviewNote: note || undefined,
                                    });
                                    setNotice(`已完成「${d.title}」平台代验收，托管稻米已结算至成员账户！`);
                                    await loadAll();
                                  },
                                })}
                              >
                                平台代验收通过（结算 {d.escrowAmount} 稻米）
                              </button>
                              <button
                                type="button"
                                className="brain-btn brain-btn--sm"
                                data-testid={`admin-fallback-reject-${d.id}`}
                                onClick={() => setNoteModal({
                                  title: `平台代审退回修改：${d.title}`,
                                  description: '退回后需求包将回到承接人进行中状态，等待成员补充交付成果。',
                                  placeholder: '请填写需要补充修改的内容...',
                                  submitLabel: '确认退回修改',
                                  danger: true,
                                  required: true,
                                  onConfirm: async (note) => {
                                    await adminFallbackReviewDemandApi(d.id, {
                                      action: 'reject_resubmit',
                                      reviewNote: note,
                                    });
                                    setNotice(`已将「${d.title}」退回成员修改。`);
                                    await loadAll();
                                  },
                                })}
                              >
                                平台代审退回修改
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==================== Points Grant & Platform Ledger ==================== */}
          {activeSection === 'points' && (
            <div data-testid="admin-points-section">
              {overview?.ricePool?.configured && (
                <div
                  className="portal-card"
                  data-testid="admin-rice-pool-card"
                  style={{ background: '#f5fbf7', borderColor: '#b7dcc4' }}
                >
                  <div className="portal-card__head">
                    <div>
                      <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.08em', color: '#276749' }}>
                        RICE PAYOUT APP WALLET · 独立预算发奖池
                      </div>
                      <h2 style={{ margin: '4px 0 0' }}>{overview.ricePool.appName || '共壤任务发奖池'}</h2>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className={`portal-badge ${overview.ricePool.active ? 'portal-badge--approved' : 'portal-badge--disabled'}`}>
                        {overview.ricePool.active ? '实时发奖开启中' : '发奖已暂停'}
                      </span>
                      {overview.ricePool.semiDetailUrl && (
                        <a
                          href={overview.ricePool.semiDetailUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="brain-btn brain-btn--sm"
                          style={{ textDecoration: 'none' }}
                        >
                          打开 Semi 稻米钱包 →
                        </a>
                      )}
                    </div>
                  </div>
                  {overview.ricePool.error ? (
                    <div className="brain-alert brain-alert--error">{overview.ricePool.error}</div>
                  ) : (
                    <div className="portal-kpi-grid" style={{ marginBottom: 0 }}>
                      <div className="portal-kpi">
                        <div className="portal-kpi__label">发奖池剩余可用预算</div>
                        <div className="portal-kpi__value" data-testid="admin-pool-available">
                          {overview.ricePool.available}
                        </div>
                        <div className="portal-kpi__sub">单位：{overview.ricePool.pointName}（{overview.ricePool.pointCode}）</div>
                      </div>
                      <div className="portal-kpi">
                        <div className="portal-kpi__label">单笔发奖上限</div>
                        <div className="portal-kpi__value">{overview.ricePool.maxPerPayout ?? '不限'}</div>
                        <div className="portal-kpi__sub">超限将自动拦截防误发</div>
                      </div>
                      <div className="portal-kpi">
                        <div className="portal-kpi__label">发奖池累计实发</div>
                        <div className="portal-kpi__value">{overview.ricePool.totalDisbursed}</div>
                        <div className="portal-kpi__sub">累计成功发奖 {overview.ricePool.payoutCount} 笔</div>
                      </div>
                      <div className="portal-kpi">
                        <div className="portal-kpi__label">预算来源模式</div>
                        <div className="portal-kpi__value" style={{ fontSize: 18, marginTop: 8 }}>独立发奖池直发</div>
                        <div className="portal-kpi__sub">任务/需求验收通过即实时出账</div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <form className="portal-card" data-testid="admin-grant-panel" onSubmit={handleGrantSubmit}>
                <div className="portal-card__head">
                  <h2>
                    {overview?.ricePool?.configured
                      ? '管理员真稻米直发（从共壤任务发奖池实时出账）'
                      : '手动发放稻米积分（原前台功能已迁入运营后台）'}
                  </h2>
                  <span style={{ fontSize: 12.5, color: '#53685c' }}>
                    {overview?.ricePool?.configured
                      ? '已绑定 Rice/Semi 的成员实时到账，未绑定成员自动记为待领取'
                      : '记为 admin_grant 流水，实时到账'}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 0.8fr 1.2fr auto', gap: 10, alignItems: 'end' }}>
                  <div className="brain-form-field" style={{ marginBottom: 0 }}>
                    <label htmlFor="ops-grant-user">目标用户 / 企业账号</label>
                    <select
                      id="ops-grant-user"
                      data-testid="admin-grant-user-select"
                      value={grantUserId}
                      onChange={(e) => setGrantUserId(e.target.value)}
                    >
                      {adminUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.displayName} (@{u.username}) · {u.email}{' '}
                          {overview?.ricePool?.configured
                            ? u.riceBinding?.riceHandle
                              ? `[已绑 Rice: @${u.riceBinding.riceHandle}]`
                              : u.riceBinding?.semiSub
                                ? '[已绑 Semi]'
                                : '[未绑 Rice，将记为待领取]'
                            : `[可用 ${u.availableBalance} / 冻结 ${u.frozenBalance}]`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="brain-form-field" style={{ marginBottom: 0 }}>
                    <label htmlFor="ops-grant-amount">发放数量</label>
                    <input
                      id="ops-grant-amount"
                      data-testid="admin-grant-amount-input"
                      type="number"
                      min={1}
                      step={1}
                      value={grantAmount}
                      onChange={(e) => setGrantAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div className="brain-form-field" style={{ marginBottom: 0 }}>
                    <label htmlFor="ops-grant-note">备注说明</label>
                    <input
                      id="ops-grant-note"
                      data-testid="admin-grant-note-input"
                      value={grantNote}
                      onChange={(e) => setGrantNote(e.target.value)}
                      placeholder="发放原因"
                    />
                  </div>
                  <button
                    type="submit"
                    className="brain-btn brain-btn--primary"
                    disabled={grantBusy}
                    data-testid="admin-grant-submit-btn"
                  >
                    {grantBusy ? '发放中...' : '确认发放'}
                  </button>
                </div>
              </form>

              <div className="portal-card">
                <div className="portal-card__head">
                  <h2>平台最近稻米账本流水</h2>
                </div>
                {loading ? (
                  <div className="brain-empty">加载流水中...</div>
                ) : platformLedger.length === 0 ? (
                  <div className="brain-empty">暂无平台稻米流水。</div>
                ) : (
                  <table className="brain-table" data-testid="admin-platform-ledger-table">
                    <thead>
                      <tr>
                        <th>时间</th>
                        <th>账户</th>
                        <th>类型</th>
                        <th>变动</th>
                        <th>关联事项 / 备注</th>
                        <th>渠道 / Rice 交易号</th>
                      </tr>
                    </thead>
                    <tbody>
                      {platformLedger.map((row) => (
                        <tr key={row.id}>
                          <td>{formatDateTime(row.createdAt)}</td>
                          <td>{row.user ? `${row.user.displayName} (@${row.user.username})` : row.userId}</td>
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
                            ) : (
                              '站内账本'
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeSection === 'ccti' && <AdminCctiDashboard />}
        </main>
      </div>

      <NoteActionModal state={noteModal} onClose={() => setNoteModal(null)} />
    </div>
  );
};

/* ==================== Admin Guard & Router ==================== */

const AdminPortalGuard: React.FC = () => {
  const { isAuthenticated, currentUser, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return <div className="portal-auth-page"><div className="portal-auth-card">正在校验管理员权限...</div></div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  if (currentUser?.role !== 'admin') {
    return (
      <div className="portal-auth-page" data-testid="admin-forbidden-gate">
        <div className="portal-auth-card">
          <div className="brain-eyebrow">ACCESS DENIED · 权限校验</div>
          <h1>仅平台管理员可访问</h1>
          <p className="portal-subtitle">
            当前登录账号 <strong>{currentUser?.email}</strong> 不具备运营后台管理权限。
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="brain-btn brain-btn--primary"
              onClick={() => {
                logout();
                navigate('/admin/login', { replace: true });
              }}
            >
              切换管理员账号
            </button>
            <button type="button" className="brain-btn" onClick={() => navigate('/v2/home')}>
              返回社区前台
            </button>
          </div>
        </div>
      </div>
    );
  }
  return <AdminOpsShell />;
};

const AdminApp: React.FC = () => {
  useEffect(() => {
    document.body.classList.add('v2-canvas');
    return () => {
      document.body.classList.remove('v2-canvas');
    };
  }, []);

  return (
    <Routes>
      <Route path="login" element={<AdminLoginPage />} />
      <Route path="*" element={<AdminPortalGuard />} />
    </Routes>
  );
};

export default AdminApp;
