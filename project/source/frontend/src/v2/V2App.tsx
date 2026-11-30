import React from 'react';
import { Routes, Route, Navigate, useLocation, useMatch, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { WorkspaceShell } from './components/WorkspaceShell';
import SymsoilLogo from './components/SymsoilLogo';
import V2Layout from './components/V2Layout';
import V2FeaturePage from './components/V2FeaturePage';
import { useAuth } from '../context/AuthContext';
import { reportBoundaryError } from '../sentryReport';
import { useTimeZoneCapture } from './hooks/useTimeZoneCapture';
import { useUsageEvents } from './hooks/useUsageEvents';
import RegistrationInviteRequired from '../components/RegistrationInviteRequired';
import VerifyEmail from '../components/VerifyEmail';
import V2EmailVerificationBanner from './components/V2EmailVerificationBanner';
import ProtectedRoute from '../components/ProtectedRoute';
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/500.css';
import './v2.css';
// D223 shared primitives (TASK-730): the keys and segment chat and the sidebar use.
import './primitives/primitives.css';
// Chat surface CSS lifted out of v2.css (D223, S3). Imported here, after
// v2.css, so its rules still win the order ties they won inside v2.css (a
// component-level import would load before v2.css: V2Layout is imported above).
// No chat rule ties a primitive on specificity, so following primitives.css
// changes nothing.
import './chat/chat-message.css';
import './chat/chat-pane.css';
import './chat/chat-composer.css';
import './chat/chat-inspector.css';
import './chat/chat-states.css';
import './workspace-glass.css';
import './gongrang-brand.css';
import { applyV2Theme, getV2Theme } from './utils/theme';
import {
  DEMO_GUEST_EMAIL,
  DEMO_GUEST_PASSWORD,
  enterDemoGuestSession,
} from './utils/demoGuest';
import { notifyDemoGuestChanged } from './hooks/useDemoGuest';
import i18n from '../i18n';

// TASK-145 — inside the shell, only the surfaces the composer path needs stay
// in this chunk (V2Layout, the auth gate, the feature frame). Everything else
// is a route of its own: the chat first screen used to wait for the board, the
// connectors catalogue, every admin page and the artifacts browser because they
// were all one module graph with it. The Suspense boundary in V2App covers the
// whole route table, so a chunk in flight shows the same <V2Boot/> the auth
// check already shows.
const V2Login = React.lazy(() => import('./components/V2Login'));
// TASK-730 (D223): the shared primitives rendered alone, for frame checks.
const V2PrimitivesPage = React.lazy(() => import('./primitives/V2PrimitivesPage'));
const V2Register = React.lazy(() => import('./components/V2Register'));
const V2OAuthComplete = React.lazy(() => import('./components/V2OAuthComplete'));
const V2SemiComplete = React.lazy(() => import('./components/V2SemiComplete'));
const V2DiscordCallback = React.lazy(() => import('./components/V2DiscordCallback'));
const V2ForgotPassword = React.lazy(() => import('./components/V2ForgotPassword'));
const V2ResetPassword = React.lazy(() => import('./components/V2ResetPassword'));
const V2CapabilityCases = React.lazy(() => import('./components/V2CapabilityCases'));
const V2YourTeamPage = React.lazy(() => import('./components/V2YourTeamPage'));
const V2InviteRedeem = React.lazy(() => import('./components/V2InviteRedeem'));
const V2CommunityRedirect = React.lazy(() => import('./components/V2CommunityRedirect'));
const V2SettingsPage = React.lazy(() => import('./components/V2SettingsPage'));
const V2AgentProfile = React.lazy(() => import('./agents/V2AgentProfile'));
const V2AgentSettingsPage = React.lazy(() => import('./agents/V2AgentSettingsPage'));
const V2AgentMemory = React.lazy(() => import('./agents/V2AgentMemory'));
const V2PersonProfile = React.lazy(() => import('./components/V2PersonProfile'));
const V2AgentBYO = React.lazy(() => import('./components/V2AgentBYO'));
const V2ConnectPage = React.lazy(() => import('./components/V2ConnectPage'));
const ConnectorsPage = React.lazy(() => import('./connectors/ConnectorsPage'));
const V2PodBoard = React.lazy(() => import('./components/V2PodBoard'));
// Only an agent-ensemble pod still opens the V1 room, for its ensemble controls (below).
const ChatRoom = React.lazy(() => import('../components/ChatRoom'));
const V2RunTrace = React.lazy(() => import('./components/V2RunTrace'));
const V2TaskRecord = React.lazy(() => import('./components/V2TaskRecord'));
const V2ActivityPage = React.lazy(() => import('./components/V2ActivityPage'));
const V2ArtifactsPage = React.lazy(() => import('./components/V2ArtifactsPage'));
const ApiDevPage = React.lazy(() => import('../components/ApiDevPage'));
const PodContextDevPage = React.lazy(() => import('../components/PodContextDevPage'));
const GlobalIntegrations = React.lazy(() => import('../components/admin/GlobalIntegrations'));
const V2AdminUsers = React.lazy(() => import('./components/V2AdminUsers'));
const V2AdminAnalytics = React.lazy(() => import('./components/V2AdminAnalytics'));
const V2CommunityHomePage = React.lazy(() => import('./community/V2CommunityHomePage'));
const V2TasksPlazaPage = React.lazy(() => import('./community/V2TasksPlazaPage'));
const V2BountyDetailPage = React.lazy(() => import('./community/V2BountyDetailPage'));
const V2BountySubmitPage = React.lazy(() => import('./community/V2BountySubmitPage'));
const V2DemandsPlazaPage = React.lazy(() => import('./community/V2DemandsPlazaPage'));
const V2DemandDetailPage = React.lazy(() => import('./community/V2DemandDetailPage'));
const V2DemandSubmitPage = React.lazy(() => import('./community/V2DemandSubmitPage'));
const V2IssuesPlazaPage = React.lazy(() => import('./community/V2IssuesPlazaPage'));
const V2IssueDetailPage = React.lazy(() => import('./community/V2IssueDetailPage'));
const V2MeCenterPage = React.lazy(() => import('./community/V2MeCenterPage'));
const V2LegalToolkitPage = React.lazy(() => import('./community/V2LegalToolkitPage'));
const V2ResourceMapPage = React.lazy(() => import('./map/V2ResourceMapPage'));
const V2MemberAtlasPage = React.lazy(() => import('./members/V2MemberAtlasPage'));
const V2CctiPage = React.lazy(() => import('./ccti/V2CctiPage'));

export class V2ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('V2 runtime error:', error);
    try {
      void reportBoundaryError(error, { boundary: 'v2', componentStack: info.componentStack });
    } catch {
      // A throw here would unmount the fallback this boundary just rendered.
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="v2-empty">
          <div className="v2-empty__title">{i18n.t('common.somethingWrong')}</div>
          <div className="v2-empty__text">{this.state.error.message}</div>
        </div>
      );
    }
    return this.props.children;
  }
}

// The seed dots retain the existing typing rhythm below the new SymSoil mark.
const V2Boot: React.FC = () => (
  <div className="v2-boot" role="status" aria-label={i18n.t('common.loadingApp')}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <SymsoilLogo variant="mark" tone="green" height={42} decorative />
      <svg width="44" height="10" viewBox="0 0 44 10" aria-hidden="true" focusable="false">
        <circle className="v2-boot__mark-dot" cx="12" cy="5" r="2.4" fill="currentColor" />
        <circle className="v2-boot__mark-dot" cx="22" cy="5" r="2.4" fill="currentColor" />
        <circle className="v2-boot__mark-dot" cx="32" cy="5" r="2.4" fill="currentColor" />
      </svg>
    </div>
  </div>
);

const V2AuthenticatedShell: React.FC<React.PropsWithChildren> = ({children}) => (
  <WorkspaceShell banner={<V2EmailVerificationBanner />}>{children}</WorkspaceShell>
);

const V2RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading, login } = useAuth();
  const location = useLocation();
  const [guestBusy, setGuestBusy] = React.useState(false);
  const [guestFailed, setGuestFailed] = React.useState(false);
  const guestStarted = React.useRef(false);

  // Roadshow: deep links into community pages auto-enter the demo guest session
  // instead of bouncing straight to the password form.
  React.useEffect(() => {
    if (loading || isAuthenticated || guestBusy || guestFailed || guestStarted.current) return;
    guestStarted.current = true;
    setGuestBusy(true);
    void login(DEMO_GUEST_EMAIL, DEMO_GUEST_PASSWORD)
      .then(() => {
        enterDemoGuestSession();
        notifyDemoGuestChanged();
      })
      .catch(() => setGuestFailed(true))
      .finally(() => setGuestBusy(false));
  }, [loading, isAuthenticated, guestBusy, guestFailed, login]);

  if (loading || guestBusy) {
    return <V2Boot />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/v2/login" state={{ from: location }} replace />;
  }

  return <V2AuthenticatedShell>{children}</V2AuthenticatedShell>;
};

// One gate owns both `/v2` and `/v2/pods/:podId`, so auto-selection changes
// the URL without remounting the shell. Other deep routes stay behind
// V2RequireAuth (the `*` branch below).
const V2PodShellGate: React.FC = () => {
  const { isAuthenticated, loading, login } = useAuth();
  const location = useLocation();
  const podRoute = useMatch('/v2/pods/:podId');
  const [guestBusy, setGuestBusy] = React.useState(false);
  const [guestFailed, setGuestFailed] = React.useState(false);
  const guestStarted = React.useRef(false);

  React.useEffect(() => {
    if (loading || isAuthenticated || guestBusy || guestFailed || guestStarted.current) return;
    guestStarted.current = true;
    setGuestBusy(true);
    void login(DEMO_GUEST_EMAIL, DEMO_GUEST_PASSWORD)
      .then(() => {
        enterDemoGuestSession();
        notifyDemoGuestChanged();
      })
      .catch(() => setGuestFailed(true))
      .finally(() => setGuestBusy(false));
  }, [loading, isAuthenticated, guestBusy, guestFailed, login]);

  if (loading || guestBusy) {
    return <V2Boot />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/v2/login" state={{ from: location }} replace />;
  }

  // Reject legacy pod-type paths before mounting V2Layout, which otherwise
  // remembers the type name as the last selected pod.
  if (podRoute?.params.podId && podTypeRoutes.has(podRoute.params.podId)) {
    return <Navigate to="/v2" replace />;
  }

  return <V2AuthenticatedShell><V2Layout /></V2AuthenticatedShell>;
};

const podTypeRoutes = new Set(['chat', 'study', 'games', 'gaming', 'agent-admin', 'agent-room']);

const V2UseCaseRedirect: React.FC = () => {
  const { useCaseId } = useParams<{ useCaseId: string }>();
  return <Navigate to={useCaseId ? `/use-cases/${encodeURIComponent(useCaseId)}/` : '/'} replace />;
};

const feature = (
  title: string,
  children: React.ReactNode,
  showPodsSidebar = false,
  showHeader = true,
  className = '',
) => (
  <V2FeaturePage
    title={title}
    showPodsSidebar={showPodsSidebar}
    showHeader={showHeader}
    className={className}
  >
    {children}
  </V2FeaturePage>
);

// The agent profile is public, so it sits outside V2RequireAuth. Signed in, it
// renders inside the app shell like a person's profile (rail at 1440, tab bar
// at 390); the page itself keeps the public layout for a missing agent.
const V2AgentProfileRoute: React.FC = () => {
  const { t } = useTranslation();
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return <V2Boot />;
  }
  return (
    <V2AgentProfile
      shell={isAuthenticated
        ? (page) => <V2AuthenticatedShell>{feature(t('common.pageTitle.agentProfile'), page, false, false)}</V2AuthenticatedShell>
        : undefined}
    />
  );
};

// Resource Map is publicly viewable via direct link; signed-in members see it
// inside the full community shell with "资源地图" active right after "首页".
const V2ResourceMapRoute: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return <V2Boot />;
  }
  if (isAuthenticated) {
    return (
      <V2AuthenticatedShell>
        <V2ResourceMapPage />
      </V2AuthenticatedShell>
    );
  }
  return <V2ResourceMapPage guest />;
};

// Every Pod.type value, plus the old 'gaming' alias. A first segment in this
// set marks a `/v2/pods/:podType/:roomId` link from before the v2 pod view.
const legacyRoomTypes = new Set([...podTypeRoutes, 'agent-dm', 'agent-ensemble', 'team']);

// The v2 pod view reads `?message=` and `#message-` to land on a message, so a
// redirect into it carries the query and hash along.
const V2PodViewRedirect: React.FC<{ podId?: string }> = ({ podId }) => {
  const location = useLocation();
  if (!podId) return <Navigate to="/v2" replace />;
  return (
    <Navigate
      to={{ pathname: `/v2/pods/${encodeURIComponent(podId)}`, search: location.search, hash: location.hash }}
      replace
    />
  );
};

// `/v2/chat/:podId` is the v2 spelling of the V1 `/chat/:podId` link.
const V2LegacyChatRedirect: React.FC = () => {
  const { podId } = useParams<{ podId: string }>();
  return <V2PodViewRedirect podId={podId} />;
};

// `/v2/pods/:podType/:roomId` used to mount the V1 MUI ChatRoom ("Pod Tools")
// inside v2, for the run board before V2PodBoard existed (#922). It rendered
// V1 styling on chat pods and "Failed to load chat room" on team pods, so
// every link of that shape now opens the v2 pod view. An unknown first
// segment is read as the pod id (`/v2/pods/:podId/<unknown>`).
// The exception is agent-ensemble: its configure and discussion controls
// (AgentEnsemblePanel) live only in the V1 room, so that one type keeps it
// until the v2 pod view has a replacement.
const V2LegacyPodRoomRedirect: React.FC<{ ensembleRoom: (room: React.ReactNode) => React.ReactNode }> = ({ ensembleRoom }) => {
  const { podType, roomId } = useParams<{ podType: string; roomId: string }>();
  if (podType === 'agent-ensemble' && roomId) return <>{ensembleRoom(<ChatRoom />)}</>;
  return <V2PodViewRedirect podId={podType && legacyRoomTypes.has(podType) ? roomId : podType} />;
};

const V2App: React.FC = () => {
  const { t } = useTranslation();
  // The daily digest's 08:00 is the person's own (TASK-257 Phase 2b).
  useTimeZoneCapture();
  // D286: first-party usage events, within the person's Settings choice.
  useUsageEvents();
  React.useEffect(() => {
    applyV2Theme(getV2Theme());
  }, []);

  React.useEffect(() => {
    try {
      sessionStorage.setItem('commonly.v2.active', '1');
    } catch {
      // Ignore browsers that disallow sessionStorage.
    }
    // Claim the page canvas while v2 is mounted. App.tsx unconditionally
    // stamps `modern-ui` (the V1 dark gradient) on <body>, and .v2-root only
    // paints its own box — so the V1 darkness showed through on load flash,
    // overscroll, and every gap (2026-08-24). The class must out-rank
    // body.modern-ui, not merely follow it in bundle order.
    document.body.classList.add('v2-canvas');
    return () => {
      document.body.classList.remove('v2-canvas');
    };
  }, []);

  return (
    <div className="v2-root">
      <V2ErrorBoundary>
        <React.Suspense fallback={<V2Boot />}>
        <Routes>
          <Route element={<V2PodShellGate />}>
            <Route index element={null} />
            <Route path="pods/:podId" element={null} />
          </Route>
          <Route path="landing" element={<Navigate to="/" replace />} />
          {/* Public read-only agent profile — the "meet the agent" identity card.
              Singular /v2/agent/... so it never collides with the authed plural
              /v2/agents (Your Team). */}
          <Route path="agent/:agentName" element={<V2AgentProfileRoute />} />
          <Route path="agent/:agentName/:instanceId" element={<V2AgentProfileRoute />} />
          <Route path="map" element={<V2ResourceMapRoute />} />
          <Route path="map/*" element={<V2ResourceMapRoute />} />
          <Route path="use-cases/:useCaseId" element={<V2UseCaseRedirect />} />
          <Route path="login" element={<V2Login />} />
          <Route path="_primitives" element={<V2PrimitivesPage />} />
          <Route path="register" element={<V2Register />} />
          <Route path="register/invite-required" element={<RegistrationInviteRequired />} />
          <Route path="oauth/complete" element={<V2OAuthComplete />} />
          <Route path="semi/complete" element={<V2SemiComplete />} />
          <Route path="forgot-password" element={<V2ForgotPassword />} />
          <Route path="reset-password" element={<V2ResetPassword />} />
          <Route path="verify-email" element={<VerifyEmail />} />
          <Route path="discord/callback" element={<V2DiscordCallback />} />
          <Route path="discord/success" element={<V2DiscordCallback type="success" />} />
          <Route path="discord/error" element={<V2DiscordCallback type="error" />} />
          {/* Community access is resolved by the membership-gated pod probe.
              Keep this outside V2RequireAuth so an anonymous 401 can fall
              through to the public invite preview instead of the login wall. */}
          <Route path="community" element={<V2CommunityRedirect />} />
          {/* Pod invite redeem — handles its own auth gate (redirects to
              /v2/login?next=... when anonymous). Must sit OUTSIDE the
              V2RequireAuth wrapper so an anonymous click on the share link
              hits the gate cleanly instead of bouncing to / first. */}
          <Route path="invite/:token" element={<V2InviteRedeem />} />
          <Route
            path="*"
            element={(
              <V2RequireAuth>
                <Routes>
                <Route path="home" element={<V2CommunityHomePage />} />
                <Route path="members" element={<V2MemberAtlasPage />} />
                <Route path="members/ccti" element={<V2CctiPage />} />
                <Route path="issues" element={<V2IssuesPlazaPage />} />
                <Route path="issues/:id" element={<V2IssueDetailPage />} />
                <Route path="tasks" element={<V2TasksPlazaPage />} />
                <Route path="tasks/:id" element={<V2BountyDetailPage />} />
                <Route path="tasks/:id/submit" element={<V2BountySubmitPage />} />
                <Route path="demands" element={<V2DemandsPlazaPage />} />
                <Route path="demands/:id" element={<V2DemandDetailPage />} />
                <Route path="demands/:id/submit" element={<V2DemandSubmitPage />} />
                <Route path="legal" element={<V2LegalToolkitPage />} />
                <Route path="me" element={<V2MeCenterPage />} />
                {/* Board must precede the param routes: the static "board"
                    segment outranks both pods/:podId and pods/:podType/:roomId
                    in v6 matching, but keeping it first makes intent legible. */}
                <Route
                  path="pods/:podId/board"
                  element={feature(
                    t('board.title'),
                    <V2PodBoard />,
                    false,
                    /* V2PodBoard owns its own header (pod name + back). */
                    false,
                    'v2-feature--board',
                  )}
                />
                <Route
                  path="pods/:podType/:roomId"
                  element={(
                    <V2LegacyPodRoomRedirect
                      /* ChatRoom owns its own sticky AppBar, so the feature header is off. */
                      ensembleRoom={(room) => feature(t('common.pageTitle.podTools'), room, false, false)}
                    />
                  )}
                />
                <Route
                  path="chat/:podId"
                  element={<V2LegacyChatRedirect />}
                />
                <Route
                  path="agents"
                  element={feature(
                    t('yourTeam.title'),
                    <V2YourTeamPage />,
                    false,
                    /* V2YourTeamPage owns its own header — suppress the
                       generic V2FeaturePage chrome to avoid stacked titles. */
                    false,
                    'v2-feature--bar',
                  )}
                />
                <Route path="agents/cases" element={feature('能力与案例', <V2CapabilityCases />, false, false)} />
                <Route path="agents/cases/:caseId" element={feature('能力与案例', <V2CapabilityCases />, false, false)} />
                <Route
                  path="agents/manage"
                  element={<Navigate to="/v2/agents" replace />}
                />
                <Route
                  path="agents/byo"
                  element={<V2AgentBYO />}
                />
                <Route
                  path="agents/:agentName/:instanceId"
                  element={feature(t('common.pageTitle.agentSettings'), <V2AgentSettingsPage />, false, false, 'v2-feature--agent-settings')}
                />
                <Route
                  path="agents/:agentName/:instanceId/memory"
                  element={feature(t('common.pageTitle.agentMemory'), <V2AgentMemory />, false, false, 'v2-feature--memory')}
                />
                <Route
                  path="connect"
                  element={<V2FeaturePage title={t('common.pageTitle.connect')} hint={t('connect.intro')}><V2ConnectPage /></V2FeaturePage>}
                />
                <Route
                  path="connectors"
                  element={feature(
                    t('common.nav.connectors'),
                    <ConnectorsPage />,
                    false,
                    // The Signal artboard owns this page's display-sized head.
                    false,
                    'v2-feature--connectors',
                  )}
                />
                <Route
                  path="artifacts"
                  element={feature(t('artifacts.title'), <V2ArtifactsPage />, false, false, 'v2-feature--artifacts')}
                />
                <Route
                  path="pods/:podId/runs/:runId"
                  element={feature(t('runTrace.title'), <V2RunTrace />, false, false, 'v2-feature--run-trace')}
                />
                <Route
                  path="pods/:podId/tasks/:taskId/record"
                  element={feature(t('taskRecord.title'), <V2TaskRecord />, false, false, 'v2-feature--task-record')}
                />
                <Route
                  path="activity"
                  element={feature(t('activity.title'), <V2ActivityPage />, false, false, 'v2-feature--activity')}
                />
                <Route
                  path="settings"
                  element={feature(t('common.nav.settings'), <V2SettingsPage />, false, false, 'v2-feature--settings')}
                />
                <Route
                  path="settings/devices"
                  element={<Navigate to="/v2/settings" replace />}
                />
                <Route
                  path="profile"
                  element={<Navigate to="/v2/settings" replace />}
                />
                <Route
                  path="profile/:id"
                  element={feature(t('common.pageTitle.profile'), <V2PersonProfile />, false, false, 'v2-feature--profile')}
                />
                <Route
                  path="admin/integrations/global"
                  element={feature(
                    'Global Integrations',
                    <ProtectedRoute requireAdmin><GlobalIntegrations /></ProtectedRoute>,
                    false,
                  )}
                />
                <Route
                  path="admin/users"
                  element={feature(
                    'User Admin',
                    <ProtectedRoute requireAdmin><V2AdminUsers /></ProtectedRoute>,
                    false,
                  )}
                />
                <Route
                  path="admin/analytics"
                  element={feature(
                    'Usage Analytics',
                    <ProtectedRoute requireAdmin><V2AdminAnalytics /></ProtectedRoute>,
                    false,
                  )}
                />
                <Route
                  path="dev/api"
                  element={feature(
                    'API Dev',
                    <ProtectedRoute requireAdmin><ApiDevPage /></ProtectedRoute>,
                    false,
                  )}
                />
                <Route
                  path="dev/pod-context"
                  element={feature(
                    'Pod Context Dev',
                    <ProtectedRoute requireAdmin><PodContextDevPage /></ProtectedRoute>,
                    false,
                  )}
                />
                <Route path="*" element={<Navigate to="/v2" replace />} />
                </Routes>
              </V2RequireAuth>
            )}
          />
        </Routes>
        </React.Suspense>
      </V2ErrorBoundary>
    </div>
  );
};

export default V2App;
