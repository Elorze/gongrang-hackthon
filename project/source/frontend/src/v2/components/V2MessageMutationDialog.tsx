import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { V2Message } from '../hooks/useV2PodDetail';
import type { V2ApiClient } from '../hooks/useV2Api';
import './V2MessageMutationDialog.css';

interface Props {
  message: V2Message;
  api: V2ApiClient;
  mode: 'edit' | 'delete';
  onClose: () => void;
}

/** Preserve raw upload tokens. Visibility is not authority: the backend authorizes every write. */
export default function V2MessageMutationDialog({ message, api, mode, onClose }: Props) {
  const { t } = useTranslation();
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(String(message.content || ''));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [discard, setDiscard] = useState(false);
  const dirty = mode === 'edit' && draft !== String(message.content || '');

  useEffect(() => {
    const dialog = ref.current!;
    // Set native autofocus before opening; the UA owns focus, inertness and return.
    dialog.querySelector(mode === 'edit' ? 'textarea' : 'button[data-cancel]')?.setAttribute('autofocus', '');
    dialog.setAttribute('closedby', 'closerequest');
    dialog.showModal();
    return () => dialog.close();
  }, [mode]);

  const cancel = () => {
    if (saving) return;
    if (dirty) { setDiscard(true); return; }
    ref.current?.close();
    onClose();
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (saving || (mode === 'edit' && !draft.trim())) return;
    setSaving(true);
    setError('');
    try {
      let updated: V2Message | null = null;
      if (mode === 'edit') {
        updated = await api.put<V2Message>(`/api/pg/messages/${encodeURIComponent(String(message.id))}`, { content: draft });
      } else {
        await api.del(`/api/messages/${encodeURIComponent(String(message.id))}`);
      }
      // Local transcript acknowledgement only. This is NOT a peer socket broadcast.
      window.dispatchEvent(new CustomEvent('v2-message-mutated', {
        detail: { podId: message.pod_id, id: String(message.id), updated, deleted: mode === 'delete' },
      }));
      ref.current?.close();
      onClose();
    } catch {
      setError(t('messageMutation.error'));
    } finally {
      setSaving(false);
    }
  };

  return createPortal((
    <dialog
      ref={ref}
      className="v2-root v2-modal v2-message-mutation"
      aria-labelledby={id}
      onCancel={(event) => { event.preventDefault(); cancel(); }}
      onClose={onClose}
      onClick={(event) => event.stopPropagation()}
    >
      <form onSubmit={save}>
        <h2 id={id}>{t(mode === 'edit' ? 'messageMutation.edit' : 'messageMutation.delete')}</h2>
        {mode === 'edit' ? <>
          <label htmlFor={`${id}-content`}>{t('messageMutation.content')}</label>
          <textarea
            id={`${id}-content`}
            className="v2-confirm__input"
            required
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={saving}
          />
        </> : <p>{t('messageMutation.deleteWarning')}</p>}
        {error && <p role="alert">{error}</p>}
        <p id={`${id}-discard`} style={{ visibility: discard ? 'visible' : 'hidden' }}>{t('messageMutation.unsaved')}</p>
        <div className="v2-confirm__actions">
          {discard && <button type="button" aria-describedby={`${id}-discard`} onClick={() => { ref.current?.close(); onClose(); }}>{t('messageMutation.discard')}</button>}
          <button data-cancel type="button" disabled={saving} onClick={cancel}>{t('common.cancel')}</button>
          <button type="submit" disabled={saving || (mode === 'edit' && !draft.trim())}>{t(mode === 'edit' ? 'messageMutation.save' : 'messageMutation.confirmDelete')}</button>
        </div>
      </form>
    </dialog>
  ), document.body);
}
