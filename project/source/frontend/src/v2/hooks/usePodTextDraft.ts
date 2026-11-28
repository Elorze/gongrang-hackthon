import { useCallback, useSyncExternalStore, type SetStateAction } from 'react';

const listeners = new Set<() => void>();
const fallback = new Map<string, string>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function read(key: string) {
  if (!key) return '';
  if (fallback.has(key)) return fallback.get(key)!;
  try { return sessionStorage.getItem(key) ?? ''; } catch { return ''; }
}

// Only composer text is durable; attachment, reply and sending state stay in memory.
export function usePodTextDraft(userId?: string, podId?: string) {
  const key = userId && podId ? `commonly:pod-text:v1:${JSON.stringify([userId, podId])}` : '';
  const draft = useSyncExternalStore(subscribe, () => read(key), () => '');
  const setDraft = useCallback((update: SetStateAction<string>) => {
    if (!key) return;
    const next = typeof update === 'function' ? update(read(key)) : update;
    try {
      if (next) sessionStorage.setItem(key, next);
      else sessionStorage.removeItem(key);
      fallback.delete(key);
    } catch { fallback.set(key, next); }
    listeners.forEach(listener => listener());
  }, [key]);
  return [draft, setDraft] as const;
}
