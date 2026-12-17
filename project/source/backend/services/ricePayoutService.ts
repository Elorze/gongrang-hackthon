import crypto from 'crypto';
import type { Pool } from 'pg';
import { BountyServiceError, toIso, toNumber } from './bountyPointsService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pool } = require('../config/db-pg') as { pool: Pool };

export type RicePayoutSourceType = 'bounty' | 'demand' | 'admin_grant';
export type RicePayoutStatus = 'pending' | 'awaiting_recipient' | 'succeeded' | 'failed';

export interface RicePoolStatus {
  configured: boolean;
  appId: string | null;
  appName: string | null;
  pointId: string | null;
  pointCode: string;
  pointName: string;
  available: number;
  held: number;
  maxPerPayout: number | null;
  active: boolean;
  totalDisbursed: number;
  payoutCount: number;
  semiDetailUrl: string | null;
  semiTransferUrl: string | null;
  error?: string | null;
}

export interface UserRiceBinding {
  userId: string;
  semiSub: string | null;
  semiHandle: string | null;
  riceUserId: string | null;
  riceHandle: string | null;
  riceDisplayName: string | null;
  boundVia: 'semi_oauth' | 'manual';
  updatedAt: string | null;
}

export interface RiceRecipientPreview {
  riceUserId: string;
  displayName: string;
  handle: string | null;
  pointId: string;
  pointCode: string;
  pointName: string;
  available: number;
  held: number;
}

export interface RicePayoutRecord {
  id: string;
  externalPayoutId: string;
  sourceType: RicePayoutSourceType;
  sourceId: string | null;
  referenceId: string | null;
  recipientUserId: string;
  operatorId: string | null;
  amount: number;
  status: RicePayoutStatus;
  riceUserId: string | null;
  riceHandle: string | null;
  riceDisplayName: string | null;
  riceTxId: string | null;
  note: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SemiJumpUrls {
  baseUrl: string;
  detailUrl: string | null;
  transferUrl: string | null;
}

const REQUEST_TIMEOUT_MS = 10_000;

export function isRicePayoutConfigured(): boolean {
  // Demo default: use the built-in PostgreSQL points wallet/ledger instead of
  // the external Rice payout pool. Rice mode is opt-in via RICE_PAYOUT_ENABLED=true
  // so leftover RICE_* env vars cannot silently take the app off local DB points.
  if (String(process.env.RICE_PAYOUT_ENABLED || '').trim().toLowerCase() !== 'true') {
    return false;
  }
  return Boolean(
    (process.env.RICE_API_URL || '').trim()
    && (process.env.RICE_PAYOUT_CREDENTIAL || '').trim(),
  );
}

function riceApiBase(): string {
  return (process.env.RICE_API_URL || '').trim().replace(/\/$/, '');
}

function payoutCredential(): string {
  return (process.env.RICE_PAYOUT_CREDENTIAL || '').trim();
}

export function semiFrontendBase(): string {
  return (process.env.SEMI_FRONTEND_URL || 'http://localhost:3001').trim().replace(/\/$/, '');
}

export function buildSemiJumpUrls(pointId?: string | null): SemiJumpUrls {
  const baseUrl = semiFrontendBase();
  const pid = (pointId || process.env.RICE_POINT_ID || '').trim();
  if (!pid) {
    return {
      baseUrl,
      detailUrl: baseUrl,
      transferUrl: `${baseUrl}/transfer`,
    };
  }
  return {
    baseUrl,
    detailUrl: `${baseUrl}/points/${encodeURIComponent(pid)}`,
    transferUrl: `${baseUrl}/points/${encodeURIComponent(pid)}/transfer`,
  };
}

class RiceApiHttpError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function riceRequest<T>(method: 'GET' | 'POST', path: string, body?: Record<string, unknown>): Promise<T> {
  if (!isRicePayoutConfigured()) {
    throw new RiceApiHttpError(503, 'rice_not_configured', '尚未配置 Rice 发奖池凭证');
  }
  const url = `${riceApiBase()}${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${payoutCredential()}`,
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const text = await res.text();
    let parsed: any = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = null;
    }
    if (!res.ok) {
      const code = String(parsed?.error || `http_${res.status}`);
      throw new RiceApiHttpError(res.status, code, mapRiceErrorMessage(code));
    }
    return parsed as T;
  } catch (err: any) {
    if (err instanceof RiceApiHttpError) throw err;
    const isAbort = err?.name === 'AbortError';
    throw new RiceApiHttpError(
      504,
      isAbort ? 'rice_timeout' : 'rice_unreachable',
      isAbort ? '连接 Rice 发奖服务超时，请稍后重试' : '暂时无法连接 Rice 发奖服务，请稍后重试',
    );
  } finally {
    clearTimeout(timer);
  }
}

function mapRiceErrorMessage(code: string): string {
  switch (code) {
    case 'insufficient_balance':
      return '共壤稻米发奖池剩余预算不足，请联系管理员续充预算';
    case 'payout_limit_exceeded':
      return '单笔发奖金额超过发奖池单笔上限';
    case 'app_disabled':
      return '共壤稻米发奖池当前已暂停发奖，请联系管理员开启';
    case 'recipient_not_found':
      return '未找到对应的稻米账户，请确认对方已开通稻米/Semi 账户';
    case 'recipient_disabled':
      return '对方稻米账户当前不可接收';
    case 'idempotency_conflict':
      return '同一发奖单号的参数与之前不一致，请刷新重试';
    case 'invalid_app_credential':
      return 'Rice 发奖池 API 凭证无效，请检查服务配置';
    case 'invalid_amount':
      return '发奖金额必须为正整数';
    default:
      return `Rice 发奖服务返回错误（${code}）`;
  }
}

let cachedPointId: string | null = null;

export async function getPoolStatus(): Promise<RicePoolStatus> {
  if (!isRicePayoutConfigured()) {
    return {
      configured: false,
      appId: null,
      appName: null,
      pointId: null,
      pointCode: 'RICE',
      pointName: '稻米',
      available: 0,
      held: 0,
      maxPerPayout: null,
      active: false,
      totalDisbursed: 0,
      payoutCount: 0,
      semiDetailUrl: buildSemiJumpUrls(null).detailUrl,
      semiTransferUrl: buildSemiJumpUrls(null).transferUrl,
      error: null,
    };
  }
  try {
    const res = await riceRequest<{ data: any }>('GET', '/v1/payout-app');
    const d = res.data || {};
    const pointId = d.point_id ? String(d.point_id) : null;
    if (pointId) cachedPointId = pointId;
    const urls = buildSemiJumpUrls(pointId);
    return {
      configured: true,
      appId: d.id ? String(d.id) : null,
      appName: d.name ? String(d.name) : '共壤任务发奖池',
      pointId,
      pointCode: String(d.point_code || 'RICE'),
      pointName: String(d.point_name || '稻米'),
      available: toNumber(d.available),
      held: toNumber(d.held),
      maxPerPayout: d.max_per_payout != null ? toNumber(d.max_per_payout) : null,
      active: Boolean(d.active),
      totalDisbursed: toNumber(d.total_disbursed),
      payoutCount: toNumber(d.payout_count),
      semiDetailUrl: urls.detailUrl,
      semiTransferUrl: urls.transferUrl,
      error: null,
    };
  } catch (err: any) {
    const urls = buildSemiJumpUrls(cachedPointId);
    return {
      configured: true,
      appId: null,
      appName: '共壤任务发奖池',
      pointId: cachedPointId,
      pointCode: 'RICE',
      pointName: '稻米',
      available: 0,
      held: 0,
      maxPerPayout: null,
      active: false,
      totalDisbursed: 0,
      payoutCount: 0,
      semiDetailUrl: urls.detailUrl,
      semiTransferUrl: urls.transferUrl,
      error: err?.message || '无法读取 Rice 发奖池状态',
    };
  }
}

export async function resolveKnownPointId(): Promise<string | null> {
  if (cachedPointId) return cachedPointId;
  if (process.env.RICE_POINT_ID) {
    cachedPointId = process.env.RICE_POINT_ID.trim();
    return cachedPointId;
  }
  const poolStatus = await getPoolStatus();
  return poolStatus.pointId;
}

function formatBindingRow(row: Record<string, unknown>): UserRiceBinding {
  return {
    userId: String(row.user_id),
    semiSub: row.semi_sub ? String(row.semi_sub) : null,
    semiHandle: row.semi_handle ? String(row.semi_handle) : null,
    riceUserId: row.rice_user_id ? String(row.rice_user_id) : null,
    riceHandle: row.rice_handle ? String(row.rice_handle) : null,
    riceDisplayName: row.rice_display_name ? String(row.rice_display_name) : null,
    boundVia: row.bound_via === 'semi_oauth' ? 'semi_oauth' : 'manual',
    updatedAt: toIso(row.updated_at),
  };
}

function formatPayoutRow(row: Record<string, unknown>): RicePayoutRecord {
  return {
    id: String(row.id),
    externalPayoutId: String(row.external_payout_id),
    sourceType: String(row.source_type) as RicePayoutSourceType,
    sourceId: row.source_id ? String(row.source_id) : null,
    referenceId: row.reference_id ? String(row.reference_id) : null,
    recipientUserId: String(row.recipient_user_id),
    operatorId: row.operator_id ? String(row.operator_id) : null,
    amount: toNumber(row.amount),
    status: String(row.status) as RicePayoutStatus,
    riceUserId: row.rice_user_id ? String(row.rice_user_id) : null,
    riceHandle: row.rice_handle ? String(row.rice_handle) : null,
    riceDisplayName: row.rice_display_name ? String(row.rice_display_name) : null,
    riceTxId: row.rice_tx_id ? String(row.rice_tx_id) : null,
    note: row.note ? String(row.note) : null,
    errorCode: row.error_code ? String(row.error_code) : null,
    errorMessage: row.error_message ? String(row.error_message) : null,
    createdAt: toIso(row.created_at) || new Date().toISOString(),
    updatedAt: toIso(row.updated_at) || new Date().toISOString(),
  };
}

export async function getUserRiceBinding(userId: string): Promise<UserRiceBinding | null> {
  const res = await pool.query('SELECT * FROM user_rice_bindings WHERE user_id = $1', [userId]);
  if (res.rows.length === 0) return null;
  return formatBindingRow(res.rows[0]);
}

export async function resolveRiceRecipient(payload: {
  semi_sub?: string;
  phone?: string;
  phone_verified?: boolean;
  email?: string;
  email_verified?: boolean;
  rice_user_id?: string;
  identifier?: string;
}): Promise<RiceRecipientPreview> {
  try {
    const res = await riceRequest<{ data: any }>('POST', '/v1/payout-recipients/resolve', payload);
    const d = res.data;
    if (d?.point_id) cachedPointId = String(d.point_id);
    return {
      riceUserId: String(d.rice_user_id),
      displayName: String(d.display_name || d.handle || '稻米用户'),
      handle: d.handle ? String(d.handle) : null,
      pointId: String(d.point_id),
      pointCode: String(d.point_code || 'RICE'),
      pointName: String(d.point_name || '稻米'),
      available: toNumber(d.available),
      held: toNumber(d.held),
    };
  } catch (err: any) {
    if (err instanceof RiceApiHttpError) {
      throw new BountyServiceError(err.status === 404 ? 404 : 400, err.code.toUpperCase(), err.message);
    }
    throw err;
  }
}

export async function previewManualRiceBinding(identifier: string): Promise<RiceRecipientPreview> {
  const clean = (identifier || '').trim();
  if (!clean || clean.length > 160) {
    throw new BountyServiceError(400, 'INVALID_IDENTIFIER', '请输入有效的 Rice 用户名或手机号');
  }
  return resolveRiceRecipient({ identifier: clean });
}

export async function saveManualRiceBinding(userId: string, identifier: string): Promise<{
  binding: UserRiceBinding;
  preview: RiceRecipientPreview;
}> {
  const preview = await previewManualRiceBinding(identifier);
  const res = await pool.query(
    `INSERT INTO user_rice_bindings
      (user_id, rice_user_id, rice_handle, rice_display_name, bound_via, updated_at)
     VALUES ($1, $2, $3, $4, 'manual', NOW())
     ON CONFLICT (user_id) DO UPDATE SET
       rice_user_id = EXCLUDED.rice_user_id,
       rice_handle = EXCLUDED.rice_handle,
       rice_display_name = EXCLUDED.rice_display_name,
       bound_via = CASE WHEN user_rice_bindings.semi_sub IS NOT NULL THEN user_rice_bindings.bound_via ELSE 'manual' END,
       updated_at = NOW()
     RETURNING *`,
    [userId, preview.riceUserId, preview.handle, preview.displayName],
  );
  return {
    binding: formatBindingRow(res.rows[0]),
    preview,
  };
}

export async function upsertSemiOauthBinding(
  userId: string,
  claims: {
    sub: string;
    handle?: string | null;
    phone?: string | null;
    phoneVerified?: boolean;
    email?: string | null;
    emailVerified?: boolean;
  },
): Promise<UserRiceBinding> {
  const semiSub = (claims.sub || '').trim();
  const semiHandle = claims.handle ? String(claims.handle).trim() : null;
  let riceUserId: string | null = null;
  let riceHandle: string | null = null;
  let riceDisplayName: string | null = null;

  if (isRicePayoutConfigured() && semiSub) {
    try {
      const resolved = await resolveRiceRecipient({
        semi_sub: semiSub,
        ...(claims.phone ? { phone: claims.phone, phone_verified: Boolean(claims.phoneVerified ?? true) } : {}),
        ...(claims.email ? { email: claims.email, email_verified: Boolean(claims.emailVerified ?? true) } : {}),
      });
      riceUserId = resolved.riceUserId;
      riceHandle = resolved.handle;
      riceDisplayName = resolved.displayName;
    } catch {
      // User may not have registered a Rice account yet; keep semi_sub saved so future resolution succeeds.
    }
  }

  // Clear stale semi_sub on another user if somehow reused in local dev, avoiding unique violation.
  await pool.query('DELETE FROM user_rice_bindings WHERE semi_sub = $1 AND user_id <> $2', [semiSub, userId]);

  const res = await pool.query(
    `INSERT INTO user_rice_bindings
      (user_id, semi_sub, semi_handle, rice_user_id, rice_handle, rice_display_name, bound_via, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, 'semi_oauth', NOW())
     ON CONFLICT (user_id) DO UPDATE SET
       semi_sub = EXCLUDED.semi_sub,
       semi_handle = COALESCE(EXCLUDED.semi_handle, user_rice_bindings.semi_handle),
       rice_user_id = COALESCE(EXCLUDED.rice_user_id, user_rice_bindings.rice_user_id),
       rice_handle = COALESCE(EXCLUDED.rice_handle, user_rice_bindings.rice_handle),
       rice_display_name = COALESCE(EXCLUDED.rice_display_name, user_rice_bindings.rice_display_name),
       bound_via = 'semi_oauth',
       updated_at = NOW()
     RETURNING *`,
    [userId, semiSub, semiHandle, riceUserId, riceHandle, riceDisplayName],
  );
  return formatBindingRow(res.rows[0]);
}

export async function getLiveRiceWalletForUser(userId: string): Promise<{
  configured: boolean;
  binding: UserRiceBinding | null;
  riceLinked: boolean;
  availableBalance: number;
  frozenBalance: number;
  pointId: string | null;
  semiUrls: SemiJumpUrls;
  pendingPayouts: RicePayoutRecord[];
}> {
  const [binding, pendingRes, pointId] = await Promise.all([
    getUserRiceBinding(userId),
    pool.query(
      `SELECT * FROM rice_payouts
       WHERE recipient_user_id = $1 AND status IN ('awaiting_recipient', 'failed')
       ORDER BY created_at DESC
       LIMIT 30`,
      [userId],
    ),
    resolveKnownPointId().catch(() => null),
  ]);

  const pendingPayouts = pendingRes.rows.map(formatPayoutRow);

  if (!isRicePayoutConfigured()) {
    return {
      configured: false,
      binding,
      riceLinked: false,
      availableBalance: 0,
      frozenBalance: 0,
      pointId,
      semiUrls: buildSemiJumpUrls(pointId),
      pendingPayouts,
    };
  }

  let resolved: RiceRecipientPreview | null = null;
  if (binding?.riceUserId) {
    try {
      resolved = await resolveRiceRecipient({ rice_user_id: binding.riceUserId });
    } catch {
      resolved = null;
    }
  } else if (binding?.semiSub) {
    try {
      resolved = await resolveRiceRecipient({ semi_sub: binding.semiSub });
      // Backfill resolved rice_user_id into binding cache
      await pool.query(
        `UPDATE user_rice_bindings
         SET rice_user_id = $2, rice_handle = $3, rice_display_name = $4, updated_at = NOW()
         WHERE user_id = $1`,
        [userId, resolved.riceUserId, resolved.handle, resolved.displayName],
      );
      binding.riceUserId = resolved.riceUserId;
      binding.riceHandle = resolved.handle;
      binding.riceDisplayName = resolved.displayName;
    } catch {
      resolved = null;
    }
  }

  const effectivePointId = resolved?.pointId || pointId;
  return {
    configured: true,
    binding,
    riceLinked: Boolean(resolved),
    availableBalance: resolved?.available ?? 0,
    frozenBalance: resolved?.held ?? 0,
    pointId: effectivePointId,
    semiUrls: buildSemiJumpUrls(effectivePointId),
    pendingPayouts,
  };
}

export async function listPayoutsForSource(
  sourceType: RicePayoutSourceType,
  sourceId: string,
): Promise<RicePayoutRecord[]> {
  const res = await pool.query(
    `SELECT * FROM rice_payouts
     WHERE source_type = $1 AND source_id = $2
     ORDER BY created_at ASC`,
    [sourceType, sourceId],
  );
  return res.rows.map(formatPayoutRow);
}

export async function listPayoutsForSources(
  sourceType: RicePayoutSourceType,
  sourceIds: string[],
): Promise<Map<string, RicePayoutRecord[]>> {
  const map = new Map<string, RicePayoutRecord[]>();
  if (sourceIds.length === 0) return map;
  const res = await pool.query(
    `SELECT * FROM rice_payouts
     WHERE source_type = $1 AND source_id = ANY($2::text[])
     ORDER BY created_at ASC`,
    [sourceType, sourceIds],
  );
  for (const row of res.rows) {
    const rec = formatPayoutRow(row);
    const key = rec.sourceId || '';
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(rec);
  }
  return map;
}

function buildRecipientPayload(binding: UserRiceBinding | null): Record<string, unknown> | null {
  if (!binding) return null;
  if (binding.riceUserId) return { rice_user_id: binding.riceUserId };
  if (binding.semiSub) return { semi_sub: binding.semiSub };
  if (binding.riceHandle) return { identifier: binding.riceHandle };
  return null;
}

async function recordLedgerReceipt(params: {
  userId: string;
  amount: number;
  ledgerKind: string;
  bountyId?: string | null;
  demandId?: string | null;
  operatorId?: string | null;
  note: string;
  externalPayoutId: string;
  riceTxId: string;
}): Promise<void> {
  await pool.query(
    `INSERT INTO point_ledger
      (user_id, amount, kind, bounty_id, demand_id, operator_id, note, provider, external_order_id, provider_tx_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'rice_payout', $8, $9)
     ON CONFLICT (provider, provider_tx_id) WHERE provider_tx_id IS NOT NULL DO NOTHING`,
    [
      params.userId,
      params.amount,
      params.ledgerKind,
      params.bountyId || null,
      params.demandId || null,
      params.operatorId || null,
      params.note,
      params.externalPayoutId,
      params.riceTxId,
    ],
  );
}

/**
 * Lightweight Outbox state machine:
 * 1. Create or reuse pending `rice_payouts` row with fixed `external_payout_id`.
 * 2. If recipient has no Rice/Semi binding (or Rice returns `recipient_not_found`),
 *    mark `awaiting_recipient` (2A: does not block task approval; claimer binds & retries later).
 * 3. Otherwise call Rice `POST /v1/point-payouts` atomically;
 *    - hard pool errors (insufficient_balance, payout_limit_exceeded, app_disabled) throw BountyServiceError
 *      so caller does NOT falsely mark task completed;
 *    - success marks `succeeded` + records receipt in `point_ledger`.
 */
export async function executeRicePayout(params: {
  externalPayoutId?: string;
  sourceType: RicePayoutSourceType;
  sourceId?: string | null;
  referenceId?: string | null;
  recipientUserId: string;
  operatorId?: string | null;
  amount: number;
  publicNote: string;
  ledgerKind: string;
  bountyId?: string | null;
  demandId?: string | null;
}): Promise<{ payout: RicePayoutRecord; poolAvailable: number | null }> {
  const externalPayoutId = (params.externalPayoutId || '').trim()
    || `${params.sourceType}:${params.sourceId || 'direct'}:${crypto.randomUUID().slice(0, 12)}`;

  // 1. Insert or fetch existing outbox row
  const insertRes = await pool.query(
    `INSERT INTO rice_payouts
      (external_payout_id, source_type, source_id, reference_id, recipient_user_id, operator_id, amount, status, note)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', $8)
     ON CONFLICT (external_payout_id) DO NOTHING
     RETURNING *`,
    [
      externalPayoutId,
      params.sourceType,
      params.sourceId || null,
      params.referenceId || null,
      params.recipientUserId,
      params.operatorId || null,
      params.amount,
      params.publicNote.slice(0, 400),
    ],
  );

  let row = insertRes.rows[0];
  if (!row) {
    const existingRes = await pool.query(
      'SELECT * FROM rice_payouts WHERE external_payout_id = $1',
      [externalPayoutId],
    );
    row = existingRes.rows[0];
    if (row.status === 'succeeded') {
      return { payout: formatPayoutRow(row), poolAvailable: null };
    }
  }

  return dispatchExistingPayoutRow(row, {
    ledgerKind: params.ledgerKind,
    bountyId: params.bountyId || null,
    demandId: params.demandId || null,
    allowAwaitingRecipient: true,
  });
}

async function dispatchExistingPayoutRow(
  row: Record<string, unknown>,
  opts: {
    ledgerKind: string;
    bountyId?: string | null;
    demandId?: string | null;
    allowAwaitingRecipient: boolean;
  },
): Promise<{ payout: RicePayoutRecord; poolAvailable: number | null }> {
  const payoutId = String(row.id);
  const recipientUserId = String(row.recipient_user_id);
  const amount = toNumber(row.amount);
  const externalPayoutId = String(row.external_payout_id);
  const referenceId = row.reference_id ? String(row.reference_id) : undefined;
  const note = row.note ? String(row.note) : '共壤任务稻米奖励';

  const binding = await getUserRiceBinding(recipientUserId);
  const recipientPayload = buildRecipientPayload(binding);

  if (!recipientPayload) {
    if (!opts.allowAwaitingRecipient) {
      throw new BountyServiceError(400, 'RICE_NOT_BOUND', '请先在个人中心绑定稻米（Rice / Semi）账号后再领取');
    }
    const updated = await pool.query(
      `UPDATE rice_payouts
       SET status = 'awaiting_recipient',
           error_code = 'recipient_not_bound',
           error_message = '完成者尚未绑定稻米/Semi 账户，绑定后可一键领取',
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [payoutId],
    );
    return { payout: formatPayoutRow(updated.rows[0]), poolAvailable: null };
  }

  try {
    const res = await riceRequest<{ data: any }>('POST', '/v1/point-payouts', {
      external_payout_id: externalPayoutId,
      reference_id: referenceId,
      amount: String(amount),
      public_note: note,
      recipient: recipientPayload,
    });

    const pData = res.data?.payout || {};
    const recipient = pData.recipient || {};
    const riceTxId = String(pData.transaction_id);
    const riceUserId = recipient.rice_user_id ? String(recipient.rice_user_id) : binding?.riceUserId || null;
    const riceHandle = recipient.handle ? String(recipient.handle) : binding?.riceHandle || null;
    const riceDisplayName = recipient.display_name ? String(recipient.display_name) : binding?.riceDisplayName || null;
    const poolAvailable = res.data?.pool_balance?.available != null
      ? toNumber(res.data.pool_balance.available)
      : null;

    if (pData.point_id) cachedPointId = String(pData.point_id);

    const updated = await pool.query(
      `UPDATE rice_payouts
       SET status = 'succeeded',
           rice_user_id = $2,
           rice_handle = $3,
           rice_display_name = $4,
           rice_tx_id = $5,
           error_code = NULL,
           error_message = NULL,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [payoutId, riceUserId, riceHandle, riceDisplayName, riceTxId],
    );

    if (binding && !binding.riceUserId && riceUserId) {
      await pool.query(
        `UPDATE user_rice_bindings
         SET rice_user_id = $2, rice_handle = $3, rice_display_name = $4, updated_at = NOW()
         WHERE user_id = $1`,
        [recipientUserId, riceUserId, riceHandle, riceDisplayName],
      );
    }

    await recordLedgerReceipt({
      userId: recipientUserId,
      amount,
      ledgerKind: opts.ledgerKind,
      bountyId: opts.bountyId,
      demandId: opts.demandId,
      operatorId: row.operator_id ? String(row.operator_id) : null,
      note,
      externalPayoutId,
      riceTxId,
    });

    return { payout: formatPayoutRow(updated.rows[0]), poolAvailable };
  } catch (err: any) {
    if (err instanceof RiceApiHttpError && err.code === 'recipient_not_found' && opts.allowAwaitingRecipient) {
      const updated = await pool.query(
        `UPDATE rice_payouts
         SET status = 'awaiting_recipient',
             error_code = 'recipient_not_found',
             error_message = '对方尚未开通稻米账户，开通并绑定后可一键领取',
             updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [payoutId],
      );
      return { payout: formatPayoutRow(updated.rows[0]), poolAvailable: null };
    }

    const code = err instanceof RiceApiHttpError ? err.code : 'payout_error';
    const message = err?.message || '稻米发奖失败，请稍后重试';
    await pool.query(
      `UPDATE rice_payouts
       SET status = 'failed',
           error_code = $2,
           error_message = $3,
           updated_at = NOW()
       WHERE id = $1`,
      [payoutId, code, message],
    );

    const status = err instanceof RiceApiHttpError
      ? (err.status === 422 || err.status === 403 || err.status === 409 ? err.status : 502)
      : 502;
    throw new BountyServiceError(status, code.toUpperCase(), message);
  }
}

export async function claimPendingPayout(
  userId: string,
  payoutId: string,
): Promise<{ payout: RicePayoutRecord; poolAvailable: number | null }> {
  const res = await pool.query('SELECT * FROM rice_payouts WHERE id = $1', [payoutId]);
  if (res.rows.length === 0) {
    throw new BountyServiceError(404, 'PAYOUT_NOT_FOUND', '发奖单不存在');
  }
  const row = res.rows[0];
  if (String(row.recipient_user_id) !== userId) {
    throw new BountyServiceError(403, 'FORBIDDEN', '仅该笔奖励的收款人可以领取');
  }
  if (row.status === 'succeeded') {
    return { payout: formatPayoutRow(row), poolAvailable: null };
  }

  const sourceType = String(row.source_type) as RicePayoutSourceType;
  const sourceId = row.source_id ? String(row.source_id) : null;
  const isBonus = String(row.external_payout_id || '').includes(':bonus:');
  const ledgerKind = sourceType === 'bounty'
    ? (isBonus ? 'task_bonus' : 'task_reward')
    : sourceType === 'demand'
      ? (isBonus ? 'enterprise_task_bonus' : 'enterprise_task_reward')
      : 'admin_grant';

  return dispatchExistingPayoutRow(row, {
    ledgerKind,
    bountyId: sourceType === 'bounty' ? sourceId : null,
    demandId: sourceType === 'demand' ? sourceId : null,
    allowAwaitingRecipient: false,
  });
}
