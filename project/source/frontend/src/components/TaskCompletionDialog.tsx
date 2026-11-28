import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useV2Api } from '../v2/hooks/useV2Api';

export default function TaskCompletionDialog<T>({ podId, taskId, onCancel, onComplete }: {
  podId: string; taskId: string; onCancel: () => void; onComplete: (updated: T) => void;
}) {
  const { t } = useTranslation();
  const api = useV2Api();
  const dialog = useRef<HTMLDialogElement>(null);
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notes, setNotes] = useState('');
  useEffect(() => { const el = dialog.current; el?.showModal(); return () => el?.close(); }, []);
  return <dialog ref={dialog} aria-label={t('podChat.strip.completionResult')} onCancel={e => { e.preventDefault(); if (!busy.current) onCancel(); }}>
    <form onSubmit={async e => {
      e.preventDefault();
      if (busy.current) return;
      busy.current = true; setSaving(true); setFailed(false);
      try {
        const { task } = await api.post<{ task: T }>(`/api/v1/tasks/${encodeURIComponent(podId)}/${encodeURIComponent(taskId)}/complete`, { notes });
        onComplete(task);
      } catch { setFailed(true); } finally { busy.current = false; setSaving(false); }
    }}>
      <label>{t('podChat.strip.completionResult')}<textarea autoFocus aria-label={t('podChat.strip.completionResult')} value={notes} disabled={saving} onChange={e => setNotes(e.target.value)} /></label>
      {failed && <p role="alert">{t('podChat.strip.completionFailed')}</p>}
      <button type="button" disabled={saving} onClick={onCancel}>{t('common.cancel')}</button>
      <button type="submit" disabled={saving}>{t('podChat.strip.submitResult')}</button>
    </form>
  </dialog>;
}
