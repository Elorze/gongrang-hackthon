import axios from 'axios';
import type { UserSummary } from '../community/bountyApi';

export interface CctiPersonalityPayload {
  primaryId: string;
  primaryCode: string;
  primaryName: string;
  secondaryId: string;
  secondaryCode?: string;
  secondaryName: string;
  action?: string;
  linkage?: string;
  orientation?: string;
  stage?: string;
  drive?: string;
  domain?: string;
  social?: string;
  energy?: number;
  fatigue?: string;
  scores?: Record<string, Record<string, number>>;
}

export interface CctiProfileFields {
  displayName: string;
  city: string;
  skills: string;
  mode: string;
  availability: string;
  contact: string;
  age: string;
  occupation: string;
}

export interface CctiProfileRecord {
  userId: string;
  latestResultId: string | null;
  answers: Record<string, number>;
  personality: CctiPersonalityPayload;
  energy: number | null;
  stage: string | null;
  linkage: string | null;
  action: string | null;
  orientation: string | null;
  profile: CctiProfileFields;
  createdAt: string;
  updatedAt: string;
}

export interface CctiResultHistoryItem {
  resultId: string;
  personality: CctiPersonalityPayload;
  energy: number | null;
  stage: string | null;
  linkage: string | null;
  createdAt: string;
}

export interface MyCctiResponse {
  hasCompleted: boolean;
  record: CctiProfileRecord | null;
  history: CctiResultHistoryItem[];
}

export interface LabelCountPct {
  label: string;
  count: number;
  pct: number;
}

export interface LabelCount {
  label: string;
  count: number;
}

export interface CapabilityDimStat {
  key: string;
  name: string;
  desc: string;
  count: number;
  pct: number;
  skills: LabelCount[];
}

export interface AdminCctiYouthRow {
  userId: string;
  resultId: string | null;
  createdAt: string;
  updatedAt: string;
  name: string | null;
  city: string | null;
  skills: string | null;
  mode: string | null;
  availability: string | null;
  contact: string | null;
  personality: CctiPersonalityPayload | null;
  energy: number | null;
  stage: string | null;
  linkage: string | null;
  age: string | null;
  occupation: string | null;
  user: UserSummary | null;
}

export interface AdminCctiStatsResponse {
  total: number;
  totalTests: number;
  stats: {
    totalTests: number;
    validUsers: number;
    byPersonality: LabelCountPct[];
    byRegion: LabelCountPct[];
    byAge: LabelCountPct[];
    byOccupation: LabelCountPct[];
    capability: CapabilityDimStat[];
    byCity: LabelCount[];
    byStage: LabelCount[];
    byLinkage: LabelCount[];
    byEnergy: LabelCount[];
    skills: LabelCount[];
    byDay: LabelCount[];
    energyAvg: number;
    hasContact: number;
    hasSkills: number;
    hasName: number;
  };
  recent: AdminCctiYouthRow[];
}

export interface AtlasProfileDetail {
  id: number;
  role: string;
  label: string;
  bio: string;
  longBio: string;
  notice: string;
  resources: Array<{ title: string; text: string }>;
  experiences: Array<{ title: string; text: string }>;
}

export interface AtlasEdgeDetail {
  labels: string[];
  note?: string;
}

export const CCTI_UPDATED_EVENT = 'gongrang:ccti-updated';

export function notifyCctiUpdated(record?: CctiProfileRecord): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CCTI_UPDATED_EVENT, { detail: record }));
  }
}

function authHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchMyCcti(): Promise<MyCctiResponse> {
  const res = await axios.get<MyCctiResponse>('/api/ccti/me', {
    headers: authHeaders(),
  });
  return res.data;
}

export async function submitMyCcti(payload: {
  resultId?: string;
  answers: Record<string, number>;
  personality: CctiPersonalityPayload;
  profile?: Partial<CctiProfileFields>;
  energy?: number;
  stage?: string;
  linkage?: string;
  action?: string;
  orientation?: string;
}): Promise<{ resultId: string; record: CctiProfileRecord }> {
  const res = await axios.post<{ resultId: string; record: CctiProfileRecord }>('/api/ccti/submit', payload, {
    headers: authHeaders(),
  });
  notifyCctiUpdated(res.data.record);
  return res.data;
}

export async function saveMyCctiProfile(profile: Partial<CctiProfileFields>): Promise<CctiProfileRecord> {
  const res = await axios.put<{ record: CctiProfileRecord }>('/api/ccti/profile', profile, {
    headers: authHeaders(),
  });
  notifyCctiUpdated(res.data.record);
  return res.data.record;
}

export async function fetchAdminCctiStats(): Promise<AdminCctiStatsResponse> {
  const res = await axios.get<AdminCctiStatsResponse>('/api/admin/ops/ccti/stats', {
    headers: authHeaders(),
  });
  return res.data;
}

export async function fetchAtlasDetail(
  type: 'profile' | 'edge',
  id: number,
  signal?: AbortSignal,
): Promise<AtlasProfileDetail | AtlasEdgeDetail> {
  const res = await axios.get<AtlasProfileDetail | AtlasEdgeDetail>(`/api/ccti/atlas/detail/${type}/${id}`, {
    signal,
  });
  return res.data;
}
