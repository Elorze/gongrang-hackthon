import { useSyncExternalStore } from 'react';
import { isDemoGuestSession } from '../utils/demoGuest';

const listeners = new Set<() => void>();

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.storageArea === sessionStorage || event.key === null || event.key?.startsWith('gongrang.demoGuest')) {
      onStoreChange();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** Notify React after enter/exit in this tab (sessionStorage has no same-tab event). */
export function notifyDemoGuestChanged(): void {
  listeners.forEach((fn) => fn());
}

function getSnapshot(): boolean {
  return isDemoGuestSession();
}

export function useDemoGuest(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
