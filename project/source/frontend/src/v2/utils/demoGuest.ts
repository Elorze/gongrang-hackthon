/** Roadshow demo identity — matches backend LOCAL_DEV_LOGIN_* .env. */
export const DEMO_GUEST_EMAIL = 'dev@commonly.local';
export const DEMO_GUEST_PASSWORD = 'password123';

const GUEST_ATTEMPTED_KEY = 'gongrang.demoGuest.attempted';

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
