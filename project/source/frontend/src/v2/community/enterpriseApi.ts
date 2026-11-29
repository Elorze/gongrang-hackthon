import axios from 'axios';
import {
  LedgerItem,
  ReviewAction,
  RicePayoutRecord,
  RicePoolStatus,
  SemiJumpUrls,
  UserSummary,
  WalletSnapshot,
  notifyPointsUpdated,
} from './bountyApi';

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

export interface PublicDemandEnterpriseSummary {
  id: string;
  name: string;
  openCount: number;
  totalCount: number;
}

export interface PublicDemandsSummary {
  openCount: number;
  openRewardSum: number;
  completedCount: number;
  myClaimedActiveCount: number;
  mySubmittedCount: number;
  enterprises?: PublicDemandEnterpriseSummary[];
}

export interface EnterpriseOverviewResponse {
  enterprise: EnterpriseProfileItem;
  wallet: WalletSnapshot;
  ledger: LedgerItem[];
  riceMode?: boolean;
  ricePool?: RicePoolStatus | null;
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
}

export interface AdminOpsOverview {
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
  ricePool?: RicePoolStatus;
}

function authHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const ORG_TYPE_LABELS: Record<EnterpriseOrgType, string> = {
  local_merchant: '在地商户 / 民宿 / 农庄',
  creative_coop: '文创机构 / 合作社',
  partner_company: '合作企业',
  village_org: '村集体 / 公益机构',
};

export const ENTERPRISE_STATUS_LABELS: Record<EnterpriseStatus, string> = {
  pending: '审核中',
  approved: '已认证',
  rejected: '已驳回',
  disabled: '已停用',
};

export const WORK_MODE_LABELS: Record<DemandWorkMode, string> = {
  remote: '远程协作',
  onsite: '九华在地',
  hybrid: '线上线下结合',
};

export const DEMAND_STATUS_LABELS: Record<EnterpriseDemandStatus, string> = {
  draft: '草稿',
  pending_review: '待运营审核',
  rejected: '审核退回',
  open: '开放抢单',
  claimed: '进行中',
  submitted: '待企业验收',
  completed: '已完成',
  cancelled: '已归档',
};

export function isDeadlineOverdue(iso?: string | null): boolean {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return Number.isFinite(t) && t < Date.now();
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return '不限';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

/* ==================== Community Demand Plaza (/api/demands) ==================== */

export async function fetchPublicDemandsSummary(): Promise<PublicDemandsSummary> {
  const res = await axios.get<PublicDemandsSummary>('/api/demands/summary', { headers: authHeaders() });
  return res.data;
}

export async function fetchPublicDemands(params?: {
  status?: string;
  workMode?: string;
  enterpriseId?: string;
  scope?: 'all' | 'claimed';
  q?: string;
  limit?: number;
}): Promise<EnterpriseDemandItem[]> {
  const res = await axios.get<{ demands: EnterpriseDemandItem[] }>('/api/demands', {
    params: {
      limit: 100,
      ...params,
    },
    headers: authHeaders(),
  });
  return res.data.demands || [];
}

export async function fetchPublicDemandDetail(id: string): Promise<EnterpriseDemandItem> {
  const res = await axios.get<{ demand: EnterpriseDemandItem }>(
    `/api/demands/${encodeURIComponent(id)}`,
    { headers: authHeaders() },
  );
  return res.data.demand;
}

export async function fetchPublicDemandDetailFull(id: string): Promise<{
  demand: EnterpriseDemandItem;
  riceMode: boolean;
  semiUrls: SemiJumpUrls | null;
}> {
  const res = await axios.get<{
    demand: EnterpriseDemandItem;
    riceMode?: boolean;
    semiUrls?: SemiJumpUrls;
  }>(
    `/api/demands/${encodeURIComponent(id)}`,
    { headers: authHeaders() },
  );
  return {
    demand: res.data.demand,
    riceMode: Boolean(res.data.riceMode),
    semiUrls: res.data.semiUrls || null,
  };
}

export async function claimDemand(
  id: string,
  payload: {
    cooperationContract: ContractAttachment;
    agencyContract: ContractAttachment;
  },
): Promise<EnterpriseDemandItem> {
  const res = await axios.post<{ demand: EnterpriseDemandItem }>(
    `/api/demands/${encodeURIComponent(id)}/claim`,
    payload,
    { headers: authHeaders() },
  );
  return res.data.demand;
}

export async function uploadContractFile(file: File): Promise<ContractAttachment> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await axios.post<{
    url: string;
    originalName?: string;
    size?: number;
  }>('/api/uploads', formData, {
    headers: {
      ...authHeaders(),
      'Content-Type': 'multipart/form-data',
    },
  });
  return {
    url: res.data.url,
    fileName: res.data.originalName || file.name,
    size: typeof res.data.size === 'number' ? res.data.size : file.size,
    uploadedAt: new Date().toISOString(),
  };
}

function parseFilenameFromContentDisposition(header: string | undefined, fallback: string): string {
  if (!header) return fallback;
  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return fallback;
    }
  }
  const plainMatch = header.match(/filename="([^"]+)"/i);
  if (plainMatch?.[1]) return plainMatch[1];
  return fallback;
}

function triggerBrowserBlobDownload(blob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = fileName;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

async function downloadAuthenticatedFile(url: string, fallbackName: string): Promise<void> {
  const res = await axios.get<Blob>(url, {
    headers: authHeaders(),
    responseType: 'blob',
  });
  const disposition = (res.headers as Record<string, string | undefined>)['content-disposition'];
  const finalName = parseFilenameFromContentDisposition(disposition, fallbackName);
  triggerBrowserBlobDownload(res.data, finalName);
}

export const CONTRACT_TEMPLATE_FILENAMES: Record<ContractTemplateKey, string> = {
  guide: '场景介绍.docx',
  cooperation: '项目合作服务协议（含项目确认单）.docx',
  agency: '项目中介服务协议（含项目介绍确认单）.docx',
};

export async function downloadContractTemplate(
  key: ContractTemplateKey,
  fallbackName?: string,
): Promise<void> {
  await downloadAuthenticatedFile(
    `/api/demands/contract-templates/${encodeURIComponent(key)}`,
    fallbackName || CONTRACT_TEMPLATE_FILENAMES[key],
  );
}

export async function downloadDemandContract(
  demandId: string,
  slot: ContractSlot,
  fallbackName: string,
): Promise<void> {
  await downloadAuthenticatedFile(
    `/api/demands/${encodeURIComponent(demandId)}/contracts/${encodeURIComponent(slot)}`,
    fallbackName,
  );
}

export async function abandonDemand(id: string): Promise<EnterpriseDemandItem> {
  const res = await axios.post<{ demand: EnterpriseDemandItem }>(
    `/api/demands/${encodeURIComponent(id)}/abandon`,
    {},
    { headers: authHeaders() },
  );
  return res.data.demand;
}

export async function submitDemandProof(
  id: string,
  payload: { proofText: string; proofImages: string[]; proofLink?: string },
): Promise<EnterpriseDemandItem> {
  const res = await axios.post<{ demand: EnterpriseDemandItem }>(
    `/api/demands/${encodeURIComponent(id)}/submit`,
    payload,
    { headers: authHeaders() },
  );
  return res.data.demand;
}

/* ==================== Enterprise Workbench (/api/enterprise) ==================== */

export async function fetchMyEnterprise(): Promise<{
  enterprise: EnterpriseProfileItem | null;
  wallet: WalletSnapshot;
}> {
  const res = await axios.get<{ enterprise: EnterpriseProfileItem | null; wallet: WalletSnapshot }>(
    '/api/enterprise/me',
    { headers: authHeaders() },
  );
  return res.data;
}

export async function applyEnterprise(payload: {
  name: string;
  orgType: EnterpriseOrgType;
  contactName: string;
  contactInfo: string;
  location?: string;
  description?: string;
  qualificationImages?: string[];
}): Promise<EnterpriseProfileItem> {
  const res = await axios.post<{ enterprise: EnterpriseProfileItem }>(
    '/api/enterprise/apply',
    payload,
    { headers: authHeaders() },
  );
  return res.data.enterprise;
}

export async function updateEnterpriseProfile(payload: {
  name: string;
  orgType: EnterpriseOrgType;
  contactName: string;
  contactInfo: string;
  location?: string;
  description?: string;
  qualificationImages?: string[];
}): Promise<EnterpriseProfileItem> {
  const res = await axios.put<{ enterprise: EnterpriseProfileItem }>(
    '/api/enterprise/profile',
    payload,
    { headers: authHeaders() },
  );
  return res.data.enterprise;
}

export async function fetchEnterpriseOverview(): Promise<EnterpriseOverviewResponse> {
  const res = await axios.get<EnterpriseOverviewResponse>('/api/enterprise/overview', {
    headers: authHeaders(),
  });
  return res.data;
}

export async function fetchEnterpriseDemands(status?: string): Promise<EnterpriseDemandItem[]> {
  const res = await axios.get<{ demands: EnterpriseDemandItem[] }>('/api/enterprise/demands', {
    params: status && status !== 'all' ? { status } : undefined,
    headers: authHeaders(),
  });
  return res.data.demands || [];
}

export interface DemandFormPayload {
  title: string;
  background: string;
  workMode: DemandWorkMode;
  deliverables: string;
  providedResources?: string;
  acceptanceLead: string;
  acceptanceContact: string;
  tags: string[];
  rewardAmount: number;
  deadline?: string | null;
  enterpriseContract?: ContractAttachment | null;
  submitForReview?: boolean;
}

export async function createEnterpriseDemandApi(
  payload: DemandFormPayload,
): Promise<{ demand: EnterpriseDemandItem; wallet: WalletSnapshot }> {
  const res = await axios.post<{ demand: EnterpriseDemandItem; wallet: WalletSnapshot }>(
    '/api/enterprise/demands',
    payload,
    { headers: authHeaders() },
  );
  notifyPointsUpdated(res.data.wallet);
  return res.data;
}

export async function updateEnterpriseDemandApi(
  id: string,
  payload: DemandFormPayload,
): Promise<EnterpriseDemandItem> {
  const res = await axios.put<{ demand: EnterpriseDemandItem }>(
    `/api/enterprise/demands/${encodeURIComponent(id)}`,
    payload,
    { headers: authHeaders() },
  );
  return res.data.demand;
}

export async function archiveEnterpriseDemandApi(id: string): Promise<void> {
  await axios.delete(`/api/enterprise/demands/${encodeURIComponent(id)}`, {
    headers: authHeaders(),
  });
}

export async function submitDemandForReviewApi(
  id: string,
): Promise<{ demand: EnterpriseDemandItem; wallet: WalletSnapshot }> {
  const res = await axios.post<{ demand: EnterpriseDemandItem; wallet: WalletSnapshot }>(
    `/api/enterprise/demands/${encodeURIComponent(id)}/submit-review`,
    {},
    { headers: authHeaders() },
  );
  notifyPointsUpdated(res.data.wallet);
  return res.data;
}

export async function withdrawEnterpriseDemandApi(
  id: string,
): Promise<{ demand: EnterpriseDemandItem; wallet: WalletSnapshot }> {
  const res = await axios.post<{ demand: EnterpriseDemandItem; wallet: WalletSnapshot }>(
    `/api/enterprise/demands/${encodeURIComponent(id)}/withdraw`,
    {},
    { headers: authHeaders() },
  );
  notifyPointsUpdated(res.data.wallet);
  return res.data;
}

export async function reviewEnterpriseDemandApi(
  id: string,
  payload: { action: ReviewAction; reviewNote?: string; payoutAmount?: number },
): Promise<{
  demand: EnterpriseDemandItem;
  wallet: WalletSnapshot;
  payout?: RicePayoutRecord;
  poolAvailable?: number | null;
}> {
  const res = await axios.post<{
    demand: EnterpriseDemandItem;
    wallet: WalletSnapshot;
    payout?: RicePayoutRecord;
    poolAvailable?: number | null;
  }>(
    `/api/enterprise/demands/${encodeURIComponent(id)}/review`,
    payload,
    { headers: authHeaders() },
  );
  notifyPointsUpdated(res.data.wallet);
  return res.data;
}

export async function issueEnterpriseDemandBonusApi(
  id: string,
  payload: { amount: number; note?: string },
): Promise<{
  demand: EnterpriseDemandItem;
  payout: RicePayoutRecord;
  poolAvailable: number | null;
}> {
  const res = await axios.post<{
    demand: EnterpriseDemandItem;
    payout: RicePayoutRecord;
    poolAvailable: number | null;
  }>(
    `/api/enterprise/demands/${encodeURIComponent(id)}/bonus`,
    payload,
    { headers: authHeaders() },
  );
  notifyPointsUpdated();
  return res.data;
}

/* ==================== Admin Operations (/api/admin/ops) ==================== */

export async function fetchAdminOpsOverview(): Promise<AdminOpsOverview> {
  const res = await axios.get<AdminOpsOverview>('/api/admin/ops/overview', {
    headers: authHeaders(),
  });
  return res.data;
}

export async function fetchAdminEnterprises(params?: {
  status?: string;
  q?: string;
}): Promise<EnterpriseProfileItem[]> {
  const res = await axios.get<{ enterprises: EnterpriseProfileItem[] }>('/api/admin/ops/enterprises', {
    params,
    headers: authHeaders(),
  });
  return res.data.enterprises || [];
}

export async function adminReviewEnterpriseApi(
  id: string,
  payload: { action: 'approve' | 'reject'; note?: string },
): Promise<EnterpriseProfileItem> {
  const res = await axios.post<{ enterprise: EnterpriseProfileItem }>(
    `/api/admin/ops/enterprises/${encodeURIComponent(id)}/review`,
    payload,
    { headers: authHeaders() },
  );
  return res.data.enterprise;
}

export async function adminUpdateEnterpriseStatusApi(
  id: string,
  payload: { status: 'disabled' | 'approved'; note?: string },
): Promise<{
  enterprise: EnterpriseProfileItem;
  autoUnpublishedCount: number;
  refundedAmount: number;
}> {
  const res = await axios.post<{
    enterprise: EnterpriseProfileItem;
    autoUnpublishedCount: number;
    refundedAmount: number;
  }>(
    `/api/admin/ops/enterprises/${encodeURIComponent(id)}/status`,
    payload,
    { headers: authHeaders() },
  );
  notifyPointsUpdated();
  return res.data;
}

export async function fetchAdminDemands(params?: {
  status?: string;
  q?: string;
}): Promise<EnterpriseDemandItem[]> {
  const res = await axios.get<{ demands: EnterpriseDemandItem[] }>('/api/admin/ops/demands', {
    params,
    headers: authHeaders(),
  });
  return res.data.demands || [];
}

export async function adminReviewDemandApi(
  id: string,
  payload: { action: 'approve' | 'reject'; note?: string },
): Promise<EnterpriseDemandItem> {
  const res = await axios.post<{ demand: EnterpriseDemandItem }>(
    `/api/admin/ops/demands/${encodeURIComponent(id)}/review`,
    payload,
    { headers: authHeaders() },
  );
  return res.data.demand;
}

export async function adminTakedownDemandApi(
  id: string,
  note: string,
): Promise<EnterpriseDemandItem> {
  const res = await axios.post<{ demand: EnterpriseDemandItem }>(
    `/api/admin/ops/demands/${encodeURIComponent(id)}/takedown`,
    { note },
    { headers: authHeaders() },
  );
  return res.data.demand;
}

export async function adminFallbackReviewDemandApi(
  id: string,
  payload: { action: 'approve' | 'reject_resubmit'; reviewNote?: string; payoutAmount?: number },
): Promise<EnterpriseDemandItem> {
  const res = await axios.post<{ demand: EnterpriseDemandItem }>(
    `/api/admin/ops/demands/${encodeURIComponent(id)}/fallback-review`,
    payload,
    { headers: authHeaders() },
  );
  notifyPointsUpdated();
  return res.data.demand;
}

export async function adminIssueDemandBonusApi(
  id: string,
  payload: { amount: number; note?: string },
): Promise<{
  demand: EnterpriseDemandItem;
  payout: RicePayoutRecord;
  poolAvailable: number | null;
}> {
  const res = await axios.post<{
    demand: EnterpriseDemandItem;
    payout: RicePayoutRecord;
    poolAvailable: number | null;
  }>(
    `/api/admin/ops/demands/${encodeURIComponent(id)}/bonus`,
    payload,
    { headers: authHeaders() },
  );
  notifyPointsUpdated();
  return res.data;
}

export async function fetchAdminPlatformLedger(limit = 60): Promise<LedgerItem[]> {
  const res = await axios.get<{ ledger: LedgerItem[] }>('/api/admin/ops/ledger', {
    params: { limit },
    headers: authHeaders(),
  });
  return res.data.ledger || [];
}
