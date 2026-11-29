import axios from 'axios';
import type { UserSummary } from './bountyApi';

export type SkillWorkMode = 'remote' | 'onsite' | 'hybrid';
export type SkillExchangeMode = 'volunteer' | 'skill_swap' | 'rice_paid' | 'negotiable';
export type SkillAvailabilityStatus = 'available' | 'busy';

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

export interface UpsertMemberSkillPayload {
  headline: string;
  bio: string;
  tags: string[];
  contactInfo: string;
  workMode: SkillWorkMode;
  exchangeMode: SkillExchangeMode;
  riceReference?: number | null;
  location?: string | null;
  availabilityNote?: string | null;
  portfolioUrl?: string | null;
  showcaseImages?: string[];
  availabilityStatus: SkillAvailabilityStatus;
  isPublished: boolean;
}

export const MEMBER_SKILLS_UPDATED_EVENT = 'gongrang:member-skills-updated';

export function notifyMemberSkillsUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MEMBER_SKILLS_UPDATED_EVENT));
  }
}

function authHeaders(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const SKILL_WORK_MODE_LABELS: Record<SkillWorkMode, string> = {
  remote: '线上远程',
  onsite: '线下驻地',
  hybrid: '线上线下均可',
};

export const SKILL_EXCHANGE_MODE_LABELS: Record<SkillExchangeMode, string> = {
  volunteer: '志愿互助',
  skill_swap: '技能互换',
  rice_paid: '稻米参考价',
  negotiable: '均可协商',
};

export const SKILL_AVAILABILITY_LABELS: Record<SkillAvailabilityStatus, string> = {
  available: '可约协作',
  busy: '暂不可约',
};

export async function fetchMemberSkills(params?: {
  q?: string;
  workMode?: string;
  exchangeMode?: string;
  availabilityStatus?: string;
  tag?: string;
  limit?: number;
}): Promise<MemberSkillProfileItem[]> {
  const res = await axios.get<{ skills: MemberSkillProfileItem[] }>('/api/member-skills', {
    params,
    headers: authHeaders(),
  });
  return res.data.skills || [];
}

export async function fetchMyMemberSkill(): Promise<MemberSkillProfileItem | null> {
  const res = await axios.get<{ skill: MemberSkillProfileItem | null }>('/api/member-skills/me', {
    headers: authHeaders(),
  });
  return res.data.skill || null;
}

export async function fetchMemberSkillDetail(userId: string): Promise<MemberSkillProfileItem> {
  const res = await axios.get<{ skill: MemberSkillProfileItem }>(
    `/api/member-skills/${encodeURIComponent(userId)}`,
    { headers: authHeaders() },
  );
  return res.data.skill;
}

export async function upsertMyMemberSkill(
  payload: UpsertMemberSkillPayload,
): Promise<MemberSkillProfileItem> {
  const res = await axios.put<{ skill: MemberSkillProfileItem }>(
    '/api/member-skills/me',
    payload,
    { headers: authHeaders() },
  );
  notifyMemberSkillsUpdated();
  return res.data.skill;
}

export async function patchMyMemberSkillStatus(patch: {
  availabilityStatus?: SkillAvailabilityStatus;
  isPublished?: boolean;
}): Promise<MemberSkillProfileItem> {
  const res = await axios.patch<{ skill: MemberSkillProfileItem }>(
    '/api/member-skills/me/status',
    patch,
    { headers: authHeaders() },
  );
  notifyMemberSkillsUpdated();
  return res.data.skill;
}

export async function deleteMyMemberSkill(): Promise<{ deleted: boolean }> {
  const res = await axios.delete<{ deleted: boolean }>('/api/member-skills/me', {
    headers: authHeaders(),
  });
  notifyMemberSkillsUpdated();
  return res.data;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below.
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
