import type { Pool, PoolClient } from 'pg';
import User from '../models/User';
import {
  UserSummary,
  loadUsersMap,
  toIso,
  withTransaction,
} from './bountyPointsService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pool } = require('../config/db-pg') as { pool: Pool };

export type IssueStatus = 'discussing' | 'trialing' | 'archived';
export type ProposalStatus = 'discussing' | 'trial_approved' | 'deferred';
export type StanceValue = 'support' | 'reserve' | 'oppose';
export type ConcernKind = 'concern' | 'oppose' | 'supplement';
export type ReviewOutcome = 'continue' | 'adjust' | 'end_and_archive';
export type ActionStatus = 'open' | 'claimed' | 'completed';
export type FeedbackKind = 'feedback' | 'claim' | 'release' | 'complete';

export class IssueServiceError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SEED_SLUG = 'jiuhua-village-square';
const ANONYMOUS_LABEL = '社区邻里 · 匿名';

function assertUuid(id: string, label = '议题编号'): void {
  if (!UUID_REGEX.test(String(id || ''))) {
    throw new IssueServiceError(400, 'INVALID_ID', `无效的${label}`);
  }
}

function cleanText(raw: unknown, maxLen: number): string {
  return String(raw ?? '').trim().slice(0, maxLen);
}

function parseStakeholders(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => String(item || '').trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  if (typeof raw === 'string') {
    return raw
      .split(/[、,，\n]+/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
}

function nextProposalCode(existingCodes: string[]): string {
  const used = new Set(existingCodes.map((c) => c.toUpperCase()));
  for (let i = 0; i < 26; i += 1) {
    const letter = String.fromCharCode(65 + i);
    if (!used.has(letter)) return letter;
  }
  return `P${used.size + 1}`;
}

function buildProgressSummary(params: {
  status: IssueStatus;
  proposalCount: number;
  concernCount: number;
  openActionCount: number;
  claimedActionCount: number;
  completedActionCount: number;
  reviewOutcome?: ReviewOutcome | null;
}): string {
  if (params.status === 'archived') {
    if (params.reviewOutcome === 'continue') return '已归档 · 回看确认继续沿用';
    if (params.reviewOutcome === 'adjust') return '已归档 · 已记录调整建议';
    return '已归档 · 试行回看结案';
  }
  if (params.status === 'trialing') {
    if (params.openActionCount > 0) {
      return `试行已确认 · 等待 ${params.openActionCount} 项行动承接`;
    }
    if (params.claimedActionCount > 0) {
      return `试行推进中 · ${params.claimedActionCount} 项行动跟进中`;
    }
    if (params.completedActionCount > 0) {
      return `试行行动已完成 · 等待到期回看`;
    }
    return '试行已确认 · 待拆解行动单';
  }
  if (params.proposalCount === 0) {
    return '协商中 · 等待提出初始方案';
  }
  return `协商中 · ${params.proposalCount} 个方案 · ${params.concernCount} 条关切`;
}

let seedPromise: Promise<void> | null = null;

async function resolveSeedUserId(username: string, fallbackId: string): Promise<string> {
  try {
    const doc = await User.findOne({ username }).select('_id').lean() as { _id?: unknown } | null;
    if (doc?._id) return String(doc._id);
  } catch {
    // Fallback if MongoDB user lookup is unavailable during boot.
  }
  return fallbackId;
}

export async function seedDefaultCommunityIssue(): Promise<void> {
  if (!pool) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const existing = await pool.query(
        'SELECT id FROM community_issues WHERE slug = $1 LIMIT 1',
        [SEED_SLUG],
      );
      if (existing.rows.length > 0) return;

      const convenerId = await resolveSeedUserId('gongrang_enterprise', 'seed_convener_jiuhua');
      const altAuthorId = await resolveSeedUserId('gongrang_admin', 'seed_member_jiuhua');

      await withTransaction(async (client) => {
        const doubleCheck = await client.query(
          'SELECT id FROM community_issues WHERE slug = $1 LIMIT 1',
          [SEED_SLUG],
        );
        if (doubleCheck.rows.length > 0) return;

        const issueRes = await client.query(
          `INSERT INTO community_issues
             (slug, title, summary, verified_facts, discussion_scope, stakeholders, status, convener_id, next_review_date)
           VALUES ($1, $2, $3, $4, $5, $6, 'trialing', $7, $8)
           RETURNING id`,
          [
            SEED_SLUG,
            '村口这块空地，怎么用？',
            '想让大家有地方坐一坐，也要把附近住户的生活和日常维护考虑进去。',
            '村口有一处可用于休憩的空地。附近居民希望加一些座椅；场地管理方确认，可以先讨论现有空地的试用安排，暂不做永久性硬装改造。',
            '先议白天怎么使用、是否兼容小型活动，以及谁来负责日常收尾和维护。是否增加夜间活动、由谁负责清场，需要分别确认，不默认捆绑。',
            ['附近住户', '日常使用者', '场地管理方', '社区志愿者'],
            convenerId,
            '试行开始后两周',
          ],
        );
        const issueId = String(issueRes.rows[0].id);

        // Proposal A v1 (historical)
        const propAv1Res = await client.query(
          `INSERT INTO issue_proposals
             (issue_id, code, root_proposal_id, version, is_latest, title, description, status, author_id, created_at, updated_at)
           VALUES ($1, 'A', NULL, 1, FALSE, $2, $3, 'discussing', $4, NOW() - INTERVAL '4 days', NOW() - INTERVAL '3 days')
           RETURNING id`,
          [
            issueId,
            '增设公共休憩座椅（全天开放）',
            '在村口树荫旁增设 4 张可移动木质座椅，全天开放供村民与访客坐下歇脚交流。',
            convenerId,
          ],
        );
        const propAv1Id = String(propAv1Res.rows[0].id);

        // Historical stances on A v1
        await client.query(
          `INSERT INTO issue_proposal_stances (issue_id, proposal_id, user_id, understood, stance)
           VALUES ($1, $2, $3, TRUE, 'support'), ($1, $2, $4, TRUE, 'reserve')
           ON CONFLICT DO NOTHING`,
          [issueId, propAv1Id, convenerId, altAuthorId],
        );

        // Proposal A v2 (latest, trial_approved)
        const propAv2Res = await client.query(
          `INSERT INTO issue_proposals
             (issue_id, code, root_proposal_id, version, is_latest, title, description, status, revision_note, author_id, created_at, updated_at)
           VALUES ($1, 'A', $2, 2, TRUE, $3, $4, 'trial_approved', $5, $6, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day')
           RETURNING id`,
          [
            issueId,
            propAv1Id,
            '先增设座椅（白天开放试行）',
            '白天（08:00–20:00）开放休憩座椅，留出 1.5 米婴儿车与三轮车通行宽度；日常收尾有人接手后试行两周，夜间活动暂不纳入本次试行。',
            '吸收附近住户对夜间散场噪音与通行宽度的关切，限定白天开放时段并留出推车通道。',
            convenerId,
          ],
        );
        const propAv2Id = String(propAv2Res.rows[0].id);

        // Current stance on A v2 (by convener & altAuthor; creator has NOT voted yet for clean demo!)
        await client.query(
          `INSERT INTO issue_proposal_stances (issue_id, proposal_id, user_id, understood, stance)
           VALUES ($1, $2, $3, TRUE, 'support'), ($1, $2, $4, TRUE, 'support')
           ON CONFLICT DO NOTHING`,
          [issueId, propAv2Id, convenerId, altAuthorId],
        );

        // Proposal B v1 (deferred)
        const propBv1Res = await client.query(
          `INSERT INTO issue_proposals
             (issue_id, code, root_proposal_id, version, is_latest, title, description, status, defer_reason, author_id, created_at, updated_at)
           VALUES ($1, 'B', NULL, 1, TRUE, $2, $3, 'deferred', $4, $5, NOW() - INTERVAL '3 days', NOW() - INTERVAL '1 day')
           RETURNING id`,
          [
            issueId,
            '兼做小型活动与夜间市集',
            '在休憩座椅的基础上预留小型露天分享、周末市集与傍晚纳凉放映空间，让村口更有烟火气。',
            '保留集活动与休憩于一处的想法，待补齐散场时间、音量边界和现场值守方案后再议。',
            altAuthorId,
          ],
        );
        const propBv1Id = String(propBv1Res.rows[0].id);

        await client.query(
          `INSERT INTO issue_proposal_stances (issue_id, proposal_id, user_id, understood, stance)
           VALUES ($1, $2, $3, TRUE, 'support'), ($1, $2, $4, TRUE, 'reserve')
           ON CONFLICT DO NOTHING`,
          [issueId, propBv1Id, altAuthorId, convenerId],
        );

        // Concerns (1 anonymous adopted into A v2, 1 named adopted into A v2, 1 supplement open)
        const concern1Res = await client.query(
          `INSERT INTO issue_concerns
             (issue_id, proposal_id, author_id, is_anonymous, kind, content, response_text, response_author_id, responded_at, adopted_proposal_id, created_at)
           VALUES ($1, $2, $3, TRUE, 'concern', $4, $5, $6, NOW() - INTERVAL '2 days', $7, NOW() - INTERVAL '3 days')
           RETURNING id`,
          [
            issueId,
            propAv1Id,
            altAuthorId,
            '能坐坐挺好，主要怕晚上散场太吵，影响院子紧挨着空地的几户人家休息。',
            '已采纳：先增加座椅且只在白天（08:00–20:00）开放；夜间活动保留为方案 B，待补齐音量与值守安排再另议。',
            convenerId,
            propAv2Id,
          ],
        );

        const concern2Res = await client.query(
          `INSERT INTO issue_concerns
             (issue_id, proposal_id, author_id, is_anonymous, kind, content, response_text, response_author_id, responded_at, adopted_proposal_id, created_at)
           VALUES ($1, $2, $3, FALSE, 'supplement', $4, $5, $6, NOW() - INTERVAL '2 days', $7, NOW() - INTERVAL '3 days')
           RETURNING id`,
          [
            issueId,
            propAv1Id,
            convenerId,
            '希望座椅靠墙沿树荫摆放，中间留出老人推车和菜篮三轮车顺畅通过的空间。',
            '已采纳：方案 A 第 2 版明确预留至少 1.5 米无障碍通行宽度，使用可移动座椅方便调整。',
            convenerId,
            propAv2Id,
          ],
        );

        await client.query(
          `UPDATE issue_proposals SET adopted_concern_ids = $2 WHERE id = $1`,
          [propAv2Id, [concern1Res.rows[0].id, concern2Res.rows[0].id]],
        );

        await client.query(
          `INSERT INTO issue_concerns
             (issue_id, proposal_id, author_id, is_anonymous, kind, content, created_at)
           VALUES ($1, $2, $3, FALSE, 'supplement', $4, NOW() - INTERVAL '18 hours')`,
          [
            issueId,
            propAv2Id,
            altAuthorId,
            '试行期间如果下雨，座椅要不要准备简易防雨罩或先挪到屋檐下？可以在行动单里顺便留意一下。',
          ],
        );

        // Active trial decision bound to A v2
        const decisionRes = await client.query(
          `INSERT INTO issue_decisions
             (issue_id, version, proposal_id, title, conditions, next_review_date, is_active, created_by, created_at)
           VALUES ($1, 1, $2, $3, $4, $5, TRUE, $6, NOW() - INTERVAL '1 day')
           RETURNING id`,
          [
            issueId,
            propAv2Id,
            '同意试用座椅两周（白天开放）',
            '开放时段为每天 08:00–20:00，从日常维护有人承接且启动后起算。两周后大家一起核对使用情况、噪声反馈和维护负担；方案 B 暂缓，待补齐散场与值守细则再议。',
            '试行开始后两周',
            convenerId,
          ],
        );
        const decisionId = String(decisionRes.rows[0].id);

        // Action 1: open (ready for gongrang_creator to claim live in demo!)
        await client.query(
          `INSERT INTO issue_actions
             (issue_id, decision_id, title, description, conditions, status, created_by, created_at)
           VALUES ($1, $2, $3, $4, $5, 'open', $6, NOW() - INTERVAL '20 hours')`,
          [
            issueId,
            decisionId,
            '试用期间负责每周收尾与清理',
            '每周一次（建议周日傍晚）巡看空地座椅稳固度、清理杂物，完成后在下方记录当周场地情况。两周回看时可提出调整或结束。',
            '1. 每周投入约 20 分钟即可，纯社区志愿协作；\n2. 如临时有事无法到场，可随时点击「退出承接」重新开放认领；\n3. 确认决定不会自动指派任何人，请确认时间合适后再认领。',
            convenerId,
          ],
        );

        // Action 2: claimed with realistic field feedback timeline
        const action2Res = await client.query(
          `INSERT INTO issue_actions
             (issue_id, decision_id, title, description, conditions, status, claimer_id, claimed_at, created_by, created_at)
           VALUES ($1, $2, $3, $4, $5, 'claimed', $6, NOW() - INTERVAL '16 hours', $7, NOW() - INTERVAL '19 hours')
           RETURNING id`,
          [
            issueId,
            decisionId,
            '白天座椅点位摆放与通行宽度核对',
            '试行启动前将 4 张木椅靠树荫摆放，确认推车与三轮车通行宽度达到 1.5 米以上，并贴出白天开放时段提示牌。',
            '需在试行首周内完成一次现场核对，并反馈给附近住户确认通道顺畅。',
            altAuthorId,
            convenerId,
          ],
        );
        const action2Id = String(action2Res.rows[0].id);

        await client.query(
          `INSERT INTO issue_action_feedback (action_id, issue_id, author_id, kind, content, created_at)
           VALUES
             ($1, $2, $3, 'claim', '我来承接这项行动，明天上午去村口量一下宽度并摆好座椅。', NOW() - INTERVAL '16 hours'),
             ($1, $2, $3, 'feedback', '已将 4 张木椅靠东侧树荫放好，留出约 1.8 米通道，推婴儿车和菜篮三轮车经过都很宽松。', NOW() - INTERVAL '10 hours'),
             ($1, $2, $4, 'feedback', '下午路过看到有三位老人坐着聊家常，遮阴位置挺舒服，傍晚 8 点前也都自然散了，没有噪音困扰。', NOW() - INTERVAL '5 hours')`,
          [action2Id, issueId, altAuthorId, convenerId],
        );
      });
      console.log('[community-issues] Seeded default Jiuhua demo issue.');
    } catch (err) {
      console.warn('[community-issues] Seed skipped or failed:', (err as Error)?.message || err);
    } finally {
      seedPromise = null;
    }
  })();

  return seedPromise;
}

export async function listIssues(params: {
  status?: string;
  q?: string;
  limit?: number;
}): Promise<IssueListItem[]> {
  // Ensure seed is present if table is empty (idempotent & non-blocking on error).
  const countCheck = await pool.query('SELECT COUNT(*)::int AS cnt FROM community_issues');
  if (Number(countCheck.rows[0]?.cnt || 0) === 0) {
    await seedDefaultCommunityIssue();
  }

  const values: unknown[] = [];
  const clauses: string[] = [];

  if (params.status && ['discussing', 'trialing', 'archived'].includes(params.status)) {
    values.push(params.status);
    clauses.push(`i.status = $${values.length}`);
  }
  if (params.q && params.q.trim()) {
    values.push(`%${params.q.trim()}%`);
    clauses.push(`(i.title ILIKE $${values.length} OR i.summary ILIKE $${values.length} OR i.verified_facts ILIKE $${values.length})`);
  }

  const limit = Math.min(Math.max(Number(params.limit) || 50, 1), 100);
  values.push(limit);

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const { rows } = await pool.query(
    `SELECT
       i.*,
       COALESCE(p.proposal_count, 0)::int AS proposal_count,
       p.highlight_label,
       COALESCE(c.concern_count, 0)::int AS concern_count,
       COALESCE(c.unresponded_count, 0)::int AS unresponded_concern_count,
       COALESCE(a.open_action_count, 0)::int AS open_action_count,
       COALESCE(a.claimed_action_count, 0)::int AS claimed_action_count,
       COALESCE(a.completed_action_count, 0)::int AS completed_action_count,
       COALESCE(a.total_action_count, 0)::int AS total_action_count
     FROM community_issues i
     LEFT JOIN LATERAL (
       SELECT
         COUNT(*) FILTER (WHERE is_latest) AS proposal_count,
         (
           SELECT CONCAT('方案 ', code, ' 第 ', version, ' 版')
           FROM issue_proposals ip2
           WHERE ip2.issue_id = i.id AND ip2.is_latest = TRUE
           ORDER BY CASE WHEN ip2.status = 'trial_approved' THEN 0 ELSE 1 END, ip2.code ASC
           LIMIT 1
         ) AS highlight_label
       FROM issue_proposals
       WHERE issue_id = i.id
     ) p ON TRUE
     LEFT JOIN LATERAL (
       SELECT
         COUNT(*) AS concern_count,
         COUNT(*) FILTER (WHERE response_text IS NULL OR BTRIM(response_text) = '') AS unresponded_count
       FROM issue_concerns
       WHERE issue_id = i.id
     ) c ON TRUE
     LEFT JOIN LATERAL (
       SELECT
         COUNT(*) FILTER (WHERE status = 'open') AS open_action_count,
         COUNT(*) FILTER (WHERE status = 'claimed') AS claimed_action_count,
         COUNT(*) FILTER (WHERE status = 'completed') AS completed_action_count,
         COUNT(*) AS total_action_count
       FROM issue_actions
       WHERE issue_id = i.id
     ) a ON TRUE
     ${whereSql}
     ORDER BY
       CASE i.status WHEN 'discussing' THEN 0 WHEN 'trialing' THEN 1 ELSE 2 END,
       i.updated_at DESC
     LIMIT $${values.length}`,
    values,
  );

  const usersMap = await loadUsersMap(rows.map((r) => String(r.convener_id)));

  return rows.map((row) => {
    const status = row.status as IssueStatus;
    const proposalCount = Number(row.proposal_count || 0);
    const concernCount = Number(row.concern_count || 0);
    const unrespondedConcernCount = Number(row.unresponded_concern_count || 0);
    const openActionCount = Number(row.open_action_count || 0);
    const claimedActionCount = Number(row.claimed_action_count || 0);
    const completedActionCount = Number(row.completed_action_count || 0);
    const totalActionCount = Number(row.total_action_count || 0);

    return {
      id: String(row.id),
      slug: row.slug ? String(row.slug) : null,
      title: String(row.title),
      summary: String(row.summary || ''),
      status,
      convenerId: String(row.convener_id),
      convener: usersMap.get(String(row.convener_id)) || null,
      stakeholders: Array.isArray(row.stakeholders) ? row.stakeholders.map(String) : [],
      nextReviewDate: row.next_review_date ? String(row.next_review_date) : null,
      proposalCount,
      latestVersionLabel: row.highlight_label
        ? String(row.highlight_label)
        : proposalCount > 0
          ? `${proposalCount} 个方案`
          : '待补充方案',
      concernCount,
      unrespondedConcernCount,
      openActionCount,
      totalActionCount,
      progressSummary: buildProgressSummary({
        status,
        proposalCount,
        concernCount,
        openActionCount,
        claimedActionCount,
        completedActionCount,
        reviewOutcome: row.review_outcome as ReviewOutcome | null,
      }),
      createdAt: toIso(row.created_at)!,
      updatedAt: toIso(row.updated_at)!,
    };
  });
}

export async function getMyIssuesAndActions(userId: string): Promise<MyIssuesAndActionsResponse> {
  const [convenedRes, claimedRes] = await Promise.all([
    pool.query(
      `SELECT
         i.id,
         i.title,
         i.status,
         i.review_outcome,
         i.updated_at,
         (SELECT COUNT(*)::int FROM issue_proposals p WHERE p.issue_id = i.id AND p.is_latest = TRUE) AS proposal_count,
         (SELECT COUNT(*)::int FROM issue_concerns c WHERE c.issue_id = i.id) AS concern_count,
         (SELECT COUNT(*)::int FROM issue_concerns c WHERE c.issue_id = i.id AND (c.response_text IS NULL OR BTRIM(c.response_text) = '')) AS unresponded_count,
         (SELECT COUNT(*)::int FROM issue_actions a WHERE a.issue_id = i.id AND a.status = 'open') AS open_action_count,
         (SELECT COUNT(*)::int FROM issue_actions a WHERE a.issue_id = i.id AND a.status = 'claimed') AS claimed_action_count,
         (SELECT COUNT(*)::int FROM issue_actions a WHERE a.issue_id = i.id AND a.status = 'completed') AS completed_action_count
       FROM community_issues i
       WHERE i.convener_id = $1
       ORDER BY i.updated_at DESC
       LIMIT 20`,
      [userId],
    ),
    pool.query(
      `SELECT
         a.id,
         a.issue_id,
         i.title AS issue_title,
         i.status AS issue_status,
         a.title,
         a.status,
         a.updated_at
       FROM issue_actions a
       JOIN community_issues i ON i.id = a.issue_id
       WHERE a.claimer_id = $1
       ORDER BY
         CASE a.status WHEN 'claimed' THEN 0 ELSE 1 END,
         a.updated_at DESC
       LIMIT 20`,
      [userId],
    ),
  ]);

  return {
    convenedIssues: convenedRes.rows.map((row) => {
      const status = row.status as IssueStatus;
      const openActionCount = Number(row.open_action_count || 0);
      const unrespondedConcernCount = Number(row.unresponded_count || 0);
      return {
        id: String(row.id),
        title: String(row.title),
        status,
        progressSummary: buildProgressSummary({
          status,
          proposalCount: Number(row.proposal_count || 0),
          concernCount: Number(row.concern_count || 0),
          openActionCount,
          claimedActionCount: Number(row.claimed_action_count || 0),
          completedActionCount: Number(row.completed_action_count || 0),
          reviewOutcome: row.review_outcome as ReviewOutcome | null,
        }),
        openActionCount,
        unrespondedConcernCount,
        updatedAt: toIso(row.updated_at)!,
      };
    }),
    claimedActions: claimedRes.rows.map((row) => ({
      id: String(row.id),
      issueId: String(row.issue_id),
      issueTitle: String(row.issue_title),
      issueStatus: row.issue_status as IssueStatus,
      title: String(row.title),
      status: row.status as ActionStatus,
      updatedAt: toIso(row.updated_at)!,
    })),
  };
}

export async function getIssueDetail(issueId: string, viewerId: string): Promise<IssueDetailResponse> {
  assertUuid(issueId);

  const issueRes = await pool.query('SELECT * FROM community_issues WHERE id = $1', [issueId]);
  if (issueRes.rows.length === 0) {
    throw new IssueServiceError(404, 'ISSUE_NOT_FOUND', '议题不存在或已被移除');
  }
  const issueRow = issueRes.rows[0];
  const issueStatus = issueRow.status as IssueStatus;
  const convenerId = String(issueRow.convener_id);
  const isConvener = convenerId === viewerId;
  const isNotArchived = issueStatus !== 'archived';

  const [proposalsRes, stancesRes, concernsRes, decisionsRes, actionsRes, feedbacksRes] = await Promise.all([
    pool.query(
      'SELECT * FROM issue_proposals WHERE issue_id = $1 ORDER BY code ASC, version DESC',
      [issueId],
    ),
    pool.query(
      'SELECT * FROM issue_proposal_stances WHERE issue_id = $1',
      [issueId],
    ),
    pool.query(
      'SELECT * FROM issue_concerns WHERE issue_id = $1 ORDER BY created_at DESC',
      [issueId],
    ),
    pool.query(
      'SELECT * FROM issue_decisions WHERE issue_id = $1 ORDER BY version DESC',
      [issueId],
    ),
    pool.query(
      'SELECT * FROM issue_actions WHERE issue_id = $1 ORDER BY created_at ASC',
      [issueId],
    ),
    pool.query(
      'SELECT * FROM issue_action_feedback WHERE issue_id = $1 ORDER BY created_at ASC',
      [issueId],
    ),
  ]);

  const userIds: Array<string | null> = [convenerId];
  proposalsRes.rows.forEach((p) => userIds.push(String(p.author_id)));
  concernsRes.rows.forEach((c) => {
    if (!c.is_anonymous) userIds.push(String(c.author_id));
    if (c.response_author_id) userIds.push(String(c.response_author_id));
  });
  decisionsRes.rows.forEach((d) => userIds.push(String(d.created_by)));
  actionsRes.rows.forEach((a) => {
    if (a.claimer_id) userIds.push(String(a.claimer_id));
    userIds.push(String(a.created_by));
  });
  feedbacksRes.rows.forEach((f) => userIds.push(String(f.author_id)));

  const usersMap = await loadUsersMap(userIds);

  // Map proposal id -> code/version/title/authorId for lookups
  const proposalMetaMap = new Map<string, { code: string; version: number; title: string; authorId: string }>();
  for (const p of proposalsRes.rows) {
    proposalMetaMap.set(String(p.id), {
      code: String(p.code),
      version: Number(p.version),
      title: String(p.title),
      authorId: String(p.author_id),
    });
  }

  // Group stances by proposal_id
  const stancesByProposal = new Map<string, { summary: StanceSummary; myStance: MyStanceState }>();
  for (const s of stancesRes.rows) {
    const pid = String(s.proposal_id);
    if (!stancesByProposal.has(pid)) {
      stancesByProposal.set(pid, {
        summary: { understoodCount: 0, supportCount: 0, reserveCount: 0, opposeCount: 0 },
        myStance: { understood: false, stance: null },
      });
    }
    const entry = stancesByProposal.get(pid)!;
    if (s.understood) entry.summary.understoodCount += 1;
    if (s.stance === 'support') entry.summary.supportCount += 1;
    if (s.stance === 'reserve') entry.summary.reserveCount += 1;
    if (s.stance === 'oppose') entry.summary.opposeCount += 1;
    if (String(s.user_id) === viewerId) {
      entry.myStance = {
        understood: Boolean(s.understood),
        stance: (s.stance as StanceValue | null) ?? null,
      };
    }
  }

  // Group proposals by code (latest + history)
  const groupsByCode = new Map<string, IssueProposalVersionItem[]>();
  for (const p of proposalsRes.rows) {
    const pid = String(p.id);
    const authorId = String(p.author_id);
    const stanceData = stancesByProposal.get(pid) || {
      summary: { understoodCount: 0, supportCount: 0, reserveCount: 0, opposeCount: 0 },
      myStance: { understood: false, stance: null },
    };
    const isLatest = Boolean(p.is_latest);
    const item: IssueProposalVersionItem = {
      id: pid,
      issueId: String(p.issue_id),
      code: String(p.code),
      rootProposalId: p.root_proposal_id ? String(p.root_proposal_id) : null,
      version: Number(p.version),
      isLatest,
      title: String(p.title),
      description: String(p.description),
      status: p.status as ProposalStatus,
      deferReason: p.defer_reason ? String(p.defer_reason) : null,
      adoptedConcernIds: Array.isArray(p.adopted_concern_ids) ? p.adopted_concern_ids.map(String) : [],
      revisionNote: p.revision_note ? String(p.revision_note) : null,
      authorId,
      author: usersMap.get(authorId) || null,
      stanceSummary: stanceData.summary,
      myStance: stanceData.myStance,
      canRevise: isNotArchived && isLatest && (isConvener || authorId === viewerId),
      canDefer: isNotArchived && isLatest && isConvener,
      createdAt: toIso(p.created_at)!,
      updatedAt: toIso(p.updated_at)!,
    };
    const code = item.code;
    if (!groupsByCode.has(code)) groupsByCode.set(code, []);
    groupsByCode.get(code)!.push(item);
  }

  const proposalGroups: IssueProposalGroup[] = [];
  for (const [code, versions] of groupsByCode.entries()) {
    versions.sort((a, b) => b.version - a.version);
    const latest = versions.find((v) => v.isLatest) || versions[0];
    const history = versions.filter((v) => v.id !== latest.id);
    proposalGroups.push({ code, latest, history });
  }
  proposalGroups.sort((a, b) => a.code.localeCompare(b.code));

  // Concerns with strict server-side anonymous masking
  const concerns: IssueConcernItem[] = concernsRes.rows.map((c) => {
    const isAnonymous = Boolean(c.is_anonymous);
    const rawAuthorId = String(c.author_id);
    const isMine = rawAuthorId === viewerId;
    const realAuthor = isAnonymous ? null : (usersMap.get(rawAuthorId) || null);
    const authorLabel = isAnonymous
      ? ANONYMOUS_LABEL
      : (realAuthor?.displayName || realAuthor?.username || '社区成员');

    const proposalMeta = c.proposal_id ? proposalMetaMap.get(String(c.proposal_id)) : null;
    const adoptedMeta = c.adopted_proposal_id ? proposalMetaMap.get(String(c.adopted_proposal_id)) : null;
    const linkedProposalAuthorId = proposalMeta?.authorId || null;

    return {
      id: String(c.id),
      issueId: String(c.issue_id),
      proposalId: c.proposal_id ? String(c.proposal_id) : null,
      proposalLabel: proposalMeta ? `方案 ${proposalMeta.code} 第 ${proposalMeta.version} 版` : null,
      isAnonymous,
      isMine,
      authorLabel,
      author: realAuthor,
      kind: c.kind as ConcernKind,
      content: String(c.content),
      responseText: c.response_text ? String(c.response_text) : null,
      responseAuthor: c.response_author_id ? (usersMap.get(String(c.response_author_id)) || null) : null,
      respondedAt: toIso(c.responded_at),
      adoptedProposalId: c.adopted_proposal_id ? String(c.adopted_proposal_id) : null,
      adoptedProposalLabel: adoptedMeta ? `方案 ${adoptedMeta.code} 第 ${adoptedMeta.version} 版` : null,
      canRespond: isNotArchived && (isConvener || (linkedProposalAuthorId !== null && linkedProposalAuthorId === viewerId)),
      createdAt: toIso(c.created_at)!,
      updatedAt: toIso(c.updated_at)!,
    };
  });

  // Decisions
  const allDecisions: IssueDecisionItem[] = decisionsRes.rows.map((d) => {
    const pMeta = proposalMetaMap.get(String(d.proposal_id));
    return {
      id: String(d.id),
      issueId: String(d.issue_id),
      version: Number(d.version),
      proposalId: String(d.proposal_id),
      proposalCode: pMeta?.code || 'A',
      proposalVersion: pMeta?.version || 1,
      proposalTitle: pMeta?.title || '',
      title: String(d.title),
      conditions: String(d.conditions),
      nextReviewDate: d.next_review_date ? String(d.next_review_date) : null,
      isActive: Boolean(d.is_active),
      createdBy: String(d.created_by),
      creator: usersMap.get(String(d.created_by)) || null,
      createdAt: toIso(d.created_at)!,
    };
  });
  const activeDecision = allDecisions.find((d) => d.isActive) || null;
  const decisionHistory = allDecisions.filter((d) => !d.isActive);

  // Action feedbacks grouped by action_id
  const feedbacksByAction = new Map<string, IssueActionFeedbackItem[]>();
  for (const f of feedbacksRes.rows) {
    const aid = String(f.action_id);
    if (!feedbacksByAction.has(aid)) feedbacksByAction.set(aid, []);
    feedbacksByAction.get(aid)!.push({
      id: String(f.id),
      actionId: aid,
      issueId: String(f.issue_id),
      authorId: String(f.author_id),
      author: usersMap.get(String(f.author_id)) || null,
      kind: f.kind as FeedbackKind,
      content: String(f.content),
      createdAt: toIso(f.created_at)!,
    });
  }

  const actions: IssueActionItem[] = actionsRes.rows.map((a) => {
    const aid = String(a.id);
    const status = a.status as ActionStatus;
    const claimerId = a.claimer_id ? String(a.claimer_id) : null;
    return {
      id: aid,
      issueId: String(a.issue_id),
      decisionId: String(a.decision_id),
      title: String(a.title),
      description: String(a.description),
      conditions: String(a.conditions),
      status,
      claimerId,
      claimer: claimerId ? (usersMap.get(claimerId) || null) : null,
      claimedAt: toIso(a.claimed_at),
      completedAt: toIso(a.completed_at),
      createdBy: String(a.created_by),
      canClaim: isNotArchived && status === 'open' && !claimerId,
      canRelease: isNotArchived && status === 'claimed' && claimerId === viewerId,
      canComplete: isNotArchived && status === 'claimed' && (claimerId === viewerId || isConvener),
      feedbacks: feedbacksByAction.get(aid) || [],
      createdAt: toIso(a.created_at)!,
      updatedAt: toIso(a.updated_at)!,
    };
  });

  const unrespondedConcernCount = concerns.filter((c) => !c.responseText || !c.responseText.trim()).length;
  const openActionCount = actions.filter((a) => a.status === 'open').length;
  const claimedActionCount = actions.filter((a) => a.status === 'claimed').length;
  const completedActionCount = actions.filter((a) => a.status === 'completed').length;

  return {
    issue: {
      id: String(issueRow.id),
      slug: issueRow.slug ? String(issueRow.slug) : null,
      title: String(issueRow.title),
      summary: String(issueRow.summary || ''),
      verifiedFacts: String(issueRow.verified_facts),
      discussionScope: String(issueRow.discussion_scope),
      stakeholders: Array.isArray(issueRow.stakeholders) ? issueRow.stakeholders.map(String) : [],
      status: issueStatus,
      convenerId,
      convener: usersMap.get(convenerId) || null,
      nextReviewDate: issueRow.next_review_date ? String(issueRow.next_review_date) : null,
      reviewOutcome: (issueRow.review_outcome as ReviewOutcome | null) ?? null,
      reviewConclusion: issueRow.review_conclusion ? String(issueRow.review_conclusion) : null,
      reviewedAt: toIso(issueRow.reviewed_at),
      archivedAt: toIso(issueRow.archived_at),
      createdAt: toIso(issueRow.created_at)!,
      updatedAt: toIso(issueRow.updated_at)!,
    },
    proposalGroups,
    concerns,
    activeDecision,
    decisionHistory,
    actions,
    stats: {
      proposalCount: proposalGroups.length,
      concernCount: concerns.length,
      unrespondedConcernCount,
      openActionCount,
      claimedActionCount,
      completedActionCount,
      progressSummary: buildProgressSummary({
        status: issueStatus,
        proposalCount: proposalGroups.length,
        concernCount: concerns.length,
        openActionCount,
        claimedActionCount,
        completedActionCount,
        reviewOutcome: issueRow.review_outcome as ReviewOutcome | null,
      }),
    },
    permissions: {
      isConvener,
      canEditProblem: isNotArchived && isConvener,
      canAddProposal: isNotArchived,
      canRecordDecision: isNotArchived && isConvener && proposalGroups.length > 0,
      canReviewOrArchive: isNotArchived && isConvener && issueStatus === 'trialing',
      canAddAction: isNotArchived && isConvener && issueStatus === 'trialing' && activeDecision !== null,
      canParticipate: isNotArchived,
    },
  };
}

async function lockIssueForMutation(client: PoolClient, issueId: string) {
  const res = await client.query('SELECT * FROM community_issues WHERE id = $1 FOR UPDATE', [issueId]);
  if (res.rows.length === 0) {
    throw new IssueServiceError(404, 'ISSUE_NOT_FOUND', '议题不存在');
  }
  const row = res.rows[0];
  if (row.status === 'archived') {
    throw new IssueServiceError(409, 'ISSUE_ARCHIVED', '该议题已归档留存，不再接受新的修改或表态');
  }
  return row;
}

export async function createIssue(params: {
  convenerId: string;
  title: string;
  summary?: string;
  verifiedFacts: string;
  discussionScope: string;
  stakeholders?: string[] | string;
  initialProposalTitle?: string;
  initialProposalDescription?: string;
}): Promise<IssueDetailResponse> {
  const title = cleanText(params.title, 120);
  const summary = cleanText(params.summary, 280);
  const verifiedFacts = cleanText(params.verifiedFacts, 2000);
  const discussionScope = cleanText(params.discussionScope, 2000);
  const stakeholders = parseStakeholders(params.stakeholders);
  const initPropTitle = cleanText(params.initialProposalTitle, 120);
  const initPropDesc = cleanText(params.initialProposalDescription, 2000);

  if (!title) throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写议题标题');
  if (!verifiedFacts) throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写已核实的情况');
  if (!discussionScope) throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写本次商量的范围');

  const issueId = await withTransaction(async (client) => {
    const issueRes = await client.query(
      `INSERT INTO community_issues
         (title, summary, verified_facts, discussion_scope, stakeholders, status, convener_id)
       VALUES ($1, $2, $3, $4, $5, 'discussing', $6)
       RETURNING id`,
      [title, summary, verifiedFacts, discussionScope, stakeholders, params.convenerId],
    );
    const id = String(issueRes.rows[0].id);

    if (initPropTitle && initPropDesc) {
      await client.query(
        `INSERT INTO issue_proposals
           (issue_id, code, root_proposal_id, version, is_latest, title, description, status, author_id)
         VALUES ($1, 'A', NULL, 1, TRUE, $2, $3, 'discussing', $4)`,
        [id, initPropTitle, initPropDesc, params.convenerId],
      );
    }
    return id;
  });

  return getIssueDetail(issueId, params.convenerId);
}

export async function updateIssueProblem(params: {
  issueId: string;
  userId: string;
  summary?: string;
  verifiedFacts?: string;
  discussionScope?: string;
  stakeholders?: string[] | string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  await withTransaction(async (client) => {
    const issue = await lockIssueForMutation(client, params.issueId);
    if (String(issue.convener_id) !== params.userId) {
      throw new IssueServiceError(403, 'FORBIDDEN', '只有议题召集人可以补充或修订问题说明');
    }

    const summary = params.summary !== undefined ? cleanText(params.summary, 280) : String(issue.summary || '');
    const verifiedFacts = params.verifiedFacts !== undefined
      ? cleanText(params.verifiedFacts, 2000)
      : String(issue.verified_facts);
    const discussionScope = params.discussionScope !== undefined
      ? cleanText(params.discussionScope, 2000)
      : String(issue.discussion_scope);
    const stakeholders = params.stakeholders !== undefined
      ? parseStakeholders(params.stakeholders)
      : (Array.isArray(issue.stakeholders) ? issue.stakeholders : []);

    if (!verifiedFacts || !discussionScope) {
      throw new IssueServiceError(400, 'VALIDATION_ERROR', '已核实的情况与本次商量范围不能为空');
    }

    await client.query(
      `UPDATE community_issues
       SET summary = $2, verified_facts = $3, discussion_scope = $4, stakeholders = $5, updated_at = NOW()
       WHERE id = $1`,
      [params.issueId, summary, verifiedFacts, discussionScope, stakeholders],
    );
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function createProposal(params: {
  issueId: string;
  authorId: string;
  title: string;
  description: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  const title = cleanText(params.title, 120);
  const description = cleanText(params.description, 2000);
  if (!title || !description) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写方案标题与具体做法说明');
  }

  await withTransaction(async (client) => {
    await lockIssueForMutation(client, params.issueId);
    const codesRes = await client.query(
      'SELECT DISTINCT code FROM issue_proposals WHERE issue_id = $1',
      [params.issueId],
    );
    const code = nextProposalCode(codesRes.rows.map((r) => String(r.code)));

    await client.query(
      `INSERT INTO issue_proposals
         (issue_id, code, root_proposal_id, version, is_latest, title, description, status, author_id)
       VALUES ($1, $2, NULL, 1, TRUE, $3, $4, 'discussing', $5)`,
      [params.issueId, code, title, description, params.authorId],
    );
    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.authorId);
}

export async function reviseProposal(params: {
  issueId: string;
  proposalId: string;
  userId: string;
  title: string;
  description: string;
  revisionNote?: string;
  adoptedConcernIds?: string[];
  adoptionResponse?: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  assertUuid(params.proposalId, '方案编号');

  const title = cleanText(params.title, 120);
  const description = cleanText(params.description, 2000);
  const revisionNote = cleanText(params.revisionNote, 500) || null;
  const adoptionResponse = cleanText(params.adoptionResponse, 1000) || null;
  const adoptedConcernIds = Array.isArray(params.adoptedConcernIds)
    ? params.adoptedConcernIds.filter((id) => UUID_REGEX.test(String(id)))
    : [];

  if (!title || !description) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写新版本方案的标题与内容');
  }

  await withTransaction(async (client) => {
    const issue = await lockIssueForMutation(client, params.issueId);
    const propRes = await client.query(
      'SELECT * FROM issue_proposals WHERE id = $1 AND issue_id = $2 FOR UPDATE',
      [params.proposalId, params.issueId],
    );
    if (propRes.rows.length === 0) {
      throw new IssueServiceError(404, 'PROPOSAL_NOT_FOUND', '方案不存在');
    }
    const prev = propRes.rows[0];
    if (!prev.is_latest) {
      throw new IssueServiceError(409, 'STALE_PROPOSAL_VERSION', '请基于该方案的最新版本进行修订');
    }
    const isConvener = String(issue.convener_id) === params.userId;
    const isAuthor = String(prev.author_id) === params.userId;
    if (!isConvener && !isAuthor) {
      throw new IssueServiceError(403, 'FORBIDDEN', '只有议题召集人或该方案提出者可以发布新版本');
    }

    // Verify any adoptedConcernIds belong to this issue
    let validConcernIds: string[] = [];
    if (adoptedConcernIds.length > 0) {
      const checkRes = await client.query(
        'SELECT id FROM issue_concerns WHERE issue_id = $1 AND id = ANY($2::uuid[])',
        [params.issueId, adoptedConcernIds],
      );
      validConcernIds = checkRes.rows.map((r) => String(r.id));
    }

    await client.query(
      'UPDATE issue_proposals SET is_latest = FALSE, updated_at = NOW() WHERE id = $1',
      [prev.id],
    );

    const rootId = prev.root_proposal_id ? String(prev.root_proposal_id) : String(prev.id);
    const nextVersion = Number(prev.version) + 1;
    const nextStatus: ProposalStatus = prev.status === 'deferred' ? 'discussing' : (prev.status as ProposalStatus);

    const inserted = await client.query(
      `INSERT INTO issue_proposals
         (issue_id, code, root_proposal_id, version, is_latest, title, description, status, adopted_concern_ids, revision_note, author_id)
       VALUES ($1, $2, $3, $4, TRUE, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        params.issueId,
        String(prev.code),
        rootId,
        nextVersion,
        title,
        description,
        nextStatus,
        validConcernIds,
        revisionNote,
        String(prev.author_id),
      ],
    );
    const newProposalId = String(inserted.rows[0].id);

    if (validConcernIds.length > 0) {
      const fallbackResp = adoptionResponse || revisionNote || `已采纳至方案 ${prev.code} 第 ${nextVersion} 版`;
      await client.query(
        `UPDATE issue_concerns
         SET adopted_proposal_id = $2,
             response_text = COALESCE(NULLIF($3, ''), response_text, $4),
             response_author_id = COALESCE(response_author_id, $5),
             responded_at = COALESCE(responded_at, NOW()),
             updated_at = NOW()
         WHERE issue_id = $1 AND id = ANY($6::uuid[])`,
        [params.issueId, newProposalId, adoptionResponse || '', fallbackResp, params.userId, validConcernIds],
      );
    }

    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function toggleProposalDefer(params: {
  issueId: string;
  proposalId: string;
  userId: string;
  deferred: boolean;
  deferReason?: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  assertUuid(params.proposalId, '方案编号');

  const deferReason = cleanText(params.deferReason, 500) || null;
  if (params.deferred && !deferReason) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '标记暂缓时请写明暂缓理由或后续重启条件');
  }

  await withTransaction(async (client) => {
    const issue = await lockIssueForMutation(client, params.issueId);
    if (String(issue.convener_id) !== params.userId) {
      throw new IssueServiceError(403, 'FORBIDDEN', '只有议题召集人可以标记或恢复方案暂缓状态');
    }

    const propRes = await client.query(
      'SELECT * FROM issue_proposals WHERE id = $1 AND issue_id = $2 FOR UPDATE',
      [params.proposalId, params.issueId],
    );
    if (propRes.rows.length === 0) {
      throw new IssueServiceError(404, 'PROPOSAL_NOT_FOUND', '方案不存在');
    }
    if (!propRes.rows[0].is_latest) {
      throw new IssueServiceError(409, 'STALE_PROPOSAL_VERSION', '只能对方案最新版本调整暂缓状态');
    }

    await client.query(
      `UPDATE issue_proposals
       SET status = $2, defer_reason = $3, updated_at = NOW()
       WHERE id = $1`,
      [params.proposalId, params.deferred ? 'deferred' : 'discussing', params.deferred ? deferReason : null],
    );
    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function upsertProposalStance(params: {
  issueId: string;
  proposalId: string;
  userId: string;
  understood?: boolean;
  stance?: StanceValue | null;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  assertUuid(params.proposalId, '方案编号');

  if (
    params.stance !== undefined
    && params.stance !== null
    && !['support', 'reserve', 'oppose'].includes(params.stance)
  ) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '无效的表态类型');
  }

  await withTransaction(async (client) => {
    await lockIssueForMutation(client, params.issueId);
    const propRes = await client.query(
      'SELECT id, is_latest FROM issue_proposals WHERE id = $1 AND issue_id = $2',
      [params.proposalId, params.issueId],
    );
    if (propRes.rows.length === 0) {
      throw new IssueServiceError(404, 'PROPOSAL_NOT_FOUND', '方案不存在');
    }
    if (!propRes.rows[0].is_latest) {
      throw new IssueServiceError(409, 'STALE_PROPOSAL_VERSION', '历史方案版本仅保留记录，请对最新版本表态');
    }

    const existing = await client.query(
      'SELECT understood, stance FROM issue_proposal_stances WHERE proposal_id = $1 AND user_id = $2',
      [params.proposalId, params.userId],
    );

    const nextUnderstood = params.understood !== undefined
      ? Boolean(params.understood)
      : Boolean(existing.rows[0]?.understood ?? false);
    const nextStance = params.stance !== undefined
      ? params.stance
      : ((existing.rows[0]?.stance as StanceValue | null) ?? null);

    await client.query(
      `INSERT INTO issue_proposal_stances (issue_id, proposal_id, user_id, understood, stance, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (proposal_id, user_id)
       DO UPDATE SET understood = EXCLUDED.understood, stance = EXCLUDED.stance, updated_at = NOW()`,
      [params.issueId, params.proposalId, params.userId, nextUnderstood, nextStance],
    );
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function createConcern(params: {
  issueId: string;
  authorId: string;
  proposalId?: string | null;
  isAnonymous?: boolean;
  kind?: ConcernKind;
  content: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  const content = cleanText(params.content, 1500);
  if (!content) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写具体关切或建议内容');
  }
  const kind: ConcernKind = params.kind && ['concern', 'oppose', 'supplement'].includes(params.kind)
    ? params.kind
    : 'concern';
  const proposalId = params.proposalId && UUID_REGEX.test(params.proposalId) ? params.proposalId : null;

  await withTransaction(async (client) => {
    await lockIssueForMutation(client, params.issueId);
    if (proposalId) {
      const check = await client.query(
        'SELECT id FROM issue_proposals WHERE id = $1 AND issue_id = $2',
        [proposalId, params.issueId],
      );
      if (check.rows.length === 0) {
        throw new IssueServiceError(400, 'INVALID_PROPOSAL', '关联的方案不属于当前议题');
      }
    }
    await client.query(
      `INSERT INTO issue_concerns (issue_id, proposal_id, author_id, is_anonymous, kind, content)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [params.issueId, proposalId, params.authorId, Boolean(params.isAnonymous), kind, content],
    );
    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.authorId);
}

export async function respondConcern(params: {
  issueId: string;
  concernId: string;
  userId: string;
  responseText: string;
  adoptedProposalId?: string | null;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  assertUuid(params.concernId, '关切编号');

  const responseText = cleanText(params.responseText, 1200);
  if (!responseText) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写方案回应说明');
  }
  const adoptedProposalId = params.adoptedProposalId && UUID_REGEX.test(params.adoptedProposalId)
    ? params.adoptedProposalId
    : null;

  await withTransaction(async (client) => {
    const issue = await lockIssueForMutation(client, params.issueId);
    const concernRes = await client.query(
      'SELECT * FROM issue_concerns WHERE id = $1 AND issue_id = $2 FOR UPDATE',
      [params.concernId, params.issueId],
    );
    if (concernRes.rows.length === 0) {
      throw new IssueServiceError(404, 'CONCERN_NOT_FOUND', '关切记录不存在');
    }
    const concern = concernRes.rows[0];

    let canRespond = String(issue.convener_id) === params.userId;
    if (!canRespond && concern.proposal_id) {
      const pRes = await client.query('SELECT author_id FROM issue_proposals WHERE id = $1', [concern.proposal_id]);
      if (pRes.rows[0] && String(pRes.rows[0].author_id) === params.userId) {
        canRespond = true;
      }
    }
    if (!canRespond) {
      throw new IssueServiceError(403, 'FORBIDDEN', '只有议题召集人或关联方案提出者可以回应此关切');
    }

    if (adoptedProposalId) {
      const checkProp = await client.query(
        'SELECT id FROM issue_proposals WHERE id = $1 AND issue_id = $2',
        [adoptedProposalId, params.issueId],
      );
      if (checkProp.rows.length === 0) {
        throw new IssueServiceError(400, 'INVALID_PROPOSAL', '所选采纳方案不属于当前议题');
      }
    }

    await client.query(
      `UPDATE issue_concerns
       SET response_text = $2,
           response_author_id = $3,
           responded_at = NOW(),
           adopted_proposal_id = $4,
           updated_at = NOW()
       WHERE id = $1`,
      [params.concernId, responseText, params.userId, adoptedProposalId],
    );

    if (adoptedProposalId) {
      await client.query(
        `UPDATE issue_proposals
         SET adopted_concern_ids = CASE
           WHEN NOT ($2::uuid = ANY(adopted_concern_ids)) THEN array_append(adopted_concern_ids, $2::uuid)
           ELSE adopted_concern_ids
         END,
         updated_at = NOW()
         WHERE id = $1`,
        [adoptedProposalId, params.concernId],
      );
    }

    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function recordDecision(params: {
  issueId: string;
  userId: string;
  proposalId: string;
  title: string;
  conditions: string;
  nextReviewDate?: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  assertUuid(params.proposalId, '方案编号');

  const title = cleanText(params.title, 160);
  const conditions = cleanText(params.conditions, 2000);
  const nextReviewDate = cleanText(params.nextReviewDate, 80) || '试行开始后两周';

  if (!title || !conditions) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写试行决定标题与执行条件');
  }

  await withTransaction(async (client) => {
    const issue = await lockIssueForMutation(client, params.issueId);
    if (String(issue.convener_id) !== params.userId) {
      throw new IssueServiceError(403, 'FORBIDDEN', '只有议题召集人可以记录试行决定');
    }

    const propRes = await client.query(
      'SELECT * FROM issue_proposals WHERE id = $1 AND issue_id = $2 FOR UPDATE',
      [params.proposalId, params.issueId],
    );
    if (propRes.rows.length === 0) {
      throw new IssueServiceError(404, 'PROPOSAL_NOT_FOUND', '所选方案不存在');
    }
    if (!propRes.rows[0].is_latest) {
      throw new IssueServiceError(409, 'STALE_PROPOSAL_VERSION', '请基于方案的最新版本形成试行决定');
    }

    const maxVerRes = await client.query(
      'SELECT COALESCE(MAX(version), 0)::int AS max_ver FROM issue_decisions WHERE issue_id = $1',
      [params.issueId],
    );
    const nextVersion = Number(maxVerRes.rows[0]?.max_ver || 0) + 1;

    await client.query(
      'UPDATE issue_decisions SET is_active = FALSE WHERE issue_id = $1 AND is_active = TRUE',
      [params.issueId],
    );

    await client.query(
      `INSERT INTO issue_decisions
         (issue_id, version, proposal_id, title, conditions, next_review_date, is_active, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7)`,
      [params.issueId, nextVersion, params.proposalId, title, conditions, nextReviewDate, params.userId],
    );

    // Mark previous trial_approved latest proposals back to discussing if switching proposal
    await client.query(
      `UPDATE issue_proposals
       SET status = 'discussing', updated_at = NOW()
       WHERE issue_id = $1 AND is_latest = TRUE AND status = 'trial_approved' AND id <> $2`,
      [params.issueId, params.proposalId],
    );

    await client.query(
      `UPDATE issue_proposals
       SET status = 'trial_approved', defer_reason = NULL, updated_at = NOW()
       WHERE id = $1`,
      [params.proposalId],
    );

    await client.query(
      `UPDATE community_issues
       SET status = 'trialing', next_review_date = $2, updated_at = NOW()
       WHERE id = $1`,
      [params.issueId, nextReviewDate],
    );
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function recordReviewAndArchive(params: {
  issueId: string;
  userId: string;
  outcome: ReviewOutcome;
  conclusion: string;
  archive?: boolean;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  if (!['continue', 'adjust', 'end_and_archive'].includes(params.outcome)) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '请选择有效的回看结论类型');
  }
  const conclusion = cleanText(params.conclusion, 2000);
  if (!conclusion) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写回看结论说明');
  }

  await withTransaction(async (client) => {
    const issue = await lockIssueForMutation(client, params.issueId);
    if (String(issue.convener_id) !== params.userId) {
      throw new IssueServiceError(403, 'FORBIDDEN', '只有议题召集人可以记录回看结论或归档议题');
    }
    if (issue.status !== 'trialing') {
      throw new IssueServiceError(409, 'INVALID_STATUS', '请先记录试行决定进入试行阶段，再填写回看结论');
    }

    const shouldArchive = params.outcome === 'end_and_archive' || Boolean(params.archive);
    await client.query(
      `UPDATE community_issues
       SET review_outcome = $2,
           review_conclusion = $3,
           reviewed_at = NOW(),
           status = $4,
           archived_at = CASE WHEN $5 THEN NOW() ELSE archived_at END,
           updated_at = NOW()
       WHERE id = $1`,
      [params.issueId, params.outcome, conclusion, shouldArchive ? 'archived' : 'trialing', shouldArchive],
    );
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function createActionItem(params: {
  issueId: string;
  userId: string;
  title: string;
  description: string;
  conditions: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  const title = cleanText(params.title, 140);
  const description = cleanText(params.description, 1500);
  const conditions = cleanText(params.conditions, 1500);

  if (!title || !description || !conditions) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '请完整填写行动单标题、具体事项与承接条件');
  }

  await withTransaction(async (client) => {
    const issue = await lockIssueForMutation(client, params.issueId);
    if (String(issue.convener_id) !== params.userId) {
      throw new IssueServiceError(403, 'FORBIDDEN', '只有议题召集人可以拆分并添加行动单');
    }
    if (issue.status !== 'trialing') {
      throw new IssueServiceError(409, 'DECISION_REQUIRED', '请先记录试行决定，再拆分添加待承接行动单');
    }

    const decRes = await client.query(
      'SELECT id FROM issue_decisions WHERE issue_id = $1 AND is_active = TRUE ORDER BY version DESC LIMIT 1',
      [params.issueId],
    );
    if (decRes.rows.length === 0) {
      throw new IssueServiceError(409, 'DECISION_REQUIRED', '当前议题尚无生效的试行决定');
    }

    await client.query(
      `INSERT INTO issue_actions (issue_id, decision_id, title, description, conditions, status, created_by)
       VALUES ($1, $2, $3, $4, $5, 'open', $6)`,
      [params.issueId, decRes.rows[0].id, title, description, conditions, params.userId],
    );
    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function claimActionItem(params: {
  issueId: string;
  actionId: string;
  userId: string;
  note?: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  assertUuid(params.actionId, '行动单编号');
  const note = cleanText(params.note, 500) || '已查看承接条件，自愿承接此项行动。';

  await withTransaction(async (client) => {
    await lockIssueForMutation(client, params.issueId);
    const updated = await client.query(
      `UPDATE issue_actions
       SET status = 'claimed', claimer_id = $3, claimed_at = NOW(), updated_at = NOW()
       WHERE id = $1 AND issue_id = $2 AND status = 'open' AND claimer_id IS NULL
       RETURNING id`,
      [params.actionId, params.issueId, params.userId],
    );
    if (updated.rows.length === 0) {
      const check = await client.query(
        'SELECT status FROM issue_actions WHERE id = $1 AND issue_id = $2',
        [params.actionId, params.issueId],
      );
      if (check.rows.length === 0) {
        throw new IssueServiceError(404, 'ACTION_NOT_FOUND', '行动单不存在');
      }
      throw new IssueServiceError(409, 'ACTION_ALREADY_CLAIMED', '该行动单已被其他成员承接或已完成');
    }

    await client.query(
      `INSERT INTO issue_action_feedback (action_id, issue_id, author_id, kind, content)
       VALUES ($1, $2, $3, 'claim', $4)`,
      [params.actionId, params.issueId, params.userId, note],
    );
    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function releaseActionItem(params: {
  issueId: string;
  actionId: string;
  userId: string;
  reason?: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  assertUuid(params.actionId, '行动单编号');
  const reason = cleanText(params.reason, 500);

  await withTransaction(async (client) => {
    await lockIssueForMutation(client, params.issueId);
    const updated = await client.query(
      `UPDATE issue_actions
       SET status = 'open', claimer_id = NULL, claimed_at = NULL, updated_at = NOW()
       WHERE id = $1 AND issue_id = $2 AND status = 'claimed' AND claimer_id = $3
       RETURNING id`,
      [params.actionId, params.issueId, params.userId],
    );
    if (updated.rows.length === 0) {
      throw new IssueServiceError(403, 'CANNOT_RELEASE', '只有当前承接人可以退出承接并重新开放认领');
    }

    const logContent = reason
      ? `退出了承接并重新开放认领：${reason}`
      : '退出了承接，行动单已重新开放认领。';
    await client.query(
      `INSERT INTO issue_action_feedback (action_id, issue_id, author_id, kind, content)
       VALUES ($1, $2, $3, 'release', $4)`,
      [params.actionId, params.issueId, params.userId, logContent],
    );
    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function completeActionItem(params: {
  issueId: string;
  actionId: string;
  userId: string;
  summary?: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  assertUuid(params.actionId, '行动单编号');
  const summary = cleanText(params.summary, 600);

  await withTransaction(async (client) => {
    const issue = await lockIssueForMutation(client, params.issueId);
    const actRes = await client.query(
      'SELECT * FROM issue_actions WHERE id = $1 AND issue_id = $2 FOR UPDATE',
      [params.actionId, params.issueId],
    );
    if (actRes.rows.length === 0) {
      throw new IssueServiceError(404, 'ACTION_NOT_FOUND', '行动单不存在');
    }
    const action = actRes.rows[0];
    if (action.status !== 'claimed') {
      throw new IssueServiceError(409, 'INVALID_ACTION_STATUS', '仅进行中的行动单可以标记为已完成');
    }
    const isConvener = String(issue.convener_id) === params.userId;
    const isClaimer = action.claimer_id && String(action.claimer_id) === params.userId;
    if (!isConvener && !isClaimer) {
      throw new IssueServiceError(403, 'FORBIDDEN', '只有承接人或议题召集人可以将行动单标记为已完成');
    }

    await client.query(
      `UPDATE issue_actions
       SET status = 'completed', completed_at = NOW(), updated_at = NOW()
       WHERE id = $1`,
      [params.actionId],
    );
    await client.query(
      `INSERT INTO issue_action_feedback (action_id, issue_id, author_id, kind, content)
       VALUES ($1, $2, $3, 'complete', $4)`,
      [params.actionId, params.issueId, params.userId, summary || '已标记本项行动完成。'],
    );
    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.userId);
}

export async function addActionFeedback(params: {
  issueId: string;
  actionId: string;
  userId: string;
  content: string;
}): Promise<IssueDetailResponse> {
  assertUuid(params.issueId);
  assertUuid(params.actionId, '行动单编号');
  const content = cleanText(params.content, 1200);
  if (!content) {
    throw new IssueServiceError(400, 'VALIDATION_ERROR', '请填写现场反馈或进度记录内容');
  }

  await withTransaction(async (client) => {
    await lockIssueForMutation(client, params.issueId);
    const actRes = await client.query(
      'SELECT id FROM issue_actions WHERE id = $1 AND issue_id = $2',
      [params.actionId, params.issueId],
    );
    if (actRes.rows.length === 0) {
      throw new IssueServiceError(404, 'ACTION_NOT_FOUND', '行动单不存在');
    }

    await client.query(
      `INSERT INTO issue_action_feedback (action_id, issue_id, author_id, kind, content)
       VALUES ($1, $2, $3, 'feedback', $4)`,
      [params.actionId, params.issueId, params.userId, content],
    );
    await client.query('UPDATE community_issues SET updated_at = NOW() WHERE id = $1', [params.issueId]);
  });

  return getIssueDetail(params.issueId, params.userId);
}
