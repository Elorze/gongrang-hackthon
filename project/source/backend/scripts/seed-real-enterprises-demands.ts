/**
 * Idempotent seed script for real surveyed enterprises and co-creation demands
 * from 《灵鹫康养片区需求池》 (v3.2).
 *
 * Replaces placeholder mock enterprise data ("九华山居文创合作社") with:
 *   - 4 approved real enterprises (primary workbench: 一亩耘心 on enterprise@gongrang.local)
 *   - 1 pending onboarding enterprise for Admin review demo (九华溪畔山居民宿)
 *   - 36 curated real co-creation demands covering all scenes & co-creation lines
 *   - Strictly balanced point_wallets & point_ledger entries (zero invariant drift)
 *   - Roadshow demo member (demo@gongrang.local / Gongrang2026!) and read-only
 *     guest (dev@commonly.local / password123), each with 500 稻米 signup bonus
 *
 * Safe to run repeatedly to reset enterprise/demand demo state without disturbing
 * community bounties, deliberation issues, pods, or messages.
 *
 * Usage (from project/source/backend):
 *   npx ts-node --transpile-only scripts/seed-real-enterprises-demands.ts
 */

import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import type { Pool, PoolClient } from 'pg';
import type {
  DemandWorkMode,
  EnterpriseDemandStatus,
  EnterpriseOrgType,
  EnterpriseStatus,
} from '../services/enterpriseDemandService';
import { getSignupBonusPoints } from '../services/signupBonusService';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { pool } = require('../config/db-pg') as { pool: Pool };

const DEFAULT_DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'Gongrang2026!';
/** Must match frontend DEMO_GUEST_PASSWORD in src/v2/utils/demoGuest.ts. */
const DEMO_GUEST_PASSWORD = process.env.DEMO_GUEST_PASSWORD || 'password123';

interface SeedUserSpec {
  username: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  preserveExistingPassword?: boolean;
  /** Force-reset the password on every seed run so the demo login stays stable. */
  resetPassword?: boolean;
}

interface SeedEnterpriseSpec {
  key: 'yimuyunxin' | 'greenfinger' | 'jiuhua' | 'opc' | 'xipan';
  user: SeedUserSpec;
  name: string;
  orgType: EnterpriseOrgType;
  contactName: string;
  contactInfo: string;
  location: string;
  description: string;
  status: EnterpriseStatus;
  initialGrant: number;
  grantNote: string;
}

interface SeedDemandSpec {
  enterpriseKey: 'yimuyunxin' | 'greenfinger' | 'jiuhua' | 'opc';
  title: string;
  background: string;
  deliverables: string;
  providedResources: string;
  workMode: DemandWorkMode;
  tags: string[];
  rewardAmount: number;
  status: EnterpriseDemandStatus;
  daysFromNow?: number | null;
  claimerKey?: 'creator' | 'linqing' | 'zhoumo';
  proofText?: string;
  proofLink?: string;
  reviewNote?: string;
  adminReviewNote?: string;
}

const ENTERPRISES: SeedEnterpriseSpec[] = [
  {
    key: 'yimuyunxin',
    user: {
      username: 'gongrang_enterprise',
      email: 'enterprise@gongrang.local',
      displayName: '一亩耘心',
      role: 'user',
      preserveExistingPassword: true,
    },
    name: '一亩耘心',
    orgType: 'partner_company',
    contactName: '叶叔团队',
    contactInfo: '微信：yimuyunxin_ops / 158-5708-1920',
    location: '浙江省衢州市柯城区九华乡一亩耘心基地',
    description:
      '扎根九华乡的生态农业与新农人共创品牌，围绕生态有机米粉干、叶叔厨房及新农人培训课程，开放品牌设计、AI内容生产、短视频制作、内容系统与品牌资产、课程业务数字化五大共创线，欢迎对AI工具、视觉设计、影像与数字化系统有热情的青年认领共创。',
    status: 'approved',
    initialGrant: 3600,
    grantNote: '一亩耘心共创需求池运营预算发放',
  },
  {
    key: 'greenfinger',
    user: {
      username: 'gongrang_greenfinger',
      email: 'greenfinger@gongrang.local',
      displayName: '绿手指有机农场',
      role: 'user',
    },
    name: '绿手指有机农场',
    orgType: 'local_merchant',
    contactName: '邹子龙',
    contactInfo: '微信：greenfinger_farm / 136-5709-3318',
    location: '华南园区 · 绿手指有机农场',
    description:
      '以生态种植、份额会员制与新农人培训为核心的有机农场，开放数字工具、品牌视觉、内容传播、空间体验、自然艺术与农场共创六大参与方式。完成的项目成果将在农场内展示，优秀共创伙伴可长期合作。',
    status: 'approved',
    initialGrant: 2500,
    grantNote: '绿手指有机农场共创需求池运营预算发放',
  },
  {
    key: 'jiuhua',
    user: {
      username: 'gongrang_jiuhua',
      email: 'jiuhua@gongrang.local',
      displayName: '九华片区强村公司 × 绘乡计划',
      role: 'user',
    },
    name: '九华片区强村公司 × 绘乡计划',
    orgType: 'village_org',
    contactName: '绘乡计划运营组',
    contactInfo: '微信：jiuhua_huixiang / 139-5702-8816',
    location: '浙江省衢州市柯城区九华乡',
    description:
      '九华片区强村公司联合绘乡计划发起的在地共创网络，覆盖九华数字生活、内容品牌、人才就业、文旅产品、文化非遗、数据与共生网络、个人IP、九华记忆库与共创积分九条共创线，让来过九华的人、资源、项目与经验持续沉淀复用。',
    status: 'approved',
    initialGrant: 3600,
    grantNote: '九华片区强村公司 × 绘乡计划共创预算发放',
  },
  {
    key: 'opc',
    user: {
      username: 'gongrang_opc',
      email: 'opc@gongrang.local',
      displayName: 'OPC 体验营',
      role: 'user',
    },
    name: 'OPC 体验营',
    orgType: 'creative_coop',
    contactName: 'OPC 营务组',
    contactInfo: '微信：opc_camp_jiuhua / 137-5706-4421',
    location: '九华乡 OPC 体验营现场',
    description:
      '面向乡村共创青年与数字游民的 1.7 天沉浸式体验营，开放公众号记录、人物采访、现场影像拍摄、短视频剪辑、结营直播与每日学习知识库沉淀等轻量高价值内容共创需求。',
    status: 'approved',
    initialGrant: 1600,
    grantNote: 'OPC 体验营宣传与内容共创预算发放',
  },
  {
    key: 'xipan',
    user: {
      username: 'gongrang_xipan',
      email: 'xipan@gongrang.local',
      displayName: '九华溪畔山居民宿',
      role: 'user',
    },
    name: '九华溪畔山居民宿',
    orgType: 'local_merchant',
    contactName: '林溪主理人',
    contactInfo: '微信：xipan_homestay / 135-5703-6612',
    location: '浙江省衢州市柯城区九华乡近山村',
    description:
      '位于九华乡近山村溪畔的在地精品山居民宿，希望接入共壤企业需求池，与共创青年合作开展民宿淡季内容种草、周边自然研学手册及住客数字导览卡片设计。',
    status: 'pending',
    initialGrant: 0,
    grantNote: '',
  },
];

/** Roadshow accounts: a real member login the presenter can use + read-only guest. */
const ROADSHOW_DEMO_MEMBER: SeedUserSpec = {
  username: 'gongrang_demo',
  email: 'demo@gongrang.local',
  displayName: '共壤演示成员',
  role: 'user',
  resetPassword: true,
};

const ROADSHOW_DEMO_GUEST: SeedUserSpec = {
  username: 'localdev',
  email: 'dev@commonly.local',
  displayName: '路演游客',
  role: 'user',
  resetPassword: true,
};

const YOUTH_CREATORS: Record<'creator' | 'linqing' | 'zhoumo', SeedUserSpec> = {
  creator: {
    username: 'gongrang_creator',
    email: 'creator@gongrang.local',
    displayName: '共创成员小禾',
    role: 'user',
    preserveExistingPassword: true,
  },
  linqing: {
    username: 'gongrang_linqing',
    email: 'linqing@gongrang.local',
    displayName: '共创青年林青',
    role: 'user',
  },
  zhoumo: {
    username: 'gongrang_zhoumo',
    email: 'zhoumo@gongrang.local',
    displayName: '共创青年周默',
    role: 'user',
  },
};

const DEMANDS: SeedDemandSpec[] = [
  /* ==================== 一亩耘心（12 条，覆盖 5 条共创线） ==================== */
  {
    enterpriseKey: 'yimuyunxin',
    title: '产品包装设计：生态有机米粉干礼盒与手册视觉体系',
    background:
      '【所属共创线】① 品牌与设计\n【真实需求】有机米粉干缺少完整的包装与宣传视觉体系，在伴手礼与线上电商渠道缺乏辨识度。\n【可探索方向】围绕生态种植与在地米香故事，统筹设计产品宣传图、产品手册与有机米粉干礼盒包装视觉，兼顾环保材质与礼赠质感。',
    deliverables: '1. 有机米粉干礼盒主视觉及刀版展开设计源文件；\n2. 产品宣传折页/手册（电子版与可印刷版）；\n3. 礼盒装与日常装 3D 包装效果图及材质工艺建议。',
    providedResources: '提供一亩耘心品牌 Logo 规范、有机米粉干实物寄样、基地田间高清摄影素材及印厂尺寸参数。',
    workMode: 'remote',
    tags: ['品牌与设计', '产品包装', '生态农产品'],
    rewardAmount: 240,
    status: 'open',
    daysFromNow: 21,
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: 'AI文案脚本（编剧）：短视频口播与分镜头生成 Agent',
    background:
      '【所属共创线】② AI内容生产\n【真实需求】目前短视频脚本产出慢、质量不稳定，高度依赖个人网感与临场发挥。\n【可探索方向】结合一亩耘心课程、田间故事与产品调性，搭建内容生成 Agent，自动产出有网感的短视频口播文案与分镜头脚本，并支持快速改写不同平台风格。',
    deliverables: '1. 可直接复用的 AI 脚本生成 Agent（含系统提示词与人设语料库）；\n2. 覆盖课程招生、田间日常、产品种草三类场景的脚本模板库（不少于 15 套）；\n3. 3 条实际跑通的示例完整分镜头脚本。',
    providedResources: '提供过往高互动视频文案样例、叶叔人物访谈逐字稿、目标客群画像与测试反馈支持。',
    workMode: 'remote',
    tags: ['AI内容生产', 'AI Agent', '短视频脚本'],
    rewardAmount: 220,
    status: 'open',
    daysFromNow: 18,
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: '课程切片视频：每日课程精彩片段剪辑与栏目化规范',
    background:
      '【所属共创线】③ 视频制作\n【真实需求】每天课程现场都有大量干货金句与学员互动高光，但缺少系统剪辑和传播，优质内容被大量浪费。\n【可探索方向】对课程现场录像进行高频切片，建立固定的片头片尾、字幕样式与金句提炼方法，形成可持续更新的短视频栏目。',
    deliverables: '1. 首批 6 条 45–90 秒课程精华切片成片（适配视频号/抖音竖屏）；\n2. 统一的剪映/PR 字幕与包装工程模板；\n3. 一页纸《课程每日切片筛选与剪辑规范》。',
    providedResources: '提供近期两期新农人培训课程原始高清机位素材、讲师讲义大纲；如来基地现场跟拍可提供食宿支持。',
    workMode: 'hybrid',
    tags: ['视频制作', '短视频剪辑', '课程传播'],
    rewardAmount: 180,
    status: 'open',
    daysFromNow: 16,
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: '专属工作流SOP：从选题到发布的全流程 AI 协同标准',
    background:
      '【所属共创线】④ 内容系统与品牌资产\n【真实需求】从选题、写脚本、拍摄、剪辑到多平台发布的流程较为混乱，AI Agent 介入节点不清晰、执行无序。\n【可探索方向】梳理一亩耘心内容生产的完整业务链路，明确每个环节的人机分工、输入输出模板与质检卡点，让 AI Agent 按标准 SOP 稳定协同。',
    deliverables: '1. 端到端《一亩耘心内容生产全流程 SOP 手册》与流程图；\n2. 选题→脚本→初剪→包装→发布的 AI Agent 协同接力配置清单；\n3. 协同看板模板（支持飞书/Notion/共壤智脑直接落地）。',
    providedResources: '开放团队现有内容运营排期表、各平台账号后台数据权限及团队成员访谈时间。',
    workMode: 'remote',
    tags: ['内容系统', 'AI工作流', 'SOP'],
    rewardAmount: 260,
    status: 'open',
    daysFromNow: 24,
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: '问卷星数据同步整理：课程报名数据自动化归档后台',
    background:
      '【所属共创线】⑤ 课程业务数字化（业务链路 Step 1）\n【真实需求】每期新农人培训通过问卷星收集报名信息，目前全靠人工逐条复制粘贴整理，效率低且极易错漏。\n【可探索方向】打通问卷星报名提交 Webhook/导出数据，自动清洗格式化并统一展示学员基础信息，形成可检索、可导出的完整报名名单，为后续历史学员过滤与宿舍匹配打好底座。',
    deliverables: '1. 问卷星报名数据自动同步服务与轻量管理后台 Demo；\n2. 标准化的学员报名字段模型与异常处理提示；\n3. 部署运行文档与后续接入历史学员过滤的接口说明。',
    providedResources: '提供脱敏后的往期问卷星真实报名表样本、字段字典及招生负责人的日常操作录屏。',
    workMode: 'remote',
    tags: ['课程业务数字化', '招生数字化', '自动化'],
    rewardAmount: 280,
    status: 'open',
    daysFromNow: 25,
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: 'AI选题策划（编剧）：爆款标题与农创热点捕捉 Agent',
    background:
      '【所属共创线】② AI内容生产\n【真实需求】短视频选题长期靠人工凭经验判断，无法持续捕捉生态农业、新农人创业与健康饮食领域的热点趋势。\n【可探索方向】搭建自动抓取热点、分析行业趋势、追踪对标账号的选题策划 Agent，持续生成符合一亩耘心品牌调性的选题库与高点击率标题。',
    deliverables: '1. AI 选题策划 Agent 工作流与可复用 Prompt 套件；\n2. 含 30 个贴合品牌调性的首批实战选题库与标题备选表；\n3. 每日/每周热点监控与对标账号分析操作指南。',
    providedResources: '提供 10 个核心对标新农人账号清单、品牌内容红线说明及历史爆款视频数据。',
    workMode: 'remote',
    tags: ['AI内容生产', 'AI选题', '编剧Agent'],
    rewardAmount: 200,
    status: 'submitted',
    daysFromNow: 10,
    claimerKey: 'creator',
    proofText:
      '已完成「一亩耘心 AI 选题策划 Agent」搭建与实测交付：\n1. 配置了生态农业/新农人/有机饮食三大热点监测源与 10 个对标账号拆解模板；\n2. 跑通了「热点输入 → 一亩耘心调性校验 → 3 组差异化爆款标题 + 开头 3 秒钩子」自动化工作流；\n3. 输出了首批 32 条可直接开拍的春季招生与有机米粉干种草选题表，附操作说明文档，请叶叔团队查收验收。',
    proofLink: 'https://docs.gongrang.local/yimuyunxin/ai-topic-agent-v1',
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: '品牌资产沉淀：品牌视觉与 IP 记忆库建设',
    background:
      '【所属共创线】④ 内容系统与品牌资产\n【真实需求】品牌视觉规范、设计素材、叶叔人物 IP 语录与产品卖点散落在各个聊天记录和网盘中，导致 AI 辅助创作时风格飘忽不统一。\n【可探索方向】利用平台“记忆库”能力结构化沉淀品牌视觉规范、高频设计素材、人物 IP 形象与表达语气，让后续 AI 创作能够自动调用并保持风格高度一致。',
    deliverables: '1. 结构化的《一亩耘心品牌记忆库》知识文档与素材索引目录；\n2. 可直接挂载至 AI 协作工具的品牌风格约束指令集；\n3. 3 组挂载记忆库前后的 AI 图文/文案风格对比验证样例。',
    providedResources: '提供历史设计源文件目录、品牌故事文档、创始人采访记录及现有视觉物料。',
    workMode: 'remote',
    tags: ['品牌资产', '记忆库', 'AI风格统一'],
    rewardAmount: 240,
    status: 'submitted',
    daysFromNow: 12,
    claimerKey: 'linqing',
    proofText:
      '已完成品牌资产盘点与结构化记忆库入库：\n1. 整理归档了品牌色板、字体规范、米粉干核心卖点卡、叶叔口癖与故事库共 6 大模块；\n2. 编写了可直接嵌入共壤智脑与常用大模型的 Brand Memory 规则包；\n3. 实测对比显示，挂载记忆库后生成的海报文案与公众号推文风格一致性显著提升，详情见交付包链接。',
    proofLink: 'https://docs.gongrang.local/yimuyunxin/brand-memory-kit-v1',
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: 'AI后期包装（包装师）：封面一键生成与花字音效工作流',
    background:
      '【所属共创线】② AI内容生产\n【真实需求】短视频后期包装高度依赖专业剪辑师手工做封面、加花字、贴纸和音效，单条制作周期长、人力成本高。\n【可探索方向】探索结合 AI 生图/排版与剪辑自动化工具，实现一键生成高辨识度封面与标题，并自动套用统一的视觉包装（花字、贴纸、节奏音效）。',
    deliverables: '1. 一亩耘心短视频封面模板库（至少 8 套可一键替换文案的模板）；\n2. AI 辅助封面与后期包装自动化工作流及操作演示视频；\n3. 2 条使用该工作流完成包装的对比样片。',
    providedResources: '提供品牌字体授权、乡野贴纸与插画元素包、过往高点击率封面截图参考。',
    workMode: 'remote',
    tags: ['AI内容生产', '视频包装', '封面模板'],
    rewardAmount: 190,
    status: 'claimed',
    daysFromNow: 14,
    claimerKey: 'zhoumo',
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: '课程宣传物料设计：新农人培训海报与招生长图体系',
    background:
      '【所属共创线】① 品牌与设计\n【真实需求】新农人培训课程每期招生都需要系统化宣传物料，目前各期海报风格零散，缺少统一的视觉表达与信息层级。\n【可探索方向】统一规划课程主海报、朋友圈招生长图与课程表大纲的视觉系统，做到既保留乡野自然气息，又让报名者一眼看懂课程价值与日程。',
    deliverables: '1. 新农人培训主视觉海报（竖版/横版）及可复用源文件；\n2. 招生长图一套（含课程亮点、导师介绍、往期反馈与报名引导）；\n3. 标准化课程表大纲模板。',
    providedResources: '提供课程大纲文字稿、基地环境与往期学员实拍图库、报名二维码及品牌色规范。',
    workMode: 'remote',
    tags: ['品牌与设计', '课程海报', '招生长图'],
    rewardAmount: 220,
    status: 'completed',
    daysFromNow: -3,
    claimerKey: 'creator',
    proofText:
      '已交付春季新农人培训全套招生视觉物料（含 Figma 可编辑源文件与高清印刷/社媒导出包）：主视觉海报 2 版、长图 1 套、5 天课程表大纲模板 1 套，已按叶叔团队意见微调完字体字号与二维码留白。',
    proofLink: 'https://docs.gongrang.local/yimuyunxin/course-poster-kit-final',
    reviewNote: '视觉干净有在地温度，信息层次很清晰，直接就能用于下一期课程招生，验收通过！',
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: '产品种草视频：有机米粉干与叶叔厨房美食故事系列',
    background:
      '【所属共创线】③ 视频制作\n【真实需求】生态有机米粉干与「叶叔厨房」具有极强的乡土烟火气，但目前线上缺少真实动人的种草短视频内容。\n【可探索方向】围绕有机米粉干的制作工艺、农田溯源以及叶叔厨房的一道家常料理，策划并拍摄 3 条有食欲、有人物温度的种草短视频。',
    deliverables: '1. 3 条 60 秒左右产品种草成片（含字幕、配乐与封面图）；\n2. 对应小红书/视频号发布文案与话题标签建议；\n3. 原始空镜与美食特写素材归档包。',
    providedResources: '提供基地厨房拍摄场地、食材原料、叶叔出镜档期及在地免费食宿接待。',
    workMode: 'hybrid',
    tags: ['视频制作', '产品种草', '叶叔厨房'],
    rewardAmount: 200,
    status: 'pending_review',
    daysFromNow: 28,
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: '宿舍房间智能匹配：录取学员与大院床位自动分配系统',
    background:
      '【所属共创线】⑤ 课程业务数字化（业务链路 Step 4）\n【真实需求】每期录取学员入住基地大院时，房间分配全靠人工核对性别、年龄、同行需求与空余床位，费时且容易排重或出错。\n【可探索方向】衔接报名录取名单与大院空余房态表，实现一键智能匹配分配宿舍房间（兼顾同性/结伴/特殊需求规则），同时支持管理员在可视化界面人工拖拽微调并导出入住表。',
    deliverables: '1. 宿舍房间智能匹配原型/可用 Web 工具；\n2. 房态管理、自动分房规则配置与人工调整界面；\n3. 一键导出前台签到与房间分配 Excel 表功能。',
    providedResources: '提供一亩耘心基地大院真实房型床位清单、往期分房规则与招生老师试用反馈。',
    workMode: 'remote',
    tags: ['课程业务数字化', '宿舍管理', '智能匹配'],
    rewardAmount: 320,
    status: 'pending_review',
    daysFromNow: 30,
  },
  {
    enterpriseKey: 'yimuyunxin',
    title: '历史学员自动标记过滤：老学员识别与新学员筛选池',
    background:
      '【所属共创线】⑤ 课程业务数字化（业务链路 Step 2）\n【真实需求】往期报名记录分散，招生筛选时无法自动识别曾来过基地学习的往期学员，经常出现重复通知老学员的情况。\n【可探索方向】基于手机号/姓名/微信号建立历史学员底库，系统自动比对并打上“历史学员”标签；开启新一期招生筛选时默认过滤老学员进入纯净新学员池，同时保留人工取消过滤与特批二次录取入口。',
    deliverables: '1. 历史学员自动识别打标与新学员筛选池模块原型；\n2. 支持手动查看全部名单、取消过滤、二次录取与结果导出的管理面板；\n3. 数据匹配准确率测试报告。',
    providedResources: '提供脱敏后的往期学员结业总表与报名测试数据集，对接教务老师确认业务边界。',
    workMode: 'remote',
    tags: ['课程业务数字化', '招生数字化', '学员筛选'],
    rewardAmount: 260,
    status: 'draft',
    daysFromNow: 35,
  },

  /* ==================== 绿手指有机农场（8 条） ==================== */
  {
    enterpriseKey: 'greenfinger',
    title: 'AI客服实验室：份额会员高频咨询知识库与原型',
    background:
      '【参与方式】01 数字 · 用技术解决问题\n【核心任务】研究绿手指份额会员与潜在客户的高频微信咨询（配送周期、蔬菜品类、请假顺延、退换货等），探索 AI 能否承担 70% 以上重复客服答疑工作。\n【备注】可持续优化，贴近农场真实微信群与客服对话语境。',
    deliverables: '1. 结构化的农场高频客户咨询 FAQ 知识库（不少于 50 组真实问答）；\n2. 可实际对话测试的 AI 客服原型；\n3. 常见边界问题转人工策略与迭代建议。',
    providedResources: '提供农场脱敏后的真实历史客服问答记录、份额会员规则说明及农场负责人线上答疑。',
    workMode: 'remote',
    tags: ['数字工具', 'AI客服', '知识库'],
    rewardAmount: 240,
    status: 'open',
    daysFromNow: 20,
  },
  {
    enterpriseKey: 'greenfinger',
    title: '一张愿意贴在冰箱上的海报：份额会员规则视觉化',
    background:
      '【参与方式】02 品牌 · 用设计传递价值\n【核心任务】将绿手指份额会员规则、当季蔬果节奏与生态品牌理念转化为一张美观、有收藏价值的艺术海报，让会员收到蔬菜箱后真心愿意贴在自家冰箱上。\n【面向受众】绿手指有机农场份额会员家庭。',
    deliverables: '1. 艺术插画/信息图风格的份额会员规则海报（含印刷出血源文件）；\n2. 冰箱贴/磁吸小卡延展版本；\n3. 社媒分享适配图。',
    providedResources: '提供份额会员权益细则、农场四季作物年历表、过往插画风格参考与实物打样支持。',
    workMode: 'remote',
    tags: ['品牌视觉', '艺术海报', '份额会员'],
    rewardAmount: 180,
    status: 'open',
    daysFromNow: 18,
  },
  {
    enterpriseKey: 'greenfinger',
    title: '重新发明一次农场旅行：华南园区完整游客旅程设计',
    background:
      '【参与方式】04 空间 · 用体验创造记忆\n【核心任务】从初次来访游客与亲子家庭视角出发，重新设计“进入农场—认识农场—体验农场—带农场回家”的完整游览旅程，让参观不再是走马观花。\n【落地地点】绿手指华南园区，可与导览地图课题联动。',
    deliverables: '1. 华南园区完整 Tour 动线规划与节点清单；\n2. 分时段体验流程与互动小游戏设计；\n3. 一份有故事感的现场导游词手册。',
    providedResources: '提供华南园区实景考察接待、农场主带队踩点、现有点位平面图与免费农场餐体验。',
    workMode: 'onsite',
    tags: ['空间体验', '农场旅行', 'Tour设计'],
    rewardAmount: 260,
    status: 'open',
    daysFromNow: 22,
  },
  {
    enterpriseKey: 'greenfinger',
    title: '给农场画一张“看得懂”的地图：导览地图与空间导视',
    background:
      '【参与方式】02 品牌 · 用设计传递价值\n【核心任务】围绕农场 Tour 路线建立清晰、友好的手绘/插画导览视觉系统，让第一次走进农场的游客随时知道“我在哪里、往哪里走、这里有什么好玩好吃的”。\n【备注】可与“重新发明一次农场旅行”项目联动产出。',
    deliverables: '1. 农场手绘风全区导览地图（印刷大展板版 + 游客折页版）；\n2. 关键分叉路口与功能区标识标牌视觉方案；\n3. 可延展的矢量图标元件库。',
    providedResources: '提供园区航拍图、建筑与大棚点位标注资料、现场实地测绘对接与展示落地制作预算。',
    workMode: 'hybrid',
    tags: ['视觉设计', '导览地图', '空间导视'],
    rewardAmount: 220,
    status: 'open',
    daysFromNow: 24,
  },
  {
    enterpriseKey: 'greenfinger',
    title: '绿豆小院自然发现计划：植物与溪石自然图鉴共创',
    background:
      '【参与方式】05 自然 · 用观察发现美好\n【核心任务】在绿豆小院与周边溪边收集、观察并认识本地石头、野草、乡土植物与昆虫，用自然笔记、手绘和故事把小院里的微生态记录下来，打造一个能持续生长的公共植物角。\n【备注】开放式共创，适合热爱自然观察与手作的个人或小组。',
    deliverables: '1. 绿豆小院小型实体植物角布置；\n2. 《绿豆小院植物与石头自然图鉴》（含手绘/摄影与趣味故事卡）；\n3. 一场小院现场自然发现微展览或分享说明牌。',
    providedResources: '开放绿豆小院空间与展陈物料，提供植物科普书籍参考与农场在地生活支持。',
    workMode: 'onsite',
    tags: ['自然艺术', '植物图鉴', '开放共创'],
    rewardAmount: 150,
    status: 'open',
    daysFromNow: 26,
  },
  {
    enterpriseKey: 'greenfinger',
    title: '有肌农人邹子龙：农场特色人物 IP 形象与应用延展',
    background:
      '【参与方式】02 品牌 · 用设计传递价值\n【核心任务】以农场核心人物邹子龙为原型，提炼“热爱土地、阳光健硕、幽默真实”的新农人特质，打造具有绿手指独特辨识度的人物 IP，支持后续长期延展至包装、表情包与线下店招。',
    deliverables: '1. 「有肌农人邹子龙」IP 主形象三视图与色彩规范；\n2. 12 枚日常微信表情包延展；\n3. 海报、蔬菜箱贴纸与线下店招应用效果示意。',
    providedResources: '提供邹子龙本人多角度生活/劳作照片与访谈素材，本人全力配合共创反馈。',
    workMode: 'remote',
    tags: ['IP设计', '新农人', '表情包'],
    rewardAmount: 240,
    status: 'claimed',
    daysFromNow: 15,
    claimerKey: 'linqing',
  },
  {
    enterpriseKey: 'greenfinger',
    title: '绿手指是谁？：年轻故事化农场品牌介绍短视频',
    background:
      '【参与方式】03 内容 · 用故事连接人心\n【核心任务】跳出传统农业宣传片套路，用年轻、真诚、有节奏的故事化表达，在 2 分钟内让完全陌生的新朋友快速理解“绿手指是谁、为什么种有机菜、这里有什么有趣的人”。\n【备注】农场重点对外传播项目。',
    deliverables: '1. 90–120 秒横屏/竖屏双版本农场品牌介绍短视频成片；\n2. 策划脚本、分镜表与字幕文本；\n3. 3 条 15 秒朋友圈预热切片。',
    providedResources: '提供农场实拍素材库、田间拍摄配合及农场成员出镜访谈。',
    workMode: 'hybrid',
    tags: ['内容传播', '品牌短视频', '故事化'],
    rewardAmount: 200,
    status: 'completed',
    daysFromNow: -5,
    claimerKey: 'zhoumo',
    proofText:
      '已交付 108 秒《绿手指是谁？》横竖双版成片与 3 条预热切片。以“清晨 5 点半摘下第一篮带露水的菜”切入，串联农人劳作、份额会员拆箱与新农人共创现场，成片已上线农场视频号测试反响热烈。',
    proofLink: 'https://docs.gongrang.local/greenfinger/who-is-greenfinger-vfinal',
    reviewNote: '节奏轻快、真诚不端着，完全是我们想要的年轻化表达，感谢周默！',
  },
  {
    enterpriseKey: 'greenfinger',
    title: '小程序数据统计：新农人培训报名与学习转化看板',
    background:
      '【参与方式】01 数字 · 用技术解决问题\n【核心任务】目前新农人培训后台数据全靠人工手工导出核对，效率低且容易统计出错；希望开发轻量数据统计小程序/看板原型，自动汇总每期报名人数、学习进度、完课率与转化数据。',
    deliverables: '1. 新农人培训数据看板小程序/H5 可交互原型；\n2. 报名、学习进度、结业转化核心指标模型与导入模板；\n3. 运营周报一键导出功能说明。',
    providedResources: '提供脱敏后的培训后台导出表格样例、统计口径清单及培训运营负责人对接。',
    workMode: 'remote',
    tags: ['培训数据', '小程序', '数据看板'],
    rewardAmount: 300,
    status: 'pending_review',
    daysFromNow: 28,
  },

  /* ==================== 九华片区强村公司 × 绘乡计划（10 条，覆盖 9 条共创线） ==================== */
  {
    enterpriseKey: 'jiuhua',
    title: '九华片区青年生活地图：住宿、闲置空间与服务图层重构',
    background:
      '【所属共创线】① 九华数字生活\n【真实需求】目前已有九华片区地图雏形，但住宿、闲置农房空间、咖啡餐饮与青年公共服务等信息不够直观、美观。\n【可探索方向】重新梳理地图信息架构与视觉表达，增加住宿、闲置空间、青年服务、共创据点等可切换图层，服务刚到九华的青年快速融入。',
    deliverables: '1. 一套更直观、有在地美感的九华片区青年生活地图视觉方案；\n2. 分图层信息架构与 POI 图标规范；\n3. 可对接在线地图页面的标注清单与交互说明。',
    providedResources: '提供九华现有地图底图、已调研村落资源清单、闲置空间台账与在地踩点交通协助。',
    workMode: 'hybrid',
    tags: ['九华数字生活', '地图视觉', '空间图层'],
    rewardAmount: 260,
    status: 'open',
    daysFromNow: 20,
  },
  {
    enterpriseKey: 'jiuhua',
    title: '绘乡计划内容矩阵：多平台账号定位与选题更新机制',
    background:
      '【所属共创线】② 内容与品牌\n【真实需求】目前已有绘乡计划、绘乡青年等视频号、B站、抖音及个人 IP 账号，但各自零散发布、缺少系统化的定位分工与稳定更新节奏。\n【可探索方向】系统梳理不同账号的角色定位、核心内容栏目、常态化选题机制与每周更新排期，并产出示范样片/图文样稿。',
    deliverables: '1. 《绘乡计划新媒体矩阵策略与栏目体系》方案；\n2. 面向未来 1 个月的选题排期表与标准化内容脚手架；\n3. 2 条不同账号定位的示范内容样片或图文样稿。',
    providedResources: '提供现有各平台账号数据复盘、历史活动素材库及绘乡计划运营团队深度访谈。',
    workMode: 'remote',
    tags: ['内容与品牌', '新媒体矩阵', '选题机制'],
    rewardAmount: 220,
    status: 'open',
    daysFromNow: 19,
  },
  {
    enterpriseKey: 'jiuhua',
    title: '九华村民技能资源库：本地技能档案与零工撮合机制',
    background:
      '【所属共创线】③ 人才与就业\n【真实需求】九华各村村民拥有木工、厨艺、农技、家政、民宿保洁、传统手艺等丰富技能，但资源分散、缺少有效信息对接。\n【可探索方向】设计轻量易采集的村民技能档案模型，串联零工市场与片区企业/民宿用工需求，让“村里有人、有技能”真正变成可匹配的在地资源。',
    deliverables: '1. 九华村民技能分类字典与档案采集表单设计；\n2. 村民技能数据库模板与岗位匹配机制方案；\n3. 首批试点村落（如沐一村/近山村）采集落地指引。',
    providedResources: '强村公司协助对接村委网格员与本地企业用工需求清单，提供调研走访支持。',
    workMode: 'hybrid',
    tags: ['人才与就业', '村民技能库', '用工撮合'],
    rewardAmount: 280,
    status: 'open',
    daysFromNow: 25,
  },
  {
    enterpriseKey: 'jiuhua',
    title: '九华本地伴手礼计划：在地农产与文化礼盒产品方案',
    background:
      '【所属共创线】④ 文旅与产品\n【真实需求】政府考察、研学团与周末游客来到九华后，常常想带一份能代表九华风土的礼物回去，但目前缺少有辨识度的在地伴手礼产品。\n【可探索方向】从九华农产品、立春文化、山水意象与在地手作材料中挖掘开发机会，形成可落地的伴手礼组合与包装视觉方案。',
    deliverables: '1. 2–3 套不同价位段的九华本地伴手礼产品组合与成本测算；\n2. 主推礼盒包装视觉概念图与伴手礼故事折页；\n3. 供应链对接与首批打样建议。',
    providedResources: '提供九华片区特产与农产品名录、立春文化资料、在地合作农户及考察接待需求反馈。',
    workMode: 'hybrid',
    tags: ['文旅与产品', '在地伴手礼', '文创包装'],
    rewardAmount: 240,
    status: 'open',
    daysFromNow: 22,
  },
  {
    enterpriseKey: 'jiuhua',
    title: '九华非遗资料库：立春祭与民俗文化田野数字档案',
    background:
      '【所属共创线】⑤ 文化与非遗\n【真实需求】九华拥有国家级非遗“九华立春祭”以及丰富的古村落与民俗文化遗址，但现有文字、口述史、老照片散落在不同部门与村民手中。\n【可探索方向】通过田野调查、传承人访谈、文献梳理与视觉化转译，建立结构化可检索的非遗数字档案与文化点位地图。',
    deliverables: '1. 结构化的《九华非遗数字档案》资料包（含传承人访谈、节俗流程与影像索引）；\n2. 1 张可视化九华非遗文化点位地图；\n3. 面向年轻人的非遗趣味导读卡片 8 张。',
    providedResources: '强村公司与乡文化站协助联系立春祭传承人、开放乡史文献并提供在地住宿补贴。',
    workMode: 'onsite',
    tags: ['文化与非遗', '立春祭', '数字档案'],
    rewardAmount: 260,
    status: 'open',
    daysFromNow: 27,
  },
  {
    enterpriseKey: 'jiuhua',
    title: '九华资源撮合系统：人—企业—空间—活动智能匹配原型',
    background:
      '【所属共创线】⑥ 数据与共生网络（大项目核心模块）\n【真实需求】九华积累了大量企业、民宿、闲置空间、活动与青年人才，但每次办活动或推进项目都靠人肉翻群找资源，缺少快速撮合机制。\n【可探索方向】设计覆盖“人、企业、空间、项目、活动”的统一资源标签体系、检索界面与智能推荐匹配原型，让九华过去积累的资源可被随时调用。',
    deliverables: '1. 九华多维资源标签体系与数据模型（人/企业/空间/项目/经验）；\n2. 可交互的的资源检索与智能匹配系统原型；\n3. 3 个典型真实撮合场景的演练 Demo。',
    providedResources: '提供九华现有企业清单、空间台账、青年共创档案样本及强村公司数字化对接窗口。',
    workMode: 'remote',
    tags: ['数据与共生网络', '资源撮合', '数字平台'],
    rewardAmount: 360,
    status: 'open',
    daysFromNow: 30,
  },
  {
    enterpriseKey: 'jiuhua',
    title: '九华共创积分系统：青年参与贡献记录与权益兑换设计',
    background:
      '【所属共创线】⑨ 青年参与与共创积分\n【真实需求】志愿者、共创青年与在地伙伴参加活动、做复盘、完成空间维护或项目共创后，目前缺少统一透明的贡献记录与激励回馈机制。\n【可探索方向】设计“参与 → 贡献 → 记录 → 积分（稻米）→ 在地权益兑换”的完整机制与系统原型，可与共壤现有稻米积分体系直接衔接。',
    deliverables: '1. 《九华共创积分规则白皮书》（含贡献行为分值、防刷机制与在地权益目录）；\n2. 贡献记录与积分兑换流程原型；\n3. 与强村公司/民宿/咖啡馆权益联动的试点落地方案。',
    providedResources: '提供共壤现有稻米钱包接口说明、九华在地商户权益资源清单及社区青年调研问卷支持。',
    workMode: 'remote',
    tags: ['共创积分', '社区机制', '稻米权益'],
    rewardAmount: 300,
    status: 'open',
    daysFromNow: 26,
  },
  {
    enterpriseKey: 'jiuhua',
    title: '九华民宿共生计划：在地老民宿经营诊断与获客优化',
    background:
      '【所属共创线】④ 文旅与产品\n【真实需求】九华片区已有较丰富的民宿资源，但部分老民宿在产品体验、线上内容获客与淡季运营上遇到瓶颈，急需青年视角帮扶升级。\n【可探索方向】实地走访 3–5 家典型老民宿，诊断经营、产品、内容与获客痛点，输出可落地的单店优化方案与片区民宿联动运营模型。',
    deliverables: '1. 3 家试点民宿的深度走访记录与单店优化诊断报告；\n2. 一套可复用的《九华民宿共生运营与内容获客工具包》；\n3. 面向民宿主理人的现场共创工作坊复盘纪要。',
    providedResources: '强村公司协调试点民宿免费试住与主理人深度访谈，提供片区文旅数据参考。',
    workMode: 'onsite',
    tags: ['文旅与产品', '民宿运营', '共生计划'],
    rewardAmount: 260,
    status: 'claimed',
    daysFromNow: 14,
    claimerKey: 'creator',
  },
  {
    enterpriseKey: 'jiuhua',
    title: '乡创人格测试系统：可持续在线测评与个人档案匹配',
    background:
      '【所属共创线】① 九华数字生活\n【真实需求】现有乡创人格测试仅靠线下临时扫码体验，缺少可持续沉淀的线上系统与后续资源联动。\n【可探索方向】打造“在线测评 → 生成专属乡创人格档案 → 匹配九华活动、共创需求与同类社群伙伴”的完整线上体验。',
    deliverables: '1. 在线乡创人格测试 Web/小程序端完整交互实现；\n2. 16 型乡创人格结果海报页与在地角色匹配建议；\n3. 后台测评统计看板。',
    providedResources: '提供乡创人格题库原型、九华在地标签体系及早期测试用户种子群反馈。',
    workMode: 'remote',
    tags: ['九华数字生活', '人格测试', '数字产品'],
    rewardAmount: 320,
    status: 'completed',
    daysFromNow: -4,
    claimerKey: 'linqing',
    proofText:
      '已完成乡创人格测试（CCTI）全流程线上化开发与视觉打磨：支持快速答题、生成高颜值可分享人格卡片，并已对接后台人才看板统计不同乡创人格的分布与匹配建议。',
    proofLink: 'https://docs.gongrang.local/jiuhua/ccti-personality-system',
    reviewNote: '已顺利接入共壤社区 CCTI 测评与运营后台人才看板，体验非常流畅，验收通过！',
  },
  {
    enterpriseKey: 'jiuhua',
    title: '一个乡村工作者的第一视角：真实乡村工作纪实 Vlog 样片',
    background:
      '【所属共创线】⑦ 个人IP与内容生产\n【真实需求】乡村一线团队日常有大量招商洽谈、政府会议、项目推进、接待与村民沟通等真实工作，但外界对乡村工作只有抽象想象，很难看到具体发生着什么。\n【可探索方向】以个人第一视角记录“我今天在九华乡村做什么”，加入对乡村工作的深度思考，打破传统宣传片套路，打造有温度、有洞察的纪实个人 IP 栏目。',
    deliverables: '1. 「我的九华」第一视角视频号账号定位与 3 大固定栏目规划；\n2. 2 条 3 分钟以内高质感真实工作纪实 Vlog 样片；\n3. 后续轻量化跟拍与日更剪辑执行手册。',
    providedResources: '全面开放日常招商、乡村会议、村落走访与村民沟通跟拍权限，提供在地食宿支持。',
    workMode: 'onsite',
    tags: ['个人IP', '乡村纪实', '视频号'],
    rewardAmount: 200,
    status: 'pending_review',
    daysFromNow: 24,
  },

  /* ==================== OPC 体验营（6 条） ==================== */
  {
    enterpriseKey: 'opc',
    title: '记录一次OPC体验营：开营与结营全景深度推文',
    background:
      '【真实需求】我们希望有人真正深度记录下这次 OPC 体验营，而不是活动结束后只剩下朋友圈里零散的几张合影。\n【可以做什么】全程跟进开营破冰、核心课程、精彩分享、小组共创现场、青年真实对话与结营展示，提炼有感染力的故事线。',
    deliverables: '1. 《OPC 体验营开营纪实》公众号推文图文（含排版）；\n2. 《1.7 天，我们在乡村发生了什么》深度活动回顾推文；\n3. 精选金句与现场图文配图包。',
    providedResources: '免营费全程深度参与体验营，共享现场摄影师实时照片流与嘉宾分享逐字稿。',
    workMode: 'onsite',
    tags: ['公众号内容', '活动记录', 'OPC体验营'],
    rewardAmount: 140,
    status: 'open',
    daysFromNow: 12,
  },
  {
    enterpriseKey: 'opc',
    title: '寻找这群有意思的年轻人：营员深度人物采访与群像故事',
    background:
      '【真实需求】我们想知道：这群年轻人为什么来到乡村？他们原本在做什么？带着什么困惑或期待而来？1.7 天后又发生了怎样的变化？\n【可以做什么】挑选 5–8 位有代表性的营员进行轻访谈，记录他们的入营起点、乡村想法、共创波折与最终收获，写出鲜活的青年群像。',
    deliverables: '1. 5–8 位营员人物访谈实录与精选问答卡片；\n2. 2 篇深度青年人物故事长文（适配公众号/小红书）；\n3. 人物金句海报配文素材。',
    providedResources: '提供营员报名背景简介、安静访谈角场地与录音转文字工具账号。',
    workMode: 'onsite',
    tags: ['人物采访', '青年群像', '内容共创'],
    rewardAmount: 160,
    status: 'open',
    daysFromNow: 14,
  },
  {
    enterpriseKey: 'opc',
    title: '1.7天影像记录计划：现场纪实照片与横屏视频素材库',
    background:
      '【真实需求】体验营期间需要持续留下真实、自然、不摆拍的现场影像，为后期多条视频剪辑、推文配图与长期品牌传播提供高质量素材底座。\n【轻量推荐】特别适合有摄影/摄像能力、希望用镜头捕捉乡村共创瞬间的小伙伴。',
    deliverables: '1. 每日精修纪实照片包（每天不少于 30 张，含开营/课程/讨论/共创/结营）；\n2. 分类整理好的横屏高清视频空镜与人物特写素材库；\n3. 重点高光瞬间精选文件夹。',
    providedResources: '提供活动全流程专属拍摄动线许可、移动硬盘/云盘高速归档空间及营地食宿。',
    workMode: 'onsite',
    tags: ['摄影视频', '影像素材库', '现场记录'],
    rewardAmount: 200,
    status: 'open',
    daysFromNow: 10,
  },
  {
    enterpriseKey: 'opc',
    title: '结营直播：让更多人看见OPC青年共创成果',
    background:
      '【真实需求】结营分享是各共创小组集中亮出 1.7 天成果的高光时刻，也是让外部关注乡村的青年直观了解 OPC 体验营的最佳窗口。\n【可以做什么】提前提炼各组直播看点、设计直播预告海报与预约传播话术，负责结营现场推流导播、评论区互动与直播切片留存。',
    deliverables: '1. 直播看点清单、预告海报与社群预约传播文案；\n2. 结营路演全程稳定直播执行与现场互动记录；\n3. 直播回放整理与 3 段高光问答切片。',
    providedResources: '提供结营场地灯光网络、三脚架与收音麦设备、官方视频号直播管理员权限。',
    workMode: 'onsite',
    tags: ['直播传播', '结营路演', '视频号直播'],
    rewardAmount: 180,
    status: 'open',
    daysFromNow: 11,
  },
  {
    enterpriseKey: 'opc',
    title: '把1.7天剪成三个故事：开营、现场与结营系列短视频',
    background:
      '【真实需求】我们希望让没有来到九华现场的人，也能通过 3 条节奏明快的短视频身临其境感受到这次 OPC 体验营的热度与创造力。\n【可以做什么】从现场素材库中提炼情感线索，分别剪辑 ①开营破冰 ②共创采访与精彩瞬间 ③结营回顾三条成片。',
    deliverables: '1. 3 条 60–90 秒 OPC 体验营主题短视频成片；\n2. 适配小红书、视频号与朋友圈的封面图及配文；\n3. 可复用的剪辑工程与背景音乐清单。',
    providedResources: '直接调用「1.7天影像记录计划」实时回传素材库与人物采访音频素材。',
    workMode: 'hybrid',
    tags: ['短视频', '活动剪辑', '故事传播'],
    rewardAmount: 220,
    status: 'claimed',
    daysFromNow: 13,
    claimerKey: 'zhoumo',
  },
  {
    enterpriseKey: 'opc',
    title: '每天学到了什么？：课程录音整理与思维导图沉淀',
    background:
      '【真实需求】体验营期间导师课程、在地分享与圆桌讨论干货密度极高，活动一结束大家很容易只记得热闹、忘掉具体方法论。\n【轻量推荐】将每日录音转文字、提炼核心方法论与案例要点，整理成结构化笔记与一图看懂的思维导图，留给全体营员持续复用。',
    deliverables: '1. 每日课程与嘉宾分享结构化学习笔记（Markdown/飞书文档）；\n2. 3 张高颜值核心方法论思维导图；\n3. 10 条可直接转发社群的精华干货金句卡片。',
    providedResources: '提供全部课程高清录音文件、嘉宾 PPT 讲义及 AI 语音转写工具支持。',
    workMode: 'onsite',
    tags: ['知识整理', '思维导图', '学习沉淀'],
    rewardAmount: 120,
    status: 'completed',
    daysFromNow: -2,
    claimerKey: 'creator',
    proofText:
      '已整理完成 OPC 体验营全部 4 场主题分享的结构化笔记、3 张全景思维导图及 12 张干货金句卡片，所有文档已同步归档至 OPC 活动知识库供全体营员随时检索复用。',
    proofLink: 'https://docs.gongrang.local/opc/daily-learning-mindmaps',
    reviewNote: '逻辑提炼非常精准，思维导图一眼就能看懂整场精华，营员群里转发率超高，验收通过！',
  },
];

async function upsertMongoUser(
  usersCol: mongoose.mongo.Collection,
  spec: SeedUserSpec,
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
      role: spec.role,
      verified: true,
      banned: false,
      updatedAt: new Date(),
    };
    if (spec.resetPassword || (!spec.preserveExistingPassword && !existing.password)) {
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
    role: spec.role,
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

  console.log('[seed-real] Connecting to MongoDB and PostgreSQL...');
  await mongoose.connect(mongoUri);
  const usersCol = mongoose.connection.db!.collection('users');
  const defaultHash = await bcrypt.hash(DEFAULT_DEMO_PASSWORD, 10);

  // 1. Ensure admin user
  const adminUserId = await upsertMongoUser(
    usersCol,
    {
      username: 'gongrang_admin',
      email: 'admin@gongrang.local',
      displayName: '共壤管理员',
      role: 'admin',
      preserveExistingPassword: true,
    },
    defaultHash,
  );

  // 2. Ensure youth creator users
  const creatorIds: Record<'creator' | 'linqing' | 'zhoumo', string> = {
    creator: await upsertMongoUser(usersCol, YOUTH_CREATORS.creator, defaultHash),
    linqing: await upsertMongoUser(usersCol, YOUTH_CREATORS.linqing, defaultHash),
    zhoumo: await upsertMongoUser(usersCol, YOUTH_CREATORS.zhoumo, defaultHash),
  };

  // 2b. Ensure roadshow demo member + read-only guest accounts
  const demoMemberId = await upsertMongoUser(usersCol, ROADSHOW_DEMO_MEMBER, defaultHash);
  const guestHash = await bcrypt.hash(DEMO_GUEST_PASSWORD, 10);
  const demoGuestId = await upsertMongoUser(usersCol, ROADSHOW_DEMO_GUEST, guestHash);

  // 3. Ensure enterprise users
  const entUserIds = new Map<SeedEnterpriseSpec['key'], string>();
  for (const ent of ENTERPRISES) {
    const uid = await upsertMongoUser(usersCol, ent.user, defaultHash);
    entUserIds.set(ent.key, uid);
  }

  const client: PoolClient = await pool.connect();
  try {
    await client.query('BEGIN');

    // 4. Cleanly unwind previous enterprise_task_reward payouts from member wallets
    const prevRewards = await client.query(
      `SELECT user_id, COALESCE(SUM(amount), 0) AS total_reward
       FROM point_ledger
       WHERE kind = 'enterprise_task_reward'
       GROUP BY user_id`,
    );
    for (const row of prevRewards.rows) {
      const uid = String(row.user_id);
      const amt = Number(row.total_reward) || 0;
      if (amt > 0) {
        await client.query(
          `UPDATE point_wallets
           SET available_balance = GREATEST(0, available_balance - $2),
               updated_at = NOW()
           WHERE user_id = $1`,
          [uid, amt],
        );
      }
    }

    // 5. Collect existing enterprise user IDs so we clean all old enterprise ledgers/wallets cleanly
    const existingEntRes = await client.query('SELECT user_id FROM enterprise_profiles');
    const allEnterpriseUserIds = Array.from(
      new Set<string>([
        ...existingEntRes.rows.map((r) => String(r.user_id)),
        ...Array.from(entUserIds.values()),
      ]),
    );

    // Delete all enterprise demand ledger entries and enterprise user ledger entries
    await client.query(
      `DELETE FROM point_ledger
       WHERE demand_id IS NOT NULL
          OR kind IN ('enterprise_escrow_lock', 'enterprise_escrow_refund', 'enterprise_task_reward')
          OR user_id = ANY($1::text[])`,
      [allEnterpriseUserIds],
    );

    // Delete all existing enterprise demands and enterprise profiles (replaces placeholder mock data)
    await client.query('DELETE FROM enterprise_demands');
    await client.query('DELETE FROM enterprise_profiles');

    // Reset enterprise wallets
    if (allEnterpriseUserIds.length > 0) {
      await client.query('DELETE FROM point_wallets WHERE user_id = ANY($1::text[])', [
        allEnterpriseUserIds,
      ]);
    }

    // 6. Insert real enterprise profiles
    const entProfileIds = new Map<SeedEnterpriseSpec['key'], string>();
    const baseTime = Date.now();

    for (let i = 0; i < ENTERPRISES.length; i += 1) {
      const ent = ENTERPRISES[i];
      const userId = entUserIds.get(ent.key)!;
      const createdAt = new Date(baseTime - (14 - i) * 24 * 3600 * 1000);
      const reviewedAt = ent.status === 'approved' ? new Date(createdAt.getTime() + 3600 * 1000) : null;

      const res = await client.query(
        `INSERT INTO enterprise_profiles
          (user_id, name, org_type, contact_name, contact_info, location, description,
           qualification_images, status, review_note, reviewed_by, reviewed_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, '[]'::jsonb, $8, $9, $10, $11, $12, $12)
         RETURNING id`,
        [
          userId,
          ent.name,
          ent.orgType,
          ent.contactName,
          ent.contactInfo,
          ent.location,
          ent.description,
          ent.status,
          ent.status === 'approved' ? '真实调研合作主体，已核验入驻' : null,
          ent.status === 'approved' ? adminUserId : null,
          reviewedAt,
          createdAt,
        ],
      );
      entProfileIds.set(ent.key, String(res.rows[0].id));

      // Initialize enterprise wallet with initial grant
      await client.query(
        `INSERT INTO point_wallets (user_id, available_balance, frozen_balance, updated_at)
         VALUES ($1, $2, 0, $3)`,
        [userId, ent.initialGrant, createdAt],
      );

      if (ent.initialGrant > 0) {
        await client.query(
          `INSERT INTO point_ledger (user_id, amount, kind, operator_id, note, created_at)
           VALUES ($1, $2, 'admin_grant', $3, $4, $5)`,
          [userId, ent.initialGrant, adminUserId, ent.grantNote, createdAt],
        );
      }
    }

    // Ensure youth creator wallets exist
    for (const uid of Object.values(creatorIds)) {
      await client.query(
        `INSERT INTO point_wallets (user_id, available_balance, frozen_balance)
         VALUES ($1, 0, 0)
         ON CONFLICT (user_id) DO NOTHING`,
        [uid],
      );
    }

    // Ensure roadshow demo member + guest wallets, each with a one-time signup bonus
    const signupBonusPoints = getSignupBonusPoints();
    for (const uid of [demoMemberId, demoGuestId]) {
      const existingBonus = await client.query(
        `SELECT id FROM point_ledger
         WHERE user_id = $1 AND kind = 'admin_grant' AND note LIKE $2
         LIMIT 1`,
        [uid, '新用户注册赠送%'],
      );
      if (existingBonus.rows.length === 0 && signupBonusPoints > 0) {
        await client.query(
          `INSERT INTO point_wallets (user_id, available_balance, frozen_balance, updated_at)
           VALUES ($1, $2, 0, NOW())
           ON CONFLICT (user_id) DO UPDATE
             SET available_balance = point_wallets.available_balance + EXCLUDED.available_balance,
                 updated_at = NOW()`,
          [uid, signupBonusPoints],
        );
        await client.query(
          `INSERT INTO point_ledger (user_id, amount, kind, note, provider)
           VALUES ($1, $2, 'admin_grant', $3, 'local_db')`,
          [uid, signupBonusPoints, `新用户注册赠送 ${signupBonusPoints} 稻米`],
        );
      } else {
        await client.query(
          `INSERT INTO point_wallets (user_id, available_balance, frozen_balance)
           VALUES ($1, 0, 0)
           ON CONFLICT (user_id) DO NOTHING`,
          [uid],
        );
      }
    }

    // 7. Insert 36 curated real demands with exact ledger & escrow accounting
    const entRunningWallet = new Map<
      SeedEnterpriseSpec['key'],
      { available: number; frozen: number }
    >();
    for (const ent of ENTERPRISES) {
      entRunningWallet.set(ent.key, { available: ent.initialGrant, frozen: 0 });
    }

    const statsByStatus: Record<string, number> = {};

    for (let idx = 0; idx < DEMANDS.length; idx += 1) {
      const d = DEMANDS[idx];
      const ent = ENTERPRISES.find((e) => e.key === d.enterpriseKey)!;
      const enterpriseId = entProfileIds.get(d.enterpriseKey)!;
      const ownerUserId = entUserIds.get(d.enterpriseKey)!;
      const wallet = entRunningWallet.get(d.enterpriseKey)!;

      const createdAt = new Date(baseTime - (DEMANDS.length - idx) * 4 * 3600 * 1000);
      const deadline =
        typeof d.daysFromNow === 'number'
          ? new Date(baseTime + d.daysFromNow * 24 * 3600 * 1000)
          : null;

      const isEscrowed =
        d.status === 'pending_review' ||
        d.status === 'open' ||
        d.status === 'claimed' ||
        d.status === 'submitted';
      const wasEscrowedAndCompleted = d.status === 'completed';

      const escrowAmount = isEscrowed ? d.rewardAmount : 0;
      const adminReviewedAt =
        d.status === 'open' ||
        d.status === 'claimed' ||
        d.status === 'submitted' ||
        d.status === 'completed'
          ? new Date(createdAt.getTime() + 1800 * 1000)
          : null;

      const claimerId = d.claimerKey ? creatorIds[d.claimerKey] : null;
      const claimedAt =
        claimerId && ['claimed', 'submitted', 'completed'].includes(d.status)
          ? new Date(createdAt.getTime() + 3600 * 1000)
          : null;
      const submittedAt =
        claimerId && ['submitted', 'completed'].includes(d.status)
          ? new Date(createdAt.getTime() + 7200 * 1000)
          : null;
      const completedAt =
        claimerId && d.status === 'completed'
          ? new Date(createdAt.getTime() + 10800 * 1000)
          : null;

      const hasEnterpriseContract = ['pending_review', 'open', 'claimed', 'submitted', 'completed'].includes(d.status);
      const hasClaimerContracts = Boolean(claimerId && ['claimed', 'submitted', 'completed'].includes(d.status));
      const enterpriseContract = hasEnterpriseContract
        ? JSON.stringify({
            url: 'template:cooperation',
            fileName: `${ent.name}-项目合作服务协议（含项目确认单）.docx`,
            size: 8498,
            uploadedAt: createdAt.toISOString(),
          })
        : null;
      const claimerCooperationContract = hasClaimerContracts
        ? JSON.stringify({
            url: 'template:cooperation',
            fileName: `${ent.name}-项目合作服务协议（双签归档）.docx`,
            size: 8498,
            uploadedAt: (claimedAt || createdAt).toISOString(),
          })
        : null;
      const claimerAgencyContract = hasClaimerContracts
        ? JSON.stringify({
            url: 'template:agency',
            fileName: '项目中介服务协议（含项目介绍确认单）-已签署.docx',
            size: 41666,
            uploadedAt: (claimedAt || createdAt).toISOString(),
          })
        : null;

      const inserted = await client.query(
        `INSERT INTO enterprise_demands
          (enterprise_id, owner_user_id, title, background, work_mode, deliverables,
           provided_resources, acceptance_lead, acceptance_contact, tags,
           reward_amount, escrow_amount, deadline, status,
           admin_review_note, admin_reviewed_by, admin_reviewed_at,
           claimer_id, proof_text, proof_images, proof_link, review_note,
           claimed_at, submitted_at, completed_at,
           enterprise_contract, claimer_cooperation_contract, claimer_agency_contract,
           created_at, updated_at)
         VALUES
          ($1, $2, $3, $4, $5, $6,
           $7, $8, $9, $10,
           $11, $12, $13, $14,
           $15, $16, $17,
           $18, $19, '[]'::jsonb, $20, $21,
           $22, $23, $24,
           $25::jsonb, $26::jsonb, $27::jsonb,
           $28, $29)
         RETURNING id`,
        [
          enterpriseId,
          ownerUserId,
          d.title,
          d.background,
          d.workMode,
          d.deliverables,
          d.providedResources,
          ent.contactName,
          ent.contactInfo,
          d.tags,
          d.rewardAmount,
          escrowAmount,
          deadline,
          d.status,
          d.adminReviewNote || null,
          adminReviewedAt ? adminUserId : null,
          adminReviewedAt,
          claimerId,
          d.proofText || null,
          d.proofLink || null,
          d.reviewNote || null,
          claimedAt,
          submittedAt,
          completedAt,
          enterpriseContract,
          claimerCooperationContract,
          claimerAgencyContract,
          createdAt,
          completedAt || submittedAt || claimedAt || adminReviewedAt || createdAt,
        ],
      );
      const demandId = String(inserted.rows[0].id);

      // Escrow lock ledger entry for any demand that moved past draft
      if (isEscrowed || wasEscrowedAndCompleted) {
        if (wallet.available < d.rewardAmount) {
          throw new Error(
            `Enterprise ${ent.name} initialGrant (${ent.initialGrant}) insufficient for demand "${d.title}"`,
          );
        }
        wallet.available -= d.rewardAmount;
        wallet.frozen += d.rewardAmount;

        await client.query(
          `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note, created_at)
           VALUES ($1, $2, 'enterprise_escrow_lock', $3, $1, $4, $5)`,
          [
            ownerUserId,
            -d.rewardAmount,
            demandId,
            `提交企业需求包审核冻结：${d.title}`,
            new Date(createdAt.getTime() + 60 * 1000),
          ],
        );
      }

      // Settlement ledger entry & claimer wallet credit for completed demands
      if (wasEscrowedAndCompleted && claimerId) {
        wallet.frozen -= d.rewardAmount;
        await client.query(
          `UPDATE point_wallets
           SET available_balance = available_balance + $2,
               updated_at = NOW()
           WHERE user_id = $1`,
          [claimerId, d.rewardAmount],
        );
        await client.query(
          `INSERT INTO point_ledger (user_id, amount, kind, demand_id, operator_id, note, created_at)
           VALUES ($1, $2, 'enterprise_task_reward', $3, $4, $5, $6)`,
          [
            claimerId,
            d.rewardAmount,
            demandId,
            ownerUserId,
            d.reviewNote || `企业需求包验收通过结算：${d.title}`,
            completedAt,
          ],
        );
      }

      statsByStatus[d.status] = (statsByStatus[d.status] || 0) + 1;
    }

    // 8. Persist final balanced enterprise wallets
    for (const ent of ENTERPRISES) {
      const userId = entUserIds.get(ent.key)!;
      const w = entRunningWallet.get(ent.key)!;
      await client.query(
        `UPDATE point_wallets
         SET available_balance = $2,
             frozen_balance = $3,
             updated_at = NOW()
         WHERE user_id = $1`,
        [userId, w.available, w.frozen],
      );
    }

    // 9. Verify wallet-escrow invariant before committing
    const invCheck = await client.query(`
      SELECT e.name,
             w.available_balance,
             w.frozen_balance,
             COALESCE(SUM(d.escrow_amount), 0) AS demand_escrow_sum
      FROM enterprise_profiles e
      JOIN point_wallets w ON w.user_id = e.user_id
      LEFT JOIN enterprise_demands d ON d.enterprise_id = e.id
      GROUP BY e.id, e.name, w.available_balance, w.frozen_balance
      ORDER BY e.created_at
    `);
    for (const row of invCheck.rows) {
      if (Number(row.frozen_balance) !== Number(row.demand_escrow_sum)) {
        throw new Error(
          `Invariant violation for ${row.name}: frozen=${row.frozen_balance} vs escrow_sum=${row.demand_escrow_sum}`,
        );
      }
    }

    await client.query('COMMIT');

    console.log('\n[seed-real] Successfully seeded real enterprises and demands!');
    console.log('[seed-real] Demand counts by status:', statsByStatus);
    console.log('[seed-real] Enterprise wallets (verified frozen === SUM(escrow_amount)):');
    for (const row of invCheck.rows) {
      console.log(
        `  - ${row.name}: available=${row.available_balance}, frozen=${row.frozen_balance} (escrow_sum=${row.demand_escrow_sum})`,
      );
    }
    console.log('[seed-real] Enterprise login accounts:');
    for (const ent of ENTERPRISES) {
      const pwdHint = ent.user.preserveExistingPassword
        ? '(existing password preserved)'
        : DEFAULT_DEMO_PASSWORD;
      console.log(`  - [${ent.status}] ${ent.name}: ${ent.user.email} / ${pwdHint}`);
    }
    console.log('[seed-real] Roadshow demo accounts:');
    console.log(`  - 演示成员: ${ROADSHOW_DEMO_MEMBER.email} / ${DEFAULT_DEMO_PASSWORD}`);
    console.log(`  - 游客只读: ${ROADSHOW_DEMO_GUEST.email} / ${DEMO_GUEST_PASSWORD}`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
    await mongoose.disconnect();
  }
}

seed().catch((err) => {
  console.error('[seed-real] FAILED:', err);
  process.exit(1);
});
