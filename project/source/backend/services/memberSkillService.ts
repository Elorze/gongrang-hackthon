import type { Pool } from 'pg';
import {
  UserSummary,
  loadUsersMap,
  toIso,
  toNumber,
} from './bountyPointsService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pool } = require('../config/db-pg') as { pool: Pool };

export type SkillWorkMode = 'remote' | 'onsite' | 'hybrid';
export type SkillExchangeMode = 'volunteer' | 'skill_swap' | 'rice_paid' | 'negotiable';
export type SkillAvailabilityStatus = 'available' | 'busy';

const VALID_WORK_MODES: ReadonlySet<SkillWorkMode> = new Set(['remote', 'onsite', 'hybrid']);
const VALID_EXCHANGE_MODES: ReadonlySet<SkillExchangeMode> = new Set([
  'volunteer',
  'skill_swap',
  'rice_paid',
  'negotiable',
]);
const VALID_AVAILABILITY_STATUSES: ReadonlySet<SkillAvailabilityStatus> = new Set([
  'available',
  'busy',
]);
const MAX_RICE_REFERENCE = 1_000_000;
const MAX_TAGS = 12;
const MAX_SHOWCASE_IMAGES = 4;

export interface MemberSkillCctiSummary {
  primaryId: string;
  primaryCode: string;
  primaryName: string;
  energy: number | null;
  stage: string | null;
  linkage: string | null;
}

export interface MemberSkillProfileItem {
  userId: string;
  user: UserSummary | null;
  headline: string;
  bio: string;
  tags: string[];
  contactInfo: string;
  workMode: SkillWorkMode;
  exchangeMode: SkillExchangeMode;
  riceReference: number | null;
  location: string | null;
  availabilityNote: string | null;
  portfolioUrl: string | null;
  showcaseImages: string[];
  availabilityStatus: SkillAvailabilityStatus;
  isPublished: boolean;
  ccti: MemberSkillCctiSummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertMemberSkillInput {
  headline: string;
  bio: string;
  tags: string[];
  contactInfo: string;
  workMode?: SkillWorkMode;
  exchangeMode?: SkillExchangeMode;
  riceReference?: number | string | null;
  location?: string | null;
  availabilityNote?: string | null;
  portfolioUrl?: string | null;
  showcaseImages?: string[];
  availabilityStatus?: SkillAvailabilityStatus;
  isPublished?: boolean;
}

export class MemberSkillServiceError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function normalizeOptionalText(raw: unknown, maxLen: number, fieldLabel: string): string | null {
  if (raw === undefined || raw === null) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;
  if (trimmed.length > maxLen) {
    throw new MemberSkillServiceError(400, 'FIELD_TOO_LONG', `${fieldLabel}最多 ${maxLen} 个字符`);
  }
  return trimmed;
}

function normalizeRequiredText(raw: unknown, minLen: number, maxLen: number, fieldLabel: string): string {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  if (trimmed.length < minLen) {
    throw new MemberSkillServiceError(400, 'MISSING_REQUIRED_FIELD', `请填写${fieldLabel}`);
  }
  if (trimmed.length > maxLen) {
    throw new MemberSkillServiceError(400, 'FIELD_TOO_LONG', `${fieldLabel}最多 ${maxLen} 个字符`);
  }
  return trimmed;
}

function normalizeTags(raw: unknown): string[] {
  let parts: string[] = [];
  if (Array.isArray(raw)) {
    parts = raw.map((item) => String(item ?? '').trim());
  } else if (typeof raw === 'string') {
    parts = raw.split(/[,，、;\s]+/).map((item) => item.trim());
  }
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const part of parts) {
    const tag = part.replace(/^#+/, '').trim();
    if (!tag) continue;
    if (tag.length > 24) {
      throw new MemberSkillServiceError(400, 'TAG_TOO_LONG', `单个技能标签最多 24 个字符：${tag.slice(0, 12)}...`);
    }
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(tag);
    }
    if (cleaned.length >= MAX_TAGS) break;
  }
  if (cleaned.length === 0) {
    throw new MemberSkillServiceError(400, 'MISSING_TAGS', '请至少填写 1 个技能标签');
  }
  return cleaned;
}

function normalizeShowcaseImages(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const url = item.trim();
    if (!url || url.length > 500) continue;
    if (
      url.startsWith('/api/uploads/')
      || url.startsWith('/uploads/')
      || /^https?:\/\//i.test(url)
    ) {
      cleaned.push(url);
    }
    if (cleaned.length >= MAX_SHOWCASE_IMAGES) break;
  }
  return cleaned;
}

function normalizePortfolioUrl(raw: unknown): string | null {
  const val = normalizeOptionalText(raw, 400, '作品集链接');
  if (!val) return null;
  if (!/^https?:\/\//i.test(val)) {
    throw new MemberSkillServiceError(400, 'INVALID_PORTFOLIO_URL', '作品集链接需以 http:// 或 https:// 开头');
  }
  return val;
}

function normalizeRiceReference(raw: unknown): number | null {
  if (raw === undefined || raw === null || raw === '') return null;
  const num = typeof raw === 'number' ? raw : Number(String(raw).trim());
  if (!Number.isSafeInteger(num) || num <= 0 || num > MAX_RICE_REFERENCE) {
    throw new MemberSkillServiceError(
      400,
      'INVALID_RICE_REFERENCE',
      `稻米参考价需为 1 至 ${MAX_RICE_REFERENCE} 之间的正整数`,
    );
  }
  return num;
}

function parseCctiSummary(row: Record<string, unknown>): MemberSkillCctiSummary | null {
  const rawPersonality = row.ccti_personality;
  if (!rawPersonality || typeof rawPersonality !== 'object') return null;
  const p = rawPersonality as Record<string, unknown>;
  const primaryId = typeof p.primaryId === 'string' ? p.primaryId.trim() : '';
  const primaryCode = typeof p.primaryCode === 'string' ? p.primaryCode.trim() : '';
  const primaryName = typeof p.primaryName === 'string' ? p.primaryName.trim() : '';
  if (!primaryName && !primaryCode) return null;

  const rawEnergy = row.ccti_energy ?? p.energy;
  const energyNum = rawEnergy !== null && rawEnergy !== undefined && Number.isFinite(Number(rawEnergy))
    ? Number(rawEnergy)
    : null;

  return {
    primaryId: primaryId || primaryCode,
    primaryCode,
    primaryName: primaryName || primaryCode,
    energy: energyNum,
    stage: row.ccti_stage ? String(row.ccti_stage) : null,
    linkage: row.ccti_linkage ? String(row.ccti_linkage) : null,
  };
}

function formatSkillRow(
  row: Record<string, unknown>,
  usersMap: Map<string, UserSummary>,
): MemberSkillProfileItem {
  const userId = String(row.user_id);
  const rawTags = row.tags;
  const tags = Array.isArray(rawTags)
    ? rawTags.filter((item): item is string => typeof item === 'string')
    : [];
  const rawImages = row.showcase_images;
  const showcaseImages = Array.isArray(rawImages)
    ? rawImages.filter((item): item is string => typeof item === 'string')
    : [];

  return {
    userId,
    user: usersMap.get(userId) || null,
    headline: String(row.headline),
    bio: String(row.bio),
    tags,
    contactInfo: String(row.contact_info),
    workMode: (String(row.work_mode || 'hybrid') as SkillWorkMode),
    exchangeMode: (String(row.exchange_mode || 'negotiable') as SkillExchangeMode),
    riceReference: row.rice_reference !== null && row.rice_reference !== undefined
      ? toNumber(row.rice_reference)
      : null,
    location: row.location ? String(row.location) : null,
    availabilityNote: row.availability_note ? String(row.availability_note) : null,
    portfolioUrl: row.portfolio_url ? String(row.portfolio_url) : null,
    showcaseImages,
    availabilityStatus: (String(row.availability_status || 'available') as SkillAvailabilityStatus),
    isPublished: Boolean(row.is_published),
    ccti: parseCctiSummary(row),
    createdAt: toIso(row.created_at) || new Date().toISOString(),
    updatedAt: toIso(row.updated_at) || new Date().toISOString(),
  };
}

const BASE_SELECT = `
  SELECT
    s.user_id,
    s.headline,
    s.bio,
    s.tags,
    s.contact_info,
    s.work_mode,
    s.exchange_mode,
    s.rice_reference,
    s.location,
    s.availability_note,
    s.portfolio_url,
    s.showcase_images,
    s.availability_status,
    s.is_published,
    s.created_at,
    s.updated_at,
    c.personality AS ccti_personality,
    c.energy AS ccti_energy,
    c.stage AS ccti_stage,
    c.linkage AS ccti_linkage
  FROM member_skill_profiles s
  LEFT JOIN ccti_profiles c ON c.user_id = s.user_id
`;

export async function listPublishedMemberSkills(params: {
  q?: string;
  workMode?: string;
  exchangeMode?: string;
  availabilityStatus?: string;
  tag?: string;
  limit?: number;
}): Promise<MemberSkillProfileItem[]> {
  const conditions: string[] = ['s.is_published = TRUE'];
  const values: unknown[] = [];

  if (params.workMode && VALID_WORK_MODES.has(params.workMode as SkillWorkMode)) {
    values.push(params.workMode);
    conditions.push(`s.work_mode = $${values.length}`);
  }

  if (params.exchangeMode && VALID_EXCHANGE_MODES.has(params.exchangeMode as SkillExchangeMode)) {
    values.push(params.exchangeMode);
    conditions.push(`s.exchange_mode = $${values.length}`);
  }

  if (
    params.availabilityStatus
    && VALID_AVAILABILITY_STATUSES.has(params.availabilityStatus as SkillAvailabilityStatus)
  ) {
    values.push(params.availabilityStatus);
    conditions.push(`s.availability_status = $${values.length}`);
  }

  const trimmedTag = params.tag?.trim();
  if (trimmedTag) {
    values.push(trimmedTag);
    conditions.push(`EXISTS (SELECT 1 FROM unnest(s.tags) t WHERE LOWER(t) = LOWER($${values.length}))`);
  }

  const limit = Math.min(Math.max(Number(params.limit) || 80, 1), 200);
  values.push(limit);

  const sql = `
    ${BASE_SELECT}
    WHERE ${conditions.join(' AND ')}
    ORDER BY
      CASE WHEN s.availability_status = 'available' THEN 0 ELSE 1 END ASC,
      s.updated_at DESC
    LIMIT $${values.length}
  `;

  const res = await pool.query(sql, values);
  const rows = res.rows as Record<string, unknown>[];
  const usersMap = await loadUsersMap(rows.map((r) => String(r.user_id)));
  let items = rows.map((r) => formatSkillRow(r, usersMap));

  // Filter keyword across both PG fields and Mongo displayName/username so member-name search works seamlessly.
  const q = params.q?.trim().toLowerCase();
  if (q) {
    items = items.filter((item) => {
      const haystacks = [
        item.headline,
        item.bio,
        item.location || '',
        item.availabilityNote || '',
        item.contactInfo,
        item.user?.displayName || '',
        item.user?.username || '',
        item.ccti?.primaryName || '',
        item.ccti?.primaryCode || '',
        ...item.tags,
      ];
      return haystacks.some((h) => h.toLowerCase().includes(q));
    });
  }

  return items;
}

export async function getMyMemberSkill(userId: string): Promise<MemberSkillProfileItem | null> {
  const res = await pool.query(
    `${BASE_SELECT} WHERE s.user_id = $1`,
    [userId],
  );
  if (res.rows.length === 0) return null;
  const row = res.rows[0] as Record<string, unknown>;
  const usersMap = await loadUsersMap([userId]);
  return formatSkillRow(row, usersMap);
}

export async function getMemberSkillByUserId(
  targetUserId: string,
  viewerUserId: string,
): Promise<MemberSkillProfileItem> {
  const trimmed = (targetUserId || '').trim();
  if (!trimmed) {
    throw new MemberSkillServiceError(404, 'SKILL_PROFILE_NOT_FOUND', '未找到该成员的技能档案');
  }
  const res = await pool.query(
    `${BASE_SELECT} WHERE s.user_id = $1`,
    [trimmed],
  );
  if (res.rows.length === 0) {
    throw new MemberSkillServiceError(404, 'SKILL_PROFILE_NOT_FOUND', '未找到该成员的技能档案');
  }
  const row = res.rows[0] as Record<string, unknown>;
  if (!row.is_published && trimmed !== viewerUserId) {
    throw new MemberSkillServiceError(404, 'SKILL_PROFILE_NOT_FOUND', '该成员的技能档案已隐藏');
  }
  const usersMap = await loadUsersMap([trimmed]);
  return formatSkillRow(row, usersMap);
}

export async function upsertMyMemberSkill(
  userId: string,
  input: UpsertMemberSkillInput,
): Promise<MemberSkillProfileItem> {
  const headline = normalizeRequiredText(input.headline, 2, 80, '技能定位 / 头衔');
  const bio = normalizeRequiredText(input.bio, 5, 1500, '擅长方向与可提供的互助说明');
  const tags = normalizeTags(input.tags);
  const contactInfo = normalizeRequiredText(input.contactInfo, 2, 200, '联系方式');

  const workMode: SkillWorkMode = input.workMode && VALID_WORK_MODES.has(input.workMode)
    ? input.workMode
    : 'hybrid';
  const exchangeMode: SkillExchangeMode =
    input.exchangeMode && VALID_EXCHANGE_MODES.has(input.exchangeMode)
      ? input.exchangeMode
      : 'negotiable';
  const availabilityStatus: SkillAvailabilityStatus =
    input.availabilityStatus && VALID_AVAILABILITY_STATUSES.has(input.availabilityStatus)
      ? input.availabilityStatus
      : 'available';
  const isPublished = input.isPublished === undefined ? true : Boolean(input.isPublished);

  const riceReference = normalizeRiceReference(input.riceReference);
  const location = normalizeOptionalText(input.location, 80, '所在城市或村落');
  const availabilityNote = normalizeOptionalText(input.availabilityNote, 160, '可协作时段备注');
  const portfolioUrl = normalizePortfolioUrl(input.portfolioUrl);
  const showcaseImages = normalizeShowcaseImages(input.showcaseImages);

  await pool.query(
    `INSERT INTO member_skill_profiles (
       user_id, headline, bio, tags, contact_info,
       work_mode, exchange_mode, rice_reference, location,
       availability_note, portfolio_url, showcase_images,
       availability_status, is_published, created_at, updated_at
     )
     VALUES (
       $1, $2, $3, $4, $5,
       $6, $7, $8, $9,
       $10, $11, $12::jsonb,
       $13, $14, NOW(), NOW()
     )
     ON CONFLICT (user_id) DO UPDATE SET
       headline = EXCLUDED.headline,
       bio = EXCLUDED.bio,
       tags = EXCLUDED.tags,
       contact_info = EXCLUDED.contact_info,
       work_mode = EXCLUDED.work_mode,
       exchange_mode = EXCLUDED.exchange_mode,
       rice_reference = EXCLUDED.rice_reference,
       location = EXCLUDED.location,
       availability_note = EXCLUDED.availability_note,
       portfolio_url = EXCLUDED.portfolio_url,
       showcase_images = EXCLUDED.showcase_images,
       availability_status = EXCLUDED.availability_status,
       is_published = EXCLUDED.is_published,
       updated_at = NOW()`,
    [
      userId,
      headline,
      bio,
      tags,
      contactInfo,
      workMode,
      exchangeMode,
      riceReference,
      location,
      availabilityNote,
      portfolioUrl,
      JSON.stringify(showcaseImages),
      availabilityStatus,
      isPublished,
    ],
  );

  const saved = await getMyMemberSkill(userId);
  if (!saved) {
    throw new MemberSkillServiceError(500, 'SKILL_SAVE_FAILED', '技能档案保存失败，请重试');
  }
  return saved;
}

export async function updateMyMemberSkillStatus(
  userId: string,
  patch: {
    availabilityStatus?: SkillAvailabilityStatus;
    isPublished?: boolean;
  },
): Promise<MemberSkillProfileItem> {
  const sets: string[] = [];
  const values: unknown[] = [userId];

  if (patch.availabilityStatus !== undefined) {
    if (!VALID_AVAILABILITY_STATUSES.has(patch.availabilityStatus)) {
      throw new MemberSkillServiceError(400, 'INVALID_STATUS', '无效的可约状态');
    }
    values.push(patch.availabilityStatus);
    sets.push(`availability_status = $${values.length}`);
  }

  if (patch.isPublished !== undefined) {
    values.push(Boolean(patch.isPublished));
    sets.push(`is_published = $${values.length}`);
  }

  if (sets.length === 0) {
    throw new MemberSkillServiceError(400, 'EMPTY_PATCH', '未指定需要更新的状态');
  }

  sets.push('updated_at = NOW()');

  const res = await pool.query(
    `UPDATE member_skill_profiles
     SET ${sets.join(', ')}
     WHERE user_id = $1
     RETURNING user_id`,
    values,
  );
  if (res.rows.length === 0) {
    throw new MemberSkillServiceError(404, 'SKILL_PROFILE_NOT_FOUND', '你还没有创建技能档案卡');
  }

  const updated = await getMyMemberSkill(userId);
  if (!updated) {
    throw new MemberSkillServiceError(404, 'SKILL_PROFILE_NOT_FOUND', '未找到技能档案卡');
  }
  return updated;
}

export async function deleteMyMemberSkill(userId: string): Promise<{ deleted: boolean }> {
  const res = await pool.query(
    'DELETE FROM member_skill_profiles WHERE user_id = $1 RETURNING user_id',
    [userId],
  );
  return { deleted: res.rows.length > 0 };
}
