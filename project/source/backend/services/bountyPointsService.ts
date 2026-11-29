import type { Pool, PoolClient } from 'pg';
import mongoose from 'mongoose';
import User from '../models/User';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pool } = require('../config/db-pg') as { pool: Pool };

export type BountyStatus = 'open' | 'claimed' | 'submitted' | 'completed' | 'cancelled';
export type LedgerKind =
  | 'admin_grant'
  | 'rice_deposit'
  | 'escrow_lock'
  | 'escrow_refund'
  | 'task_reward'
  | 'enterprise_escrow_lock'
  | 'enterprise_escrow_refund'
  | 'enterprise_task_reward';
export type ReviewAction = 'approve' | 'reject_resubmit' | 'reject_release';

export interface WalletSnapshot {
  userId: string;
  availableBalance: number;
  frozenBalance: number;
  updatedAt: string | null;
}

export interface UserSummary {
  id: string;
  username: string;
  displayName: string;
  profilePicture: string;
  role: string;
}

export interface LedgerItem {
  id: string;
  userId: string;
  user?: UserSummary | null;
  amount: number;
  kind: LedgerKind;
  bountyId: string | null;
  bountyTitle: string | null;
  demandId: string | null;
  demandTitle: string | null;
  operatorId: string | null;
  operator: UserSummary | null;
  note: string | null;
  provider: string;
  externalOrderId: string | null;
  providerTxId: string | null;
  createdAt: string;
}

export interface BountyItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  rewardAmount: number;
  status: BountyStatus;
  creatorId: string;
  creator: UserSummary | null;
  claimerId: string | null;
  claimer: UserSummary | null;
  podId: string | null;
  proofText: string | null;
  proofImages: string[];
  proofLink: string | null;
  reviewNote: string | null;
  deadline: string | null;
  claimedAt: string | null;
  submittedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export class BountyServiceError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_POINTS_AMOUNT = 1_000_000_000;

export function parsePositiveIntAmount(raw: unknown, fieldName = '金额'): number {
  let num: number;
  if (typeof raw === 'number') {
    num = raw;
  } else if (typeof raw === 'string' && /^[1-9]\d{0,9}$/.test(raw.trim())) {
    num = Number(raw.trim());
  } else {
    throw new BountyServiceError(400, 'INVALID_AMOUNT', `${fieldName}必须为正整数`);
  }
  if (!Number.isSafeInteger(num) || num <= 0 || num > MAX_POINTS_AMOUNT) {
    throw new BountyServiceError(400, 'INVALID_AMOUNT', `${fieldName}必须为 1 至 ${MAX_POINTS_AMOUNT} 之间的正整数`);
  }
  return num;
}

function assertUuid(id: string): string {
  const trimmed = (id || '').trim();
  if (!UUID_REGEX.test(trimmed)) {
    throw new BountyServiceError(404, 'BOUNTY_NOT_FOUND', '任务不存在');
  }
  return trimmed;
}

export function toNumber(v: unknown): number {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function toIso(v: unknown): string | null {
  if (!v) return null;
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // Ignore rollback error if connection is already broken.
    }
    throw err;
  } finally {
    client.release();
  }
}

export async function loadUsersMap(ids: Array<string | null | undefined>): Promise<Map<string, UserSummary>> {
  const uniqueIds = Array.from(
    new Set(ids.filter((id): id is string => typeof id === 'string' && mongoose.Types.ObjectId.isValid(id))),
  );
  const map = new Map<string, UserSummary>();
  if (uniqueIds.length === 0) return map;

  const docs = await User.find({ _id: { $in: uniqueIds } })
    .select('_id username displayName profilePicture role')
    .lean();

  for (const doc of docs) {
    const id = String(doc._id);
    map.set(id, {
      id,
      username: doc.username,
      displayName: (doc as { displayName?: string }).displayName || doc.username,
      profilePicture: doc.profilePicture || 'default-profile.png',
      role: doc.role || 'user',
    });
  }
  return map;
}

export function formatWalletRow(userId: string, row?: Record<string, unknown> | null): WalletSnapshot {
  if (!row) {
    return {
      userId,
      availableBalance: 0,
      frozenBalance: 0,
      updatedAt: null,
    };
  }
  return {
    userId,
    availableBalance: toNumber(row.available_balance),
    frozenBalance: toNumber(row.frozen_balance),
    updatedAt: toIso(row.updated_at),
  };
}

function formatBountyRow(row: Record<string, unknown>, usersMap: Map<string, UserSummary>): BountyItem {
  const creatorId = String(row.creator_id);
  const claimerId = row.claimer_id ? String(row.claimer_id) : null;
  const rawImages = row.proof_images;
  const proofImages = Array.isArray(rawImages)
    ? rawImages.filter((item): item is string => typeof item === 'string')
    : [];
  const rawTags = row.tags;
  const tags = Array.isArray(rawTags)
    ? rawTags.filter((item): item is string => typeof item === 'string')
    : [];

  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    tags,
    rewardAmount: toNumber(row.reward_amount),
    status: String(row.status) as BountyStatus,
    creatorId,
    creator: usersMap.get(creatorId) || null,
    claimerId,
    claimer: claimerId ? (usersMap.get(claimerId) || null) : null,
    podId: row.pod_id ? String(row.pod_id) : null,
    proofText: row.proof_text ? String(row.proof_text) : null,
    proofImages,
    proofLink: row.proof_link ? String(row.proof_link) : null,
    reviewNote: row.review_note ? String(row.review_note) : null,
    deadline: toIso(row.deadline),
    claimedAt: toIso(row.claimed_at),
    submittedAt: toIso(row.submitted_at),
    completedAt: toIso(row.completed_at),
    createdAt: toIso(row.created_at) || new Date().toISOString(),
    updatedAt: toIso(row.updated_at) || new Date().toISOString(),
  };
}

async function enrichBounties(rows: Record<string, unknown>[]): Promise<BountyItem[]> {
  if (rows.length === 0) return [];
  const ids: Array<string | null> = [];
  for (const r of rows) {
    ids.push(String(r.creator_id));
    if (r.claimer_id) ids.push(String(r.claimer_id));
  }
  const usersMap = await loadUsersMap(ids);
  return rows.map((r) => formatBountyRow(r, usersMap));
}

export async function getWalletSnapshot(userId: string): Promise<WalletSnapshot> {
  const res = await pool.query(
    'SELECT user_id, available_balance, frozen_balance, updated_at FROM point_wallets WHERE user_id = $1',
    [userId],
  );
  return formatWalletRow(userId, res.rows[0] || null);
}

export async function getMyPoints(userId: string, limit = 50): Promise<{
  wallet: WalletSnapshot;
  ledger: LedgerItem[];
}> {
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const [wallet, ledgerRes] = await Promise.all([
    getWalletSnapshot(userId),
    pool.query(
      `SELECT l.id, l.user_id, l.amount, l.kind, l.bounty_id, b.title AS bounty_title,
              l.demand_id, d.title AS demand_title,
              l.operator_id, l.note, l.provider, l.external_order_id, l.provider_tx_id, l.created_at
       FROM point_ledger l
       LEFT JOIN community_bounties b ON b.id = l.bounty_id
       LEFT JOIN enterprise_demands d ON d.id = l.demand_id
       WHERE l.user_id = $1
       ORDER BY l.created_at DESC, l.id DESC
       LIMIT $2`,
      [userId, safeLimit],
    ),
  ]);

  const operatorIds = ledgerRes.rows.map((r) => (r.operator_id ? String(r.operator_id) : null));
  const usersMap = await loadUsersMap(operatorIds);

  const ledger: LedgerItem[] = ledgerRes.rows.map((r) => {
    const operatorId = r.operator_id ? String(r.operator_id) : null;
    return {
      id: String(r.id),
      userId: String(r.user_id),
      amount: toNumber(r.amount),
      kind: String(r.kind) as LedgerKind,
      bountyId: r.bounty_id ? String(r.bounty_id) : null,
      bountyTitle: r.bounty_title ? String(r.bounty_title) : null,
      demandId: r.demand_id ? String(r.demand_id) : null,
      demandTitle: r.demand_title ? String(r.demand_title) : null,
      operatorId,
      operator: operatorId ? (usersMap.get(operatorId) || null) : null,
      note: r.note ? String(r.note) : null,
      provider: String(r.provider || 'local_db'),
      externalOrderId: r.external_order_id ? String(r.external_order_id) : null,
      providerTxId: r.provider_tx_id ? String(r.provider_tx_id) : null,
      createdAt: toIso(r.created_at) || new Date().toISOString(),
    };
  });

  return { wallet, ledger };
}

export async function listRecentPlatformLedger(limit = 60): Promise<LedgerItem[]> {
  const safeLimit = Math.min(Math.max(Number(limit) || 60, 1), 200);
  const ledgerRes = await pool.query(
    `SELECT l.id, l.user_id, l.amount, l.kind, l.bounty_id, b.title AS bounty_title,
            l.demand_id, d.title AS demand_title,
            l.operator_id, l.note, l.provider, l.external_order_id, l.provider_tx_id, l.created_at
     FROM point_ledger l
     LEFT JOIN community_bounties b ON b.id = l.bounty_id
     LEFT JOIN enterprise_demands d ON d.id = l.demand_id
     ORDER BY l.created_at DESC, l.id DESC
     LIMIT $1`,
    [safeLimit],
  );
  const ids: Array<string | null> = [];
  for (const r of ledgerRes.rows) {
    ids.push(String(r.user_id));
    if (r.operator_id) ids.push(String(r.operator_id));
  }
  const usersMap = await loadUsersMap(ids);

  return ledgerRes.rows.map((r) => {
    const uid = String(r.user_id);
    const operatorId = r.operator_id ? String(r.operator_id) : null;
    return {
      id: String(r.id),
      userId: uid,
      user: usersMap.get(uid) || null,
      amount: toNumber(r.amount),
      kind: String(r.kind) as LedgerKind,
      bountyId: r.bounty_id ? String(r.bounty_id) : null,
      bountyTitle: r.bounty_title ? String(r.bounty_title) : null,
      demandId: r.demand_id ? String(r.demand_id) : null,
      demandTitle: r.demand_title ? String(r.demand_title) : null,
      operatorId,
      operator: operatorId ? (usersMap.get(operatorId) || null) : null,
      note: r.note ? String(r.note) : null,
      provider: String(r.provider || 'local_db'),
      externalOrderId: r.external_order_id ? String(r.external_order_id) : null,
      providerTxId: r.provider_tx_id ? String(r.provider_tx_id) : null,
      createdAt: toIso(r.created_at) || new Date().toISOString(),
    };
  });
}

export async function listAdminUsersWithBalances(query = '', limit = 30): Promise<Array<{
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: string;
  profilePicture: string;
  availableBalance: number;
  frozenBalance: number;
}>> {
  const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 100);
  const q = query.trim();
  const filter: Record<string, unknown> = {
    isBot: { $ne: true },
    banned: { $ne: true },
  };
  if (q) {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { username: regex },
      { displayName: regex },
      { email: regex },
    ];
  }

  const users = await User.find(filter)
    .select('_id username displayName email role profilePicture')
    .sort({ role: 1, createdAt: -1 })
    .limit(safeLimit)
    .lean();

  if (users.length === 0) return [];
  const ids = users.map((u) => String(u._id));
  const walletsRes = await pool.query(
    'SELECT user_id, available_balance, frozen_balance FROM point_wallets WHERE user_id = ANY($1::text[])',
    [ids],
  );
  const walletMap = new Map<string, { availableBalance: number; frozenBalance: number }>();
  for (const row of walletsRes.rows) {
    walletMap.set(String(row.user_id), {
      availableBalance: toNumber(row.available_balance),
      frozenBalance: toNumber(row.frozen_balance),
    });
  }

  return users.map((u) => {
    const id = String(u._id);
    const w = walletMap.get(id) || { availableBalance: 0, frozenBalance: 0 };
    return {
      id,
      username: u.username,
      displayName: (u as { displayName?: string }).displayName || u.username,
      email: u.email || '',
      role: u.role || 'user',
      profilePicture: u.profilePicture || 'default-profile.png',
      availableBalance: w.availableBalance,
      frozenBalance: w.frozenBalance,
    };
  });
}

export async function adminGrantPoints(params: {
  adminUserId: string;
  targetUserId: string;
  amount: unknown;
  note?: string;
}): Promise<{ wallet: WalletSnapshot; ledgerEntryId: string }> {
  const targetUserId = (params.targetUserId || '').trim();
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new BountyServiceError(400, 'INVALID_TARGET_USER', '目标用户无效');
  }
  const amount = parsePositiveIntAmount(params.amount, '发放积分');
  const note = (params.note || '').trim().slice(0, 200) || '管理员手动发放';

  const targetUser = await User.findById(targetUserId).select('_id isBot banned').lean();
  if (!targetUser || targetUser.isBot) {
    throw new BountyServiceError(404, 'USER_NOT_FOUND', '目标用户不存在');
  }

  return withTransaction(async (client) => {
    const walletRes = await client.query(
      `INSERT INTO point_wallets (user_id, available_balance, frozen_balance, updated_at)
       VALUES ($1, $2, 0, NOW())
       ON CONFLICT (user_id) DO UPDATE
         SET available_balance = point_wallets.available_balance + EXCLUDED.available_balance,
             updated_at = NOW()
       RETURNING user_id, available_balance, frozen_balance, updated_at`,
      [targetUserId, amount],
    );

    const ledgerRes = await client.query(
      `INSERT INTO point_ledger (user_id, amount, kind, operator_id, note, provider)
       VALUES ($1, $2, 'admin_grant', $3, $4, 'local_db')
       RETURNING id`,
      [targetUserId, amount, params.adminUserId, note],
    );

    return {
      wallet: formatWalletRow(targetUserId, walletRes.rows[0]),
      ledgerEntryId: String(ledgerRes.rows[0].id),
    };
  });
}

export async function listBounties(params: {
  userId: string;
  status?: string;
  scope?: string;
  q?: string;
  limit?: number;
}): Promise<BountyItem[]> {
  const scope = (params.scope || 'all').trim();
  const status = (params.status || '').trim();
  const q = (params.q || '').trim();
  const safeLimit = Math.min(Math.max(Number(params.limit) || 60, 1), 100);

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (scope === 'created') {
    values.push(params.userId);
    conditions.push(`creator_id = $${values.length}`);
  } else if (scope === 'claimed') {
    values.push(params.userId);
    conditions.push(`claimer_id = $${values.length}`);
  }

  const validStatuses = new Set(['open', 'claimed', 'submitted', 'completed', 'cancelled']);
  if (status && status !== 'all') {
    if (!validStatuses.has(status)) {
      throw new BountyServiceError(400, 'INVALID_STATUS', '无效的任务状态筛选');
    }
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  if (q) {
    values.push(`%${q}%`);
    const idx = values.length;
    conditions.push(`(title ILIKE $${idx} OR description ILIKE $${idx} OR array_to_string(tags, ' ') ILIKE $${idx})`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  let orderClause: string;
  if (scope === 'created') {
    orderClause = `ORDER BY CASE status
      WHEN 'submitted' THEN 0
      WHEN 'open' THEN 1
      WHEN 'claimed' THEN 2
      WHEN 'completed' THEN 3
      ELSE 4 END, updated_at DESC`;
  } else if (scope === 'claimed') {
    orderClause = `ORDER BY CASE status
      WHEN 'claimed' THEN 0
      WHEN 'submitted' THEN 1
      WHEN 'completed' THEN 2
      ELSE 3 END, updated_at DESC`;
  } else {
    orderClause = `ORDER BY CASE status
      WHEN 'open' THEN 0
      WHEN 'submitted' THEN 1
      WHEN 'claimed' THEN 2
      WHEN 'completed' THEN 3
      ELSE 4 END, created_at DESC`;
  }

  values.push(safeLimit);
  const res = await pool.query(
    `SELECT * FROM community_bounties ${whereClause} ${orderClause} LIMIT $${values.length}`,
    values,
  );
  return enrichBounties(res.rows);
}

export async function getBountySummary(userId: string): Promise<{
  wallet: WalletSnapshot;
  stats: {
    openCount: number;
    completedCount: number;
    myPendingReviewCount: number;
    myPendingSubmitCount: number;
    myCreatedCount: number;
    myClaimedCount: number;
  };
  latestOpenBounties: BountyItem[];
  recentActivityBounties: BountyItem[];
}> {
  const [wallet, countsRes, latestOpenRes, recentActivityRes] = await Promise.all([
    getWalletSnapshot(userId),
    pool.query(
      `SELECT
        COUNT(*) FILTER (WHERE status = 'open') AS open_count,
        COUNT(*) FILTER (WHERE status = 'completed') AS completed_count,
        COUNT(*) FILTER (WHERE creator_id = $1 AND status = 'submitted') AS my_pending_review_count,
        COUNT(*) FILTER (WHERE claimer_id = $1 AND status = 'claimed') AS my_pending_submit_count,
        COUNT(*) FILTER (WHERE creator_id = $1) AS my_created_count,
        COUNT(*) FILTER (WHERE claimer_id = $1) AS my_claimed_count
       FROM community_bounties`,
      [userId],
    ),
    pool.query(
      `SELECT * FROM community_bounties
       WHERE status = 'open'
       ORDER BY created_at DESC
       LIMIT 4`,
    ),
    pool.query(
      `SELECT * FROM community_bounties
       WHERE status != 'cancelled'
       ORDER BY updated_at DESC
       LIMIT 5`,
    ),
  ]);

  const c = countsRes.rows[0] || {};
  const [latestOpenBounties, recentActivityBounties] = await Promise.all([
    enrichBounties(latestOpenRes.rows),
    enrichBounties(recentActivityRes.rows),
  ]);

  return {
    wallet,
    stats: {
      openCount: toNumber(c.open_count),
      completedCount: toNumber(c.completed_count),
      myPendingReviewCount: toNumber(c.my_pending_review_count),
      myPendingSubmitCount: toNumber(c.my_pending_submit_count),
      myCreatedCount: toNumber(c.my_created_count),
      myClaimedCount: toNumber(c.my_claimed_count),
    },
    latestOpenBounties,
    recentActivityBounties,
  };
}

export async function getBountyById(id: string): Promise<BountyItem> {
  const uuid = assertUuid(id);
  const res = await pool.query('SELECT * FROM community_bounties WHERE id = $1', [uuid]);
  if (res.rows.length === 0) {
    throw new BountyServiceError(404, 'BOUNTY_NOT_FOUND', '任务不存在');
  }
  const enriched = await enrichBounties(res.rows);
  return enriched[0];
}

export async function createBounty(params: {
  creatorId: string;
  title: string;
  description: string;
  tags?: string[];
  rewardAmount: unknown;
  deadline?: string | null;
  podId?: string | null;
}): Promise<{ bounty: BountyItem; wallet: WalletSnapshot }> {
  const title = (params.title || '').trim();
  const description = (params.description || '').trim();
  if (!title || title.length > 120) {
    throw new BountyServiceError(400, 'INVALID_TITLE', '任务标题不能为空且不超过 120 字');
  }
  if (!description || description.length > 4000) {
    throw new BountyServiceError(400, 'INVALID_DESCRIPTION', '任务描述不能为空且不超过 4000 字');
  }
  const rewardAmount = parsePositiveIntAmount(params.rewardAmount, '任务赏金');

  const tags = Array.isArray(params.tags)
    ? Array.from(
        new Set(
          params.tags
            .map((t) => (typeof t === 'string' ? t.trim().slice(0, 24) : ''))
            .filter(Boolean),
        ),
      ).slice(0, 6)
    : [];

  let deadlineIso: string | null = null;
  if (params.deadline) {
    const parsed = new Date(params.deadline);
    if (Number.isNaN(parsed.getTime())) {
      throw new BountyServiceError(400, 'INVALID_DEADLINE', '截止时间格式无效');
    }
    deadlineIso = parsed.toISOString();
  }

  const podId = params.podId && typeof params.podId === 'string' ? params.podId.trim() || null : null;

  const { row, wallet } = await withTransaction(async (client) => {
    await client.query(
      `INSERT INTO point_wallets (user_id, available_balance, frozen_balance)
       VALUES ($1, 0, 0)
       ON CONFLICT (user_id) DO NOTHING`,
      [params.creatorId],
    );

    const wRes = await client.query(
      'SELECT user_id, available_balance, frozen_balance, updated_at FROM point_wallets WHERE user_id = $1 FOR UPDATE',
      [params.creatorId],
    );
    const currentAvailable = toNumber(wRes.rows[0]?.available_balance);
    if (currentAvailable < rewardAmount) {
      throw new BountyServiceError(
        400,
        'INSUFFICIENT_BALANCE',
        `可用稻米不足（当前可用 ${currentAvailable}，需要 ${rewardAmount}）`,
      );
    }

    const updatedWalletRes = await client.query(
      `UPDATE point_wallets
       SET available_balance = available_balance - $2,
           frozen_balance = frozen_balance + $2,
           updated_at = NOW()
       WHERE user_id = $1
       RETURNING user_id, available_balance, frozen_balance, updated_at`,
      [params.creatorId, rewardAmount],
    );

    const bountyRes = await client.query(
      `INSERT INTO community_bounties (
        title, description, tags, reward_amount, status, creator_id, pod_id, deadline
       )
       VALUES ($1, $2, $3::text[], $4, 'open', $5, $6, $7)
       RETURNING *`,
      [title, description, tags, rewardAmount, params.creatorId, podId, deadlineIso],
    );
    const createdRow = bountyRes.rows[0];

    await client.query(
      `INSERT INTO point_ledger (user_id, amount, kind, bounty_id, operator_id, note, provider)
       VALUES ($1, $2, 'escrow_lock', $3, $1, $4, 'local_db')`,
      [params.creatorId, -rewardAmount, createdRow.id, `发布任务托管：${title}`],
    );

    return {
      row: createdRow,
      wallet: formatWalletRow(params.creatorId, updatedWalletRes.rows[0]),
    };
  });

  const [bounty] = await enrichBounties([row]);
  return { bounty, wallet };
}

export async function cancelBounty(params: {
  bountyId: string;
  userId: string;
}): Promise<{ bounty: BountyItem; wallet: WalletSnapshot }> {
  const uuid = assertUuid(params.bountyId);

  const { row, wallet } = await withTransaction(async (client) => {
    const bRes = await client.query('SELECT * FROM community_bounties WHERE id = $1 FOR UPDATE', [uuid]);
    if (bRes.rows.length === 0) {
      throw new BountyServiceError(404, 'BOUNTY_NOT_FOUND', '任务不存在');
    }
    const bountyRow = bRes.rows[0];
    if (String(bountyRow.creator_id) !== params.userId) {
      throw new BountyServiceError(403, 'FORBIDDEN', '只有任务发布者可以取消任务');
    }
    if (bountyRow.status !== 'open') {
      throw new BountyServiceError(409, 'INVALID_TRANSITION', '只有未被人领取的任务可以取消');
    }

    const rewardAmount = toNumber(bountyRow.reward_amount);
    const wRes = await client.query(
      'SELECT user_id, available_balance, frozen_balance, updated_at FROM point_wallets WHERE user_id = $1 FOR UPDATE',
      [params.userId],
    );
    if (wRes.rows.length === 0 || toNumber(wRes.rows[0].frozen_balance) < rewardAmount) {
      throw new BountyServiceError(409, 'ESCROW_MISMATCH', '冻结余额不足，无法退回托管');
    }

    const updatedBountyRes = await client.query(
      `UPDATE community_bounties
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [uuid],
    );

    const updatedWalletRes = await client.query(
      `UPDATE point_wallets
       SET frozen_balance = frozen_balance - $2,
           available_balance = available_balance + $2,
           updated_at = NOW()
       WHERE user_id = $1
       RETURNING user_id, available_balance, frozen_balance, updated_at`,
      [params.userId, rewardAmount],
    );

    await client.query(
      `INSERT INTO point_ledger (user_id, amount, kind, bounty_id, operator_id, note, provider)
       VALUES ($1, $2, 'escrow_refund', $3, $1, $4, 'local_db')`,
      [params.userId, rewardAmount, uuid, `取消任务退回托管：${bountyRow.title}`],
    );

    return {
      row: updatedBountyRes.rows[0],
      wallet: formatWalletRow(params.userId, updatedWalletRes.rows[0]),
    };
  });

  const [bounty] = await enrichBounties([row]);
  return { bounty, wallet };
}

export async function claimBounty(params: {
  bountyId: string;
  userId: string;
}): Promise<BountyItem> {
  const uuid = assertUuid(params.bountyId);

  const row = await withTransaction(async (client) => {
    const bRes = await client.query('SELECT * FROM community_bounties WHERE id = $1 FOR UPDATE', [uuid]);
    if (bRes.rows.length === 0) {
      throw new BountyServiceError(404, 'BOUNTY_NOT_FOUND', '任务不存在');
    }
    const bountyRow = bRes.rows[0];
    if (String(bountyRow.creator_id) === params.userId) {
      throw new BountyServiceError(403, 'SELF_CLAIM_FORBIDDEN', '不能领取自己发布的任务');
    }
    if (bountyRow.status !== 'open') {
      throw new BountyServiceError(409, 'INVALID_TRANSITION', '该任务当前不可领取');
    }

    const updated = await client.query(
      `UPDATE community_bounties
       SET status = 'claimed',
           claimer_id = $2,
           claimed_at = NOW(),
           review_note = NULL,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [uuid, params.userId],
    );
    return updated.rows[0];
  });

  const [bounty] = await enrichBounties([row]);
  return bounty;
}

export async function abandonBounty(params: {
  bountyId: string;
  userId: string;
}): Promise<BountyItem> {
  const uuid = assertUuid(params.bountyId);

  const row = await withTransaction(async (client) => {
    const bRes = await client.query('SELECT * FROM community_bounties WHERE id = $1 FOR UPDATE', [uuid]);
    if (bRes.rows.length === 0) {
      throw new BountyServiceError(404, 'BOUNTY_NOT_FOUND', '任务不存在');
    }
    const bountyRow = bRes.rows[0];
    if (String(bountyRow.claimer_id || '') !== params.userId) {
      throw new BountyServiceError(403, 'FORBIDDEN', '只有当前领取人可以放弃任务');
    }
    if (bountyRow.status !== 'claimed') {
      throw new BountyServiceError(409, 'INVALID_TRANSITION', '只有进行中的任务可以放弃');
    }

    const updated = await client.query(
      `UPDATE community_bounties
       SET status = 'open',
           claimer_id = NULL,
           claimed_at = NULL,
           submitted_at = NULL,
           proof_text = NULL,
           proof_images = '[]'::jsonb,
           proof_link = NULL,
           review_note = NULL,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [uuid],
    );
    return updated.rows[0];
  });

  const [bounty] = await enrichBounties([row]);
  return bounty;
}

export async function submitBountyProof(params: {
  bountyId: string;
  userId: string;
  proofText: string;
  proofImages?: string[];
  proofLink?: string | null;
}): Promise<BountyItem> {
  const uuid = assertUuid(params.bountyId);
  const proofText = (params.proofText || '').trim();
  if (!proofText || proofText.length > 4000) {
    throw new BountyServiceError(400, 'INVALID_PROOF', '请填写完成说明（1-4000 字）');
  }

  const proofImages = Array.isArray(params.proofImages)
    ? params.proofImages
        .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
        .map((u) => u.trim())
        .slice(0, 6)
    : [];

  let proofLink: string | null = null;
  if (params.proofLink && typeof params.proofLink === 'string' && params.proofLink.trim()) {
    const rawLink = params.proofLink.trim();
    if (!/^https?:\/\/\S+$/i.test(rawLink)) {
      throw new BountyServiceError(400, 'INVALID_PROOF_LINK', '证明链接必须以 http:// 或 https:// 开头');
    }
    proofLink = rawLink.slice(0, 1000);
  }

  const row = await withTransaction(async (client) => {
    const bRes = await client.query('SELECT * FROM community_bounties WHERE id = $1 FOR UPDATE', [uuid]);
    if (bRes.rows.length === 0) {
      throw new BountyServiceError(404, 'BOUNTY_NOT_FOUND', '任务不存在');
    }
    const bountyRow = bRes.rows[0];
    if (String(bountyRow.claimer_id || '') !== params.userId) {
      throw new BountyServiceError(403, 'FORBIDDEN', '只有当前领取人可以提交凭证');
    }
    if (bountyRow.status !== 'claimed') {
      throw new BountyServiceError(409, 'INVALID_TRANSITION', '当前任务状态不可提交凭证');
    }

    const updated = await client.query(
      `UPDATE community_bounties
       SET status = 'submitted',
           proof_text = $2,
           proof_images = $3::jsonb,
           proof_link = $4,
           submitted_at = NOW(),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [uuid, proofText, JSON.stringify(proofImages), proofLink],
    );
    return updated.rows[0];
  });

  const [bounty] = await enrichBounties([row]);
  return bounty;
}

export async function reviewBounty(params: {
  bountyId: string;
  userId: string;
  action: ReviewAction;
  reviewNote?: string | null;
}): Promise<{ bounty: BountyItem; wallet: WalletSnapshot }> {
  const uuid = assertUuid(params.bountyId);
  const validActions = new Set<ReviewAction>(['approve', 'reject_resubmit', 'reject_release']);
  if (!validActions.has(params.action)) {
    throw new BountyServiceError(400, 'INVALID_ACTION', '无效的审核操作');
  }
  const reviewNote = params.reviewNote && typeof params.reviewNote === 'string'
    ? params.reviewNote.trim().slice(0, 500) || null
    : null;

  const { row, wallet } = await withTransaction(async (client) => {
    const bRes = await client.query('SELECT * FROM community_bounties WHERE id = $1 FOR UPDATE', [uuid]);
    if (bRes.rows.length === 0) {
      throw new BountyServiceError(404, 'BOUNTY_NOT_FOUND', '任务不存在');
    }
    const bountyRow = bRes.rows[0];
    if (String(bountyRow.creator_id) !== params.userId) {
      throw new BountyServiceError(403, 'FORBIDDEN', '只有任务发布者可以审核凭证');
    }
    if (bountyRow.status !== 'submitted') {
      throw new BountyServiceError(409, 'INVALID_TRANSITION', '该任务尚未提交或已完成审核');
    }

    if (params.action === 'reject_resubmit') {
      const updated = await client.query(
        `UPDATE community_bounties
         SET status = 'claimed',
             review_note = $2,
             updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [uuid, reviewNote || '请根据要求补充修改后重新提交'],
      );
      const wRes = await client.query(
        'SELECT user_id, available_balance, frozen_balance, updated_at FROM point_wallets WHERE user_id = $1',
        [params.userId],
      );
      return { row: updated.rows[0], wallet: formatWalletRow(params.userId, wRes.rows[0] || null) };
    }

    if (params.action === 'reject_release') {
      const updated = await client.query(
        `UPDATE community_bounties
         SET status = 'open',
             claimer_id = NULL,
             claimed_at = NULL,
             submitted_at = NULL,
             proof_text = NULL,
             proof_images = '[]'::jsonb,
             proof_link = NULL,
             review_note = $2,
             updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [uuid, reviewNote || '审核未通过，名额已释放并重新开放'],
      );
      const wRes = await client.query(
        'SELECT user_id, available_balance, frozen_balance, updated_at FROM point_wallets WHERE user_id = $1',
        [params.userId],
      );
      return { row: updated.rows[0], wallet: formatWalletRow(params.userId, wRes.rows[0] || null) };
    }

    // approve: transfer frozen_balance from creator -> available_balance of claimer
    const claimerId = bountyRow.claimer_id ? String(bountyRow.claimer_id) : null;
    if (!claimerId) {
      throw new BountyServiceError(409, 'MISSING_CLAIMER', '任务缺少领取人，无法结算');
    }
    const rewardAmount = toNumber(bountyRow.reward_amount);

    const orderedUserIds = [params.userId, claimerId].sort();
    for (const uid of orderedUserIds) {
      await client.query(
        `INSERT INTO point_wallets (user_id, available_balance, frozen_balance)
         VALUES ($1, 0, 0)
         ON CONFLICT (user_id) DO NOTHING`,
        [uid],
      );
    }

    const lockedWallets = await client.query(
      `SELECT user_id, available_balance, frozen_balance, updated_at
       FROM point_wallets
       WHERE user_id = ANY($1::text[])
       ORDER BY user_id ASC
       FOR UPDATE`,
      [orderedUserIds],
    );
    const creatorWallet = lockedWallets.rows.find((w) => String(w.user_id) === params.userId);
    if (!creatorWallet || toNumber(creatorWallet.frozen_balance) < rewardAmount) {
      throw new BountyServiceError(409, 'ESCROW_MISMATCH', '发布者冻结余额异常，无法完成结算');
    }

    const updatedCreatorWalletRes = await client.query(
      `UPDATE point_wallets
       SET frozen_balance = frozen_balance - $2,
           updated_at = NOW()
       WHERE user_id = $1
       RETURNING user_id, available_balance, frozen_balance, updated_at`,
      [params.userId, rewardAmount],
    );

    await client.query(
      `UPDATE point_wallets
       SET available_balance = available_balance + $2,
           updated_at = NOW()
       WHERE user_id = $1`,
      [claimerId, rewardAmount],
    );

    await client.query(
      `INSERT INTO point_ledger (user_id, amount, kind, bounty_id, operator_id, note, provider)
       VALUES ($1, $2, 'task_reward', $3, $4, $5, 'local_db')`,
      [claimerId, rewardAmount, uuid, params.userId, `任务审核通过奖励：${bountyRow.title}`],
    );

    const updatedBounty = await client.query(
      `UPDATE community_bounties
       SET status = 'completed',
           completed_at = NOW(),
           review_note = $2,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [uuid, reviewNote],
    );

    return {
      row: updatedBounty.rows[0],
      wallet: formatWalletRow(params.userId, updatedCreatorWalletRes.rows[0]),
    };
  });

  const [bounty] = await enrichBounties([row]);
  return { bounty, wallet };
}
