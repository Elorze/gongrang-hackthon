import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import getApiBaseUrl from './apiBaseUrl';
import {
  GUEST_WRITE_BLOCKED_MESSAGE,
  isDemoGuestSession,
  isGuestAllowedMutation,
} from '../v2/utils/demoGuest';

// Set the base URL for all axios requests
axios.defaults.baseURL = getApiBaseUrl();

// Add a request interceptor to include the token in all requests.
// An explicit per-request Authorization header WINS over the ambient user
// JWT — the BYO memory import authenticates with the agent's cm_agent_*
// runtime token, and unconditionally overwriting it made the kernel see a
// user JWT and 401 (caught in the 2026-07-03 live smoke; mocks and a
// non-auth-enforcing stub both missed it).
axios.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && !config.headers.Authorization) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // Tag guest traffic so the backend can refuse mutations even if someone
    // bypasses the UI / client-side reject below.
    if (isDemoGuestSession()) {
      config.headers['X-Gongrang-Guest'] = '1';
    }

    // Roadshow guest: allow browsing GETs, block claim/create/submit mutations.
    if (
      isDemoGuestSession()
      && !isGuestAllowedMutation(config.url, config.method)
    ) {
      const err = new AxiosError(
        GUEST_WRITE_BLOCKED_MESSAGE,
        'GUEST_READ_ONLY',
        config,
        undefined,
        {
          status: 403,
          statusText: 'Forbidden',
          headers: {},
          config,
          data: { error: GUEST_WRITE_BLOCKED_MESSAGE, code: 'GUEST_READ_ONLY' },
        },
      );
      return Promise.reject(err);
    }

    return config;
  },
  (error: unknown) => Promise.reject(error),
);

export default axios;
