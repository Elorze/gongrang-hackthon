import axios from 'axios';
import { UserSummary, extractApiError, formatDateTime } from './bountyApi';

export { extractApiError, formatDateTime };

export type IssueStatus = 'discussing' | 'trialing' | 'archived';
export type ProposalStatus = 'discussing' | 'trial_approved' | 'deferred';
export type StanceValue = 'support' | 'reserve' | 'oppose';
export type ConcernKind = 'concern' | 'oppose' | 'supplement';
export type ReviewOutcome = 'continue' | 'adjust' | 'end_and_archive';
export type ActionStatus = 'open' | 'claimed' | 'completed';
export type FeedbackKind = 'feedback' | 'claim' | 'release' | 'complete';

export const ISSUE_STATUS_LABELS: Record<IssueStatus, string> = {
  discussing: '协商中',
  trialing: '试行中',
  archived: '已归档',
};

export const PROPOSAL_STATUS_LABELS: Record<ProposalStatus, string> = {
  discussing: '讨论中',
  trial_approved: '同意试行',
  deferred: '暂缓',
};

export const STANCE_LABELS: Record<StanceValue, string> = {
  support: '支持',
  reserve: '保留意见',
  oppose: '反对',
};

export const CONCERN_KIND_LABELS: Record<ConcernKind, string> = {
  concern: '关切',
  oppose: '反对',
  supplement: '补充',
};

export const ACTION_STATUS_LABELS: Record<ActionStatus, string> = {
  open: '待承接',
  claimed: '试行跟进中',
  completed: '已完成',
};

export const REVIEW_OUTCOME_LABELS: Record<ReviewOutcome, string> = {
  continue: '继续沿用',
  adjust: '需要调整',
  end_and_archive: '结束并归档',
};

export interface StanceSummary {
  understoodCount: number;
  supportCount: number;
  reserveCount: number;
  opposeCount: number;
}

export interface MyStanceState {
  understood: boolean;
  stance: StanceValue | null;
}

export interface IssueProposalVersionItem {
  id: string;
  issueId: string;
  code: string;
  rootProposalId: string | null;
  version: number;
  isLatest: boolean;
  title: string;
  description: string;
  status: ProposalStatus;
  deferReason: string | null;
  adoptedConcernIds: string[];
  revisionNote: string | null;
  authorId: string;
  author: UserSummary | null;
  stanceSummary: StanceSummary;
  myStance: MyStanceState;
  canRevise: boolean;
  canDefer: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IssueProposalGroup {
  code: string;
  latest: IssueProposalVersionItem;
  history: IssueProposalVersionItem[];
}

export interface IssueConcernItem {
  id: string;
  issueId: string;
  proposalId: string | null;
  proposalLabel: string | null;
  isAnonymous: boolean;
  isMine: boolean;
  authorLabel: string;
  author: UserSummary | null;
  kind: ConcernKind;
  content: string;
  responseText: string | null;
  responseAuthor: UserSummary | null;
  respondedAt: string | null;
  adoptedProposalId: string | null;
  adoptedProposalLabel: string | null;
  canRespond: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IssueDecisionItem {
  id: string;
  issueId: string;
  version: number;
  proposalId: string;
  proposalCode: string;
  proposalVersion: number;
  proposalTitle: string;
  title: string;
  conditions: string;
  nextReviewDate: string | null;
  isActive: boolean;
  createdBy: string;
  creator: UserSummary | null;
  createdAt: string;
}

export interface IssueActionFeedbackItem {
  id: string;
  actionId: string;
  issueId: string;
  authorId: string;
  author: UserSummary | null;
  kind: FeedbackKind;
  content: string;
  createdAt: string;
}

export interface IssueActionItem {
  id: string;
  issueId: string;
  decisionId: string;
  title: string;
  description: string;
  conditions: string;
  status: ActionStatus;
  claimerId: string | null;
  claimer: UserSummary | null;
  claimedAt: string | null;
  completedAt: string | null;
  createdBy: string;
  canClaim: boolean;
  canRelease: boolean;
  canComplete: boolean;
  feedbacks: IssueActionFeedbackItem[];
  createdAt: string;
  updatedAt: string;
}

export interface IssueListItem {
  id: string;
  slug: string | null;
  title: string;
  summary: string;
  status: IssueStatus;
  convenerId: string;
  convener: UserSummary | null;
  stakeholders: string[];
  nextReviewDate: string | null;
  proposalCount: number;
  latestVersionLabel: string;
  concernCount: number;
  unrespondedConcernCount: number;
  openActionCount: number;
  totalActionCount: number;
  progressSummary: string;
  createdAt: string;
  updatedAt: string;
}

export interface IssueDetailResponse {
  issue: {
    id: string;
    slug: string | null;
    title: string;
    summary: string;
    verifiedFacts: string;
    discussionScope: string;
    stakeholders: string[];
    status: IssueStatus;
    convenerId: string;
    convener: UserSummary | null;
    nextReviewDate: string | null;
    reviewOutcome: ReviewOutcome | null;
    reviewConclusion: string | null;
    reviewedAt: string | null;
    archivedAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
  proposalGroups: IssueProposalGroup[];
  concerns: IssueConcernItem[];
  activeDecision: IssueDecisionItem | null;
  decisionHistory: IssueDecisionItem[];
  actions: IssueActionItem[];
  stats: {
    proposalCount: number;
    concernCount: number;
    unrespondedConcernCount: number;
    openActionCount: number;
    claimedActionCount: number;
    completedActionCount: number;
    progressSummary: string;
  };
  permissions: {
    isConvener: boolean;
    canEditProblem: boolean;
    canAddProposal: boolean;
    canRecordDecision: boolean;
    canReviewOrArchive: boolean;
    canAddAction: boolean;
    canParticipate: boolean;
  };
}

export interface MyIssuesAndActionsResponse {
  convenedIssues: Array<{
    id: string;
    title: string;
    status: IssueStatus;
    progressSummary: string;
    openActionCount: number;
    unrespondedConcernCount: number;
    updatedAt: string;
  }>;
  claimedActions: Array<{
    id: string;
    issueId: string;
    issueTitle: string;
    issueStatus: IssueStatus;
    title: string;
    status: ActionStatus;
    updatedAt: string;
  }>;
}

function authHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchIssues(params?: {
  status?: string;
  q?: string;
  limit?: number;
}): Promise<IssueListItem[]> {
  const res = await axios.get<{ issues: IssueListItem[] }>('/api/issues', {
    params,
    headers: authHeaders(),
  });
  return res.data.issues;
}

export async function fetchMyIssuesAndActions(): Promise<MyIssuesAndActionsResponse> {
  const res = await axios.get<MyIssuesAndActionsResponse>('/api/issues/my', {
    headers: authHeaders(),
  });
  return res.data;
}

export async function fetchIssueDetail(id: string): Promise<IssueDetailResponse> {
  const res = await axios.get<IssueDetailResponse>(`/api/issues/${id}`, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function createIssue(payload: {
  title: string;
  summary?: string;
  verifiedFacts: string;
  discussionScope: string;
  stakeholders?: string[] | string;
  initialProposalTitle?: string;
  initialProposalDescription?: string;
}): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>('/api/issues', payload, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function updateIssueProblem(
  issueId: string,
  payload: {
    summary?: string;
    verifiedFacts: string;
    discussionScope: string;
    stakeholders?: string[] | string;
  },
): Promise<IssueDetailResponse> {
  const res = await axios.patch<IssueDetailResponse>(`/api/issues/${issueId}`, payload, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function createProposal(
  issueId: string,
  payload: { title: string; description: string },
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(`/api/issues/${issueId}/proposals`, payload, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function reviseProposal(
  issueId: string,
  proposalId: string,
  payload: {
    title: string;
    description: string;
    revisionNote?: string;
    adoptedConcernIds?: string[];
    adoptionResponse?: string;
  },
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(
    `/api/issues/${issueId}/proposals/${proposalId}/revise`,
    payload,
    { headers: authHeaders() },
  );
  return res.data;
}

export async function toggleProposalDefer(
  issueId: string,
  proposalId: string,
  payload: { deferred: boolean; deferReason?: string },
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(
    `/api/issues/${issueId}/proposals/${proposalId}/defer`,
    payload,
    { headers: authHeaders() },
  );
  return res.data;
}

export async function upsertProposalStance(
  issueId: string,
  proposalId: string,
  payload: { understood?: boolean; stance?: StanceValue | null },
): Promise<IssueDetailResponse> {
  const res = await axios.put<IssueDetailResponse>(
    `/api/issues/${issueId}/proposals/${proposalId}/stance`,
    payload,
    { headers: authHeaders() },
  );
  return res.data;
}

export async function createConcern(
  issueId: string,
  payload: {
    proposalId?: string | null;
    isAnonymous?: boolean;
    kind?: ConcernKind;
    content: string;
  },
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(`/api/issues/${issueId}/concerns`, payload, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function respondConcern(
  issueId: string,
  concernId: string,
  payload: { responseText: string; adoptedProposalId?: string | null },
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(
    `/api/issues/${issueId}/concerns/${concernId}/respond`,
    payload,
    { headers: authHeaders() },
  );
  return res.data;
}

export async function recordDecision(
  issueId: string,
  payload: {
    proposalId: string;
    title: string;
    conditions: string;
    nextReviewDate?: string;
  },
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(`/api/issues/${issueId}/decisions`, payload, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function recordReviewAndArchive(
  issueId: string,
  payload: { outcome: ReviewOutcome; conclusion: string; archive?: boolean },
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(`/api/issues/${issueId}/review`, payload, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function createActionItem(
  issueId: string,
  payload: { title: string; description: string; conditions: string },
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(`/api/issues/${issueId}/actions`, payload, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function claimActionItem(
  issueId: string,
  actionId: string,
  note?: string,
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(
    `/api/issues/${issueId}/actions/${actionId}/claim`,
    { note },
    { headers: authHeaders() },
  );
  return res.data;
}

export async function releaseActionItem(
  issueId: string,
  actionId: string,
  reason?: string,
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(
    `/api/issues/${issueId}/actions/${actionId}/release`,
    { reason },
    { headers: authHeaders() },
  );
  return res.data;
}

export async function completeActionItem(
  issueId: string,
  actionId: string,
  summary?: string,
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(
    `/api/issues/${issueId}/actions/${actionId}/complete`,
    { summary },
    { headers: authHeaders() },
  );
  return res.data;
}

export async function addActionFeedback(
  issueId: string,
  actionId: string,
  content: string,
): Promise<IssueDetailResponse> {
  const res = await axios.post<IssueDetailResponse>(
    `/api/issues/${issueId}/actions/${actionId}/feedback`,
    { content },
    { headers: authHeaders() },
  );
  return res.data;
}
