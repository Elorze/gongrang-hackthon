import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Pool } from 'pg';
import {
  UserSummary,
  loadUsersMap,
  toIso,
  withTransaction,
} from './bountyPointsService';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pool } = require('../config/db-pg') as { pool: Pool };

export class CctiServiceError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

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
  displayName?: string | null;
  city?: string | null;
  skills?: string | null;
  mode?: string | null;
  availability?: string | null;
  contact?: string | null;
  age?: string | null;
  occupation?: string | null;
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
  profile: {
    displayName: string;
    city: string;
    skills: string;
    mode: string;
    availability: string;
    contact: string;
    age: string;
    occupation: string;
  };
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

const PROFILE_FIELD_MAX: Record<keyof CctiProfileFields, number> = {
  displayName: 24,
  city: 32,
  skills: 80,
  mode: 16,
  availability: 32,
  contact: 48,
  age: 16,
  occupation: 32,
};

const CAPABILITY_DIMS = [
  {
    key: 'creative',
    name: '创造型',
    desc: '艺术 / 设计 / 内容 / 创意',
    keywords: ['艺术', '设计', '内容', '创意', '美术', '插画', '摄影', '视频', '剪辑', '写作', '文案', '策展', '音乐', '戏剧', '动画', '视觉', '品牌', '文创', '美育', '包装'],
  },
  {
    key: 'connect',
    name: '连接型',
    desc: '社群 / 外联 / 活动',
    keywords: ['社群', '外联', '活动', '社区', '运营', '组织', '沟通', '协作', '公益', '志愿者', '主持', '公关', '对接', '招募', '传播'],
  },
  {
    key: 'practical',
    name: '实干型',
    desc: '建造 / 农业 / 产品',
    keywords: ['建造', '农业', '产品', '木工', '施工', '种植', '养殖', '手作', '厨艺', '农事', '园艺', '工程', '制造', '烘焙', '陶艺', '木艺', '编织', '修缮'],
  },
  {
    key: 'tech',
    name: '技术型',
    desc: '数字 / 数据 / 编程',
    keywords: ['ai', '数字', '数据', '编程', '代码', '开发', '前端', '后端', '软件', '算法', '3d', '建模', 'gis', 'erp', '自动化', '小程序', '网站', '系统', '程序', 'saas'],
  },
  {
    key: 'research',
    name: '研究型',
    desc: '学术 / 调研 / 政策',
    keywords: ['学术', '调研', '政策', '研究', '规划', '咨询', '分析', '田野', '口述', '档案', '报告', '评估', '法律'],
  },
];

const CITY_ALIASES: Record<string, string> = {
  北京: '北京', 北京市: '北京', beijing: '北京',
  上海: '上海', 上海市: '上海', shanghai: '上海',
  成都: '成都', 成都市: '成都', chengdu: '成都',
  广州: '广州', 广州市: '广州', guangzhou: '广州',
  杭州: '杭州', 杭州市: '杭州', hangzhou: '杭州',
  深圳: '深圳', 深圳市: '深圳', shenzhen: '深圳',
  重庆: '重庆', 重庆市: '重庆', chongqing: '重庆',
  南京: '南京', 南京市: '南京', nanjing: '南京',
  武汉: '武汉', 武汉市: '武汉', wuhan: '武汉',
  西安: '西安', 西安市: '西安', xian: '西安',
  天津: '天津', 天津市: '天津', tianjin: '天津',
  苏州: '苏州', 苏州市: '苏州', suzhou: '苏州',
  长沙: '长沙', 长沙市: '长沙', changsha: '长沙',
  郑州: '郑州', 郑州市: '郑州', zhengzhou: '郑州',
  青岛: '青岛', 青岛市: '青岛', qingdao: '青岛',
  厦门: '厦门', 厦门市: '厦门', xiamen: '厦门',
  昆明: '昆明', 昆明市: '昆明', kunming: '昆明',
  大理: '大理', dali: '大理', 丽江: '丽江', lijiang: '丽江',
  合肥: '合肥', 合肥市: '合肥', hefei: '合肥',
  福州: '福州', 福州市: '福州', fuzhou: '福州',
  宁波: '宁波', 宁波市: '宁波', ningbo: '宁波',
  无锡: '无锡', 无锡市: '无锡', wuxi: '无锡',
  佛山: '佛山', 佛山市: '佛山', foshan: '佛山',
  东莞: '东莞', 东莞市: '东莞', dongguan: '东莞',
  贵阳: '贵阳', 贵阳市: '贵阳', guiyang: '贵阳',
  南昌: '南昌', 南昌市: '南昌', nanchang: '南昌',
  太原: '太原', 太原市: '太原', taiyuan: '太原',
  石家庄: '石家庄', 石家庄市: '石家庄', shijiazhuang: '石家庄',
  沈阳: '沈阳', 沈阳市: '沈阳', shenyang: '沈阳',
  大连: '大连', 大连市: '大连', dalian: '大连',
  长春: '长春', 长春市: '长春', changchun: '长春',
  哈尔滨: '哈尔滨', 哈尔滨市: '哈尔滨', haerbin: '哈尔滨',
  济南: '济南', 济南市: '济南', jinan: '济南',
  兰州: '兰州', 兰州市: '兰州', lanzhou: '兰州',
  乌鲁木齐: '乌鲁木齐', wulumuqi: '乌鲁木齐',
  呼和浩特: '呼和浩特', huhehaote: '呼和浩特',
  银川: '银川', yinchuan: '银川', 西宁: '西宁', xining: '西宁',
  南宁: '南宁', 南宁市: '南宁', nanning: '南宁',
  海口: '海口', haikou: '海口', 三亚: '三亚', sanya: '三亚',
  香港: '香港', 澳门: '澳门', 台湾: '台湾', 海外: '海外',
};

const AGE_LABELS = ['18岁以下', '18-25岁', '25-35岁', '35岁以上'];

const OCC_ALIASES: Record<string, string> = {
  学生: '高校学生', 大学生: '高校学生', 在校生: '高校学生', 研究生: '高校学生', 博士生: '高校学生', '大学生/研究生': '高校学生',
  程序员: '程序员', 工程师: '程序员', 开发工程师: '程序员', 研发: '程序员', 技术: '程序员', 前端开发: '程序员', 后端开发: '程序员',
  设计师: '设计师', 设计: '设计师', UI设计师: '设计师', 视觉设计: '设计师',
  媒体人: '媒体人', 自媒体: '媒体人', 记者: '媒体人', 编辑: '媒体人', 新媒体: '媒体人', 运营: '媒体人',
  教师: '教师', 老师: '教师', 支教老师: '教师',
  创业者: '创业者', 创业: '创业者', 老板: '创业者', 主理人: '创业者',
  自由职业: '自由职业者', 自由职业者: '自由职业者', 自由职业人: '自由职业者',
  其他: '其他', 其它: '其他',
};

function normalizeCity(v: string): string {
  let s = String(v || '').trim();
  if (!s) return '';
  const alias = CITY_ALIASES[s.toLowerCase()] || CITY_ALIASES[s];
  if (alias) return alias;
  s = s.replace(/省$/, '').replace(/市$/, '').replace(/自治州$/, '').replace(/地区$/, '').replace(/盟$/, '').trim();
  return s.length > 8 ? s.slice(0, 8) : s;
}

function ageBucket(v: string | number | null | undefined): string | null {
  if (v == null) return null;
  const s = String(v).trim();
  if (!s) return null;
  const n = Number(s);
  if (Number.isFinite(n) && s === String(n)) {
    if (n < 18) return '18岁以下';
    if (n < 25) return '18-25岁';
    if (n < 35) return '25-35岁';
    return '35岁以上';
  }
  if (AGE_LABELS.includes(s)) return s;
  const m = s.match(/(\d{1,2})\s*岁/);
  if (m) return ageBucket(Number(m[1]));
  return s;
}

function normalizeOccupation(v: string): string {
  const s = String(v || '').trim();
  if (!s) return '';
  return OCC_ALIASES[s] || OCC_ALIASES[s.replace(/士$/, '')] || s;
}

function sortDesc(obj: Record<string, number>, limit = 10): LabelCount[] {
  return Object.entries(obj)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, count]) => ({ label, count }));
}

function validateAnswers(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new CctiServiceError(400, 'ANSWERS_REQUIRED', '请完成 CCTI 测评后再提交');
  }
  const entries = Object.entries(raw as Record<string, unknown>);
  if (entries.length < 1 || entries.length > 100) {
    throw new CctiServiceError(400, 'INVALID_ANSWERS', '答案数据不完整');
  }
  const normalized: Record<string, number> = {};
  for (const [k, v] of entries) {
    if (!/^\d+$/.test(k)) {
      throw new CctiServiceError(400, 'INVALID_ANSWERS', '题目编号格式错误');
    }
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 10) {
      throw new CctiServiceError(400, 'INVALID_ANSWERS', '选项数据格式错误');
    }
    normalized[k] = v;
  }
  return normalized;
}

function validatePersonality(raw: unknown): CctiPersonalityPayload {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new CctiServiceError(400, 'INVALID_PERSONALITY', '缺少人格测评结果');
  }
  const serialized = JSON.stringify(raw);
  if (serialized.length > 8192) {
    throw new CctiServiceError(400, 'INVALID_PERSONALITY', '人格结果数据过大');
  }
  const p = raw as Record<string, unknown>;
  if (typeof p.primaryId !== 'string' || !p.primaryId.trim() || typeof p.primaryName !== 'string' || !p.primaryName.trim()) {
    throw new CctiServiceError(400, 'INVALID_PERSONALITY', '人格主类型缺失');
  }
  return {
    primaryId: p.primaryId.trim(),
    primaryCode: typeof p.primaryCode === 'string' ? p.primaryCode.trim() : p.primaryId.replace(/^ccti_/i, '').toUpperCase(),
    primaryName: p.primaryName.trim(),
    secondaryId: typeof p.secondaryId === 'string' ? p.secondaryId.trim() : '',
    secondaryCode: typeof p.secondaryCode === 'string' ? p.secondaryCode.trim() : undefined,
    secondaryName: typeof p.secondaryName === 'string' ? p.secondaryName.trim() : '',
    action: typeof p.action === 'string' ? p.action.trim() : undefined,
    linkage: typeof p.linkage === 'string' ? p.linkage.trim() : undefined,
    orientation: typeof p.orientation === 'string' ? p.orientation.trim() : undefined,
    stage: typeof p.stage === 'string' ? p.stage.trim() : undefined,
    drive: typeof p.drive === 'string' ? p.drive.trim() : undefined,
    domain: typeof p.domain === 'string' ? p.domain.trim() : undefined,
    social: typeof p.social === 'string' ? p.social.trim() : undefined,
    energy: typeof p.energy === 'number' && Number.isFinite(p.energy) ? Math.round(p.energy) : undefined,
    fatigue: typeof p.fatigue === 'string' ? p.fatigue.trim() : undefined,
    scores: p.scores && typeof p.scores === 'object' && !Array.isArray(p.scores)
      ? (p.scores as Record<string, Record<string, number>>)
      : undefined,
  };
}

function sanitizeProfileFields(raw: unknown): Record<keyof CctiProfileFields, string | null> {
  const input = (raw && typeof raw === 'object' && !Array.isArray(raw))
    ? (raw as Record<string, unknown>)
    : {};
  const out: Record<keyof CctiProfileFields, string | null> = {
    displayName: null,
    city: null,
    skills: null,
    mode: null,
    availability: null,
    contact: null,
    age: null,
    occupation: null,
  };
  const aliasMap: Record<keyof CctiProfileFields, string[]> = {
    displayName: ['displayName', 'name'],
    city: ['city'],
    skills: ['skills'],
    mode: ['mode'],
    availability: ['availability'],
    contact: ['contact'],
    age: ['age'],
    occupation: ['occupation'],
  };

  (Object.keys(PROFILE_FIELD_MAX) as Array<keyof CctiProfileFields>).forEach((field) => {
    const keys = aliasMap[field];
    let val: unknown;
    for (const k of keys) {
      if (input[k] !== undefined && input[k] !== null) {
        val = input[k];
        break;
      }
    }
    if (val === undefined || val === null) {
      out[field] = null;
      return;
    }
    const str = String(val).trim();
    if (!str) {
      out[field] = null;
      return;
    }
    if (str.length > PROFILE_FIELD_MAX[field]) {
      throw new CctiServiceError(
        400,
        `FIELD_TOO_LONG_${field.toUpperCase()}`,
        `字段 ${field} 长度不能超过 ${PROFILE_FIELD_MAX[field]} 个字符`,
      );
    }
    out[field] = str;
  });

  return out;
}

function rowToProfileRecord(row: Record<string, unknown>): CctiProfileRecord {
  return {
    userId: String(row.user_id),
    latestResultId: row.latest_result_id ? String(row.latest_result_id) : null,
    answers: (row.answers as Record<string, number>) || {},
    personality: (row.personality as CctiPersonalityPayload) || {
      primaryId: '',
      primaryCode: '',
      primaryName: '',
      secondaryId: '',
      secondaryName: '',
    },
    energy: row.energy === null || row.energy === undefined ? null : Number(row.energy),
    stage: row.stage ? String(row.stage) : null,
    linkage: row.linkage ? String(row.linkage) : null,
    action: row.action ? String(row.action) : null,
    orientation: row.orientation ? String(row.orientation) : null,
    profile: {
      displayName: row.display_name ? String(row.display_name) : '',
      city: row.city ? String(row.city) : '',
      skills: row.skills ? String(row.skills) : '',
      mode: row.mode ? String(row.mode) : '',
      availability: row.availability ? String(row.availability) : '',
      contact: row.contact ? String(row.contact) : '',
      age: row.age ? String(row.age) : '',
      occupation: row.occupation ? String(row.occupation) : '',
    },
    createdAt: toIso(row.created_at) || new Date().toISOString(),
    updatedAt: toIso(row.updated_at) || new Date().toISOString(),
  };
}

export async function getMyCctiProfile(userId: string): Promise<MyCctiResponse> {
  if (!pool) {
    throw new CctiServiceError(503, 'PG_UNAVAILABLE', 'PostgreSQL 服务暂不可用');
  }
  const [profileRes, historyRes] = await Promise.all([
    pool.query('SELECT * FROM ccti_profiles WHERE user_id = $1', [userId]),
    pool.query(
      'SELECT result_id, personality, energy, stage, linkage, created_at FROM ccti_results WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10',
      [userId],
    ),
  ]);

  const record = profileRes.rows[0] ? rowToProfileRecord(profileRes.rows[0]) : null;
  const history: CctiResultHistoryItem[] = historyRes.rows.map((r) => ({
    resultId: String(r.result_id),
    personality: r.personality as CctiPersonalityPayload,
    energy: r.energy === null || r.energy === undefined ? null : Number(r.energy),
    stage: r.stage ? String(r.stage) : null,
    linkage: r.linkage ? String(r.linkage) : null,
    createdAt: toIso(r.created_at) || new Date().toISOString(),
  }));

  return {
    hasCompleted: Boolean(record),
    record,
    history,
  };
}

export async function submitMyCctiTest(
  userId: string,
  payload: {
    resultId?: string;
    answers?: unknown;
    personality?: unknown;
    profile?: unknown;
    energy?: unknown;
    stage?: unknown;
    linkage?: unknown;
    action?: unknown;
    orientation?: unknown;
  },
): Promise<{ resultId: string; record: CctiProfileRecord }> {
  const answers = validateAnswers(payload.answers);
  const personality = validatePersonality(payload.personality);
  const profileProvided = payload.profile !== undefined && payload.profile !== null;
  const cleanProfile = sanitizeProfileFields(payload.profile);

  const energyRaw = payload.energy !== undefined ? payload.energy : personality.energy;
  const energy = typeof energyRaw === 'number' && Number.isFinite(energyRaw)
    ? Math.max(0, Math.min(100, Math.round(energyRaw)))
    : null;
  const stage = typeof payload.stage === 'string' && payload.stage.trim()
    ? payload.stage.trim()
    : (personality.stage || null);
  const linkage = typeof payload.linkage === 'string' && payload.linkage.trim()
    ? payload.linkage.trim()
    : (personality.linkage || null);
  const action = typeof payload.action === 'string' && payload.action.trim()
    ? payload.action.trim()
    : (personality.action || null);
  const orientation = typeof payload.orientation === 'string' && payload.orientation.trim()
    ? payload.orientation.trim()
    : (personality.orientation || null);

  const resultId = typeof payload.resultId === 'string' && /^r_[A-Za-z0-9_-]{6,64}$/.test(payload.resultId)
    ? payload.resultId
    : `r_${crypto.randomUUID()}`;

  return withTransaction(async (client) => {
    await client.query(
      `INSERT INTO ccti_results (
        result_id, user_id, answers, personality, profile, energy, stage, linkage, action, orientation
      ) VALUES ($1, $2, $3::jsonb, $4::jsonb, $5::jsonb, $6, $7, $8, $9, $10)
      ON CONFLICT (result_id) DO NOTHING`,
      [
        resultId,
        userId,
        JSON.stringify(answers),
        JSON.stringify(personality),
        profileProvided ? JSON.stringify(cleanProfile) : null,
        energy,
        stage,
        linkage,
        action,
        orientation,
      ],
    );

    const existing = await client.query('SELECT * FROM ccti_profiles WHERE user_id = $1', [userId]);
    const prev = existing.rows[0] as Record<string, unknown> | undefined;

    const mergedProfile = {
      displayName: profileProvided ? cleanProfile.displayName : (prev?.display_name ? String(prev.display_name) : null),
      city: profileProvided ? cleanProfile.city : (prev?.city ? String(prev.city) : null),
      skills: profileProvided ? cleanProfile.skills : (prev?.skills ? String(prev.skills) : null),
      mode: profileProvided ? cleanProfile.mode : (prev?.mode ? String(prev.mode) : null),
      availability: profileProvided ? cleanProfile.availability : (prev?.availability ? String(prev.availability) : null),
      contact: profileProvided ? cleanProfile.contact : (prev?.contact ? String(prev.contact) : null),
      age: profileProvided ? cleanProfile.age : (prev?.age ? String(prev.age) : null),
      occupation: profileProvided ? cleanProfile.occupation : (prev?.occupation ? String(prev.occupation) : null),
    };

    const upsertRes = await client.query(
      `INSERT INTO ccti_profiles (
        user_id, latest_result_id, answers, personality, energy, stage, linkage, action, orientation,
        display_name, city, skills, mode, availability, contact, age, occupation, updated_at
      ) VALUES (
        $1, $2, $3::jsonb, $4::jsonb, $5, $6, $7, $8, $9,
        $10, $11, $12, $13, $14, $15, $16, $17, NOW()
      )
      ON CONFLICT (user_id) DO UPDATE SET
        latest_result_id = EXCLUDED.latest_result_id,
        answers = EXCLUDED.answers,
        personality = EXCLUDED.personality,
        energy = EXCLUDED.energy,
        stage = EXCLUDED.stage,
        linkage = EXCLUDED.linkage,
        action = EXCLUDED.action,
        orientation = EXCLUDED.orientation,
        display_name = EXCLUDED.display_name,
        city = EXCLUDED.city,
        skills = EXCLUDED.skills,
        mode = EXCLUDED.mode,
        availability = EXCLUDED.availability,
        contact = EXCLUDED.contact,
        age = EXCLUDED.age,
        occupation = EXCLUDED.occupation,
        updated_at = NOW()
      RETURNING *`,
      [
        userId,
        resultId,
        JSON.stringify(answers),
        JSON.stringify(personality),
        energy,
        stage,
        linkage,
        action,
        orientation,
        mergedProfile.displayName,
        mergedProfile.city,
        mergedProfile.skills,
        mergedProfile.mode,
        mergedProfile.availability,
        mergedProfile.contact,
        mergedProfile.age,
        mergedProfile.occupation,
      ],
    );

    return {
      resultId,
      record: rowToProfileRecord(upsertRes.rows[0]),
    };
  });
}

export async function updateMyCctiProfile(
  userId: string,
  profileInput: unknown,
): Promise<CctiProfileRecord> {
  if (!pool) {
    throw new CctiServiceError(503, 'PG_UNAVAILABLE', 'PostgreSQL 服务暂不可用');
  }
  const clean = sanitizeProfileFields(profileInput);
  const res = await pool.query(
    `UPDATE ccti_profiles SET
      display_name = $2,
      city = $3,
      skills = $4,
      mode = $5,
      availability = $6,
      contact = $7,
      age = $8,
      occupation = $9,
      updated_at = NOW()
    WHERE user_id = $1
    RETURNING *`,
    [
      userId,
      clean.displayName,
      clean.city,
      clean.skills,
      clean.mode,
      clean.availability,
      clean.contact,
      clean.age,
      clean.occupation,
    ],
  );
  if (!res.rows[0]) {
    throw new CctiServiceError(404, 'CCTI_NOT_COMPLETED', '请先完成 CCTI 乡创人格测试再保存身份档案');
  }
  return rowToProfileRecord(res.rows[0]);
}

export async function getAdminCctiStats(): Promise<AdminCctiStatsResponse> {
  if (!pool) {
    throw new CctiServiceError(503, 'PG_UNAVAILABLE', 'PostgreSQL 服务暂不可用');
  }
  const res = await pool.query('SELECT * FROM ccti_profiles ORDER BY updated_at DESC');
  const rows = res.rows as Array<Record<string, unknown>>;

  const userIds = rows.map((r) => String(r.user_id));
  const usersMap = await loadUsersMap(userIds);

  const byPersonality: Record<string, number> = {};
  const byCity: Record<string, number> = {};
  const byRegion: Record<string, number> = {};
  const byStage: Record<string, number> = {};
  const byLinkage: Record<string, number> = {};
  const byEnergy: Record<string, number> = {};
  const byDay: Record<string, number> = {};
  const byAge: Record<string, number> = {};
  const byOccupation: Record<string, number> = {};
  const skillsCount: Record<string, number> = {};
  const dimUsers: Record<string, number> = {};
  const dimMatched: Record<string, Record<string, number>> = {};

  CAPABILITY_DIMS.forEach((d) => {
    dimUsers[d.key] = 0;
    dimMatched[d.key] = {};
  });

  let energySum = 0;
  let energyCount = 0;
  let hasContact = 0;
  let hasSkills = 0;
  let hasName = 0;

  rows.forEach((row) => {
    const p = (row.personality as CctiPersonalityPayload | null) || null;
    const primary = p?.primaryName || '未知人格';
    byPersonality[primary] = (byPersonality[primary] || 0) + 1;

    const cityStr = row.city ? String(row.city) : '';
    if (cityStr) {
      byCity[cityStr] = (byCity[cityStr] || 0) + 1;
      const region = normalizeCity(cityStr);
      if (region) byRegion[region] = (byRegion[region] || 0) + 1;
    }

    if (row.stage) {
      const s = String(row.stage);
      byStage[s] = (byStage[s] || 0) + 1;
    }
    if (row.linkage) {
      const l = String(row.linkage);
      byLinkage[l] = (byLinkage[l] || 0) + 1;
    }

    const en = row.energy === null || row.energy === undefined ? NaN : Number(row.energy);
    if (Number.isFinite(en)) {
      energySum += en;
      energyCount += 1;
      const label = en >= 85 ? '满电' : en >= 65 ? '稳定' : en >= 45 ? '需要休息' : en >= 25 ? '透支' : '快没电';
      byEnergy[label] = (byEnergy[label] || 0) + 1;
    }

    if (row.age) {
      const bucket = ageBucket(String(row.age));
      if (bucket) byAge[bucket] = (byAge[bucket] || 0) + 1;
    }

    if (row.occupation) {
      const occ = normalizeOccupation(String(row.occupation));
      if (occ) byOccupation[occ] = (byOccupation[occ] || 0) + 1;
    }

    if (row.skills) {
      hasSkills += 1;
      const skills = String(row.skills).split(/[,，、\s/;；]+/).filter(Boolean);
      const seenDims = new Set<string>();
      skills.forEach((s) => {
        skillsCount[s] = (skillsCount[s] || 0) + 1;
        const lower = s.toLowerCase();
        CAPABILITY_DIMS.forEach((d) => {
          if (seenDims.has(d.key)) return;
          if (d.keywords.some((kw) => lower.includes(kw))) {
            dimUsers[d.key] += 1;
            dimMatched[d.key][s] = (dimMatched[d.key][s] || 0) + 1;
            seenDims.add(d.key);
          }
        });
      });
    }

    if (row.contact) hasContact += 1;
    if (row.display_name) hasName += 1;

    const createdIso = toIso(row.created_at) || '';
    const day = createdIso.slice(0, 10);
    if (day) byDay[day] = (byDay[day] || 0) + 1;
  });

  const total = rows.length;
  const withPct = (obj: Record<string, number>): LabelCountPct[] => Object.entries(obj)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({ label, count, pct: total ? Math.round((count / total) * 100) : 0 }));

  const recent: AdminCctiYouthRow[] = rows.slice(0, 50).map((row) => {
    const uid = String(row.user_id);
    const u = usersMap.get(uid) || null;
    return {
      userId: uid,
      resultId: row.latest_result_id ? String(row.latest_result_id) : null,
      createdAt: toIso(row.created_at) || '',
      updatedAt: toIso(row.updated_at) || '',
      name: row.display_name ? String(row.display_name) : (u?.displayName || u?.username || null),
      city: row.city ? String(row.city) : null,
      skills: row.skills ? String(row.skills) : null,
      mode: row.mode ? String(row.mode) : null,
      availability: row.availability ? String(row.availability) : null,
      contact: row.contact ? String(row.contact) : null,
      personality: (row.personality as CctiPersonalityPayload | null) || null,
      energy: row.energy === null || row.energy === undefined ? null : Number(row.energy),
      stage: row.stage ? String(row.stage) : null,
      linkage: row.linkage ? String(row.linkage) : null,
      age: row.age ? String(row.age) : null,
      occupation: row.occupation ? String(row.occupation) : null,
      user: u,
    };
  });

  return {
    total,
    totalTests: total,
    stats: {
      totalTests: total,
      validUsers: total,
      byPersonality: withPct(byPersonality),
      byRegion: withPct(byRegion).slice(0, 12),
      byAge: AGE_LABELS.map((label) => ({
        label,
        count: byAge[label] || 0,
        pct: total ? Math.round(((byAge[label] || 0) / total) * 100) : 0,
      })),
      byOccupation: withPct(byOccupation).slice(0, 12),
      capability: CAPABILITY_DIMS.map((d) => ({
        key: d.key,
        name: d.name,
        desc: d.desc,
        count: dimUsers[d.key],
        pct: total ? Math.round((dimUsers[d.key] / total) * 100) : 0,
        skills: Object.entries(dimMatched[d.key])
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([label, count]) => ({ label, count })),
      })),
      byCity: sortDesc(byCity, 10),
      byStage: sortDesc(byStage, 8),
      byLinkage: sortDesc(byLinkage, 5),
      byEnergy: sortDesc(byEnergy, 5),
      skills: sortDesc(skillsCount, 24),
      byDay: Object.entries(byDay)
        .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .slice(-14)
        .map(([label, count]) => ({ label, count })),
      energyAvg: energyCount ? Math.round(energySum / energyCount) : 0,
      hasContact,
      hasSkills,
      hasName,
    },
    recent,
  };
}

// ── Public 320-node Atlas Detail Loader (cached in memory) ───────────────
let cachedAtlasDetail: [Record<string, unknown>, Record<string, unknown>] | null = null;

function loadAtlasDetailData(): [Record<string, unknown>, Record<string, unknown>] | null {
  if (cachedAtlasDetail) return cachedAtlasDetail;
  const candidates = [
    process.env.ATLAS_DETAIL_PATH,
    path.resolve(__dirname, '../../../r8-project/deploy/public-member/preview-ripple/public-atlas-detail.json'),
    path.resolve(__dirname, '../../../../r8-project/deploy/public-member/preview-ripple/public-atlas-detail.json'),
    path.resolve(process.cwd(), '../../r8-project/deploy/public-member/preview-ripple/public-atlas-detail.json'),
  ].filter((p): p is string => Boolean(p));

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const raw = fs.readFileSync(candidate, 'utf8');
        const parsed = JSON.parse(raw) as [Record<string, unknown>, Record<string, unknown>];
        if (Array.isArray(parsed) && parsed.length >= 2) {
          cachedAtlasDetail = parsed;
          return cachedAtlasDetail;
        }
      }
    } catch (err) {
      console.warn('[ccti/atlas] failed loading detail JSON:', candidate, (err as Error)?.message);
    }
  }
  return null;
}

export function getAtlasDetail(type: string, id: string): unknown | null {
  if (type !== 'profile' && type !== 'edge') return null;
  if (!/^\d+$/.test(id)) return null;
  const data = loadAtlasDetailData();
  if (!data) return null;
  const bucket = type === 'profile' ? data[0] : data[1];
  return bucket?.[id] ?? null;
}
