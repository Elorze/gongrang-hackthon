import axios from 'axios';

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
  demandId?: string | null;
  demandTitle?: string | null;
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

export interface AdminUserBalance {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: string;
  profilePicture: string;
  availableBalance: number;
  frozenBalance: number;
}

export interface BountySummaryResponse {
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
}

export const POINTS_UPDATED_EVENT = 'gongrang:points-updated';

export function notifyPointsUpdated(wallet?: WalletSnapshot): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(POINTS_UPDATED_EVENT, { detail: wallet }));
  }
}

function authHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function extractApiError(err: unknown, fallback = '操作失败，请稍后重试'): string {
  const e = err as { response?: { data?: { error?: string; msg?: string } }; message?: string };
  return e?.response?.data?.error || e?.response?.data?.msg || e?.message || fallback;
}

export async function fetchMyPoints(limit = 50): Promise<{ wallet: WalletSnapshot; ledger: LedgerItem[] }> {
  const res = await axios.get<{ wallet: WalletSnapshot; ledger: LedgerItem[] }>('/api/points/me', {
    params: { limit },
    headers: authHeaders(),
  });
  return res.data;
}

export async function fetchAdminUsers(q = ''): Promise<AdminUserBalance[]> {
  const res = await axios.get<{ users: AdminUserBalance[] }>('/api/points/admin/users', {
    params: q ? { q } : undefined,
    headers: authHeaders(),
  });
  return res.data.users || [];
}

export async function grantPointsToUser(payload: {
  targetUserId: string;
  amount: number;
  note?: string;
}): Promise<{ wallet: WalletSnapshot; ledgerEntryId: string }> {
  const res = await axios.post<{ wallet: WalletSnapshot; ledgerEntryId: string }>(
    '/api/points/admin/grant',
    payload,
    { headers: authHeaders() },
  );
  notifyPointsUpdated();
  return res.data;
}

export async function fetchBountySummary(): Promise<BountySummaryResponse> {
  const res = await axios.get<BountySummaryResponse>('/api/bounties/summary', {
    headers: authHeaders(),
  });
  return res.data;
}

export async function fetchBounties(params?: {
  status?: string;
  scope?: 'all' | 'created' | 'claimed';
  q?: string;
}): Promise<BountyItem[]> {
  const res = await axios.get<{ bounties: BountyItem[] }>('/api/bounties', {
    params,
    headers: authHeaders(),
  });
  return res.data.bounties || [];
}

export async function fetchBountyDetail(id: string): Promise<BountyItem> {
  const res = await axios.get<{ bounty: BountyItem }>(`/api/bounties/${encodeURIComponent(id)}`, {
    headers: authHeaders(),
  });
  return res.data.bounty;
}

export async function createBountyTask(payload: {
  title: string;
  description: string;
  tags: string[];
  rewardAmount: number;
  deadline?: string | null;
}): Promise<{ bounty: BountyItem; wallet: WalletSnapshot }> {
  const res = await axios.post<{ bounty: BountyItem; wallet: WalletSnapshot }>(
    '/api/bounties',
    payload,
    { headers: authHeaders() },
  );
  notifyPointsUpdated(res.data.wallet);
  return res.data;
}

export async function cancelBountyTask(id: string): Promise<{ bounty: BountyItem; wallet: WalletSnapshot }> {
  const res = await axios.post<{ bounty: BountyItem; wallet: WalletSnapshot }>(
    `/api/bounties/${encodeURIComponent(id)}/cancel`,
    {},
    { headers: authHeaders() },
  );
  notifyPointsUpdated(res.data.wallet);
  return res.data;
}

export async function claimBountyTask(id: string): Promise<BountyItem> {
  const res = await axios.post<{ bounty: BountyItem }>(
    `/api/bounties/${encodeURIComponent(id)}/claim`,
    {},
    { headers: authHeaders() },
  );
  return res.data.bounty;
}

export async function abandonBountyTask(id: string): Promise<BountyItem> {
  const res = await axios.post<{ bounty: BountyItem }>(
    `/api/bounties/${encodeURIComponent(id)}/abandon`,
    {},
    { headers: authHeaders() },
  );
  return res.data.bounty;
}

export async function submitBountyProof(
  id: string,
  payload: { proofText: string; proofImages: string[]; proofLink?: string },
): Promise<BountyItem> {
  const res = await axios.post<{ bounty: BountyItem }>(
    `/api/bounties/${encodeURIComponent(id)}/submit`,
    payload,
    { headers: authHeaders() },
  );
  return res.data.bounty;
}

export async function reviewBountyTask(
  id: string,
  payload: { action: ReviewAction; reviewNote?: string },
): Promise<{ bounty: BountyItem; wallet: WalletSnapshot }> {
  const res = await axios.post<{ bounty: BountyItem; wallet: WalletSnapshot }>(
    `/api/bounties/${encodeURIComponent(id)}/review`,
    payload,
    { headers: authHeaders() },
  );
  notifyPointsUpdated(res.data.wallet);
  return res.data;
}

export async function uploadProofImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await axios.post<{ url: string }>('/api/uploads', formData, {
    headers: {
      ...authHeaders(),
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data.url;
}

export async function downloadDesignLicenseTemplate(): Promise<void> {
  const res = await axios.get<Blob>('/api/bounties/templates/design-license', {
    responseType: 'blob',
    headers: authHeaders(),
  });
  const blobUrl = window.URL.createObjectURL(res.data);
  try {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = '既有设计成果授权协议.docx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
  }
}

export const STATUS_LABELS: Record<BountyStatus, string> = {
  open: '开放中',
  claimed: '进行中',
  submitted: '待审核',
  completed: '已完成',
  cancelled: '已取消',
};

export const LEDGER_KIND_LABELS: Record<LedgerKind, string> = {
  admin_grant: '管理员发放',
  rice_deposit: '稻米充值',
  escrow_lock: '互助任务托管',
  escrow_refund: '互助任务退回',
  task_reward: '互助赏金到账',
  enterprise_escrow_lock: '企业需求冻结',
  enterprise_escrow_refund: '企业需求退回',
  enterprise_task_reward: '企业需求赏金到账',
};

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
