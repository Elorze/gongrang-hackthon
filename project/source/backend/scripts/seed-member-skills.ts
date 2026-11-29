/**
 * Idempotent seed script for demo community member skill profiles
 * in the Mutual Promise Pool ("互助承诺池 · 成员技能").
 *
 * - Ensures 8 curated rural-revitalization / youth co-creation member accounts
 *   (reusing existing linqing & zhoumo + 6 demo members).
 * - Runs pending PG migrations automatically so `member_skill_profiles` exists.
 * - Upserts 8 diverse skill cards (remote / onsite / hybrid, volunteer / skill_swap /
 *   rice_paid / negotiable, including 1 `busy` member for filter testing).
 * - Optionally attaches CCTI profiles (`ON CONFLICT DO NOTHING`) for 6 of the 8 demo
 *   members so the skill wall showcases both CCTI-linked and plain member cards.
 * - Deliberately leaves primary demo login accounts (`creator@gongrang.local` and
 *   `admin@gongrang.local`) untouched so users can test creating a card from scratch.
 *
 * Usage (from project/source/backend):
 *   npx ts-node --transpile-only scripts/seed-member-skills.ts
 */

import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import type { Pool, PoolClient } from 'pg';
import { runPgMigrations } from '../config/run-pg-migrations';
import type {
  SkillAvailabilityStatus,
  SkillExchangeMode,
  SkillWorkMode,
} from '../services/memberSkillService';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pool } = require('../config/db-pg') as { pool: Pool };

const DEFAULT_DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'Gongrang2026!';

interface SeedSkillSpec {
  user: {
    username: string;
    email: string;
    displayName: string;
  };
  headline: string;
  bio: string;
  tags: string[];
  contactInfo: string;
  workMode: SkillWorkMode;
  exchangeMode: SkillExchangeMode;
  riceReference: number | null;
  location: string;
  availabilityNote: string;
  portfolioUrl: string | null;
  availabilityStatus: SkillAvailabilityStatus;
  daysAgo: number;
  ccti?: {
    primaryId: string;
    primaryCode: string;
    primaryName: string;
    secondaryId: string;
    secondaryCode: string;
    secondaryName: string;
    energy: number;
    stage: string;
    linkage: string;
    action: string;
    orientation: string;
    occupation: string;
    age: string;
  };
}

const DEMO_SKILLS: SeedSkillSpec[] = [
  {
    user: {
      username: 'gongrang_linqing',
      email: 'linqing@gongrang.local',
      displayName: '共创青年林青',
    },
    headline: '品牌视觉识别 & 农特产礼盒包装设计',
    bio: '6 年品牌视觉与包装落地经验，熟悉生态农产品、手信礼盒、导览手册与市集物料全套设计。曾协助九华乡多家合作社梳理产品视觉体系，可提供从概念草图、刀版展开到印厂打样跟进的一条龙互助支持。',
    tags: ['品牌视觉', '包装设计', '插画物料', '印前打样'],
    contactInfo: '微信：linqing_design / linqing@gongrang.local',
    workMode: 'remote',
    exchangeMode: 'rice_paid',
    riceReference: 180,
    location: '杭州 / 常往返九华乡',
    availabilityNote: '工作日晚上 19:30 后 · 周末可深度沟通',
    portfolioUrl: 'https://portfolio.gongrang.local/linqing-visual',
    availabilityStatus: 'available',
    daysAgo: 1,
    ccti: {
      primaryId: '16',
      primaryCode: 'BCE',
      primaryName: '视觉翻译官',
      secondaryId: '08',
      secondaryCode: 'PCC',
      secondaryName: '云游叙事者',
      energy: 84,
      stage: 'practice',
      linkage: 'cloud',
      action: 'build',
      orientation: 'emotion',
      occupation: '独立视觉设计师',
      age: '26-30',
    },
  },
  {
    user: {
      username: 'gongrang_zhoumo',
      email: 'zhoumo@gongrang.local',
      displayName: '共创青年周默',
    },
    headline: '全栈开发 · AI 工作流与乡村数字化工具搭建',
    bio: '擅长 TypeScript / React / Node.js 全栈开发与大模型工作流搭建（Coze、Dify、自动化内容管线、预约与会员小程序）。可以帮社区伙伴把重复的资料整理、客服问答、活动报名做成顺手的轻量数字工具。',
    tags: ['AI工作流', '全栈开发', '小程序', '自动化'],
    contactInfo: '微信：zhoumo_dev / 138-5701-9042',
    workMode: 'hybrid',
    exchangeMode: 'skill_swap',
    riceReference: null,
    location: '衢州 · 九华乡近山村',
    availabilityNote: '周二至周六白天均可预约线上/线下对焦',
    portfolioUrl: 'https://github.com/gongrang-zhoumo',
    availabilityStatus: 'available',
    daysAgo: 2,
    ccti: {
      primaryId: '17',
      primaryCode: 'BCC',
      primaryName: '赛博数字匠',
      secondaryId: '27',
      secondaryCode: 'CCS',
      secondaryName: '开源织网人',
      energy: 79,
      stage: 'deep',
      linkage: 'cloud',
      action: 'build',
      orientation: 'craft',
      occupation: '独立全栈开发者',
      age: '26-30',
    },
  },
  {
    user: {
      username: 'skill_shenlan',
      email: 'shenlan@gongrang.local',
      displayName: '沈岚',
    },
    headline: '乡村纪实短视频策划、航拍与后期剪辑',
    bio: '独立影像创作者，自带 Sony FX30 与大疆 Air 3S 航拍设备。擅长把农人故事、节气风物与活动现场剪成节奏紧凑、有温度的 1-3 分钟短视频，也能帮团队做直播机位规划与脚本共创。',
    tags: ['短视频', '无人机航拍', '后期剪辑', '人物访谈'],
    contactInfo: '微信：shenlan_film / 159-5704-2816',
    workMode: 'hybrid',
    exchangeMode: 'rice_paid',
    riceReference: 150,
    location: '衢州 · 柯城区九华乡',
    availabilityNote: '每周五至周日可驻村拍摄，平日可远程剪辑',
    portfolioUrl: 'https://video.gongrang.local/shenlan-reel',
    availabilityStatus: 'available',
    daysAgo: 3,
    ccti: {
      primaryId: '08',
      primaryCode: 'PCC',
      primaryName: '云游叙事者',
      secondaryId: '04',
      secondaryCode: 'PME',
      secondaryName: '季风旅人',
      energy: 88,
      stage: 'practice',
      linkage: 'cloud',
      action: 'perceive',
      orientation: 'craft',
      occupation: '纪录片导演 / 剪辑师',
      age: '22-25',
    },
  },
  {
    user: {
      username: 'skill_chengmu',
      email: 'chengmu@gongrang.local',
      displayName: '程木',
    },
    headline: '在地木作家具、竹编装置与老屋微改造',
    bio: '长驻九华乡的木工与空间改造手艺人，熟悉杉木/老榆木翻新、露营市集展架搭建、民宿软装木作与院落小景营造。欢迎对乡村公共空间改造或工作坊共创有需求的伙伴直接来工坊喝茶聊方案。',
    tags: ['木工手作', '老屋改造', '空间装置', '市集展架'],
    contactInfo: '微信：chengmu_wood / 136-5702-7731',
    workMode: 'onsite',
    exchangeMode: 'negotiable',
    riceReference: null,
    location: '九华乡沐一村木作工坊',
    availabilityNote: '常驻村内，每天 09:00-18:00 可约现场看场地',
    portfolioUrl: null,
    availabilityStatus: 'available',
    daysAgo: 4,
    ccti: {
      primaryId: '11',
      primaryCode: 'BRC',
      primaryName: '在地守艺人',
      secondaryId: '13',
      secondaryCode: 'BME',
      secondaryName: '温度重塑者',
      energy: 91,
      stage: 'deep',
      linkage: 'rooted',
      action: 'build',
      orientation: 'craft',
      occupation: '木作手艺人 / 空间营造师',
      age: '31-35',
    },
  },
  {
    user: {
      username: 'skill_suhe',
      email: 'suhe@gongrang.local',
      displayName: '苏禾',
    },
    headline: '自然美育带队 · 植物拓染与亲子研学课程设计',
    bio: '自然教育导师与博物插画爱好者，长期带队开展山林植物认知、草木染、农耕节气观察与儿童自然笔记工作坊。可免费为社区公益活动提供课程大纲建议，也可联合民宿/农场落地周末研学路线。',
    tags: ['自然教育', '亲子研学', '草木染', '课程设计'],
    contactInfo: '微信：suhe_nature / suhe@gongrang.local',
    workMode: 'onsite',
    exchangeMode: 'volunteer',
    riceReference: null,
    location: '九华乡大侯村',
    availabilityNote: '周六日全天可带队，平日晚上可共创教案',
    portfolioUrl: null,
    availabilityStatus: 'available',
    daysAgo: 5,
    ccti: {
      primaryId: '02',
      primaryCode: 'PRC',
      primaryName: '田野引路人',
      secondaryId: '01',
      secondaryCode: 'PRE',
      secondaryName: '野花通灵师',
      energy: 76,
      stage: 'practice',
      linkage: 'rooted',
      action: 'perceive',
      orientation: 'craft',
      occupation: '自然教育导师',
      age: '26-30',
    },
  },
  {
    user: {
      username: 'skill_luyao',
      email: 'luyao@gongrang.local',
      displayName: '陆遥',
    },
    headline: '民宿内容运营 · 小红书种草与本地文旅增长',
    bio: '操盘过 4 个乡村民宿与在地咖啡馆的冷启动账号，擅长小红书图文选题、封面点击率优化、大众点评/美团本地生活装修及淡季私域复购活动设计。希望用运营诊断换取摄影、设计或编程方面的互助！',
    tags: ['小红书运营', '民宿增长', '本地生活', '文案种草'],
    contactInfo: '微信：luyao_growth / 157-5708-6190',
    workMode: 'hybrid',
    exchangeMode: 'skill_swap',
    riceReference: null,
    location: '上海 / 每月驻村 1 周',
    availabilityNote: '随时可微信留言，每周三晚固定做 1v1 账号诊断',
    portfolioUrl: null,
    availabilityStatus: 'available',
    daysAgo: 6,
  },
  {
    user: {
      username: 'skill_chenxu',
      email: 'chenxu@gongrang.local',
      displayName: '陈序',
    },
    headline: '乡村公共活动策展 · 共创工作坊主持与引导',
    bio: '熟悉乡创市集、音乐篝火夜、开放空间会议（Open Space）与黑客松共创营的全流程筹备。能帮忙梳理活动排期、分工看板、物料清单与现场控场，让不同背景的伙伴快速破冰形成合力。',
    tags: ['活动策划', '共创引导', '市集策展', '社群运营'],
    contactInfo: '微信：chenxu_curate / 135-5705-3309',
    workMode: 'onsite',
    exchangeMode: 'negotiable',
    riceReference: 120,
    location: '九华乡共创基地',
    availabilityNote: '提前 3 天预约即可对接活动流程设计',
    portfolioUrl: null,
    availabilityStatus: 'available',
    daysAgo: 7,
    ccti: {
      primaryId: '19',
      primaryCode: 'CRE',
      primaryName: '大地策展人',
      secondaryId: '22',
      secondaryCode: 'CME',
      secondaryName: '社群外联官',
      energy: 82,
      stage: 'deep',
      linkage: 'rooted',
      action: 'transform',
      orientation: 'emotion',
      occupation: '社区策展人',
      age: '26-30',
    },
  },
  {
    user: {
      username: 'skill_fangzhi',
      email: 'fangzhi@gongrang.local',
      displayName: '方知',
    },
    headline: '合作社财务测算 · 乡创申报书与协议合规审核',
    bio: '注册会计师背景，关注乡村集体经济与青年共创项目落地。擅长帮初创团队搭收支测算模型、润色政府/基金会项目申报书、审阅合作分成与中介服务协议中的风险条款。近期正在赶年报，下周恢复接洽。',
    tags: ['财务模型', '项目申报', '协议合规', '商业测算'],
    contactInfo: '邮箱：fangzhi@gongrang.local / 微信：fangzhi_cpa',
    workMode: 'remote',
    exchangeMode: 'rice_paid',
    riceReference: 200,
    location: '杭州',
    availabilityNote: '当前档期较满，仅接收下周后的预约咨询',
    portfolioUrl: null,
    availabilityStatus: 'busy',
    daysAgo: 8,
  },
];

async function upsertMongoUser(
  usersCol: mongoose.mongo.Collection,
  spec: { username: string; email: string; displayName: string },
  defaultHash: string,
): Promise<string> {
  const existing = await usersCol.findOne({
    $or: [{ email: spec.email }, { username: spec.username }],
  });

  if (existing) {
    const updateFields: Record<string, unknown> = {
      username: spec.username,
      email: spec.email,
      displayName: spec.displayName,
      verified: true,
      banned: false,
      updatedAt: new Date(),
    };
    if (!existing.password) {
      updateFields.password = defaultHash;
    }
    await usersCol.updateOne({ _id: existing._id }, { $set: updateFields });
    return String(existing._id);
  }

  const now = new Date();
  const inserted = await usersCol.insertOne({
    username: spec.username,
    previousUsernames: [],
    displayName: spec.displayName,
    email: spec.email,
    password: defaultHash,
    authProviders: [],
    verified: true,
    banned: false,
    tokenVersion: 0,
    role: 'user',
    isAgent: false,
    botType: null,
    createdAt: now,
    updatedAt: now,
  });
  return String(inserted.insertedId);
}

async function seed(): Promise<void> {
  const mongoUri =
    process.env.MONGO_URI ||
    'mongodb://commonly:commonly_dev@localhost:27017/commonly?authSource=admin';

  console.log('[seed-member-skills] Ensuring PostgreSQL migrations...');
  await runPgMigrations(pool);

  console.log('[seed-member-skills] Connecting to MongoDB...');
  await mongoose.connect(mongoUri);
  const usersCol = mongoose.connection.db!.collection('users');
  const defaultHash = await bcrypt.hash(DEFAULT_DEMO_PASSWORD, 10);

  const client: PoolClient = await pool.connect();
  try {
    await client.query('BEGIN');

    const nowMs = Date.now();
    let upsertedCount = 0;
    let cctiLinkedCount = 0;

    for (const item of DEMO_SKILLS) {
      const userId = await upsertMongoUser(usersCol, item.user, defaultHash);
      const updatedAt = new Date(nowMs - item.daysAgo * 24 * 60 * 60 * 1000);
      const createdAt = new Date(updatedAt.getTime() - 2 * 24 * 60 * 60 * 1000);

      await client.query(
        `INSERT INTO member_skill_profiles (
           user_id, headline, bio, tags, contact_info,
           work_mode, exchange_mode, rice_reference, location,
           availability_note, portfolio_url, showcase_images,
           availability_status, is_published, created_at, updated_at
         )
         VALUES (
           $1, $2, $3, $4, $5,
           $6, $7, $8, $9,
           $10, $11, '[]'::jsonb,
           $12, TRUE, $13, $14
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
           availability_status = EXCLUDED.availability_status,
           is_published = TRUE,
           updated_at = EXCLUDED.updated_at`,
        [
          userId,
          item.headline,
          item.bio,
          item.tags,
          item.contactInfo,
          item.workMode,
          item.exchangeMode,
          item.riceReference,
          item.location,
          item.availabilityNote,
          item.portfolioUrl,
          item.availabilityStatus,
          createdAt,
          updatedAt,
        ],
      );
      upsertedCount += 1;

      if (item.ccti) {
        const personality = {
          primaryId: item.ccti.primaryId,
          primaryCode: item.ccti.primaryCode,
          primaryName: item.ccti.primaryName,
          secondaryId: item.ccti.secondaryId,
          secondaryCode: item.ccti.secondaryCode,
          secondaryName: item.ccti.secondaryName,
          action: item.ccti.action,
          linkage: item.ccti.linkage,
          orientation: item.ccti.orientation,
          stage: item.ccti.stage,
          energy: item.ccti.energy,
        };

        const insertedCcti = await client.query(
          `INSERT INTO ccti_profiles (
             user_id, latest_result_id, answers, personality,
             energy, stage, linkage, action, orientation,
             display_name, city, skills, mode, availability, contact,
             age, occupation, created_at, updated_at
           )
           VALUES (
             $1, NULL, '{}'::jsonb, $2::jsonb,
             $3, $4, $5, $6, $7,
             $8, $9, $10, $11, $12, $13,
             $14, $15, $16, $17
           )
           ON CONFLICT (user_id) DO NOTHING
           RETURNING user_id`,
          [
            userId,
            JSON.stringify(personality),
            item.ccti.energy,
            item.ccti.stage,
            item.ccti.linkage,
            item.ccti.action,
            item.ccti.orientation,
            item.user.displayName,
            item.location,
            item.tags.join('、'),
            item.workMode === 'remote' ? '云端协作' : item.workMode === 'onsite' ? '驻村共创' : '城乡双栖',
            item.availabilityNote,
            item.contactInfo,
            item.ccti.age,
            item.ccti.occupation,
            createdAt,
            updatedAt,
          ],
        );
        if (insertedCcti.rows.length > 0) {
          cctiLinkedCount += 1;
        }
      }
    }

    await client.query('COMMIT');
    console.log(
      `[seed-member-skills] Seeded ${upsertedCount} demo member skill cards (${cctiLinkedCount} new CCTI profiles linked).`,
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await mongoose.disconnect();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('[seed-member-skills] Failed:', err);
  process.exit(1);
});
