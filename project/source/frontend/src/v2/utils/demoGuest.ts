/** Roadshow demo identity — matches backend LOCAL_DEV_LOGIN_* .env. */
export const DEMO_GUEST_EMAIL = 'dev@commonly.local';
export const DEMO_GUEST_PASSWORD = 'password123';

/** Platform admin console — seeded by scripts/seed-real-enterprises-demands.ts */
export const DEMO_ADMIN_EMAIL = 'admin@gongrang.local';
export const DEMO_ADMIN_PASSWORD = 'Gongrang2026!';

/** Approved enterprise workbench (一亩耘心) */
export const DEMO_ENTERPRISE_EMAIL = 'enterprise@gongrang.local';
export const DEMO_ENTERPRISE_PASSWORD = 'Gongrang2026!';

/** Platform admin console — seeded by scripts/seed-real-enterprises-demands.ts */
export const DEMO_ADMIN_EMAIL = 'admin@gongrang.local';
export const DEMO_ADMIN_PASSWORD = 'Gongrang2026!';

/** Approved enterprise workbench (一亩耘心) */
export const DEMO_ENTERPRISE_EMAIL = 'enterprise@gongrang.local';
export const DEMO_ENTERPRISE_PASSWORD = 'Gongrang2026!';

export const GUEST_WRITE_BLOCKED_MESSAGE =
  '游客仅可浏览。认领任务、发布需求、提交成果请先正式登录。';

const GUEST_ATTEMPTED_KEY = 'gongrang.demoGuest.attempted';
const GUEST_ACTIVE_KEY = 'gongrang.demoGuest.active';
/** Set when someone intentionally signs in via the password form (full write). */
const GUEST_REAL_LOGIN_KEY = 'gongrang.demoGuest.real';

export function markDemoGuestAttempted(): void {
  try {
    sessionStorage.setItem(GUEST_ATTEMPTED_KEY, '1');
  } catch {
    // Ignore storage failures (private mode, etc.).
  }
}

export function clearDemoGuestAttempted(): void {
  try {
    sessionStorage.removeItem(GUEST_ATTEMPTED_KEY);
  } catch {
    // ignore
  }
}

export function hasDemoGuestAttempted(): boolean {
  try {
    return sessionStorage.getItem(GUEST_ATTEMPTED_KEY) === '1';
  } catch {
    return false;
  }
}

/** Mark the current browser session as roadshow guest (read-only). */
export function enterDemoGuestSession(): void {
  try {
    sessionStorage.setItem(GUEST_ACTIVE_KEY, '1');
    sessionStorage.removeItem(GUEST_REAL_LOGIN_KEY);
  } catch {
    // ignore
  }
  clearDemoGuestAttempted();
}

/** Clear guest flag after a real password / OAuth sign-in or logout. */
export function exitDemoGuestSession(): void {
  try {
    sessionStorage.removeItem(GUEST_ACTIVE_KEY);
  } catch {
    // ignore
  }
  clearDemoGuestAttempted();
}

/** Password-form sign-in: full write access even if the demo account is used. */
export function markRealLoginSession(): void {
  try {
    sessionStorage.setItem(GUEST_REAL_LOGIN_KEY, '1');
    sessionStorage.removeItem(GUEST_ACTIVE_KEY);
  } catch {
    // ignore
  }
  clearDemoGuestAttempted();
}

export function hasRealLoginSession(): boolean {
  try {
    return sessionStorage.getItem(GUEST_REAL_LOGIN_KEY) === '1';
  } catch {
    return false;
  }
}

export function isDemoGuestSession(): boolean {
  try {
    return sessionStorage.getItem(GUEST_ACTIVE_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Previous roadshow auto-login left a demo JWT without the guest flag.
 * Treat that as read-only unless the person used the password form.
 */
export function ensureDemoAccountIsGuest(email: string | null | undefined): boolean {
  if (!email || email.toLowerCase() !== DEMO_GUEST_EMAIL.toLowerCase()) return false;
  if (hasRealLoginSession()) return false;
  if (!isDemoGuestSession()) enterDemoGuestSession();
  return true;
}

/** Paths guests may still POST (auth handshakes only). */
export function isGuestAllowedMutation(url: string | undefined, method: string | undefined): boolean {
  const m = (method || 'get').toLowerCase();
  if (m === 'get' || m === 'head' || m === 'options') return true;
  const path = String(url || '');
  return /\/api\/auth\/(login|refresh|logout|register)\b/i.test(path);
}
