import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Pool, PoolClient } from 'pg';
import {
  BountyServiceError,
  LedgerItem,
  ReviewAction,
  UserSummary,
  WalletSnapshot,
  formatWalletRow,
  getMyPoints,
  getWalletSnapshot,
  loadUsersMap,
  parsePositiveIntAmount,
  toIso,
  toNumber,
  withTransaction,
} from './bountyPointsService';
import {
  RicePayoutRecord,
  RicePoolStatus,
  executeRicePayout,
  getLiveRiceWalletForUser,
  getPoolStatus,
  isRicePayoutConfigured,
  listPayoutsForSources,
} from './ricePayoutService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pool } = require('../config/db-pg') as { pool: Pool };

export type EnterpriseOrgType = 'local_merchant' | 'creative_coop' | 'partner_company' | 'village_org';
export type EnterpriseStatus = 'pending' | 'approved' | 'rejected' | 'disabled';
export type DemandWorkMode = 'remote' | 'onsite' | 'hybrid';
export type EnterpriseDemandStatus =
  | 'draft'
  | 'pending_review'
  | 'rejected'
  | 'open'
  | 'claimed'
  | 'submitted'
  | 'completed'
  | 'cancelled';

export type ContractTemplateKey = 'guide' | 'cooperation' | 'agency';
export type ContractSlot = 'enterprise' | 'claimer_cooperation' | 'claimer_agency';

export interface ContractAttachment {
  url: string;
  fileName: string;
  size: number | null;
  uploadedAt: string;
}

export interface ContractTemplateDescriptor {
  key: ContractTemplateKey;
  diskName: string;
  downloadName: string;
  contentType: string;
}

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export const CONTRACT_TEMPLATES: Record<ContractTemplateKey, ContractTemplateDescriptor> = {
  guide: {
    key: 'guide',
    diskName: 'scene-guide.docx',
    downloadName: '场景介绍.docx',
    contentType: DOCX_MIME,
  },
  cooperation: {
    key: 'cooperation',
    diskName: 'cooperation-agreement.docx',
    downloadName: '项目合作服务协议（含项目确认单）.docx',
    contentType: DOCX_MIME,
  },
  agency: {
    key: 'agency',
    diskName: 'agency-agreement.docx',
    downloadName: '项目中介服务协议（含项目介绍确认单）.docx',
    contentType: DOCX_MIME,
  },
};

export function resolveContractTemplateFile(key: string): {
  descriptor: ContractTemplateDescriptor;
  filePath: string;
} {
  if (key !== 'guide' && key !== 'cooperation' && key !== 'agency') {
    throw new BountyServiceError(404, 'TEMPLATE_NOT_FOUND', '未找到对应的协议模板');
  }
  const descriptor = CONTRACT_TEMPLATES[key];
  const filePath = path.resolve(__dirname, '../assets/contracts', descriptor.diskName);
  if (!fs.existsSync(filePath)) {
    throw new BountyServiceError(500, 'TEMPLATE_MISSING', '服务端协议模板文件缺失，请联系管理员');
  }
  return { descriptor, filePath };
}

export interface EnterpriseProfileItem {
  id: string;
  userId: string;
  user: UserSummary | null;
  name: string;
  orgType: EnterpriseOrgType;
  contactName: string;
  contactInfo: string;
  location: string | null;
  description: string | null;
  qualificationImages: string[];
  status: EnterpriseStatus;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  wallet?: WalletSnapshot;
  demandCount?: number;
}

export interface EnterpriseDemandItem {
  id: string;
  enterpriseId: string;
  enterprise: {
    id: string;
    name: string;
    orgType: EnterpriseOrgType;
    location: string | null;
    status: EnterpriseStatus;
    contactName: string;
    contactInfo: string;
  };
  ownerUserId: string;
  owner: UserSummary | null;
  title: string;
  background: string;
  workMode: DemandWorkMode;
  deliverables: string;
  providedResources: string | null;
  acceptanceLead: string;
  acceptanceContact: string;
  tags: string[];
  rewardAmount: number;
  escrowAmount: number;
  deadline: string | null;
  status: EnterpriseDemandStatus;
  adminReviewNote: string | null;
  adminReviewedBy: string | null;
  adminReviewedAt: string | null;
  claimerId: string | null;
  claimer: UserSummary | null;
  proofText: string | null;
  proofImages: string[];
  proofLink: string | null;
  reviewNote: string | null;
  claimedAt: string | null;
  submittedAt: string | null;
  completedAt: string | null;
  enterpriseContract: ContractAttachment | null;
  claimerCooperationContract: ContractAttachment | null;
  claimerAgencyContract: ContractAttachment | null;
  hasEnterpriseContract: boolean;
  hasClaimerContracts: boolean;
  createdAt: string;
  updatedAt: string;
  payouts?: RicePayoutRecord[];
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_ORG_TYPES = new Set<EnterpriseOrgType>(['local_merchant', 'creative_coop', 'partner_company', 'village_org']);
const VALID_WORK_MODES = new Set<DemandWorkMode>(['remote', 'onsite', 'hybrid']);
const CONTRACT_UPLOAD_URL_REGEX = /^\/api\/uploads\/[A-Za-z0-9._-]{1,128}\.(docx|doc|pdf|jpg|jpeg|png|webp)$/i;
const CONTRACT_TEMPLATE_URL_REGEX = /^template:(cooperation|agency)$/;

function sanitizeContractFileName(raw: unknown, fallback: string): string {
  const cleaned = typeof raw === 'string'
    ? raw.replace(/[/\\<>:"|?*\x00-\x1f]/g, '_').trim().slice(0, 160)
    : '';
  return cleaned || fallback;
}

function parseStoredContractAttachment(raw: unknown): ContractAttachment | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const url = typeof obj.url === 'string' ? obj.url.trim() : '';
  if (!url) return null;
  if (!CONTRACT_UPLOAD_URL_REGEX.test(url) && !CONTRACT_TEMPLATE_URL_REGEX.test(url)) {
    return null;
  }
  const fallbackName = url.startsWith('template:agency')
    ? CONTRACT_TEMPLATES.agency.downloadName
    : url.startsWith('template:cooperation')
      ? CONTRACT_TEMPLATES.cooperation.downloadName
      : path.basename(url);
  const sizeVal = typeof obj.size === 'number' && Number.isFinite(obj.size) && obj.size >= 0
    ? Math.floor(obj.size)
    : null;
  const uploadedAt = typeof obj.uploadedAt === 'string' && obj.uploadedAt.trim()
    ? obj.uploadedAt.trim()
    : new Date().toISOString();
  return {
    url,
    fileName: sanitizeContractFileName(obj.fileName, fallbackName),
    size: sizeVal,
    uploadedAt,
  };
}

function sanitizeContractAttachmentInput(
  raw: unknown,
  fieldLabel: string,
  allowedExistingTemplateUrl?: string | null,
): ContractAttachment | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw !== 'object') {
    throw new BountyServiceError(400, 'INVALID_CONTRACT', `${fieldLabel}附件格式无效`);
  }
  const obj = raw as Record<string, unknown>;
  const url = typeof obj.url === 'string' ? obj.url.trim() : '';
  const isUploaded = CONTRACT_UPLOAD_URL_REGEX.test(url);
  const isPreservedTemplate = Boolean(
    allowedExistingTemplateUrl &&
    CONTRACT_TEMPLATE_URL_REGEX.test(allowedExistingTemplateUrl) &&
    url === allowedExistingTemplateUrl,
  );
  if (!isUploaded && !isPreservedTemplate) {
    throw new BountyServiceError(
      400,
      'INVALID_CONTRACT_FILE',
      `${fieldLabel}附件仅支持通过平台上传的 Word(.docx/.doc)、PDF 或清晰扫描图片(.jpg/.png/.webp)`,
    );
  }
  const fallbackName = isPreservedTemplate
    ? (url === 'template:agency' ? CONTRACT_TEMPLATES.agency.downloadName : CONTRACT_TEMPLATES.cooperation.downloadName)
    : path.basename(url);
  const sizeVal = typeof obj.size === 'number' && Number.isFinite(obj.size) && obj.size >= 0
    ? Math.floor(obj.size)
    : null;
  const uploadedAt = typeof obj.uploadedAt === 'string' && !Number.isNaN(Date.parse(obj.uploadedAt))
    ? new Date(obj.uploadedAt).toISOString()
    : new Date().toISOString();

  return {
    url,
    fileName: sanitizeContractFileName(obj.fileName, fallbackName),
    size: sizeVal,
    uploadedAt,
  };
}

function assertUuid(id: string, code = 'NOT_FOUND', msg = '记录不存在'): string {
  const trimmed = (id || '').trim();
  if (!UUID_REGEX.test(trimmed)) {
    throw new BountyServiceError(404, code, msg);
  }
  return trimmed;
}

function sanitizeImageList(raw: unknown, max = 6): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim())
    .filter((v) => v.length > 0 && v.length <= 1024 && (v.startsWith('/') || /^https?:\/\//i.test(v)))
    .slice(0, max);
}

function sanitizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const cleaned = raw
    .filter((t): t is string => typeof t === 'string')
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && t.length <= 24);
  return Array.from(new Set(cleaned)).slice(0, 6);
}

function sanitizeOptionalUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const link = raw.trim();
  if (!/^https?:\/\//i.test(link) || link.length > 1024) {
    throw new BountyServiceError(400, 'INVALID_PROOF_LINK', '交付链接需以 http:// 或 https:// 开头');
  }
  return link;
}

function parseDeadline(raw: unknown): Date | null {
  if (!raw || typeof raw !== 'string' || !raw.trim()) return null;
  const d = new Date(raw.trim());
  if (Number.isNaN(d.getTime())) {
    throw new BountyServiceError(400, 'INVALID_DEADLINE', '期望截止日期格式无效');
  }
  return d;
}

async function ensureAndLockWallet(client: PoolClient, userId: string): Promise<WalletSnapshot> {
  await client.query(
    `INSERT INTO point_wallets (user_id, available_balance, frozen_balance)
     VALUES ($1, 0, 0)
     ON CONFLICT (user_id) DO NOTHING`,
    [userId],
  );
  const res = await client.query(
    `SELECT user_id, available_balance, frozen_balance, updated_at
     FROM point_wallets
     WHERE user_id = $1
     FOR UPDATE`,
    [userId],
  );
  return formatWalletRow(userId, res.rows[0]);
}

async function lockTwoWalletsInOrder(
  client: PoolClient,
  userA: string,
  userB: string,
): Promise<Map<string, WalletSnapshot>> {
  const ordered = userA === userB ? [userA] : [userA, userB].sort();
  const map = new Map<string, WalletSnapshot>();
  for (const uid of ordered) {
    map.set(uid, await ensureAndLockWallet(client, uid));
  }
  return map;
}

function formatEnterpriseRow(
  row: Record<string, unknown>,
  usersMap: Map<string, UserSummary>,
  walletMap?: Map<string, WalletSnapshot>,
  demandCountMap?: Map<string, number>,
): EnterpriseProfileItem {
  const userId = String(row.user_id);
  const id = String(row.id);
  const imgs = Array.isArray(row.qualification_images)
    ? row.qualification_images.filter((v): v is string => typeof v === 'string')
    : [];
  const item: EnterpriseProfileItem = {
    id,
    userId,
    user: usersMap.get(userId) || null,
    name: String(row.name),
    orgType: String(row.org_type) as EnterpriseOrgType,
    contactName: String(row.contact_name),
    contactInfo: String(row.contact_info),
    location: row.location ? String(row.location) : null,
    description: row.description ? String(row.description) : null,
    qualificationImages: imgs,
    status: String(row.status) as EnterpriseStatus,
    reviewNote: row.review_note ? String(row.review_note) : null,
    reviewedBy: row.reviewed_by ? String(row.reviewed_by) : null,
    reviewedAt: toIso(row.reviewed_at),
    createdAt: toIso(row.created_at) || new Date().toISOString(),
    updatedAt: toIso(row.updated_at) || new Date().toISOString(),
  };
  if (walletMap) {
    item.wallet = walletMap.get(userId) || {
      userId,
      availableBalance: 0,
      frozenBalance: 0,
      updatedAt: null,
    };
  }
  if (demandCountMap) {
    item.demandCount = demandCountMap.get(id) || 0;
  }
  return item;
}

interface DemandViewerContext {
  userId?: string;
  isAdmin?: boolean;
}

function formatDemandRow(
  row: Record<string, unknown>,
  usersMap: Map<string, UserSummary>,
  viewer?: DemandViewerContext,
): EnterpriseDemandItem {
  const ownerUserId = String(row.owner_user_id);
  const claimerId = row.claimer_id ? String(row.claimer_id) : null;
  const rawImages = row.proof_images;
  const proofImages = Array.isArray(rawImages)
    ? rawImages.filter((v): v is string => typeof v === 'string')
    : [];
  const rawTags = row.tags;
  const tags = Array.isArray(rawTags)
    ? rawTags.filter((v): v is string => typeof v === 'string')
    : [];

  const isAdmin = Boolean(viewer?.isAdmin);
  const isOwner = Boolean(viewer?.userId && ownerUserId === viewer.userId);
  const isClaimer = Boolean(viewer?.userId && claimerId && claimerId === viewer.userId);

  const entContract = parseStoredContractAttachment(row.enterprise_contract);
  const coopContract = parseStoredContractAttachment(row.claimer_cooperation_contract);
  const agencyContract = parseStoredContractAttachment(row.claimer_agency_contract);

  return {
    id: String(row.id),
    enterpriseId: String(row.enterprise_id),
    enterprise: {
      id: String(row.enterprise_id),
      name: String(row.enterprise_name || ''),
      orgType: String(row.enterprise_org_type || 'local_merchant') as EnterpriseOrgType,
      location: row.enterprise_location ? String(row.enterprise_location) : null,
      status: String(row.enterprise_status || 'approved') as EnterpriseStatus,
      contactName: String(row.enterprise_contact_name || ''),
      contactInfo: String(row.enterprise_contact_info || ''),
    },
    ownerUserId,
    owner: usersMap.get(ownerUserId) || null,
    title: String(row.title),
    background: String(row.background),
    workMode: String(row.work_mode) as DemandWorkMode,
    deliverables: String(row.deliverables),
    providedResources: row.provided_resources ? String(row.provided_resources) : null,
    acceptanceLead: String(row.acceptance_lead),
    acceptanceContact: String(row.acceptance_contact),
    tags,
    rewardAmount: toNumber(row.reward_amount),
    escrowAmount: toNumber(row.escrow_amount),
    deadline: toIso(row.deadline),
    status: String(row.status) as EnterpriseDemandStatus,
    adminReviewNote: row.admin_review_note ? String(row.admin_review_note) : null,
    adminReviewedBy: row.admin_reviewed_by ? String(row.admin_reviewed_by) : null,
    adminReviewedAt: toIso(row.admin_reviewed_at),
    claimerId,
    claimer: claimerId ? (usersMap.get(claimerId) || null) : null,
    proofText: row.proof_text ? String(row.proof_text) : null,
    proofImages,
    proofLink: row.proof_link ? String(row.proof_link) : null,
    reviewNote: row.review_note ? String(row.review_note) : null,
    claimedAt: toIso(row.claimed_at),
    submittedAt: toIso(row.submitted_at),
    completedAt: toIso(row.completed_at),
    enterpriseContract: entContract,
    claimerCooperationContract: (isAdmin || isOwner || isClaimer) ? coopContract : null,
    claimerAgencyContract: (isAdmin || isClaimer) ? agencyContract : null,
    hasEnterpriseContract: Boolean(entContract),
    hasClaimerContracts: Boolean(coopContract && agencyContract),
    createdAt: toIso(row.created_at) || new Date().toISOString(),
    updatedAt: toIso(row.updated_at) || new Date().toISOString(),
  };
}

const DEMAND_SELECT_SQL = `
  SELECT d.*,
         e.name AS enterprise_name,
         e.org_type AS enterprise_org_type,
         e.location AS enterprise_location,
         e.status AS enterprise_status,
         e.contact_name AS enterprise_contact_name,
         e.contact_info AS enterprise_contact_info
  FROM enterprise_demands d
  JOIN enterprise_profiles e ON e.id = d.enterprise_id
`;

async function enrichDemands(
  rows: Record<string, unknown>[],
  viewer?: DemandViewerContext,
): Promise<EnterpriseDemandItem[]> {
  if (rows.length === 0) return [];
  const ids: Array<string | null> = [];
  const demandIds: string[] = [];
  for (const r of rows) {
    demandIds.push(String(r.id));
    ids.push(String(r.owner_user_id));
    if (r.claimer_id) ids.push(String(r.claimer_id));
  }
  const [usersMap, payoutsMap] = await Promise.all([
    loadUsersMap(ids),
    listPayoutsForSources('demand', demandIds).catch(() => new Map<string, RicePayoutRecord[]>()),
  ]);
  return rows.map((r) => {
    const item = formatDemandRow(r, usersMap, viewer);
    item.payouts = payoutsMap.get(item.id) || [];
    return item;
  });
}

async function fetchDemandByIdWithJoin(clientOrPool: Pool | PoolClient, id: string): Promise<Record<string, unknown> | null> {
  const res = await clientOrPool.query(`${DEMAND_SELECT_SQL} WHERE d.id = $1`, [id]);
  return res.rows[0] || null;
}

function validateEnterpriseInput(input: {
  name?: unknown;
  orgType?: unknown;
  contactName?: unknown;
  contactInfo?: unknown;
  location?: unknown;
  description?: unknown;
  qualificationImages?: unknown;
}) {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (name.length < 2 || name.length > 80) {
    throw new BountyServiceError(400, 'INVALID_NAME', '企业/商户名称需为 2 至 80 个字符');
  }
  const orgType = typeof input.orgType === 'string' ? (input.orgType.trim() as EnterpriseOrgType) : ('' as EnterpriseOrgType);
  if (!VALID_ORG_TYPES.has(orgType)) {
    throw new BountyServiceError(400, 'INVALID_ORG_TYPE', '请选择有效的主体类型');
  }
  const contactName = typeof input.contactName === 'string' ? input.contactName.trim() : '';
  if (contactName.length < 1 || contactName.length > 40) {
    throw new BountyServiceError(400, 'INVALID_CONTACT_NAME', '请填写联系人姓名（1 至 40 字符）');
  }
  const contactInfo = typeof input.contactInfo === 'string' ? input.contactInfo.trim() : '';
  if (contactInfo.length < 2 || contactInfo.length > 120) {
    throw new BountyServiceError(400, 'INVALID_CONTACT_INFO', '请填写有效的联系方式（手机或微信号）');
  }
  const location = typeof input.location === 'string' && input.location.trim()
    ? input.location.trim().slice(0, 120)
    : null;
  const description = typeof input.description === 'string' && input.description.trim()
    ? input.description.trim().slice(0, 1000)
    : null;
  const qualificationImages = sanitizeImageList(input.qualificationImages, 6);

  return {
    name,
    orgType,
    contactName,
    contactInfo,
    location,
    description,
    qualificationImages,
  };
}

function validateDemandInput(
  input: {
    title?: unknown;
    background?: unknown;
    workMode?: unknown;
    deliverables?: unknown;
    providedResources?: unknown;
    acceptanceLead?: unknown;
    acceptanceContact?: unknown;
    tags?: unknown;
    rewardAmount?: unknown;
    deadline?: unknown;
    enterpriseContract?: unknown;
  },
  existingEnterpriseContractUrl?: string | null,
) {
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  if (title.length < 2 || title.length > 100) {
    throw new BountyServiceError(400, 'INVALID_TITLE', '需求标题需为 2 至 100 个字符');
  }
  const background = typeof input.background === 'string' ? input.background.trim() : '';
  if (background.length < 5 || background.length > 4000) {
    throw new BountyServiceError(400, 'INVALID_BACKGROUND', '需求背景说明需为 5 至 4000 个字符');
  }
  const workMode = typeof input.workMode === 'string' ? (input.workMode.trim() as DemandWorkMode) : ('' as DemandWorkMode);
  if (!VALID_WORK_MODES.has(workMode)) {
    throw new BountyServiceError(400, 'INVALID_WORK_MODE', '请选择有效的工作方式');
  }
  const deliverables = typeof input.deliverables === 'string' ? input.deliverables.trim() : '';
  if (deliverables.length < 3 || deliverables.length > 2000) {
    throw new BountyServiceError(400, 'INVALID_DELIVERABLES', '请填写期望交付物（3 至 2000 个字符）');
  }
  const providedResources = typeof input.providedResources === 'string' && input.providedResources.trim()
    ? input.providedResources.trim().slice(0, 2000)
    : null;
  const acceptanceLead = typeof input.acceptanceLead === 'string' ? input.acceptanceLead.trim() : '';
  if (acceptanceLead.length < 1 || acceptanceLead.length > 40) {
    throw new BountyServiceError(400, 'INVALID_ACCEPTANCE_LEAD', '请填写验收负责人');
  }
  const acceptanceContact = typeof input.acceptanceContact === 'string' ? input.acceptanceContact.trim() : '';
  if (acceptanceContact.length < 2 || acceptanceContact.length > 120) {
    throw new BountyServiceError(400, 'INVALID_ACCEPTANCE_CONTACT', '请填写验收人联系方式（手机或微信）');
  }
  const rewardAmount = parsePositiveIntAmount(input.rewardAmount, '稻米悬赏金额');
  const tags = sanitizeTags(input.tags);
  const deadline = parseDeadline(input.deadline);
  const hasContractField = Object.prototype.hasOwnProperty.call(input, 'enterpriseContract');
  const enterpriseContract = hasContractField
    ? sanitizeContractAttachmentInput(input.enterpriseContract, '《项目合作服务协议》', existingEnterpriseContractUrl)
    : undefined;

  return {
    title,
    background,
    workMode,
    deliverables,
    providedResources,
    acceptanceLead,
    acceptanceContact,
    tags,
    rewardAmount,
    deadline,
    enterpriseContract,
  };
}

async function requireApprovedEnterprise(
  client: PoolClient,
  userId: string,
): Promise<Record<string, unknown>> {
  const res = await client.query(
    'SELECT * FROM enterprise_profiles WHERE user_id = $1 FOR UPDATE',
    [userId],
  );
  const profile = res.rows[0];
  if (!profile) {
    throw new BountyServiceError(403, 'ENTERPRISE_NOT_FOUND', '您尚未提交企业入驻申请');
  }
  if (profile.status === 'disabled') {
    throw new BountyServiceError(403, 'ENTERPRISE_DISABLED', '您的企业资质已被平台停用，暂无法执行发包操作');
  }
  if (profile.status !== 'approved') {
    throw new BountyServiceError(403, 'ENTERPRISE_NOT_APPROVED', '企业入驻审核通过后方可使用工作台');
  }
  return profile;
}

/* ==================== Enterprise Profile & Onboarding ==================== */

export async function getMyEnterpriseProfile(userId: string): Promise<{
  enterprise: EnterpriseProfileItem | null;
  wallet: WalletSnapshot;
}> {
  const [res, wallet] = await Promise.all([
    pool.query('SELECT * FROM enterprise_profiles WHERE user_id = $1', [userId]),
    getWalletSnapshot(userId),
  ]);
  if (res.rows.length === 0) {
    return { enterprise: null, wallet };
  }
  const usersMap = await loadUsersMap([userId]);
  return {
    enterprise: formatEnterpriseRow(res.rows[0], usersMap),
    wallet,
  };
}

export async function applyEnterpriseProfile(
  userId: string,
  input: Record<string, unknown>,
): Promise<EnterpriseProfileItem> {
  const clean = validateEnterpriseInput(input);
  const row = await withTransaction(async (client) => {
    const existingRes = await client.query(
      'SELECT * FROM enterprise_profiles WHERE user_id = $1 FOR UPDATE',
      [userId],
    );
    if (existingRes.rows.length === 0) {
      const inserted = await client.query(
        `INSERT INTO enterprise_profiles
          (user_id, name, org_type, contact_name, contact_info, location, description, qualification_images, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, 'pending')
         RETURNING *`,
        [
          userId,
          clean.name,
          clean.orgType,
          clean.contactName,
          clean.contactInfo,
          clean.location,
          clean.description,
          JSON.stringify(clean.qualificationImages),
        ],
      );
      return inserted.rows[0];
    }

    const existing = existingRes.rows[0];
    if (existing.status === 'approved') {
      throw new BountyServiceError(409, 'ALREADY_APPROVED', '您已通过企业入驻认证，请直接在企业资料页修改信息');
    }
    if (existing.status === 'disabled') {
      throw new BountyServiceError(403, 'ENTERPRISE_DISABLED', '当前企业账号已被平台停用，请联系运营管理员处理');
    }

    const updated = await client.query(
      `UPDATE enterprise_profiles
       SET name = $2,
           org_type = $3,
           contact_name = $4,
           contact_info = $5,
           location = $6,
           description = $7,
           qualification_images = $8::jsonb,
           status = 'pending',
           review_note = NULL,
           reviewed_by = NULL,
           reviewed_at = NULL,
           updated_at = NOW()
       WHERE user_id = $1
       RETURNING *`,
      [
        userId,
        clean.name,
        clean.orgType,
        clean.contactName,
        clean.contactInfo,
        clean.location,
        clean.description,
        JSON.stringify(clean.qualificationImages),
      ],
    );
    return updated.rows[0];
  });

  const usersMap = await loadUsersMap([userId]);
  return formatEnterpriseRow(row, usersMap);
}

export async function updateApprovedEnterpriseProfile(
  userId: string,
  input: Record<string, unknown>,
): Promise<EnterpriseProfileItem> {
  const clean = validateEnterpriseInput(input);
  const row = await withTransaction(async (client) => {
    await requireApprovedEnterprise(client, userId);
    const updated = await client.query(
      `UPDATE enterprise_profiles
       SET name = $2,
           org_type = $3,
           contact_name = $4,
           contact_info = $5,
           location = $6,
           description = $7,
           qualification_images = $8::jsonb,
           updated_at = NOW()
       WHERE user_id = $1
       RETURNING *`,
      [
        userId,
        clean.name,
        clean.orgType,
        clean.contactName,
        clean.contactInfo,
        clean.location,
        clean.description,
        JSON.stringify(clean.qualificationImages),
      ],
    );
    return updated.rows[0];
  });
  const usersMap = await loadUsersMap([userId]);
  return formatEnterpriseRow(row, usersMap);
}

export async function getEnterpriseOverview(userId: string): Promise<{
  enterprise: EnterpriseProfileItem;
  wallet: WalletSnapshot;
  ledger: LedgerItem[];
  riceMode: boolean;
  ricePool: RicePoolStatus | null;
  counts: {
    draft: number;
    pendingReview: number;
    rejected: number;
    open: number;
    claimed: number;
    submitted: number;
    completed: number;
    total: number;
  };
}> {
  const profRes = await pool.query('SELECT * FROM enterprise_profiles WHERE user_id = $1', [userId]);
  const prof = profRes.rows[0];
  if (!prof) {
    throw new BountyServiceError(403, 'ENTERPRISE_NOT_FOUND', '您尚未提交企业入驻申请');
  }
  const riceMode = isRicePayoutConfigured();
  const [{ wallet, ledger }, ricePool, countRes, usersMap] = await Promise.all([
    getMyPoints(userId, 20),
    riceMode ? getPoolStatus().catch(() => null) : Promise.resolve(null),
    pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'draft') AS draft_count,
         COUNT(*) FILTER (WHERE status = 'pending_review') AS pending_count,
         COUNT(*) FILTER (WHERE status = 'rejected') AS rejected_count,
         COUNT(*) FILTER (WHERE status = 'open') AS open_count,
         COUNT(*) FILTER (WHERE status = 'claimed') AS claimed_count,
         COUNT(*) FILTER (WHERE status = 'submitted') AS submitted_count,
         COUNT(*) FILTER (WHERE status = 'completed') AS completed_count,
         COUNT(*) FILTER (WHERE status <> 'cancelled') AS total_count
       FROM enterprise_demands
       WHERE owner_user_id = $1`,
      [userId],
    ),
    loadUsersMap([userId]),
  ]);
  const row = countRes.rows[0] || {};
  return {
    enterprise: formatEnterpriseRow(prof, usersMap),
    wallet,
    ledger,
    riceMode,
    ricePool,
    counts: {
      draft: toNumber(row.draft_count),
      pendingReview: toNumber(row.pending_count),
      rejected: toNumber(row.rejected_count),
      open: toNumber(row.open_count),
      claimed: toNumber(row.claimed_count),
      submitted: toNumber(row.submitted_count),
      completed: toNumber(row.completed_count),
      total: toNumber(row.total_count),
    },
  };
}

/* ==================== Enterprise Demand Workbench CRUD & Lifecycle ==================== */

export async function listMyEnterpriseDemands(
  userId: string,
  status?: string,
): Promise<EnterpriseDemandItem[]> {
  const conditions = ['d.owner_user_id = $1'];
  const params: unknown[] = [userId];
  if (status && status !== 'all') {
    params.push(status);
    conditions.push(`d.status = $${params.length}`);
  } else {
    conditions.push(`d.status <> 'cancelled'`);
  }
  const res = await pool.query(
    `${DEMAND_SELECT_SQL}
     WHERE ${conditions.join(' AND ')}
     ORDER BY
       CASE WHEN d.status = 'submitted' THEN 0
            WHEN d.status = 'rejected' THEN 1
            WHEN d.status = 'pending_review' THEN 2
            ELSE 3 END,
       d.updated_at DESC
     LIMIT 100`,
    params,
  );
  return enrichDemands(res.rows, { userId });
}

export async function createEnterpriseDemand(
  userId: string,
  input: Record<string, unknown>,
  submitForReview = false,
): Promise<{ demand: EnterpriseDemandItem; wallet: WalletSnapshot }> {
  const clean = validateDemandInput(input);
  const enterpriseContract = clean.enterpriseContract ?? null;

  if (submitForReview && !enterpriseContract) {
    throw new BountyServiceError(
      400,
      'CONTRACT_REQUIRED',
      '提交审核前请先上传甲方已签署的《项目合作服务协议》附件',
    );
  }

  const { demandRow, wallet } = await withTransaction(async (client) => {
    const enterprise = await requireApprovedEnterprise(client, userId);

    let walletSnapshot: WalletSnapshot;
    let status: EnterpriseDemandStatus = 'draft';
    let escrowAmount = 0;
    const riceMode = isRicePayoutConfigured();

    if (submitForReview && riceMode) {
      // Pure Budget Pool Mode (1A): no local virtual balance freeze required.
      walletSnapshot = await ensureAndLockWallet(client, userId);
      status = 'pending_review';
      escrowAmount = 0;
    } else if (submitForReview) {
      const currentWallet = await ensureAndLockWallet(client, userId);
      if (currentWallet.availableBalance < clean.rewardAmount) {
        throw new BountyServiceError(
          400,
          'INSUFFICIENT_BALANCE',
          `可用稻米不足：需要 ${clean.rewardAmount} 稻米，当前可用 ${currentWallet.availableBalance} 稻米`,
        );
      }
      const updatedWallet = await client.query(
        `UPDATE point_wallets
         SET available_balance = available_balance - $2,
             frozen_balance = frozen_balance + $2,
             updated_at = NOW()
         WHERE user_id = $1
         RETURNING user_id, available_balance, frozen_balance, updated_at`,
        [userId, clean.rewardAmount],
      );
      walletSnapshot = formatWalletRow(userId, updatedWallet.rows[0]);
      status = 'pending_review';
      escrowAmount = clean.rewardAmount;
    } else {
      walletSnapshot = await ensureAndLockWallet(client, userId);
    }

    const inserted = await client.query(
      `INSERT INTO enterprise_demands
        (enterprise_id, owner_user_id, title, background, work_mode, deliverables,
         provided_resources, acceptance_lead, acceptance_contact, tags,
         reward_amount, escrow_amount, deadline, status, enterprise_contract)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15::jsonb)
       RETURNING id`,
      [
        enterprise.id,
        userId,
        clean.title,
        clean.background,
        clean.workMode,
        clean.deliverables,
        clean.providedResources,
        clean.acceptanceLead,
        clean.acceptanceContact,
        clean.tags,
        clean.rewardAmount,
        escrowAmount,
        clean.deadline,
        status,
        enterpriseContract ? JSON.stringify(enterpriseContract) : null,
      ],
    );
    const demandId = String(inserted.rows[0].id);

    if (submitForReview && escrowAmount > 0) {
      await client.query(
        `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note)
         VALUES ($1, $2, 'enterprise_escrow_lock', $3, $1, $4)`,
        [userId, -clean.rewardAmount, demandId, `提交企业需求包审核冻结：${clean.title}`],
      );
    }

    const fullRow = await fetchDemandByIdWithJoin(client, demandId);
    return { demandRow: fullRow!, wallet: walletSnapshot };
  });

  const [demand] = await enrichDemands([demandRow], { userId });
  return { demand, wallet };
}

export async function updateEnterpriseDemand(
  userId: string,
  demandId: string,
  input: Record<string, unknown>,
): Promise<EnterpriseDemandItem> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');

  const demandRow = await withTransaction(async (client) => {
    await requireApprovedEnterprise(client, userId);
    const existingRes = await client.query(
      'SELECT * FROM enterprise_demands WHERE id = $1 FOR UPDATE',
      [id],
    );
    const existing = existingRes.rows[0];
    if (!existing || String(existing.owner_user_id) !== userId) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (existing.status !== 'draft' && existing.status !== 'rejected') {
      throw new BountyServiceError(409, 'INVALID_STATUS', '仅草稿或已退回的需求包支持编辑');
    }

    const existingContract = parseStoredContractAttachment(existing.enterprise_contract);
    const clean = validateDemandInput(input, existingContract?.url || null);
    const nextContract = clean.enterpriseContract !== undefined
      ? clean.enterpriseContract
      : existingContract;

    await client.query(
      `UPDATE enterprise_demands
       SET title = $2,
           background = $3,
           work_mode = $4,
           deliverables = $5,
           provided_resources = $6,
           acceptance_lead = $7,
           acceptance_contact = $8,
           tags = $9,
           reward_amount = $10,
           deadline = $11,
           enterprise_contract = $12::jsonb,
           updated_at = NOW()
       WHERE id = $1`,
      [
        id,
        clean.title,
        clean.background,
        clean.workMode,
        clean.deliverables,
        clean.providedResources,
        clean.acceptanceLead,
        clean.acceptanceContact,
        clean.tags,
        clean.rewardAmount,
        clean.deadline,
        nextContract ? JSON.stringify(nextContract) : null,
      ],
    );
    return (await fetchDemandByIdWithJoin(client, id))!;
  });

  const [demand] = await enrichDemands([demandRow], { userId });
  return demand;
}

export async function archiveEnterpriseDemand(userId: string, demandId: string): Promise<void> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  await withTransaction(async (client) => {
    await requireApprovedEnterprise(client, userId);
    const existingRes = await client.query(
      'SELECT * FROM enterprise_demands WHERE id = $1 FOR UPDATE',
      [id],
    );
    const existing = existingRes.rows[0];
    if (!existing || String(existing.owner_user_id) !== userId) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (existing.status !== 'draft' && existing.status !== 'rejected') {
      throw new BountyServiceError(409, 'INVALID_STATUS', '仅草稿或已退回的需求包可删除归档');
    }
    if (toNumber(existing.escrow_amount) !== 0) {
      throw new BountyServiceError(409, 'ESCROW_ACTIVE', '该需求包仍有托管资金，无法直接归档');
    }
    await client.query(
      `UPDATE enterprise_demands
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1`,
      [id],
    );
  });
}

export async function submitEnterpriseDemandForReview(
  userId: string,
  demandId: string,
): Promise<{ demand: EnterpriseDemandItem; wallet: WalletSnapshot }> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');

  const { demandRow, wallet } = await withTransaction(async (client) => {
    await requireApprovedEnterprise(client, userId);
    const existingRes = await client.query(
      'SELECT * FROM enterprise_demands WHERE id = $1 FOR UPDATE',
      [id],
    );
    const existing = existingRes.rows[0];
    if (!existing || String(existing.owner_user_id) !== userId) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (existing.status !== 'draft' && existing.status !== 'rejected') {
      throw new BountyServiceError(409, 'INVALID_STATUS', '仅草稿或已退回的需求包可提交审核');
    }
    if (!parseStoredContractAttachment(existing.enterprise_contract)) {
      throw new BountyServiceError(
        400,
        'CONTRACT_REQUIRED',
        '请先编辑需求包并上传甲方已签署的《项目合作服务协议》附件，再提交运营审核',
      );
    }
    if (toNumber(existing.escrow_amount) !== 0) {
      throw new BountyServiceError(409, 'ESCROW_ALREADY_LOCKED', '该需求包资金已在托管中');
    }

    const rewardAmount = toNumber(existing.reward_amount);
    if (isRicePayoutConfigured()) {
      const currentWallet = await ensureAndLockWallet(client, userId);
      await client.query(
        `UPDATE enterprise_demands
         SET status = 'pending_review',
             escrow_amount = 0,
             admin_review_note = NULL,
             updated_at = NOW()
         WHERE id = $1`,
        [id],
      );
      return {
        demandRow: (await fetchDemandByIdWithJoin(client, id))!,
        wallet: currentWallet,
      };
    }

    const currentWallet = await ensureAndLockWallet(client, userId);
    if (currentWallet.availableBalance < rewardAmount) {
      throw new BountyServiceError(
        400,
        'INSUFFICIENT_BALANCE',
        `可用稻米不足：需要 ${rewardAmount} 稻米，当前可用 ${currentWallet.availableBalance} 稻米`,
      );
    }

    const updatedWallet = await client.query(
      `UPDATE point_wallets
       SET available_balance = available_balance - $2,
           frozen_balance = frozen_balance + $2,
           updated_at = NOW()
       WHERE user_id = $1
       RETURNING user_id, available_balance, frozen_balance, updated_at`,
      [userId, rewardAmount],
    );

    await client.query(
      `UPDATE enterprise_demands
       SET status = 'pending_review',
           escrow_amount = $2,
           admin_review_note = NULL,
           updated_at = NOW()
       WHERE id = $1`,
      [id, rewardAmount],
    );

    await client.query(
      `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note)
       VALUES ($1, $2, 'enterprise_escrow_lock', $3, $1, $4)`,
      [userId, -rewardAmount, id, `提交企业需求包审核冻结：${String(existing.title)}`],
    );

    return {
      demandRow: (await fetchDemandByIdWithJoin(client, id))!,
      wallet: formatWalletRow(userId, updatedWallet.rows[0]),
    };
  });

  const [demand] = await enrichDemands([demandRow], { userId });
  return { demand, wallet };
}

export async function withdrawEnterpriseDemand(
  userId: string,
  demandId: string,
): Promise<{ demand: EnterpriseDemandItem; wallet: WalletSnapshot }> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');

  const { demandRow, wallet } = await withTransaction(async (client) => {
    await requireApprovedEnterprise(client, userId);
    const existingRes = await client.query(
      'SELECT * FROM enterprise_demands WHERE id = $1 FOR UPDATE',
      [id],
    );
    const existing = existingRes.rows[0];
    if (!existing || String(existing.owner_user_id) !== userId) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (existing.status !== 'pending_review' && existing.status !== 'open') {
      throw new BountyServiceError(409, 'CANNOT_WITHDRAW', '仅待审核或未认领的已上架需求包可撤回至草稿');
    }

    const escrowAmount = toNumber(existing.escrow_amount);
    const currentWallet = await ensureAndLockWallet(client, userId);
    let walletSnapshot = currentWallet;

    if (escrowAmount > 0) {
      if (currentWallet.frozenBalance < escrowAmount) {
        throw new BountyServiceError(500, 'WALLET_INVARIANT_ERROR', '冻结余额异常，无法撤回');
      }
      const updatedWallet = await client.query(
        `UPDATE point_wallets
         SET frozen_balance = frozen_balance - $2,
             available_balance = available_balance + $2,
             updated_at = NOW()
         WHERE user_id = $1
         RETURNING user_id, available_balance, frozen_balance, updated_at`,
        [userId, escrowAmount],
      );
      walletSnapshot = formatWalletRow(userId, updatedWallet.rows[0]);

      await client.query(
        `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note)
         VALUES ($1, $2, 'enterprise_escrow_refund', $3, $1, $4)`,
        [userId, escrowAmount, id, `企业主动撤回退回草稿：${String(existing.title)}`],
      );
    }

    await client.query(
      `UPDATE enterprise_demands
       SET status = 'draft',
           escrow_amount = 0,
           updated_at = NOW()
       WHERE id = $1`,
      [id],
    );

    return {
      demandRow: (await fetchDemandByIdWithJoin(client, id))!,
      wallet: walletSnapshot,
    };
  });

  const [demand] = await enrichDemands([demandRow], { userId });
  return { demand, wallet };
}

export async function reviewEnterpriseDemandSubmission(
  userId: string,
  demandId: string,
  action: ReviewAction,
  reviewNote?: string,
  payoutAmount?: unknown,
): Promise<{
  demand: EnterpriseDemandItem;
  wallet: WalletSnapshot;
  payout?: RicePayoutRecord;
  poolAvailable?: number | null;
}> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  if (action !== 'approve' && action !== 'reject_resubmit' && action !== 'reject_release') {
    throw new BountyServiceError(400, 'INVALID_ACTION', '无效的验收操作');
  }
  const cleanNote = typeof reviewNote === 'string' && reviewNote.trim()
    ? reviewNote.trim().slice(0, 1000)
    : null;
  if (action !== 'approve' && !cleanNote) {
    throw new BountyServiceError(400, 'NOTE_REQUIRED', '退回修改或驳回释放时请填写明确说明');
  }

  if (action === 'approve' && isRicePayoutConfigured()) {
    const preCheck = await pool.query(
      `SELECT d.*, e.status AS ent_status
       FROM enterprise_demands d
       JOIN enterprise_profiles e ON e.id = d.enterprise_id
       WHERE d.id = $1`,
      [id],
    );
    const existing = preCheck.rows[0];
    if (!existing || String(existing.owner_user_id) !== userId) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (existing.ent_status === 'disabled') {
      throw new BountyServiceError(403, 'ENTERPRISE_DISABLED', '您的企业资质已被平台停用，暂无法执行验收操作');
    }
    if (existing.ent_status !== 'approved') {
      throw new BountyServiceError(403, 'ENTERPRISE_NOT_APPROVED', '企业入驻审核通过后方可使用工作台');
    }
    if (existing.status !== 'submitted' || !existing.claimer_id) {
      throw new BountyServiceError(409, 'NOT_SUBMITTED', '当前需求包不在待验收状态');
    }

    const claimerId = String(existing.claimer_id);
    const defaultAmount = toNumber(existing.reward_amount);
    const hasCustomAmount = payoutAmount !== undefined && payoutAmount !== null && payoutAmount !== '';
    const actualAmount = hasCustomAmount
      ? parsePositiveIntAmount(payoutAmount, '实发稻米金额')
      : defaultAmount;

    const note = cleanNote
      ? `企业需求验收通过：${String(existing.title)}（${cleanNote}）`
      : `企业需求验收通过：${String(existing.title)}`;

    const { payout, poolAvailable } = await executeRicePayout({
      externalPayoutId: `demand:${id}:approve`,
      sourceType: 'demand',
      sourceId: id,
      referenceId: `demand:${id}`,
      recipientUserId: claimerId,
      operatorId: userId,
      amount: actualAmount,
      publicNote: note,
      ledgerKind: 'enterprise_task_reward',
      demandId: id,
    });

    const demandRow = await withTransaction(async (client) => {
      const legacyEscrow = toNumber(existing.escrow_amount);
      if (legacyEscrow > 0) {
        await client.query(
          `UPDATE point_wallets
           SET frozen_balance = GREATEST(frozen_balance - $2, 0),
               available_balance = available_balance + $2,
               updated_at = NOW()
           WHERE user_id = $1`,
          [userId, legacyEscrow],
        );
      }
      await client.query(
        `UPDATE enterprise_demands
         SET status = 'completed',
             escrow_amount = 0,
             review_note = $2,
             completed_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [id, cleanNote],
      );
      return (await fetchDemandByIdWithJoin(client, id))!;
    });

    const [demand] = await enrichDemands([demandRow], { userId });
    const liveWallet = await getLiveRiceWalletForUser(userId).catch(() => null);
    return {
      demand,
      wallet: {
        userId,
        availableBalance: liveWallet?.riceLinked ? liveWallet.availableBalance : 0,
        frozenBalance: liveWallet?.riceLinked ? liveWallet.frozenBalance : 0,
        updatedAt: liveWallet?.binding?.updatedAt || null,
      },
      payout,
      poolAvailable,
    };
  }

  const { demandRow, wallet } = await withTransaction(async (client) => {
    await requireApprovedEnterprise(client, userId);
    const existingRes = await client.query(
      'SELECT * FROM enterprise_demands WHERE id = $1 FOR UPDATE',
      [id],
    );
    const existing = existingRes.rows[0];
    if (!existing || String(existing.owner_user_id) !== userId) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (existing.status !== 'submitted' || !existing.claimer_id) {
      throw new BountyServiceError(409, 'NOT_SUBMITTED', '当前需求包不在待验收状态');
    }

    const claimerId = String(existing.claimer_id);
    const escrowAmount = toNumber(existing.escrow_amount);

    if (action === 'approve') {
      if (escrowAmount <= 0) {
        throw new BountyServiceError(500, 'ESCROW_EMPTY', '该需求包托管金额异常');
      }
      const locked = await lockTwoWalletsInOrder(client, userId, claimerId);
      const ownerWallet = locked.get(userId)!;
      if (ownerWallet.frozenBalance < escrowAmount) {
        throw new BountyServiceError(500, 'WALLET_INVARIANT_ERROR', '企业冻结余额不足，无法结算');
      }

      const updatedOwner = await client.query(
        `UPDATE point_wallets
         SET frozen_balance = frozen_balance - $2,
             updated_at = NOW()
         WHERE user_id = $1
         RETURNING user_id, available_balance, frozen_balance, updated_at`,
        [userId, escrowAmount],
      );
      await client.query(
        `UPDATE point_wallets
         SET available_balance = available_balance + $2,
             updated_at = NOW()
         WHERE user_id = $1`,
        [claimerId, escrowAmount],
      );
      await client.query(
        `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note)
         VALUES ($1, $2, 'enterprise_task_reward', $3, $4, $5)`,
        [claimerId, escrowAmount, id, userId, cleanNote || `企业需求包验收通过结算：${String(existing.title)}`],
      );
      await client.query(
        `UPDATE enterprise_demands
         SET status = 'completed',
             escrow_amount = 0,
             review_note = $2,
             completed_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [id, cleanNote],
      );

      return {
        demandRow: (await fetchDemandByIdWithJoin(client, id))!,
        wallet: formatWalletRow(userId, updatedOwner.rows[0]),
      };
    }

    if (action === 'reject_resubmit') {
      await client.query(
        `UPDATE enterprise_demands
         SET status = 'claimed',
             review_note = $2,
             updated_at = NOW()
         WHERE id = $1`,
        [id, cleanNote],
      );
    } else {
      await client.query(
        `UPDATE enterprise_demands
         SET status = 'open',
             claimer_id = NULL,
             claimed_at = NULL,
             proof_text = NULL,
             proof_images = '[]'::jsonb,
             proof_link = NULL,
             submitted_at = NULL,
             claimer_cooperation_contract = NULL,
             claimer_agency_contract = NULL,
             review_note = $2,
             updated_at = NOW()
         WHERE id = $1`,
        [id, cleanNote],
      );
    }

    const ownerWallet = await ensureAndLockWallet(client, userId);
    return {
      demandRow: (await fetchDemandByIdWithJoin(client, id))!,
      wallet: ownerWallet,
    };
  });

  const [demand] = await enrichDemands([demandRow], { userId });
  return { demand, wallet };
}

export async function issueDemandBonus(params: {
  userId: string;
  isAdmin?: boolean;
  demandId: string;
  amount: unknown;
  note?: string | null;
}): Promise<{
  demand: EnterpriseDemandItem;
  payout: RicePayoutRecord;
  poolAvailable: number | null;
}> {
  if (!isRicePayoutConfigured()) {
    throw new BountyServiceError(400, 'RICE_NOT_CONFIGURED', '当前环境未启用 Rice 稻米发奖池');
  }
  const id = assertUuid(params.demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  const amount = parsePositiveIntAmount(params.amount, '追加稻米金额');
  const noteText = typeof params.note === 'string' ? params.note.trim().slice(0, 200) : '';

  const row = await fetchDemandByIdWithJoin(pool, id);
  if (!row) {
    throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
  }
  if (!params.isAdmin && String(row.owner_user_id) !== params.userId) {
    throw new BountyServiceError(403, 'FORBIDDEN', '仅该需求发包企业或平台管理员可追加发奖');
  }
  if (row.status !== 'completed' || !row.claimer_id) {
    throw new BountyServiceError(409, 'INVALID_STATUS', '仅已完成且有承接人的需求包支持追加发奖');
  }

  const publicNote = noteText
    ? `企业需求追加奖励：${String(row.title)}（${noteText}）`
    : `企业需求追加奖励：${String(row.title)}`;

  const { payout, poolAvailable } = await executeRicePayout({
    externalPayoutId: `demand:${id}:bonus:${crypto.randomUUID().slice(0, 12)}`,
    sourceType: 'demand',
    sourceId: id,
    referenceId: `demand:${id}`,
    recipientUserId: String(row.claimer_id),
    operatorId: params.userId,
    amount,
    publicNote,
    ledgerKind: 'enterprise_task_bonus',
    demandId: id,
  });

  const [demand] = await enrichDemands([row], { userId: params.userId, isAdmin: params.isAdmin });
  return { demand, payout, poolAvailable };
}

/* ==================== Community Demand Plaza (/api/demands) ==================== */

export interface PublicDemandEnterpriseSummary {
  id: string;
  name: string;
  openCount: number;
  totalCount: number;
}

export async function getPublicDemandsSummary(userId: string): Promise<{
  openCount: number;
  openRewardSum: number;
  completedCount: number;
  myClaimedActiveCount: number;
  mySubmittedCount: number;
  enterprises: PublicDemandEnterpriseSummary[];
}> {
  const [res, entRes] = await Promise.all([
    pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE d.status = 'open' AND e.status = 'approved') AS open_count,
         COALESCE(SUM(d.reward_amount) FILTER (WHERE d.status = 'open' AND e.status = 'approved'), 0) AS open_reward_sum,
         COUNT(*) FILTER (WHERE d.status = 'completed') AS completed_count,
         COUNT(*) FILTER (WHERE d.claimer_id = $1 AND d.status = 'claimed') AS my_claimed_active,
         COUNT(*) FILTER (WHERE d.claimer_id = $1 AND d.status = 'submitted') AS my_submitted
       FROM enterprise_demands d
       JOIN enterprise_profiles e ON e.id = d.enterprise_id`,
      [userId],
    ),
    pool.query(
      `SELECT
         e.id,
         e.name,
         COUNT(d.id) FILTER (WHERE d.status = 'open') AS open_count,
         COUNT(d.id) FILTER (WHERE d.status IN ('open', 'claimed', 'submitted', 'completed')) AS total_count
       FROM enterprise_profiles e
       LEFT JOIN enterprise_demands d ON d.enterprise_id = e.id
       WHERE e.status = 'approved'
       GROUP BY e.id, e.name, e.created_at
       HAVING COUNT(d.id) FILTER (WHERE d.status IN ('open', 'claimed', 'submitted', 'completed')) > 0
       ORDER BY open_count DESC, total_count DESC, e.created_at ASC`,
    ),
  ]);
  const r = res.rows[0] || {};
  const enterprises: PublicDemandEnterpriseSummary[] = entRes.rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    openCount: toNumber(row.open_count),
    totalCount: toNumber(row.total_count),
  }));
  return {
    openCount: toNumber(r.open_count),
    openRewardSum: toNumber(r.open_reward_sum),
    completedCount: toNumber(r.completed_count),
    myClaimedActiveCount: toNumber(r.my_claimed_active),
    mySubmittedCount: toNumber(r.my_submitted),
    enterprises,
  };
}

export async function listPublicDemands(opts: {
  userId: string;
  isAdmin?: boolean;
  status?: string;
  workMode?: string;
  enterpriseId?: string;
  scope?: string;
  q?: string;
  limit?: number;
}): Promise<EnterpriseDemandItem[]> {
  const safeLimit = Math.min(Math.max(Number(opts.limit) || 100, 1), 200);
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (opts.scope === 'claimed') {
    params.push(opts.userId);
    conditions.push(`d.claimer_id = $${params.length}`);
  } else {
    conditions.push(`d.status IN ('open', 'claimed', 'submitted', 'completed')`);
    if (opts.status && ['open', 'claimed', 'submitted', 'completed'].includes(opts.status)) {
      params.push(opts.status);
      conditions.push(`d.status = $${params.length}`);
      if (opts.status === 'open') {
        conditions.push(`e.status = 'approved'`);
      }
    }
  }

  if (opts.workMode && VALID_WORK_MODES.has(opts.workMode as DemandWorkMode)) {
    params.push(opts.workMode);
    conditions.push(`d.work_mode = $${params.length}`);
  }

  if (opts.enterpriseId && opts.enterpriseId.trim()) {
    const trimmedEntId = opts.enterpriseId.trim();
    if (!UUID_REGEX.test(trimmedEntId)) {
      return [];
    }
    params.push(trimmedEntId);
    conditions.push(`d.enterprise_id = $${params.length}`);
  }

  if (opts.q && opts.q.trim()) {
    params.push(`%${opts.q.trim()}%`);
    const p = `$${params.length}`;
    conditions.push(`(d.title ILIKE ${p} OR d.background ILIKE ${p} OR e.name ILIKE ${p})`);
  }

  params.push(safeLimit);
  const res = await pool.query(
    `${DEMAND_SELECT_SQL}
     WHERE ${conditions.join(' AND ')}
     ORDER BY
       CASE WHEN d.status = 'open' THEN 0
            WHEN d.status = 'claimed' THEN 1
            WHEN d.status = 'submitted' THEN 2
            ELSE 3 END,
       d.created_at DESC
     LIMIT $${params.length}`,
    params,
  );
  return enrichDemands(res.rows, { userId: opts.userId, isAdmin: opts.isAdmin });
}

export async function getPublicDemandById(userId: string, demandId: string, isAdmin = false): Promise<EnterpriseDemandItem> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  const row = await fetchDemandByIdWithJoin(pool, id);
  if (!row) {
    throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
  }
  const status = String(row.status) as EnterpriseDemandStatus;
  const isOwner = String(row.owner_user_id) === userId;
  const isClaimer = row.claimer_id && String(row.claimer_id) === userId;
  if (!isAdmin && !isOwner && !isClaimer && !['open', 'claimed', 'submitted', 'completed'].includes(status)) {
    throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包暂未公开上架');
  }
  const [demand] = await enrichDemands([row], { userId, isAdmin });
  return demand;
}

export async function claimEnterpriseDemand(
  userId: string,
  demandId: string,
  contracts?: {
    cooperationContract?: unknown;
    agencyContract?: unknown;
  },
): Promise<EnterpriseDemandItem> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  const cooperationContract = sanitizeContractAttachmentInput(
    contracts?.cooperationContract,
    '双方已签署《项目合作服务协议》',
  );
  if (!cooperationContract) {
    throw new BountyServiceError(
      400,
      'CONTRACT_REQUIRED',
      '完成接包前请先上传双方已签署的《项目合作服务协议》附件',
    );
  }
  const agencyContract = sanitizeContractAttachmentInput(
    contracts?.agencyContract,
    '已签署《项目中介服务协议》',
  );
  if (!agencyContract) {
    throw new BountyServiceError(
      400,
      'CONTRACT_REQUIRED',
      '完成接包前请先上传已签署的《项目中介服务协议》附件',
    );
  }

  const demandRow = await withTransaction(async (client) => {
    const res = await client.query(
      `SELECT d.*, e.status AS ent_status
       FROM enterprise_demands d
       JOIN enterprise_profiles e ON e.id = d.enterprise_id
       WHERE d.id = $1
       FOR UPDATE OF d`,
      [id],
    );
    const row = res.rows[0];
    if (!row) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (String(row.owner_user_id) === userId) {
      throw new BountyServiceError(400, 'CANNOT_CLAIM_OWN_DEMAND', '企业发包方不能认领自己发布的需求包');
    }
    if (row.ent_status !== 'approved') {
      throw new BountyServiceError(409, 'ENTERPRISE_NOT_APPROVED', '该企业当前未处于有效上架状态');
    }
    if (row.status !== 'open') {
      throw new BountyServiceError(409, 'DEMAND_NOT_OPEN', '该需求包已被其他成员抢单认领或已下架');
    }

    await client.query(
      `UPDATE enterprise_demands
       SET status = 'claimed',
           claimer_id = $2,
           claimed_at = NOW(),
           claimer_cooperation_contract = $3::jsonb,
           claimer_agency_contract = $4::jsonb,
           review_note = NULL,
           updated_at = NOW()
       WHERE id = $1`,
      [id, userId, JSON.stringify(cooperationContract), JSON.stringify(agencyContract)],
    );
    return (await fetchDemandByIdWithJoin(client, id))!;
  });
  const [demand] = await enrichDemands([demandRow], { userId });
  return demand;
}

export async function abandonEnterpriseDemand(userId: string, demandId: string): Promise<EnterpriseDemandItem> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  const demandRow = await withTransaction(async (client) => {
    const res = await client.query('SELECT * FROM enterprise_demands WHERE id = $1 FOR UPDATE', [id]);
    const row = res.rows[0];
    if (!row) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (row.status !== 'claimed' || String(row.claimer_id) !== userId) {
      throw new BountyServiceError(409, 'CANNOT_ABANDON', '仅承接人可在提交验收前放弃认领');
    }

    await client.query(
      `UPDATE enterprise_demands
       SET status = 'open',
           claimer_id = NULL,
           claimed_at = NULL,
           proof_text = NULL,
           proof_images = '[]'::jsonb,
           proof_link = NULL,
           submitted_at = NULL,
           claimer_cooperation_contract = NULL,
           claimer_agency_contract = NULL,
           updated_at = NOW()
       WHERE id = $1`,
      [id],
    );
    return (await fetchDemandByIdWithJoin(client, id))!;
  });
  const [demand] = await enrichDemands([demandRow], { userId });
  return demand;
}

export async function submitEnterpriseDemandProof(
  userId: string,
  demandId: string,
  input: { proofText?: unknown; proofImages?: unknown; proofLink?: unknown },
): Promise<EnterpriseDemandItem> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  const proofText = typeof input.proofText === 'string' && input.proofText.trim()
    ? input.proofText.trim().slice(0, 4000)
    : null;
  const proofImages = sanitizeImageList(input.proofImages, 6);
  const proofLink = sanitizeOptionalUrl(input.proofLink);

  if (!proofText && proofImages.length === 0 && !proofLink) {
    throw new BountyServiceError(400, 'PROOF_REQUIRED', '请至少提交文字说明、成果截图或交付链接之一');
  }

  const demandRow = await withTransaction(async (client) => {
    const res = await client.query('SELECT * FROM enterprise_demands WHERE id = $1 FOR UPDATE', [id]);
    const row = res.rows[0];
    if (!row) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (row.status !== 'claimed' || String(row.claimer_id) !== userId) {
      throw new BountyServiceError(409, 'CANNOT_SUBMIT', '仅当前承接人在进行中状态可提交交付凭证');
    }

    await client.query(
      `UPDATE enterprise_demands
       SET status = 'submitted',
           proof_text = $2,
           proof_images = $3::jsonb,
           proof_link = $4,
           submitted_at = NOW(),
           updated_at = NOW()
       WHERE id = $1`,
      [id, proofText, JSON.stringify(proofImages), proofLink],
    );
    return (await fetchDemandByIdWithJoin(client, id))!;
  });

  const [demand] = await enrichDemands([demandRow], { userId });
  return demand;
}

export interface ResolvedDemandContractDownload {
  attachment: ContractAttachment;
  templateFilePath?: string;
  uploadFileName?: string;
}

export async function resolveDemandContractDownload(
  userId: string,
  isAdmin: boolean,
  demandId: string,
  slot: string,
): Promise<ResolvedDemandContractDownload> {
  if (slot !== 'enterprise' && slot !== 'claimer_cooperation' && slot !== 'claimer_agency') {
    throw new BountyServiceError(404, 'CONTRACT_SLOT_NOT_FOUND', '无效的合同附件类型');
  }
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  const res = await pool.query(
    `SELECT id, owner_user_id, claimer_id, status,
            enterprise_contract, claimer_cooperation_contract, claimer_agency_contract
     FROM enterprise_demands
     WHERE id = $1`,
    [id],
  );
  const row = res.rows[0];
  if (!row) {
    throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
  }

  const status = String(row.status) as EnterpriseDemandStatus;
  const isOwner = String(row.owner_user_id) === userId;
  const isClaimer = Boolean(row.claimer_id && String(row.claimer_id) === userId);

  if (slot === 'enterprise') {
    const canViewDemand = isAdmin || isOwner || isClaimer || ['open', 'claimed', 'submitted', 'completed'].includes(status);
    if (!canViewDemand) {
      throw new BountyServiceError(403, 'CONTRACT_FORBIDDEN', '您无权查看该需求包的企业合同');
    }
  } else if (slot === 'claimer_cooperation') {
    if (!isAdmin && !isOwner && !isClaimer) {
      throw new BountyServiceError(403, 'CONTRACT_FORBIDDEN', '仅承接成员、发包企业及平台管理员可下载双方签署的合作协议');
    }
  } else if (slot === 'claimer_agency') {
    if (!isAdmin && !isClaimer) {
      throw new BountyServiceError(403, 'CONTRACT_FORBIDDEN', '仅承接成员本人及平台管理员可下载项目中介服务协议');
    }
  }

  const rawColumn = slot === 'enterprise'
    ? row.enterprise_contract
    : slot === 'claimer_cooperation'
      ? row.claimer_cooperation_contract
      : row.claimer_agency_contract;
  const attachment = parseStoredContractAttachment(rawColumn);
  if (!attachment) {
    throw new BountyServiceError(404, 'CONTRACT_NOT_FOUND', '该需求包暂未上传对应的合同附件');
  }

  if (attachment.url === 'template:cooperation') {
    const { filePath } = resolveContractTemplateFile('cooperation');
    return { attachment, templateFilePath: filePath };
  }
  if (attachment.url === 'template:agency') {
    const { filePath } = resolveContractTemplateFile('agency');
    return { attachment, templateFilePath: filePath };
  }

  const match = attachment.url.match(/^\/api\/uploads\/([A-Za-z0-9._-]{1,128})$/);
  if (!match) {
    throw new BountyServiceError(404, 'CONTRACT_NOT_FOUND', '合同附件存储地址无效');
  }
  return { attachment, uploadFileName: match[1] };
}

/* ==================== Admin Operations (/api/admin/ops) ==================== */

export async function getAdminOpsOverview(): Promise<{
  pendingEnterprises: number;
  approvedEnterprises: number;
  disabledEnterprises: number;
  pendingDemands: number;
  openDemands: number;
  activeDemands: number;
  completedDemands: number;
  fallbackPendingDemands: number;
  totalGrantedPoints: number;
  totalEscrowFrozen: number;
  ricePool: RicePoolStatus;
}> {
  const [entRes, demRes, ptsRes, ricePool] = await Promise.all([
    pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'pending') AS pending_ent,
         COUNT(*) FILTER (WHERE status = 'approved') AS approved_ent,
         COUNT(*) FILTER (WHERE status = 'disabled') AS disabled_ent
       FROM enterprise_profiles`,
    ),
    pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE d.status = 'pending_review') AS pending_dem,
         COUNT(*) FILTER (WHERE d.status = 'open') AS open_dem,
         COUNT(*) FILTER (WHERE d.status IN ('claimed', 'submitted')) AS active_dem,
         COUNT(*) FILTER (WHERE d.status = 'completed') AS completed_dem,
         COUNT(*) FILTER (WHERE d.status = 'submitted' AND e.status = 'disabled') AS fallback_dem
       FROM enterprise_demands d
       JOIN enterprise_profiles e ON e.id = d.enterprise_id`,
    ),
    pool.query(
      `SELECT
         COALESCE((SELECT SUM(amount) FROM point_ledger WHERE kind = 'admin_grant'), 0) AS total_granted,
         COALESCE((SELECT SUM(frozen_balance) FROM point_wallets), 0) AS total_frozen`,
    ),
    getPoolStatus(),
  ]);
  const e = entRes.rows[0] || {};
  const d = demRes.rows[0] || {};
  const p = ptsRes.rows[0] || {};
  return {
    pendingEnterprises: toNumber(e.pending_ent),
    approvedEnterprises: toNumber(e.approved_ent),
    disabledEnterprises: toNumber(e.disabled_ent),
    pendingDemands: toNumber(d.pending_dem),
    openDemands: toNumber(d.open_dem),
    activeDemands: toNumber(d.active_dem),
    completedDemands: toNumber(d.completed_dem),
    fallbackPendingDemands: toNumber(d.fallback_dem),
    totalGrantedPoints: toNumber(p.total_granted),
    totalEscrowFrozen: toNumber(p.total_frozen),
    ricePool,
  };
}

export async function listAdminEnterprises(status?: string, q?: string): Promise<EnterpriseProfileItem[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (status && ['pending', 'approved', 'rejected', 'disabled'].includes(status)) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (q && q.trim()) {
    params.push(`%${q.trim()}%`);
    const p = `$${params.length}`;
    conditions.push(`(name ILIKE ${p} OR contact_name ILIKE ${p} OR contact_info ILIKE ${p})`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const res = await pool.query(
    `SELECT * FROM enterprise_profiles
     ${whereClause}
     ORDER BY
       CASE WHEN status = 'pending' THEN 0
            WHEN status = 'approved' THEN 1
            WHEN status = 'disabled' THEN 2
            ELSE 3 END,
       updated_at DESC
     LIMIT 100`,
    params,
  );
  if (res.rows.length === 0) return [];

  const userIds = res.rows.map((r) => String(r.user_id));
  const entIds = res.rows.map((r) => String(r.id));
  const [usersMap, walletRes, countRes] = await Promise.all([
    loadUsersMap(userIds),
    pool.query(
      'SELECT user_id, available_balance, frozen_balance, updated_at FROM point_wallets WHERE user_id = ANY($1::text[])',
      [userIds],
    ),
    pool.query(
      `SELECT enterprise_id, COUNT(*) FILTER (WHERE status <> 'cancelled') AS cnt
       FROM enterprise_demands
       WHERE enterprise_id = ANY($1::uuid[])
       GROUP BY enterprise_id`,
      [entIds],
    ),
  ]);

  const walletMap = new Map<string, WalletSnapshot>();
  for (const w of walletRes.rows) {
    walletMap.set(String(w.user_id), formatWalletRow(String(w.user_id), w));
  }
  const demandCountMap = new Map<string, number>();
  for (const c of countRes.rows) {
    demandCountMap.set(String(c.enterprise_id), toNumber(c.cnt));
  }

  return res.rows.map((r) => formatEnterpriseRow(r, usersMap, walletMap, demandCountMap));
}

export async function adminReviewEnterprise(
  enterpriseId: string,
  adminUserId: string,
  action: 'approve' | 'reject',
  note?: string,
): Promise<EnterpriseProfileItem> {
  const id = assertUuid(enterpriseId, 'ENTERPRISE_NOT_FOUND', '企业记录不存在');
  const cleanNote = typeof note === 'string' && note.trim() ? note.trim().slice(0, 500) : null;
  if (action === 'reject' && !cleanNote) {
    throw new BountyServiceError(400, 'NOTE_REQUIRED', '驳回入驻申请时请填写驳回原因');
  }

  const row = await withTransaction(async (client) => {
    const existingRes = await client.query(
      'SELECT * FROM enterprise_profiles WHERE id = $1 FOR UPDATE',
      [id],
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      throw new BountyServiceError(404, 'ENTERPRISE_NOT_FOUND', '企业记录不存在');
    }
    if (existing.status !== 'pending' && existing.status !== 'rejected') {
      throw new BountyServiceError(409, 'INVALID_STATUS', '当前状态不可执行入驻审核');
    }

    const nextStatus: EnterpriseStatus = action === 'approve' ? 'approved' : 'rejected';
    const updated = await client.query(
      `UPDATE enterprise_profiles
       SET status = $2,
           review_note = $3,
           reviewed_by = $4,
           reviewed_at = NOW(),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, nextStatus, cleanNote, adminUserId],
    );
    return updated.rows[0];
  });

  const usersMap = await loadUsersMap([String(row.user_id)]);
  return formatEnterpriseRow(row, usersMap);
}

export async function adminUpdateEnterpriseStatus(
  enterpriseId: string,
  adminUserId: string,
  status: 'disabled' | 'approved',
  note?: string,
): Promise<{
  enterprise: EnterpriseProfileItem;
  autoUnpublishedCount: number;
  refundedAmount: number;
}> {
  const id = assertUuid(enterpriseId, 'ENTERPRISE_NOT_FOUND', '企业记录不存在');
  const cleanNote = typeof note === 'string' && note.trim() ? note.trim().slice(0, 500) : null;

  const result = await withTransaction(async (client) => {
    const existingRes = await client.query(
      'SELECT * FROM enterprise_profiles WHERE id = $1 FOR UPDATE',
      [id],
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      throw new BountyServiceError(404, 'ENTERPRISE_NOT_FOUND', '企业记录不存在');
    }

    if (status === 'disabled') {
      if (existing.status !== 'approved') {
        throw new BountyServiceError(409, 'INVALID_STATUS', '仅已通过认证的企业可执行停用操作');
      }
      const disableNote = cleanNote || '平台运营已停用该企业资质';
      const updatedEnt = await client.query(
        `UPDATE enterprise_profiles
         SET status = 'disabled',
             review_note = $2,
             reviewed_by = $3,
             reviewed_at = NOW(),
             updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [id, disableNote, adminUserId],
      );

      const demandsRes = await client.query(
        `SELECT * FROM enterprise_demands
         WHERE enterprise_id = $1 AND status IN ('pending_review', 'open')
         FOR UPDATE`,
        [id],
      );

      let autoUnpublishedCount = 0;
      let refundedAmount = 0;
      const ownerUserId = String(existing.user_id);

      if (demandsRes.rows.length > 0) {
        const wallet = await ensureAndLockWallet(client, ownerUserId);
        let runningFrozen = wallet.frozenBalance;

        for (const dem of demandsRes.rows) {
          const esc = toNumber(dem.escrow_amount);
          if (esc > 0) {
            if (runningFrozen < esc) {
              throw new BountyServiceError(500, 'WALLET_INVARIANT_ERROR', '企业冻结余额异常，无法自动退还');
            }
            runningFrozen -= esc;
            refundedAmount += esc;
            await client.query(
              `UPDATE point_wallets
               SET frozen_balance = frozen_balance - $2,
                   available_balance = available_balance + $2,
                   updated_at = NOW()
               WHERE user_id = $1`,
              [ownerUserId, esc],
            );
            await client.query(
              `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note)
               VALUES ($1, $2, 'enterprise_escrow_refund', $3, $4, $5)`,
              [
                ownerUserId,
                esc,
                dem.id,
                adminUserId,
                `企业资质停用自动下架退还：${String(dem.title)}`,
              ],
            );
          }

          await client.query(
            `UPDATE enterprise_demands
             SET status = 'draft',
                 escrow_amount = 0,
                 admin_review_note = $2,
                 admin_reviewed_by = $3,
                 admin_reviewed_at = NOW(),
                 updated_at = NOW()
             WHERE id = $1`,
            [dem.id, `因企业资质停用已自动下架并退还托管稻米（${disableNote}）`, adminUserId],
          );
          autoUnpublishedCount += 1;
        }
      }

      return {
        row: updatedEnt.rows[0],
        autoUnpublishedCount,
        refundedAmount,
      };
    }

    // Re-enable disabled enterprise
    if (existing.status !== 'disabled') {
      throw new BountyServiceError(409, 'INVALID_STATUS', '仅已停用的企业可执行恢复操作');
    }
    const updatedEnt = await client.query(
      `UPDATE enterprise_profiles
       SET status = 'approved',
           review_note = $2,
           reviewed_by = $3,
           reviewed_at = NOW(),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, cleanNote || '已恢复企业资质', adminUserId],
    );
    return {
      row: updatedEnt.rows[0],
      autoUnpublishedCount: 0,
      refundedAmount: 0,
    };
  });

  const usersMap = await loadUsersMap([String(result.row.user_id)]);
  return {
    enterprise: formatEnterpriseRow(result.row, usersMap),
    autoUnpublishedCount: result.autoUnpublishedCount,
    refundedAmount: result.refundedAmount,
  };
}

export async function listAdminDemands(status?: string, q?: string): Promise<EnterpriseDemandItem[]> {
  const conditions: string[] = [`d.status <> 'cancelled'`];
  const params: unknown[] = [];

  if (status === 'fallback') {
    conditions.push(`d.status = 'submitted' AND e.status = 'disabled'`);
  } else if (status && status !== 'all') {
    params.push(status);
    conditions.push(`d.status = $${params.length}`);
  }

  if (q && q.trim()) {
    params.push(`%${q.trim()}%`);
    const p = `$${params.length}`;
    conditions.push(`(d.title ILIKE ${p} OR e.name ILIKE ${p})`);
  }

  const res = await pool.query(
    `${DEMAND_SELECT_SQL}
     WHERE ${conditions.join(' AND ')}
     ORDER BY
       CASE WHEN d.status = 'pending_review' THEN 0
            WHEN d.status = 'submitted' AND e.status = 'disabled' THEN 1
            WHEN d.status = 'open' THEN 2
            ELSE 3 END,
       d.updated_at DESC
     LIMIT 100`,
    params,
  );
  return enrichDemands(res.rows, { isAdmin: true });
}

export async function adminReviewDemand(
  adminUserId: string,
  demandId: string,
  action: 'approve' | 'reject',
  note?: string,
): Promise<EnterpriseDemandItem> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  const cleanNote = typeof note === 'string' && note.trim() ? note.trim().slice(0, 1000) : null;
  if (action === 'reject' && !cleanNote) {
    throw new BountyServiceError(400, 'NOTE_REQUIRED', '退回需求包时请注明具体缺项或修改建议');
  }

  const demandRow = await withTransaction(async (client) => {
    const res = await client.query(
      `SELECT d.*, e.status AS ent_status
       FROM enterprise_demands d
       JOIN enterprise_profiles e ON e.id = d.enterprise_id
       WHERE d.id = $1
       FOR UPDATE OF d`,
      [id],
    );
    const row = res.rows[0];
    if (!row) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (row.status !== 'pending_review') {
      throw new BountyServiceError(409, 'INVALID_STATUS', '仅待审核的需求包可执行初审操作');
    }

    if (action === 'approve') {
      if (row.ent_status !== 'approved') {
        throw new BountyServiceError(409, 'ENTERPRISE_NOT_APPROVED', '该企业当前非正常认证状态，无法上架需求包');
      }
      await client.query(
        `UPDATE enterprise_demands
         SET status = 'open',
             admin_review_note = $2,
             admin_reviewed_by = $3,
             admin_reviewed_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [id, cleanNote, adminUserId],
      );
    } else {
      const escrowAmount = toNumber(row.escrow_amount);
      const ownerUserId = String(row.owner_user_id);
      if (escrowAmount > 0) {
        const wallet = await ensureAndLockWallet(client, ownerUserId);
        if (wallet.frozenBalance < escrowAmount) {
          throw new BountyServiceError(500, 'WALLET_INVARIANT_ERROR', '企业冻结余额异常，无法退回');
        }
        await client.query(
          `UPDATE point_wallets
           SET frozen_balance = frozen_balance - $2,
               available_balance = available_balance + $2,
               updated_at = NOW()
           WHERE user_id = $1`,
          [ownerUserId, escrowAmount],
        );
        await client.query(
          `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note)
           VALUES ($1, $2, 'enterprise_escrow_refund', $3, $4, $5)`,
          [ownerUserId, escrowAmount, id, adminUserId, `运营初审退回：${cleanNote}`],
        );
      }

      await client.query(
        `UPDATE enterprise_demands
         SET status = 'rejected',
             escrow_amount = 0,
             admin_review_note = $2,
             admin_reviewed_by = $3,
             admin_reviewed_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [id, cleanNote, adminUserId],
      );
    }

    return (await fetchDemandByIdWithJoin(client, id))!;
  });

  const [demand] = await enrichDemands([demandRow], { isAdmin: true });
  return demand;
}

export async function adminTakedownDemand(
  adminUserId: string,
  demandId: string,
  note: string,
): Promise<EnterpriseDemandItem> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  const cleanNote = typeof note === 'string' && note.trim() ? note.trim().slice(0, 1000) : '';
  if (!cleanNote) {
    throw new BountyServiceError(400, 'NOTE_REQUIRED', '下架需求包时请填写下架说明');
  }

  const demandRow = await withTransaction(async (client) => {
    const res = await client.query(
      'SELECT * FROM enterprise_demands WHERE id = $1 FOR UPDATE',
      [id],
    );
    const row = res.rows[0];
    if (!row) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (row.status !== 'open') {
      throw new BountyServiceError(409, 'CANNOT_TAKEDOWN', '仅未被人认领的已上架需求包可执行下架操作');
    }

    const escrowAmount = toNumber(row.escrow_amount);
    const ownerUserId = String(row.owner_user_id);
    if (escrowAmount > 0) {
      const wallet = await ensureAndLockWallet(client, ownerUserId);
      if (wallet.frozenBalance < escrowAmount) {
        throw new BountyServiceError(500, 'WALLET_INVARIANT_ERROR', '企业冻结余额异常，无法退回');
      }
      await client.query(
        `UPDATE point_wallets
         SET frozen_balance = frozen_balance - $2,
             available_balance = available_balance + $2,
             updated_at = NOW()
         WHERE user_id = $1`,
        [ownerUserId, escrowAmount],
      );
      await client.query(
        `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note)
         VALUES ($1, $2, 'enterprise_escrow_refund', $3, $4, $5)`,
        [ownerUserId, escrowAmount, id, adminUserId, `运营下架退回：${cleanNote}`],
      );
    }

    await client.query(
      `UPDATE enterprise_demands
       SET status = 'draft',
           escrow_amount = 0,
           admin_review_note = $2,
           admin_reviewed_by = $3,
           admin_reviewed_at = NOW(),
           updated_at = NOW()
       WHERE id = $1`,
      [id, `运营下架：${cleanNote}`, adminUserId],
    );

    return (await fetchDemandByIdWithJoin(client, id))!;
  });

  const [demand] = await enrichDemands([demandRow], { isAdmin: true });
  return demand;
}

export async function adminFallbackReviewDemand(
  adminUserId: string,
  demandId: string,
  action: 'approve' | 'reject_resubmit',
  note?: string,
  payoutAmount?: unknown,
): Promise<EnterpriseDemandItem> {
  const id = assertUuid(demandId, 'DEMAND_NOT_FOUND', '需求包不存在');
  const cleanNote = typeof note === 'string' && note.trim() ? note.trim().slice(0, 1000) : null;
  if (action === 'reject_resubmit' && !cleanNote) {
    throw new BountyServiceError(400, 'NOTE_REQUIRED', '退回修改时请填写明确说明');
  }

  if (action === 'approve' && isRicePayoutConfigured()) {
    const preRes = await pool.query(
      `SELECT d.*, e.status AS ent_status
       FROM enterprise_demands d
       JOIN enterprise_profiles e ON e.id = d.enterprise_id
       WHERE d.id = $1`,
      [id],
    );
    const row = preRes.rows[0];
    if (!row) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (row.ent_status !== 'disabled') {
      throw new BountyServiceError(409, 'ENTERPRISE_NOT_DISABLED', '仅所属企业已停用的待验收需求包支持平台代验收');
    }
    if (row.status !== 'submitted' || !row.claimer_id) {
      throw new BountyServiceError(409, 'NOT_SUBMITTED', '当前需求包不在待验收状态');
    }

    const defaultAmount = toNumber(row.reward_amount);
    const hasCustomAmount = payoutAmount !== undefined && payoutAmount !== null && payoutAmount !== '';
    const actualAmount = hasCustomAmount
      ? parsePositiveIntAmount(payoutAmount, '实发稻米金额')
      : defaultAmount;

    await executeRicePayout({
      externalPayoutId: `demand:${id}:approve`,
      sourceType: 'demand',
      sourceId: id,
      referenceId: `demand:${id}`,
      recipientUserId: String(row.claimer_id),
      operatorId: adminUserId,
      amount: actualAmount,
      publicNote: cleanNote || `企业停用期间平台代验收结算：${String(row.title)}`,
      ledgerKind: 'enterprise_task_reward',
      demandId: id,
    });

    const demandRow = await withTransaction(async (client) => {
      const legacyEscrow = toNumber(row.escrow_amount);
      if (legacyEscrow > 0) {
        await client.query(
          `UPDATE point_wallets
           SET frozen_balance = GREATEST(frozen_balance - $2, 0),
               available_balance = available_balance + $2,
               updated_at = NOW()
           WHERE user_id = $1`,
          [String(row.owner_user_id), legacyEscrow],
        );
      }
      await client.query(
        `UPDATE enterprise_demands
         SET status = 'completed',
             escrow_amount = 0,
             review_note = $2,
             completed_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [id, cleanNote || '平台代验收通过'],
      );
      return (await fetchDemandByIdWithJoin(client, id))!;
    });

    const [demand] = await enrichDemands([demandRow], { isAdmin: true });
    return demand;
  }

  const demandRow = await withTransaction(async (client) => {
    const res = await client.query(
      `SELECT d.*, e.status AS ent_status
       FROM enterprise_demands d
       JOIN enterprise_profiles e ON e.id = d.enterprise_id
       WHERE d.id = $1
       FOR UPDATE OF d`,
      [id],
    );
    const row = res.rows[0];
    if (!row) {
      throw new BountyServiceError(404, 'DEMAND_NOT_FOUND', '需求包不存在');
    }
    if (row.ent_status !== 'disabled') {
      throw new BountyServiceError(409, 'ENTERPRISE_NOT_DISABLED', '仅所属企业已停用的待验收需求包支持平台代验收');
    }
    if (row.status !== 'submitted' || !row.claimer_id) {
      throw new BountyServiceError(409, 'NOT_SUBMITTED', '当前需求包不在待验收状态');
    }

    const ownerUserId = String(row.owner_user_id);
    const claimerId = String(row.claimer_id);
    const escrowAmount = toNumber(row.escrow_amount);

    if (action === 'approve') {
      if (escrowAmount <= 0) {
        throw new BountyServiceError(500, 'ESCROW_EMPTY', '该需求包托管金额异常');
      }
      const locked = await lockTwoWalletsInOrder(client, ownerUserId, claimerId);
      const ownerWallet = locked.get(ownerUserId)!;
      if (ownerWallet.frozenBalance < escrowAmount) {
        throw new BountyServiceError(500, 'WALLET_INVARIANT_ERROR', '企业冻结余额不足，无法代验收结算');
      }
      await client.query(
        `UPDATE point_wallets
         SET frozen_balance = frozen_balance - $2,
             updated_at = NOW()
         WHERE user_id = $1`,
        [ownerUserId, escrowAmount],
      );
      await client.query(
        `UPDATE point_wallets
         SET available_balance = available_balance + $2,
             updated_at = NOW()
         WHERE user_id = $1`,
        [claimerId, escrowAmount],
      );
      await client.query(
        `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note)
         VALUES ($1, $2, 'enterprise_task_reward', $3, $4, $5)`,
        [claimerId, escrowAmount, id, adminUserId, cleanNote || `企业停用期间平台代验收结算：${String(row.title)}`],
      );
      await client.query(
        `UPDATE enterprise_demands
         SET status = 'completed',
             escrow_amount = 0,
             review_note = $2,
             completed_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [id, cleanNote || '平台代验收通过'],
      );
    } else {
      await client.query(
        `UPDATE enterprise_demands
         SET status = 'claimed',
             review_note = $2,
             updated_at = NOW()
         WHERE id = $1`,
        [id, `平台代审退回修改：${cleanNote}`],
      );
    }

    return (await fetchDemandByIdWithJoin(client, id))!;
  });

  const [demand] = await enrichDemands([demandRow], { isAdmin: true });
  return demand;
}
