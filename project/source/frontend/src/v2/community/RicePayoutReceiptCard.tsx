import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RicePayoutRecord,
  SemiJumpUrls,
  claimPendingPayoutApi,
  extractApiError,
  formatDateTime,
} from './bountyApi';

interface RicePayoutReceiptCardProps {
  payouts: RicePayoutRecord[];
  semiUrls?: SemiJumpUrls | null;
  canBonus?: boolean;
  isClaimer?: boolean;
  onIssueBonus?: (amount: number, note?: string) => Promise<void>;
  onRefresh?: () => Promise<void> | void;
  compact?: boolean;
}

const STATUS_META: Record<RicePayoutRecord['status'], { label: string; bg: string; color: string; border: string }> = {
  succeeded: { label: '已实时到账', bg: '#e6f5ec', color: '#17593b', border: '#a8d9bc' },
  awaiting_recipient: { label: '待收款人绑定领取', bg: '#fff5e0', color: '#8a5200', border: '#ecd08b' },
  pending: { label: '发放中', bg: '#eef3f7', color: '#2b4d66', border: '#c4d6e3' },
  failed: { label: '发放失败', bg: '#fdf0ed', color: '#9c2f1f', border: '#ecc6be' },
};

const RicePayoutReceiptCard: React.FC<RicePayoutReceiptCardProps> = ({
  payouts,
  semiUrls,
  canBonus = false,
  isClaimer = false,
  onIssueBonus,
  onRefresh,
  compact = false,
}) => {
  const navigate = useNavigate();
  const [bonusOpen, setBonusOpen] = useState(false);
  const [bonusAmount, setBonusAmount] = useState('20');
  const [bonusNote, setBonusNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);

  const totalPaid = payouts
    .filter((p) => p.status === 'succeeded')
    .reduce((acc, p) => acc + p.amount, 0);
  const totalPending = payouts
    .filter((p) => p.status === 'awaiting_recipient')
    .reduce((acc, p) => acc + p.amount, 0);

  const handleBonusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onIssueBonus) return;
    setErr(null);
    setOkMsg(null);
    const num = /^[1-9]\d*$/.test(bonusAmount.trim()) ? Number(bonusAmount.trim()) : 0;
    if (num <= 0) {
      setErr('追加发奖金额必须为正整数');
      return;
    }
    setBusy(true);
    try {
      await onIssueBonus(num, bonusNote.trim() || undefined);
      setOkMsg(`已追加发放 ${num} 稻米！`);
      setBonusNote('');
      setBonusOpen(false);
    } catch (e2) {
      setErr(extractApiError(e2, '追加发奖失败'));
    } finally {
      setBusy(false);
    }
  };

  const handleClaim = async (p: RicePayoutRecord) => {
    setErr(null);
    setOkMsg(null);
    setClaimingId(p.id);
    try {
      const res = await claimPendingPayoutApi(p.id);
      setOkMsg(`领取成功！${res.payout.amount} 稻米已实时到账（交易号 ${res.payout.riceTxId || '已确认'}）`);
      if (onRefresh) await onRefresh();
    } catch (e2) {
      setErr(extractApiError(e2, '领取失败，请先在个人中心绑定稻米/Semi 账户'));
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div
      data-testid="rice-payout-receipt-card"
      style={{
        background: '#f7fbf8',
        border: '1px solid #c3dccb',
        borderRadius: 12,
        padding: compact ? '12px 14px' : '16px 18px',
        marginTop: compact ? 10 : 0,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', color: '#2b6b4c' }}>
            RICE PAYOUT RECEIPT · 稻米实时发奖回执
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#143829', marginTop: 2 }}>
            已到账 {totalPaid} 稻米
            {totalPending > 0 ? ` · 待绑定领取 ${totalPending} 稻米` : ''}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {semiUrls?.detailUrl && (
            <a
              href={semiUrls.detailUrl}
              target="_blank"
              rel="noreferrer"
              className="brain-btn brain-btn--sm"
              data-testid="receipt-semi-detail-link"
              style={{ textDecoration: 'none' }}
            >
              在 Semi 钱包查看 →
            </a>
          )}
          {semiUrls?.transferUrl && (
            <a
              href={semiUrls.transferUrl}
              target="_blank"
              rel="noreferrer"
              className="brain-btn brain-btn--sm brain-btn--sun"
              data-testid="receipt-semi-transfer-link"
              style={{ textDecoration: 'none' }}
            >
              去 Semi 转稻米 →
            </a>
          )}
          {canBonus && onIssueBonus && (
            <button
              type="button"
              className="brain-btn brain-btn--sm brain-btn--primary"
              data-testid="open-bonus-payout-btn"
              onClick={() => {
                setBonusOpen((v) => !v);
                setErr(null);
                setOkMsg(null);
              }}
            >
              {bonusOpen ? '收起追加发奖' : '+ 追加发奖'}
            </button>
          )}
        </div>
      </div>

      {err && <div className="brain-alert brain-alert--error" style={{ marginBottom: 10 }}>{err}</div>}
      {okMsg && <div className="brain-alert brain-alert--info" style={{ marginBottom: 10 }}>{okMsg}</div>}

      {bonusOpen && canBonus && onIssueBonus && (
        <form
          onSubmit={handleBonusSubmit}
          data-testid="bonus-payout-form"
          style={{
            background: '#ffffff',
            border: '1px solid #d4e3d8',
            borderRadius: 10,
            padding: 12,
            marginBottom: 12,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#173c2e', marginBottom: 8 }}>
            从共壤发奖池追加奖励给承接人（关联同一任务编号）
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr auto', gap: 8, alignItems: 'end' }}>
            <div className="brain-form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="bonus-amount-input">追加稻米</label>
              <input
                id="bonus-amount-input"
                data-testid="bonus-amount-input"
                type="number"
                min={1}
                step={1}
                value={bonusAmount}
                onChange={(e) => setBonusAmount(e.target.value)}
                required
              />
            </div>
            <div className="brain-form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="bonus-note-input">奖励说明（展示在 Semi 账单备注）</label>
              <input
                id="bonus-note-input"
                data-testid="bonus-note-input"
                value={bonusNote}
                onChange={(e) => setBonusNote(e.target.value)}
                placeholder="例如：交付质量超出预期，额外嘉奖"
                maxLength={120}
              />
            </div>
            <button
              type="submit"
              className="brain-btn brain-btn--primary"
              disabled={busy}
              data-testid="bonus-submit-btn"
            >
              {busy ? '发放中...' : '确认追加'}
            </button>
          </div>
        </form>
      )}

      {payouts.length === 0 ? (
        <div style={{ fontSize: 13, color: '#53685c' }}>
          暂无 Rice 实时发奖回执（历史站内账本结算任务）。
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {payouts.map((p) => {
            const meta = STATUS_META[p.status] || STATUS_META.pending;
            const isBonus = p.externalPayoutId.includes(':bonus:');
            return (
              <div
                key={p.id}
                data-testid={`rice-payout-row-${p.id}`}
                style={{
                  background: '#ffffff',
                  border: '1px solid #dce7df',
                  borderRadius: 10,
                  padding: '10px 12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 15, color: '#143829' }}>+{p.amount} 稻米</strong>
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: meta.bg,
                        color: meta.color,
                        border: `1px solid ${meta.border}`,
                      }}
                    >
                      {meta.label}
                    </span>
                    <span className="brain-tag">{isBonus ? '追加发奖' : '验收主赏金'}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#566b5e', marginTop: 4, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {p.riceDisplayName && (
                      <span>收款稻米号：{p.riceDisplayName}{p.riceHandle ? ` (@${p.riceHandle})` : ''}</span>
                    )}
                    {p.riceTxId && (
                      <span data-testid="rice-payout-tx-id">
                        Rice 交易号：<code>{p.riceTxId}</code>
                      </span>
                    )}
                    <span>{formatDateTime(p.updatedAt)}</span>
                  </div>
                  {p.note && (
                    <div style={{ fontSize: 12, color: '#475c50', marginTop: 2 }}>{p.note}</div>
                  )}
                  {p.status === 'awaiting_recipient' && (
                    <div style={{ fontSize: 12, color: '#8a5200', marginTop: 3 }}>
                      {p.errorMessage || '承接人绑定 Rice / Semi 账户后可一键领取该笔稻米。'}
                    </div>
                  )}
                </div>

                {p.status === 'awaiting_recipient' && isClaimer && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="brain-btn brain-btn--sm brain-btn--sun"
                      data-testid="receipt-goto-bind-btn"
                      onClick={() => navigate('/v2/me')}
                    >
                      去个人中心绑定
                    </button>
                    <button
                      type="button"
                      className="brain-btn brain-btn--sm brain-btn--primary"
                      data-testid={`receipt-claim-payout-${p.id}`}
                      disabled={claimingId === p.id}
                      onClick={() => handleClaim(p)}
                    >
                      {claimingId === p.id ? '领取中...' : `立即领取 ${p.amount} 稻米`}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RicePayoutReceiptCard;
