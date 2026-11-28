import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { useLocation as mockUseLocation } from 'react-router-dom';
import App from '../../App';

let mockAuth = { loading: false, isAuthenticated: false };
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => mockAuth,
  AuthProvider: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));
jest.mock('../../context/AppContext', () => ({ AppProvider: ({ children }: React.PropsWithChildren) => <>{children}</> }));
jest.mock('../../context/SocketContext', () => ({ SocketProvider: ({ children }: React.PropsWithChildren) => <>{children}</> }));
jest.mock('../../context/LayoutContext', () => ({ LayoutProvider: ({ children }: React.PropsWithChildren) => <>{children}</> }));
jest.mock('../../utils/focusUtils', () => ({ setupFocusManagement: jest.fn() }));
jest.mock('../../utils/refreshUtils', () => ({ checkAndRefresh: jest.fn() }));
jest.mock('../hooks/useTimeZoneCapture', () => ({ useTimeZoneCapture: jest.fn() }));
jest.mock('../hooks/useUsageEvents', () => ({ useUsageEvents: jest.fn() }));
jest.mock('../components/WorkspaceShell', () => ({ WorkspaceShell: ({ children }: React.PropsWithChildren) => <section data-testid="shell">{children}</section> }));
jest.mock('../components/V2Layout', () => () => <div data-testid="workspace" />);
jest.mock('../components/V2EmailVerificationBanner', () => () => null);
jest.mock('../components/V2Login', () => function Login() {
  const location = mockUseLocation();
  return <div data-testid="login">{JSON.stringify(location.state?.from ?? null)}</div>;
});
jest.mock('../components/V2SemiComplete', () => () => <div data-testid="semi-complete" />);
jest.mock('../landing/V2LandingPage', () => () => <div data-testid="marketing" />);

beforeEach(() => {
  mockAuth = { loading: false, isAuthenticated: false };
  window.history.replaceState(null, '', '/');
});

const open = (path: string) => {
  window.history.replaceState(null, '', path);
  return render(<App />);
};

// Real App + V2 route tables/Navigate; only unrelated UI/providers are isolated.
test.each(['/v2', '/v2/'])('anonymous %s reaches login directly and retains from', async (path) => {
  open(path);
  const login = await screen.findByTestId('login');
  expect(window.location.pathname).toBe('/v2/login');
  expect(JSON.parse(login.textContent!)).toMatchObject({ pathname: path });
  expect(screen.queryByTestId('marketing')).not.toBeInTheDocument();
});

test.each(['/v2', '/'])('auth loading at %s never paints marketing or login', async (path) => {
  mockAuth.loading = true;
  const view = open(path);
  await screen.findByRole('status');
  expect(screen.queryByTestId('marketing')).not.toBeInTheDocument();
  expect(screen.queryByTestId('login')).not.toBeInTheDocument();
  mockAuth.loading = false;
  view.rerender(<App />);
  await screen.findByTestId('login');
  expect(screen.queryByTestId('marketing')).not.toBeInTheDocument();
});

test('anonymous internal root no longer mounts the marketing page', async () => {
  open('/');
  await screen.findByTestId('login');
  expect(window.location.pathname).toBe('/v2/login');
  expect(screen.queryByTestId('marketing')).not.toBeInTheDocument();
});

test.each(['/v2', '/v2/', '/'])('authenticated %s keeps the workspace without login', async (path) => {
  mockAuth.isAuthenticated = true;
  open(path);
  await screen.findByTestId('workspace');
  expect(screen.getByTestId('shell')).toBeInTheDocument();
  expect(screen.queryByTestId('login')).not.toBeInTheDocument();
  expect(screen.queryByTestId('marketing')).not.toBeInTheDocument();
});

test.each(['/v2/pods/workspace?message=m-42#message-m-42', '/v2/settings?tab=account'])('anonymous deep link %s retains full from', async (path) => {
  open(path);
  const login = await screen.findByTestId('login');
  const url = new URL(path, window.location.origin);
  expect(JSON.parse(login.textContent!)).toMatchObject({ pathname: url.pathname, search: url.search, hash: url.hash });
  expect(window.location.pathname).toBe('/v2/login');
});

test('login is stable and Semi completion keeps its native route', async () => {
  const view = open('/v2/login?next=%2Fv2%2Fpods%2Fworkspace');
  await screen.findByTestId('login');
  await act(async () => { await Promise.resolve(); });
  expect(window.location.pathname + window.location.search).toBe('/v2/login?next=%2Fv2%2Fpods%2Fworkspace');
  view.unmount();
  open('/v2/semi/complete?code=synthetic');
  await screen.findByTestId('semi-complete');
  expect(window.location.pathname).toBe('/v2/semi/complete');
});

test('logout then internal root cannot expose marketing', async () => {
  mockAuth.isAuthenticated = true;
  const view = open('/v2');
  await screen.findByTestId('workspace');
  mockAuth.isAuthenticated = false;
  window.history.pushState(null, '', '/');
  act(() => window.dispatchEvent(new PopStateEvent('popstate')));
  view.rerender(<App />);
  await waitFor(() => expect(window.location.pathname).toBe('/v2/login'));
  expect(screen.queryByTestId('marketing')).not.toBeInTheDocument();
});
