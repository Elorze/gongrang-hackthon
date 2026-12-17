import React from 'react';
import { useTranslation } from 'react-i18next';
import { useInRouterContext, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { POINTS_UPDATED_EVENT, WalletSnapshot, fetchMyPoints } from '../community/bountyApi';
import SymsoilLogo from './SymsoilLogo';
import { useDemoGuest } from '../hooks/useDemoGuest';
import '../community/brain-shell.css';

const PAUSE_KEY = 'gongrang.background.paused';
const readPaused = () => { try { return localStorage.getItem(PAUSE_KEY) === '1'; } catch { return false; } };

interface TopNavEntry {
  key: 'home' | 'map' | 'brain' | 'members' | 'issues' | 'tasks' | 'demands' | 'legal' | 'me';
  label: string;
  path: string;
}

const TOP_NAV_ITEMS: TopNavEntry[] = [
  { key: 'home', label: '首页', path: '/v2/home' },
  { key: 'map', label: '资源地图', path: '/v2/map' },
  { key: 'brain', label: '社区智脑', path: '/v2' },
  { key: 'members', label: '成员图', path: '/v2/members' },
  { key: 'issues', label: '公共议事', path: '/v2/issues' },
  { key: 'tasks', label: '互助承诺池', path: '/v2/tasks' },
  { key: 'demands', label: '企业需求池', path: '/v2/demands' },
  { key: 'legal', label: '法律工具包', path: '/v2/legal' },
  { key: 'me', label: '我的', path: '/v2/me' },
];

const BrainTopBar: React.FC<{ paused: boolean; onTogglePaused: () => void; zh: boolean }> = ({
  paused,
  onTogglePaused,
  zh,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const authCtx = React.useContext(AuthContext);
  const currentUser = authCtx?.currentUser || null;
  const isGuest = useDemoGuest();
  const logout = authCtx?.logout;
  const [availableBalance, setAvailableBalance] = React.useState<number | null>(null);

  const handleLogout = () => {
    logout?.();
    navigate('/v2/login', { replace: true });
  };

  const loadBalance = React.useCallback(async () => {
    if (!authCtx?.isAuthenticated) return;
    try {
      const data = await fetchMyPoints(1);
      setAvailableBalance(data.wallet.availableBalance);
    } catch {
      // Keep previous value if transient fetch fails.
    }
  }, [authCtx?.isAuthenticated]);

  React.useEffect(() => {
    void loadBalance();
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<WalletSnapshot | undefined>).detail;
      if (detail && typeof detail.availableBalance === 'number') {
        setAvailableBalance(detail.availableBalance);
      } else {
        void loadBalance();
      }
    };
    window.addEventListener(POINTS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, handler);
  }, [loadBalance]);

  const isNavActive = (item: TopNavEntry): boolean => {
    const p = location.pathname;
    if (item.key === 'home') return p === '/v2/home' || p.startsWith('/v2/home/');
    if (item.key === 'map') return p === '/v2/map' || p.startsWith('/v2/map/');
    if (item.key === 'members') return p === '/v2/members' || p.startsWith('/v2/members/');
    if (item.key === 'issues') return p === '/v2/issues' || p.startsWith('/v2/issues/');
    if (item.key === 'tasks') return p === '/v2/tasks' || p.startsWith('/v2/tasks/');
    if (item.key === 'demands') return p === '/v2/demands' || p.startsWith('/v2/demands/');
    if (item.key === 'legal') return p === '/v2/legal' || p.startsWith('/v2/legal/');
    if (item.key === 'me') return p === '/v2/me' || p.startsWith('/v2/me/');
    return p.startsWith('/v2')
      && !p.startsWith('/v2/home')
      && !p.startsWith('/v2/map')
      && !p.startsWith('/v2/members')
      && !p.startsWith('/v2/issues')
      && !p.startsWith('/v2/tasks')
      && !p.startsWith('/v2/demands')
      && !p.startsWith('/v2/legal')
      && !p.startsWith('/v2/me');
  };

  return (
    <header className="brain-topbar" data-testid="brain-topbar">
      <button
        type="button"
        className="brain-topbar__brand"
        aria-label="共壤 SYMSOIL"
        onClick={() => navigate('/v2/home')}
      >
        <SymsoilLogo variant="lockup" tone="green" height={30} />
      </button>

      <nav className="brain-topbar__nav" aria-label="主导航">
        {TOP_NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            data-testid={`topbar-nav-${item.key}`}
            className={`brain-topbar__nav-btn${isNavActive(item) ? ' brain-topbar__nav-btn--active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="brain-topbar__right">
        {isGuest && (
          <span className="brain-role-chip brain-role-chip--guest" data-testid="topbar-guest-badge">游客只读</span>
        )}
        {currentUser?.role === 'admin' && !isGuest && (
          <span className="brain-role-chip" data-testid="topbar-admin-badge">管理员</span>
        )}
        <button
          type="button"
          className="brain-balance-pill"
          data-testid="topbar-balance-pill"
          onClick={() => navigate('/v2/me')}
          title="查看我的稻米余额与流水"
        >
          <span className="brain-balance-pill__dot" aria-hidden="true" />
          <span>{availableBalance === null ? '—' : availableBalance} 稻米</span>
        </button>
        {currentUser && (
          <span className="brain-topbar__user" title={isGuest ? '路演游客（只读浏览）' : currentUser.email}>
            {isGuest ? '游客' : ((currentUser.displayName as string) || currentUser.username)}
          </span>
        )}
        {logout && (
          <button
            type="button"
            className="brain-topbar__logout"
            data-testid="topbar-logout"
            onClick={handleLogout}
            title={isGuest ? '退出游客演示并返回登录页' : '退出当前账号并返回登录页'}
          >
            退出登录
          </button>
        )}
        <button type="button" className="v2-background-control" onClick={onTogglePaused}>
          {zh ? (paused ? '播放背景' : '暂停背景') : (paused ? 'Play background' : 'Pause background')}
        </button>
      </div>
    </header>
  );
};

export const WorkspaceShell: React.FC<{ children: React.ReactNode; banner?: React.ReactNode }> = ({ children, banner }) => {
  const { i18n } = useTranslation();
  const zh = i18n.resolvedLanguage === 'zh-CN';
  const inRouter = useInRouterContext();
  const isGuest = useDemoGuest();
  const shell = React.useRef<HTMLDivElement>(null);
  const [paused, setPaused] = React.useState(readPaused);
  React.useEffect(() => {
    const sync = () => shell.current?.style.setProperty('--mycelium-play', paused || document.hidden ? 'paused' : 'running');
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [paused]);
  const toggle = () => {
    setPaused(value => {
      try { localStorage.setItem(PAUSE_KEY, value ? '0' : '1'); } catch { /* Private storage does not disable the control. */ }
      return !value;
    });
  };
  return (
    <div className="v2-authenticated-shell" ref={shell}>
      <div className="v2-workspace-top">
        {banner}
        {isGuest && (
          <div className="brain-guest-banner" data-testid="guest-readonly-banner" role="status">
            <span>路演游客模式：可浏览全部页面；认领任务、发布与提交需正式登录。</span>
            <a className="brain-guest-banner__link" href="/v2/login">去登录</a>
          </div>
        )}
        {inRouter ? (
          <BrainTopBar paused={paused} onTogglePaused={toggle} zh={zh} />
        ) : (
          <div className="v2-workspace-tools">
            <span>共壤 <span className="v2-workspace-tools__note">· {zh ? '交流空间' : 'Community workspace'}</span></span>
            <button type="button" className="v2-background-control" onClick={toggle}>
              {zh ? (paused ? '播放背景' : '暂停背景') : (paused ? 'Play background' : 'Pause background')}
            </button>
          </div>
        )}
      </div>
      <div className="v2-authenticated-shell__content">{children}</div>
    </div>
  );
};
