import type { Pool } from 'pg';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pool } = require('../config/db-pg') as { pool: Pool };

export const DEFAULT_SIGNUP_BONUS_POINTS = 500;
const SIGNUP_BONUS_NOTE_PREFIX = '新用户注册赠送';

export function getSignupBonusPoints(): number {
  const raw = process.env.SIGNUP_BONUS_POINTS;
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return DEFAULT_SIGNUP_BONUS_POINTS;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_SIGNUP_BONUS_POINTS;
  return Math.floor(parsed);
}

/**
 * Grants the one-time initial DB points bonus to a freshly registered user.
 * Uses the existing `point_wallets` + `point_ledger` tables (no migration needed).
 * Idempotent per user: a second call for the same account is a no-op.
 */
export async function grantSignupBonus(userId: string): Promise<number> {
  const amount = getSignupBonusPoints();
  if (!userId || amount <= 0) return 0;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query(
      `SELECT id FROM point_ledger
       WHERE user_id = $1 AND kind = 'admin_grant' AND note LIKE $2
       LIMIT 1`,
      [userId, `${SIGNUP_BONUS_NOTE_PREFIX}%`],
    );
    if (existing.rows.length > 0) {
      await client.query('COMMIT');
      return 0;
    }

    await client.query(
      `INSERT INTO point_wallets (user_id, available_balance, frozen_balance, updated_at)
       VALUES ($1, $2, 0, NOW())
       ON CONFLICT (user_id) DO UPDATE
         SET available_balance = point_wallets.available_balance + EXCLUDED.available_balance,
             updated_at = NOW()`,
      [userId, amount],
    );

    await client.query(
      `INSERT INTO point_ledger (user_id, amount, kind, note, provider)
       VALUES ($1, $2, 'admin_grant', $3, 'local_db')`,
      [userId, amount, `${SIGNUP_BONUS_NOTE_PREFIX} ${amount} 稻米`],
    );

    await client.query('COMMIT');
    return amount;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // Ignore rollback failures.
    }
    throw err;
  } finally {
    client.release();
  }
}
