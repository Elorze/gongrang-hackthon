export type ActionKey = 'perceive' | 'build' | 'transform';
export type LinkageKey = 'rooted' | 'migratory' | 'cloud';
export type OrientationKey = 'emotion' | 'craft' | 'system';
export type StageKey = 'escape' | 'connect' | 'value' | 'node';
export type FatigueKey = 'meaning' | 'body' | 'social' | 'lonely';

export interface ScoreDelta {
  action?: Partial<Record<ActionKey, number>>;
  linkage?: Partial<Record<LinkageKey, number>>;
  orientation?: Partial<Record<OrientationKey, number>>;
  stage?: Partial<Record<StageKey, number>>;
  energy?: Partial<Record<'full' | 'steady' | 'tired' | 'overdrawn' | 'empty' | 'low' | 'social', number>>;
  fatigue?: Partial<Record<FatigueKey, number>>;
}

export interface CctiQuestionOption {
  key: string;
  label: string;
  helper: string;
  scores: ScoreDelta;
}

export interface CctiQuestion {
  scene: string;
  title: string;
  options: CctiQuestionOption[];
}

export interface CctiArchetype {
  id: string;
  number: string;
  name: string;
  symbol: string;
  code: string;
  faction: string;
  action: ActionKey;
  linkageMode: LinkageKey;
  orientation: OrientationKey;
  drive: string;
  domain: string;
  social: string;
  linkage: LinkageKey;
  stageFocus: StageKey[];
  tags: string[];
  tagline: string;
  summary: string;
  strength: string;
  blindspot: string;
  nextStep: string;
  pairings: string[];
  villages: string[];
  colors: [string, string, string];
  figUrl: string;
}

export interface VillageProfile {
  id: string;
  name: string;
  type: string;
  location: string;
  summary: string;
  needs: string[];
  tags: string[];
  scores: { open: number; culture: number; industry: number; digital: number };
  fit: { action: ActionKey[]; linkage: LinkageKey[]; orientation: OrientationKey[] };
  stage: StageKey[];
  color: string;
  caseName: string;
  caseSummary: string;
}

export interface CctiTaskItem {
  id: string;
  title: string;
  type: string;
  summary: string;
  tags: string[];
  fit: { action?: ActionKey[]; linkage?: LinkageKey[]; orientation?: OrientationKey[] };
  recommendedFor: string[];
}

export const PROVINCE_REGIONS: Array<{ name: string; type: string; aliases: string[] }> = [
  { name: '北京', type: '直辖市', aliases: ['京'] },
  { name: '天津', type: '直辖市', aliases: ['津'] },
  { name: '上海', type: '直辖市', aliases: ['沪'] },
  { name: '重庆', type: '直辖市', aliases: ['渝'] },
  { name: '河北', type: '省', aliases: ['冀'] },
  { name: '山西', type: '省', aliases: ['晋'] },
  { name: '辽宁', type: '省', aliases: ['辽'] },
  { name: '吉林', type: '省', aliases: ['吉'] },
  { name: '黑龙江', type: '省', aliases: ['黑'] },
  { name: '江苏', type: '省', aliases: ['苏'] },
  { name: '浙江', type: '省', aliases: ['浙'] },
  { name: '安徽', type: '省', aliases: ['皖'] },
  { name: '福建', type: '省', aliases: ['闽'] },
  { name: '江西', type: '省', aliases: ['赣'] },
  { name: '山东', type: '省', aliases: ['鲁'] },
  { name: '河南', type: '省', aliases: ['豫'] },
  { name: '湖北', type: '省', aliases: ['鄂'] },
  { name: '湖南', type: '省', aliases: ['湘'] },
  { name: '广东', type: '省', aliases: ['粤'] },
  { name: '海南', type: '省', aliases: ['琼'] },
  { name: '四川', type: '省', aliases: ['川', '蜀'] },
  { name: '贵州', type: '省', aliases: ['黔', '贵'] },
  { name: '云南', type: '省', aliases: ['滇', '云'] },
  { name: '陕西', type: '省', aliases: ['陕', '秦'] },
  { name: '甘肃', type: '省', aliases: ['甘', '陇'] },
  { name: '青海', type: '省', aliases: ['青'] },
  { name: '台湾', type: '省', aliases: ['台'] },
  { name: '内蒙古', type: '自治区', aliases: ['蒙'] },
  { name: '广西', type: '自治区', aliases: ['桂'] },
  { name: '西藏', type: '自治区', aliases: ['藏'] },
  { name: '宁夏', type: '自治区', aliases: ['宁'] },
  { name: '新疆', type: '自治区', aliases: ['新'] },
  { name: '香港', type: '特别行政区', aliases: ['港'] },
  { name: '澳门', type: '特别行政区', aliases: ['澳'] },
];

export const AGE_OPTIONS = ['18岁以下', '18-25岁', '25-35岁', '35岁以上'] as const;
export const OCCUPATION_OPTIONS = [
  '设计师', '创业者', '高校学生', '程序员', '媒体人', '教师', '自由职业者', '其他',
] as const;
export const AVAILABILITY_OPTIONS = [
  '一次周末', '每月 2-3 天', '远程每周 4 小时', '可驻村 1 周以上',
] as const;

export const LINKAGE_LABELS: Record<LinkageKey, string> = {
  rooted: '扎根派',
  migratory: '候鸟派',
  cloud: '云端派',
};

export const STAGE_LABELS: Record<StageKey, string> = {
  escape: '逃离期',
  connect: '连接期',
  value: '价值期',
  node: '节点期',
};

export const CCTI_AXIS = {
  action: {
    perceive: { label: '感知', prefix: '感知者', color: '#c49d62', drive: 'zen', domain: 'pixel', strength: '触觉、审美、同理心、记录' },
    build: { label: '建造', prefix: '建造者', color: '#5c7c48', drive: 'build', domain: 'soil', strength: '物理落地、硬核产出、技艺、维护' },
    transform: { label: '转化', prefix: '转化者', color: '#245845', drive: 'build', domain: 'pixel', strength: '连接、做局、组装、破壁' },
  },
  linkage: {
    rooted: { label: '在地', suffix: '在地型', text: '泥巴度 100%。肉身扎根，活成村里的一棵树。', stage: ['connect', 'value', 'node'] as StageKey[] },
    migratory: { label: '流动', suffix: '流动型', text: '钟摆生存。像季风一样往返，城乡双栖。', stage: ['connect', 'value'] as StageKey[] },
    cloud: { label: '云端', suffix: '云端型', text: '赛博放牧。身在格子间，键盘在田野，流而不离。', stage: ['value', 'node'] as StageKey[] },
  },
  orientation: {
    emotion: { label: '情感', text: '关系本位。修补人际，提供附近性的温暖。', social: 'loud' },
    craft: { label: '技艺', text: '作品本位。拿产品、代码或视觉硬实力说话。', social: 'mute' },
    system: { label: '组织', text: '机制本位。搭框架、分利益、搞系统闭环。', social: 'loud' },
  },
} as const;

export const GROWTH_STAGES: Record<StageKey, { name: string; focus: string; mission: string; mentor: string }> = {
  escape: {
    name: '逃离期',
    focus: '疗愈、探索，恢复情绪能量',
    mission: '完成一次低压力观察任务，留下照片、文字或语音记录。',
    mentor: '野花通灵师 / 大地料理师',
  },
  connect: {
    name: '连接期',
    focus: '社群参与、技能交换，建立乡村链接',
    mission: '报名一个 3 天内可交付的小任务，认识至少一位互补队友。',
    mentor: '大地策展人 / 云游叙事者',
  },
  value: {
    name: '价值期',
    focus: '项目孵化、长期运营，创造实际价值',
    mission: '把一次任务整理成案例，形成可复用流程、清单或作品样本。',
    mentor: '共生体系主理人 / 资源摆渡人',
  },
  node: {
    name: '节点期',
    focus: '带人带资源，成为协作网络核心节点',
    mission: '发起一个小队任务，配置创意、执行、链接和风控角色。',
    mentor: '乡创合伙人 / 赛博数字匠',
  },
};

function getCctiBlindspot(action: ActionKey, linkage: LinkageKey, orientation: OrientationKey): string {
  if (action === 'perceive') return '容易停留在感受里，需要把观察转成一个小作品或一次真实行动。';
  if (action === 'build') return '容易埋头死磕，忘记解释自己的价值，也容易把身体用到太满。';
  if (linkage === 'cloud') return '容易低估线下关系的复杂度，需要一个懂现场的人帮你校准。';
  if (orientation === 'system') return '容易过早进入机制设计，需要先确认真实的人是否愿意一起走。';
  return '容易在关系、作品和秩序之间来回摇摆，需要给自己一个更小的入口。';
}

function getCctiNextStep(action: ActionKey, linkage: LinkageKey, orientation: OrientationKey): string {
  if (linkage === 'rooted') return '先在一个具体地方生活三天，做一件能被别人看见的小事。';
  if (linkage === 'migratory') return '先完成一次短住或工作坊，把移动经验沉淀成记录和清单。';
  if (linkage === 'cloud') return '先接一个远程小任务，让键盘真的连到一块土地。';
  if (orientation === 'system') return '先写一页协作规则，不要急着搭平台。';
  if (action === 'build') return '先做一个小物件、小页面或小改造，让手和现实重新对齐。';
  return '先记录一段真实感受，再决定要不要进入更深的协作。';
}

function getCctiPairings(code: string): string[] {
  const actionChar = code[0];
  const orientationChar = code[2];
  if (orientationChar === 'E') return ['共生体系主理人', '在地守艺人', '资源摆渡人'];
  if (orientationChar === 'C') return ['大地策展人', '新乡民守门人', '社群外联官'];
  if (actionChar === 'P') return ['生态修复师', '季风工作坊主', '后端筑路人'];
  if (actionChar === 'B') return ['风土倾听者', '社群外联官', '开源织网人'];
  return ['在地守艺人', '视觉翻译官', '乡创全息导师'];
}

function getCctiVillages(action: ActionKey, linkage: LinkageKey, orientation: OrientationKey): string[] {
  const villages: string[] = [];
  if (action === 'perceive' && orientation === 'emotion') villages.push('原生秘境村', '艺术实验田');
  if (action === 'perceive' && orientation === 'craft') villages.push('艺术实验田', '文旅机遇村');
  if (action === 'perceive' && orientation === 'system') villages.push('文旅机遇村', '城郊新乡村');
  if (action === 'build' && linkage === 'rooted') villages.push('待激活空心村', '产业实干村');
  if (action === 'build' && linkage === 'migratory') villages.push('产业实干村', '城郊新乡村');
  if (action === 'build' && linkage === 'cloud') villages.push('产业实干村', '文旅机遇村');
  if (action === 'transform' && linkage === 'rooted') villages.push('艺术实验田', '待激活空心村');
  if (action === 'transform' && linkage === 'migratory') villages.push('文旅机遇村', '产业实干村');
  if (action === 'transform' && linkage === 'cloud') villages.push('城郊新乡村', '文旅机遇村');
  if (orientation === 'emotion' && !villages.length) villages.push('原生秘境村', '艺术实验田');
  if (!villages.length) villages.push('城郊新乡村', '文旅机遇村');
  return villages.slice(0, 3);
}

const CCTI_ROWS: Array<[string, string, string, string]> = [
  ['01', 'PRE', '野花通灵师', '长驻村落。对大地的微观变化与村民的细微情绪有极高共情力的精神原住民。'],
  ['02', 'PRC', '田野引路人', '长驻村落。精通自然观察或在地美育，带着外部访客和孩子用脚步丈量风土的向导。'],
  ['03', 'PRS', '风土倾听者', '长驻村落。通过口述史、社会调研理顺乡村记忆，为底层治理提供理性依据的清醒记录者。'],
  ['04', 'PME', '季风旅人', '城乡双栖。钟摆式进村，通过高品质的肉身参与，为村落带来外部视角的重度观察者。'],
  ['05', 'PMC', '山野拾荒者', '城乡双栖。带着搜集癖漫游不同村落，寻找老物件、旧技艺并做现代化翻译的像素游侠。'],
  ['06', 'PMS', '巡回号脉师', '城乡双栖。带着清醒客观的第三方视角定期进村，为乡村组织与空间痛点做诊断的专家。'],
  ['07', 'PCE', '泥土精神股东', '云端协作。身在格子间，心在泥土中，在网络上长期为特定村落的喜怒哀乐摇旗呐喊的人。'],
  ['08', 'PCC', '云游叙事者', '云端协作。用精湛的数字媒体与音视频剪辑技术，在远程将乡村风物翻译给城市消费者的天才。'],
  ['09', 'PCS', '数字风土智库', '云端协作。远程汇集多地乡创样本，进行底层数据整理与比较研究的云端智库。'],
  ['10', 'BRE', '大地料理师', '长驻村落。扎根乡村厨房、手作坊，用有风味、有人情味的产品温暖在场社区的疗愈匠人。'],
  ['11', 'BRC', '在地守艺人', '长驻村落。不搞宏大叙事，纯粹依靠双手、设计或硬核技术重塑局部空间的实干派。'],
  ['12', 'BRS', '生态修复师', '长驻村落。用硬核系统工程死磕乡村物理环境改良的学者型农人。'],
  ['13', 'BME', '温度重塑者', '城乡双栖。阶段性进村，把冷冰冰的废弃空间改造成充满壁炉与人情温度空间的魔法师。'],
  ['14', 'BMC', '季风工作坊主', '城乡双栖。携带专业技术，周期性进村通过短期工作坊实现高爆发作品产出的技能候鸟。'],
  ['15', 'BMS', '柔性更新者', '城乡双栖。阶段性介入，帮村落做微景观改造、产业系统搭建的结构工程师。'],
  ['16', 'BCE', '视觉翻译官', '云端协作。在云端将粗糙的乡村农副产品，用温情与高级感的视觉、包装进行重塑的极客。'],
  ['17', 'BCC', '赛博数字匠', '云端协作。远程产出高精度施工图、代码或工业设计，流而不离的技术中流砥柱。'],
  ['18', 'BCS', '后端筑路人', '云端协作。用财务模型、合作社 ERP 系统或代码为乡村集体经济搭建硬核后台的架构师。'],
  ['19', 'CRE', '大地策展人', '长驻村落。用公共艺术节、村口篝火局、在地戏剧等文化活动激活凝聚力的灵魂人物。'],
  ['20', 'CRC', '共生体系主理人', '长驻村落。用系统运营技能维持青年社区、村民、地方三方咬合运转的硬核管家。'],
  ['21', 'CRS', '新乡民守门人', '长驻村落。驻村青创基地的全职操盘手，理顺复杂利益网络、安顿新来伙伴的老大哥。'],
  ['22', 'CME', '社群外联官', '城乡双栖。往返两端，在线上线下维护乡创社群温度，让流动青年产生精神家园认同。'],
  ['23', 'CMC', '乡创合伙人', '城乡双栖。频繁下乡，用商务嗅觉和技艺转化力，为乡村风物寻找城市买单方的买手。'],
  ['24', 'CMS', '资源摆渡人', '城乡双栖。把城市商业资本、品牌与乡村集体经济进行机制缝合的红娘。'],
  ['25', 'CCE', '云端连心人', '云端协作。远程运营线上互助网络、公益系统，用分布式协同给乡村弱势群体提供情感连接。'],
  ['26', 'CCC', '乡创全息导师', '云端协作。远程给多个年轻团队做技术指导，用经验和硬核技艺为后辈遮风挡雨的伯乐。'],
  ['27', 'CCS', '开源织网人', '云端协作。用 Notion、GitHub 或分布式协作流搭建线上共创系统的数字总师。'],
];

const ACTION_CODE_MAP: Record<string, ActionKey> = { P: 'perceive', B: 'build', C: 'transform' };
const LINKAGE_CODE_MAP: Record<string, LinkageKey> = { R: 'rooted', M: 'migratory', C: 'cloud' };
const ORIENTATION_CODE_MAP: Record<string, OrientationKey> = { E: 'emotion', C: 'craft', S: 'system' };

export const CCTI_ARCHETYPES: CctiArchetype[] = CCTI_ROWS.map(([number, code, name, definition]) => {
  const actionKey = ACTION_CODE_MAP[code[0]];
  const linkageKey = LINKAGE_CODE_MAP[code[1]];
  const orientationKey = ORIENTATION_CODE_MAP[code[2]];
  const action = CCTI_AXIS.action[actionKey];
  const linkage = CCTI_AXIS.linkage[linkageKey];
  const orientation = CCTI_AXIS.orientation[orientationKey];

  return {
    id: `ccti_${code.toLowerCase()}`,
    number,
    name,
    symbol: code,
    code,
    faction: `${action.prefix} · ${linkage.suffix}`,
    action: actionKey,
    linkageMode: linkageKey,
    orientation: orientationKey,
    drive: action.drive,
    domain: action.domain,
    social: orientation.social,
    linkage: linkageKey,
    stageFocus: linkage.stage,
    tags: [action.label, linkage.label, orientation.label, number],
    tagline: definition,
    summary: definition,
    strength: `${action.strength}；${orientation.text}`,
    blindspot: getCctiBlindspot(actionKey, linkageKey, orientationKey),
    nextStep: getCctiNextStep(actionKey, linkageKey, orientationKey),
    pairings: getCctiPairings(code),
    villages: getCctiVillages(actionKey, linkageKey, orientationKey),
    colors: [
      action.color,
      orientationKey === 'emotion' ? '#e5c85b' : orientationKey === 'craft' ? '#829460' : '#255f50',
      '#f5f3e9',
    ],
    figUrl: `/ccti-figs/${code.toLowerCase()}.webp`,
  };
});

function pickTopKey<T extends string>(bucket?: Partial<Record<T, number>>): T | '' {
  if (!bucket) return '';
  const entries = Object.entries(bucket) as Array<[T, number]>;
  if (!entries.length) return '';
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

function makeOptionHint(scores: ScoreDelta): string {
  const parts: string[] = [];
  const topAction = pickTopKey(scores.action);
  const topLinkage = pickTopKey(scores.linkage);
  const topOrientation = pickTopKey(scores.orientation);
  if (topAction) parts.push(CCTI_AXIS.action[topAction].label);
  if (topLinkage) parts.push(CCTI_AXIS.linkage[topLinkage].label);
  if (topOrientation) parts.push(`${CCTI_AXIS.orientation[topOrientation].label}本位`);
  return parts.length ? `倾向：${parts.join(' / ')}` : '用于识别你的精神电量与状态波动';
}

function makeQuestion(scene: string, title: string, items: Array<[string, ScoreDelta]>): CctiQuestion {
  return {
    scene,
    title,
    options: items.map(([label, scores], index) => ({
      key: String.fromCharCode(65 + index),
      label,
      helper: makeOptionHint(scores),
      scores,
    })),
  };
}

export const CCTI_QUESTIONS: CctiQuestion[] = [
  makeQuestion('世界线认领', '现在的你，更像处于哪种状态？', [
    ['白天在城市系统里运转，夜晚反复幻想另一种生活。', { action: { perceive: 2 }, linkage: { cloud: 1 }, orientation: { emotion: 1 }, stage: { escape: 2 } }],
    ['已经进入乡村或流动现场，正在真实面对理想与现实。', { action: { build: 1, transform: 1 }, linkage: { rooted: 2, migratory: 1 }, orientation: { system: 1 }, stage: { value: 2 } }],
  ]),
  makeQuestion('世界线认领', '哪句话更接近你最近一年的人生感受？', [
    ['我越来越像系统里的零件，每天都觉得在被消耗。', { action: { perceive: 2 }, linkage: { cloud: 1 }, orientation: { emotion: 1 }, stage: { escape: 2 } }],
    ['我想离真实世界近一点，但不知道怎么迈出那一步。', { action: { perceive: 1 }, linkage: { migratory: 1 }, orientation: { craft: 1 }, stage: { connect: 2 } }],
    ['我还没找到真正想扎根的地方。', { linkage: { migratory: 2, cloud: 1 }, orientation: { emotion: 1 }, stage: { escape: 1 } }],
    ['理想很热，但现实真的很重，我在咬牙撑着。', { action: { build: 2 }, linkage: { rooted: 2 }, orientation: { system: 1 }, stage: { value: 2 } }],
    ['我开始理解土地比想象中复杂得多。', { action: { perceive: 1, build: 1 }, linkage: { rooted: 2 }, orientation: { system: 1 }, stage: { connect: 1 } }],
    ['我正在学着用长期主义的方式活，但偶尔也会怀疑。', { action: { transform: 1 }, linkage: { rooted: 1 }, orientation: { system: 2 }, stage: { node: 1 } }],
  ]),
  makeQuestion('世界线认领', '如果把乡创比作一场文明实验，你觉得自己更像？', [
    ['准备进入实验的人。', { action: { perceive: 1 }, linkage: { migratory: 1 }, orientation: { emotion: 1 }, stage: { connect: 1 } }],
    ['远程观察的人。', { action: { perceive: 1 }, linkage: { cloud: 2 }, orientation: { system: 1 }, stage: { escape: 1 } }],
    ['被召唤但还在犹豫的人。', { action: { perceive: 2 }, linkage: { cloud: 1 }, orientation: { emotion: 1 }, stage: { escape: 2 } }],
    ['正在施工的人。', { action: { build: 2 }, linkage: { rooted: 2 }, orientation: { craft: 1 }, stage: { value: 1 } }],
    ['已经疲惫但没离开的人。', { action: { build: 1 }, linkage: { rooted: 2 }, orientation: { emotion: 1 }, stage: { value: 1 } }],
    ['试图搭建系统的人。', { action: { transform: 2 }, linkage: { cloud: 1, rooted: 1 }, orientation: { system: 2 }, stage: { node: 2 } }],
  ]),
  makeQuestion('精神内伤', '连续高强度工作或处理事务后，你最想做的是？', [
    ['一个人消失到山里，谁也别找我。', { action: { perceive: 2 }, linkage: { rooted: 1 }, orientation: { emotion: 1 }, stage: { escape: 2 }, energy: { low: 2 } }],
    ['找最信任的人深聊到凌晨。', { action: { transform: 1 }, linkage: { migratory: 1 }, orientation: { emotion: 2 }, energy: { social: 1 } }],
    ['睡觉，断网，睡到自然醒。', { action: { perceive: 1 }, linkage: { cloud: 1 }, orientation: { emotion: 1 }, energy: { low: 2 } }],
    ['离开当下环境，去另一个地方走走。', { action: { perceive: 1 }, linkage: { migratory: 2 }, orientation: { emotion: 1 } }],
    ['做一顿饭，把房间或空间收拾干净。', { action: { build: 2 }, linkage: { rooted: 1 }, orientation: { emotion: 1, craft: 1 } }],
    ['突然开启一个新计划。', { action: { transform: 2 }, linkage: { cloud: 1 }, orientation: { system: 1 }, stage: { value: 1 } }],
  ]),
  makeQuestion('精神内伤', '哪种瞬间最容易让你觉得不想这样活了？', [
    ['所有人都面无表情地刷手机。', { action: { perceive: 1 }, orientation: { emotion: 2 }, stage: { escape: 1 } }],
    ['加班改一份明天可能就被推翻的方案。', { action: { build: 1 }, orientation: { craft: 1 }, energy: { low: 1 } }],
    ['聚会上每个人都在表演自己，没有一句真话。', { action: { transform: 1 }, orientation: { emotion: 2 } }],
    ['一整天没有碰到泥土、植物、风。', { action: { perceive: 2 }, linkage: { rooted: 1 }, orientation: { emotion: 1 } }],
    ['忙忙碌碌，但好像什么都没真正改变。', { action: { build: 1, transform: 1 }, orientation: { system: 1 }, energy: { low: 1 } }],
    ['创造欲被一点点掏空。', { action: { perceive: 1, build: 1 }, orientation: { craft: 2 } }],
  ]),
  makeQuestion('精神内伤', '如果突然获得一个月完全自由时间，你更可能？', [
    ['去乡村长住，彻底放空。', { action: { perceive: 2 }, linkage: { rooted: 2 }, orientation: { emotion: 1 }, stage: { escape: 2 } }],
    ['在家独处，读书、发呆、做饭。', { action: { perceive: 1 }, linkage: { cloud: 1 }, orientation: { emotion: 1 } }],
    ['发起一个一直想做的小项目。', { action: { transform: 2 }, orientation: { system: 1 }, stage: { value: 1 } }],
    ['去学一门手艺。', { action: { build: 2 }, linkage: { rooted: 1 }, orientation: { craft: 2 } }],
    ['加入一个感兴趣的社区。', { action: { transform: 1 }, linkage: { migratory: 1 }, orientation: { emotion: 1, system: 1 } }],
    ['边旅行边工作或创作。', { action: { perceive: 1 }, linkage: { migratory: 2 }, orientation: { craft: 1 } }],
  ]),
  makeQuestion('精神电量', '你恢复能量最快的方式是？', [
    ['风、树、泥土、星空。', { action: { perceive: 2 }, linkage: { rooted: 1 }, orientation: { emotion: 1 } }],
    ['一群有趣、真诚的人。', { action: { transform: 1 }, orientation: { emotion: 2, system: 1 } }],
    ['让身体动起来，劳动、运动或手工。', { action: { build: 2 }, orientation: { craft: 1 } }],
    ['深夜独自思考、写作、创作。', { action: { perceive: 1 }, linkage: { cloud: 1 }, orientation: { craft: 1 } }],
    ['和一两个深度连接的人长谈。', { orientation: { emotion: 2 }, linkage: { rooted: 1 } }],
    ['自由移动，换环境。', { linkage: { migratory: 2 }, action: { perceive: 1 } }],
  ]),
  makeQuestion('精神电量', '最近一个月，你觉得自己最接近哪种状态？', [
    ['充满干劲，觉得一切都在往好的方向走。', { energy: { full: 3 }, action: { transform: 1 }, stage: { value: 1 } }],
    ['正常波动，有高有低，总体还能承受。', { energy: { steady: 3 }, orientation: { system: 1 } }],
    ['有点疲惫，但还能撑，需要一次休息。', { energy: { tired: 3 }, action: { perceive: 1 } }],
    ['很累了，但不知道该怎么停下来。', { energy: { overdrawn: 3 }, orientation: { system: 1 } }],
    ['已经快被掏空了，做什么都提不起劲。', { energy: { empty: 3 }, stage: { escape: 1 } }],
  ]),
  makeQuestion('精神电量', '最近一个月，哪种感觉更常出现？', [
    ['心很累，觉得做的一切都没什么意义。', { fatigue: { meaning: 2 }, orientation: { emotion: 1 } }],
    ['身体很累，主要是事情太多。', { fatigue: { body: 2 }, action: { build: 1 } }],
    ['社交上很累，应付各种关系让我精疲力尽。', { fatigue: { social: 2 }, orientation: { system: 1 } }],
    ['孤独，觉得没人真正理解我在做什么。', { fatigue: { lonely: 2 }, orientation: { emotion: 1 } }],
  ]),
  makeQuestion('土地关系', '第一次到陌生乡村，你最先注意的是？', [
    ['空气、气味、声音。', { action: { perceive: 2 }, orientation: { emotion: 1 } }],
    ['房子的结构、材质、细节。', { action: { build: 2 }, orientation: { craft: 1 } }],
    ['村民的表情、状态、对话。', { action: { perceive: 1 }, orientation: { emotion: 2 } }],
    ['山、水、树、田野的走向。', { action: { perceive: 2 }, linkage: { rooted: 1 } }],
    ['整体的氛围和节奏。', { action: { perceive: 1 }, orientation: { emotion: 1, system: 1 } }],
    ['这里是怎么运转的。', { action: { transform: 1 }, orientation: { system: 2 } }],
  ]),
  makeQuestion('土地关系', '如果长期驻村，你最想拥有？', [
    ['一块自己的菜地。', { action: { perceive: 1, build: 1 }, linkage: { rooted: 2 }, orientation: { emotion: 1 } }],
    ['一个安静的工作空间。', { action: { build: 1 }, orientation: { craft: 1 }, linkage: { cloud: 1 } }],
    ['一个公共厨房。', { action: { build: 1 }, orientation: { emotion: 2 }, linkage: { rooted: 1 } }],
    ['一个可以一起生活的院子。', { action: { transform: 1 }, orientation: { emotion: 1, system: 1 }, linkage: { rooted: 1 } }],
    ['一个手工或改造工坊。', { action: { build: 2 }, orientation: { craft: 2 } }],
    ['一个能一起搞事情的共创社群。', { action: { transform: 2 }, orientation: { system: 2 } }],
  ]),
  makeQuestion('土地关系', '看到一栋废弃老房子，你第一反应是？', [
    ['真想住进去。', { action: { perceive: 1 }, linkage: { rooted: 2 }, orientation: { emotion: 1 } }],
    ['这里能改得很好看。', { action: { build: 1 }, orientation: { craft: 2 } }],
    ['这里以前发生过什么？', { action: { perceive: 2 }, orientation: { system: 1 } }],
    ['适合做公共空间。', { action: { transform: 2 }, orientation: { emotion: 1, system: 1 } }],
    ['拍下来一定很有感觉。', { action: { perceive: 1 }, linkage: { cloud: 1 }, orientation: { craft: 1 } }],
    ['这里怎么运营才能活下去？', { action: { transform: 1 }, orientation: { system: 2 } }],
  ]),
  makeQuestion('土地关系', '下面哪种劳动最让你感到舒服？', [
    ['慢慢做一件东西。', { action: { build: 2 }, orientation: { craft: 2 } }],
    ['照顾植物或动物。', { action: { perceive: 1, build: 1 }, linkage: { rooted: 1 }, orientation: { emotion: 1 } }],
    ['给朋友们做顿饭。', { action: { build: 1 }, orientation: { emotion: 2 } }],
    ['组织一场活动。', { action: { transform: 2 }, orientation: { system: 1, emotion: 1 } }],
    ['解决复杂问题。', { action: { build: 1, transform: 1 }, orientation: { system: 2 } }],
    ['把空间经营成大家喜欢待的地方。', { action: { transform: 1, build: 1 }, orientation: { system: 2 } }],
  ]),
  makeQuestion('土地关系', '如果没有收入压力，你最想长期做？', [
    ['在地创作。', { action: { perceive: 1 }, linkage: { rooted: 1 }, orientation: { craft: 1 } }],
    ['风土研究。', { action: { perceive: 2 }, orientation: { system: 1 } }],
    ['生态种植或自然农法。', { action: { build: 2 }, linkage: { rooted: 1 }, orientation: { system: 1 } }],
    ['社群运营或社区营造。', { action: { transform: 2 }, orientation: { system: 1, emotion: 1 } }],
    ['空间改造或建筑设计。', { action: { build: 2 }, orientation: { craft: 1 } }],
    ['流动式生活，不同地方短居。', { linkage: { migratory: 2 }, action: { perceive: 1 } }],
  ]),
  makeQuestion('社群行为', '第一次进入陌生社群，你通常会？', [
    ['先在一旁观察。', { action: { perceive: 2 }, orientation: { system: 1 } }],
    ['看到需要帮忙就顺手做。', { action: { build: 2 }, orientation: { emotion: 1 } }],
    ['很快认识大家，主动聊天。', { action: { transform: 2 }, orientation: { emotion: 1 } }],
    ['找到组织者，聊聊他们的想法。', { action: { transform: 1 }, orientation: { system: 2 } }],
    ['默默拍照、记录环境。', { action: { perceive: 1 }, linkage: { cloud: 1 }, orientation: { craft: 1 } }],
    ['观察规则和权力结构。', { action: { perceive: 1 }, orientation: { system: 2 } }],
  ]),
  makeQuestion('社群行为', '社区里发生矛盾时，你更可能？', [
    ['站出来调和气氛。', { action: { transform: 1 }, orientation: { emotion: 2 } }],
    ['提出机制方案。', { action: { transform: 1 }, orientation: { system: 2 } }],
    ['安静离开现场。', { action: { perceive: 1 }, orientation: { emotion: 1 }, energy: { low: 1 } }],
    ['私下分别找两边聊。', { action: { transform: 1 }, orientation: { emotion: 1, system: 1 } }],
    ['快速执行一个解决方案。', { action: { build: 2 }, orientation: { system: 1 } }],
    ['退后观察根源。', { action: { perceive: 2 }, orientation: { system: 1 } }],
  ]),
  makeQuestion('社群行为', '在人群里，你更容易成为？', [
    ['氛围制造者。', { action: { transform: 2 }, orientation: { emotion: 2 } }],
    ['组织协调者。', { action: { transform: 2 }, orientation: { system: 2 } }],
    ['安静的支持者。', { action: { build: 1 }, orientation: { emotion: 1, craft: 1 } }],
    ['技术外挂。', { action: { build: 2 }, linkage: { cloud: 1 }, orientation: { craft: 2 } }],
    ['内容记录者。', { action: { perceive: 1 }, linkage: { cloud: 1 }, orientation: { craft: 1 } }],
    ['长期推动者。', { action: { transform: 1 }, orientation: { system: 2 }, stage: { node: 1 } }],
  ]),
  makeQuestion('社群行为', '如果今晚突然停电，你更可能？', [
    ['生火做饭，张罗大家吃东西。', { action: { build: 1 }, orientation: { emotion: 2 } }],
    ['组织大家聊天、唱歌、讲故事。', { action: { transform: 2 }, orientation: { emotion: 1 } }],
    ['检查电路。', { action: { build: 2 }, orientation: { craft: 1 } }],
    ['搬个凳子去院子里看星星。', { action: { perceive: 2 }, orientation: { emotion: 1 } }],
    ['用手机记录这个特别的夜晚。', { action: { perceive: 1 }, linkage: { cloud: 1 }, orientation: { craft: 1 } }],
    ['维持现场秩序，安抚大家。', { action: { transform: 1 }, orientation: { system: 1, emotion: 1 } }],
  ]),
  makeQuestion('社群行为', '你更相信？', [
    ['情感连接。', { orientation: { emotion: 3 }, action: { perceive: 1 } }],
    ['长期协作。', { orientation: { system: 2 }, linkage: { rooted: 1 } }],
    ['技术效率。', { orientation: { craft: 2 }, linkage: { cloud: 1 } }],
    ['自然规律。', { action: { perceive: 2 }, linkage: { rooted: 1 } }],
    ['个体创造力。', { orientation: { craft: 2 }, action: { build: 1 } }],
    ['社群共识。', { orientation: { system: 2 }, action: { transform: 1 } }],
  ]),
  makeQuestion('流动与归属', '你理想中的生活状态是？', [
    ['长期扎根在一个地方。', { linkage: { rooted: 3 }, stage: { value: 1 } }],
    ['城乡双栖，两边都有生活。', { linkage: { migratory: 3 } }],
    ['全球流动，不被地理限制。', { linkage: { migratory: 2, cloud: 1 } }],
    ['周期性迁徙，跟随季节或心情。', { linkage: { migratory: 3 }, action: { perceive: 1 } }],
    ['在不同社区之间游牧。', { linkage: { migratory: 2 }, action: { transform: 1 } }],
    ['云端协作，肉身不动但精神在线。', { linkage: { cloud: 3 }, orientation: { craft: 1 } }],
  ]),
  makeQuestion('流动与归属', '你理解的稳定更接近？', [
    ['有固定住所。', { linkage: { rooted: 2 }, orientation: { emotion: 1 } }],
    ['有稳定关系。', { linkage: { rooted: 1 }, orientation: { emotion: 2 } }],
    ['有稳定收入来源。', { orientation: { system: 2 }, action: { transform: 1 } }],
    ['精神自由，不被人捆绑。', { linkage: { migratory: 2 }, action: { perceive: 1 } }],
    ['永远有退路。', { linkage: { migratory: 1, cloud: 1 }, orientation: { system: 1 } }],
    ['能持续创造。', { action: { build: 1 }, orientation: { craft: 2 } }],
  ]),
  makeQuestion('流动与归属', '你更认同哪种说法？', [
    ['要理解一个地方，必须住上一两年。', { linkage: { rooted: 3 }, action: { perceive: 1 } }],
    ['保持流动才能保持清醒。', { linkage: { migratory: 3 }, action: { perceive: 1 } }],
    ['在哪里都能生活，关键是有没有对的人和事。', { linkage: { migratory: 1 }, orientation: { emotion: 2 } }],
    ['物理距离不重要，精神上能连接就行。', { linkage: { cloud: 3 }, orientation: { emotion: 1 } }],
  ]),
  makeQuestion('流动与归属', '如果未来十年只能选一种，你更愿意？', [
    ['长期经营一个地方。', { linkage: { rooted: 2 }, action: { transform: 1 }, orientation: { system: 1 } }],
    ['不断探索新的地方。', { linkage: { migratory: 2 }, action: { perceive: 1 } }],
    ['在不同社群之间建立连接。', { action: { transform: 2 }, linkage: { migratory: 1 }, orientation: { system: 1 } }],
    ['远程线上参与共创。', { linkage: { cloud: 3 }, orientation: { craft: 1 } }],
    ['支持别人完成理想。', { orientation: { emotion: 2 }, action: { transform: 1 } }],
    ['记录不同地方的人和故事。', { action: { perceive: 2 }, linkage: { migratory: 1 }, orientation: { craft: 1 } }],
  ]),
  makeQuestion('流动与归属', '你觉得家更像？', [
    ['一块土地。', { linkage: { rooted: 2 }, action: { perceive: 1 } }],
    ['一群人。', { orientation: { emotion: 2 }, action: { transform: 1 } }],
    ['一种状态。', { action: { perceive: 1 }, linkage: { migratory: 1 } }],
    ['一个精神据点。', { linkage: { cloud: 1 }, orientation: { emotion: 1 } }],
    ['一个持续生长的空间。', { action: { build: 1, transform: 1 }, orientation: { system: 1 } }],
    ['一个随时可以回去的地方。', { linkage: { rooted: 1, migratory: 1 }, orientation: { emotion: 1 } }],
  ]),
  makeQuestion('流动与归属', '你最害怕的是？', [
    ['被困住，动弹不得。', { linkage: { migratory: 2 }, action: { perceive: 1 } }],
    ['被遗忘，没有留下痕迹。', { orientation: { craft: 1, emotion: 1 }, action: { perceive: 1 } }],
    ['没有价值，不被需要。', { action: { build: 1 }, orientation: { system: 1, emotion: 1 } }],
    ['与世界失去连接。', { orientation: { emotion: 2 }, action: { transform: 1 } }],
    ['完全麻木，不再有任何感受。', { action: { perceive: 2 }, orientation: { emotion: 1 } }],
    ['无法创造，灵感枯竭。', { action: { build: 1 }, orientation: { craft: 2 } }],
  ]),
  makeQuestion('价值与未来', '你觉得未来真正重要的社会能力是？', [
    ['社区营造能力。', { action: { transform: 2 }, orientation: { system: 1, emotion: 1 } }],
    ['土地与生态认知。', { action: { perceive: 1, build: 1 }, linkage: { rooted: 1 } }],
    ['传统技艺与手作能力。', { action: { build: 2 }, orientation: { craft: 2 } }],
    ['系统设计与组织能力。', { action: { transform: 1 }, orientation: { system: 2 } }],
    ['技术与数字协作能力。', { linkage: { cloud: 2 }, orientation: { craft: 2 } }],
    ['跨社群连接与沟通能力。', { action: { transform: 2 }, linkage: { migratory: 1 }, orientation: { emotion: 1 } }],
  ]),
  makeQuestion('价值与未来', '你最愿意长期投入时间的事情是？', [
    ['手艺。', { action: { build: 2 }, orientation: { craft: 2 } }],
    ['内容创作。', { action: { perceive: 1 }, linkage: { cloud: 1 }, orientation: { craft: 1 } }],
    ['公共空间运营。', { action: { transform: 1, build: 1 }, linkage: { rooted: 1 }, orientation: { system: 1 } }],
    ['社群关系建设。', { action: { transform: 2 }, orientation: { emotion: 1, system: 1 } }],
    ['开源协作与工具开发。', { linkage: { cloud: 2 }, action: { build: 1, transform: 1 }, orientation: { system: 1 } }],
    ['社会创新实验。', { action: { transform: 2 }, orientation: { system: 2 } }],
  ]),
  makeQuestion('价值与未来', '乡村生活最吸引你的红利是什么？', [
    ['松弛感。', { action: { perceive: 2 }, orientation: { emotion: 1 }, stage: { escape: 1 } }],
    ['掌控感。', { action: { build: 2 }, orientation: { craft: 1 } }],
    ['归属感。', { orientation: { emotion: 2 }, linkage: { rooted: 1 } }],
    ['价值感。', { action: { transform: 1, build: 1 }, orientation: { system: 1 } }],
    ['自由感。', { linkage: { migratory: 2, cloud: 1 }, action: { perceive: 1 } }],
  ]),
  makeQuestion('价值与未来', '在理想乡村未来里，你更希望自己是？', [
    ['深深扎根的人。', { linkage: { rooted: 3 }, action: { perceive: 1 } }],
    ['记录和传播的人。', { action: { perceive: 1 }, linkage: { cloud: 1 }, orientation: { craft: 1 } }],
    ['组织和连接的人。', { action: { transform: 2 }, orientation: { system: 1, emotion: 1 } }],
    ['动手改造的人。', { action: { build: 2 }, orientation: { craft: 1 } }],
    ['用技术连接城乡的人。', { linkage: { cloud: 2 }, action: { build: 1 }, orientation: { craft: 1 } }],
    ['设计规则和工具的人。', { action: { transform: 1 }, orientation: { system: 2 } }],
  ]),
  makeQuestion('价值与未来', '如果参与乡村项目，你更倾向于哪种参与方式？', [
    ['长期驻村，成为在地团队的一员。', { linkage: { rooted: 3 }, stage: { value: 1 } }],
    ['每年去几次，每次待几周，深度参与。', { linkage: { migratory: 3 }, stage: { connect: 1 } }],
    ['远程支持，平时在线上协作。', { linkage: { cloud: 3 }, orientation: { craft: 1 } }],
    ['偶尔去体验一下，保持松散连接。', { linkage: { migratory: 1, cloud: 1 }, action: { perceive: 1 }, stage: { escape: 1 } }],
  ]),
];

export const VILLAGE_PROFILES: VillageProfile[] = [
  {
    id: 'hollow_activation',
    name: '待激活空心村',
    type: '待激活空心村',
    location: '广东清远·三和村',
    summary: '闲置农房连片，基础薄弱但租金极低。适合从零搭建小空间模型，验证修缮、运营和在地关系的闭环。',
    needs: ['空间修缮', '产业导入', '村民沟通', '运营模型'],
    tags: ['老屋资源', '低成本启动', '从零到一', '长期建设'],
    scores: { open: 55, culture: 60, industry: 25, digital: 20 },
    fit: { action: ['build'], linkage: ['rooted', 'migratory'], orientation: ['craft', 'system'] },
    stage: ['connect', 'value'],
    color: '#6a4a2f',
    caseName: '三禾·稻里民宿',
    caseSummary: '广东清远三坑镇三和村通过风险兜底机制与社会资本共创温泉民宿集群，带动 40 位村民就地就业。',
  },
  {
    id: 'culture_tourism',
    name: '文旅机遇村',
    type: '文旅机遇村',
    location: '浙江安吉·余村',
    summary: '已有一定文旅流量和基础设施，需要内容策划、社群运营和新业态孵化能力的人持续注入活力。',
    needs: ['内容策划', '社群运营', '新业态孵化', '品牌传播'],
    tags: ['流量基础', '青年社群', '空间充足', '政策支持'],
    scores: { open: 90, culture: 80, industry: 65, digital: 82 },
    fit: { action: ['transform', 'perceive'], linkage: ['migratory', 'cloud'], orientation: ['emotion', 'system'] },
    stage: ['value', 'node'],
    color: '#255f50',
    caseName: 'DN余村数字游民公社',
    caseSummary: '浙江安吉余村建成全国规模领先的数字游民社区，探索“云村民→数字游民→全球合伙人”三步走入乡路径。',
  },
  {
    id: 'industry_practical',
    name: '产业实干村',
    type: '产业实干村',
    location: '宁夏中宁·枸杞产区',
    summary: '有特色农产品或加工基础，需要技术升级、品牌包装和供应链组织能力，把好东西卖出好价格。',
    needs: ['品牌包装', '电商运营', '加工技术', '供应链管理'],
    tags: ['特色物产', '产业升级', '技术赋能', '市场对接'],
    scores: { open: 60, culture: 45, industry: 88, digital: 50 },
    fit: { action: ['build', 'transform'], linkage: ['migratory', 'rooted'], orientation: ['craft', 'system'] },
    stage: ['value', 'node'],
    color: '#d65a31',
    caseName: '中宁枸杞产业链',
    caseSummary: '通过“龙头企业+合作社+农户”模式构建种植、加工、研发、电商、文旅全产业链，带动 10 万余农户增收。',
  },
  {
    id: 'suburban_new',
    name: '城郊新乡村',
    type: '城郊新乡村',
    location: '江苏无锡·桃源村',
    summary: '距城市 1 小时以内，基础设施较好，适合城乡双栖的“钟摆人”落地小业态、验证商业模式。',
    needs: ['业态孵化', '周末运营', '设计策划', '社群连接'],
    tags: ['交通便利', '基建完善', '低风险', '双栖友好'],
    scores: { open: 85, culture: 75, industry: 72, digital: 70 },
    fit: { action: ['transform', 'build'], linkage: ['migratory', 'cloud'], orientation: ['craft', 'system'] },
    stage: ['connect', 'value'],
    color: '#2d4e8f',
    caseName: '山南头整村改造',
    caseSummary: '通过“三块地”改革盘活闲置宅基地，招引美术馆、咖啡馆等 17 个业态，显著提升村集体与村民收入。',
  },
  {
    id: 'art_experiment',
    name: '艺术实验田',
    type: '艺术实验田',
    location: '福建屏南·龙潭村',
    summary: '已有艺术家和新村民聚集、文创氛围浓厚，适合创作、策展、美育和社区营造类项目扎根生长。',
    needs: ['艺术策展', '美育课程', '社群营造', '文创开发'],
    tags: ['文创氛围', '新村民社群', '古建活化', '艺术驻留'],
    scores: { open: 88, culture: 95, industry: 55, digital: 62 },
    fit: { action: ['perceive', 'transform'], linkage: ['rooted', 'migratory'], orientation: ['emotion', 'craft'] },
    stage: ['connect', 'value', 'node'],
    color: '#7a4f9a',
    caseName: '龙潭村文创振兴',
    caseSummary: '通过公益艺术教学与“新村民”招募，吸引百余位创作者入驻古村，活化古宅并带动村民收入跃升。',
  },
  {
    id: 'pristine_haven',
    name: '原生秘境村',
    type: '原生秘境村',
    location: '云南大理·云谷',
    summary: '自然景观极佳但交通不便、节奏缓慢，适合自然观察、疗愈内容创作、深度驻留和慢生活方式实验。',
    needs: ['自然记录', '疗愈内容', '生态保护', '慢生活运营'],
    tags: ['极致自然', '慢节奏', '深度驻留', '疗愈空间'],
    scores: { open: 50, culture: 70, industry: 20, digital: 25 },
    fit: { action: ['perceive'], linkage: ['rooted', 'migratory'], orientation: ['emotion'] },
    stage: ['escape', 'connect'],
    color: '#6e8d49',
    caseName: '大理云谷疗愈社区',
    caseSummary: '云南大理苍山脚下的慢生活与自然疗愈社区，以低密度、高连接的自组织共创模式吸引创意工作者旅居共创。',
  },
];

export const CCTI_TASKS: CctiTaskItem[] = [
  {
    id: 'ai_packaging',
    title: '农产品包装一页改造',
    type: '云端',
    summary: '为一个真实农产品输出命名、卖点、包装方向和 3 条短文案。',
    tags: ['数字工具', '设计', '文案'],
    fit: { action: ['perceive', 'build'], linkage: ['cloud'], orientation: ['craft', 'emotion'] },
    recommendedFor: ['ccti_bce', 'ccti_bcc', 'ccti_pcc'],
  },
  {
    id: 'public_bench',
    title: '公共长凳修缮日',
    type: '在地',
    summary: '完成一个公共空间的小修缮，记录材料、工时和前后对比。',
    tags: ['木工', '修缮', '记录'],
    fit: { action: ['build'], linkage: ['rooted'], orientation: ['craft'] },
    recommendedFor: ['ccti_brc', 'ccti_bre', 'ccti_brs'],
  },
  {
    id: 'village_archive',
    title: '村史照片数字档案',
    type: '候鸟',
    summary: '采访 3 位村民，整理 20 张老照片，形成一份轻量村史页面。',
    tags: ['档案', '访谈', '公共文化'],
    fit: { action: ['perceive'], linkage: ['migratory', 'rooted'], orientation: ['emotion', 'system'] },
    recommendedFor: ['ccti_prs', 'ccti_prc', 'ccti_pms'],
  },
  {
    id: 'children_workshop',
    title: '自然美育 45 分钟课',
    type: '探索',
    summary: '设计并试跑一节儿童自然观察课，沉淀教案、物料和复盘。',
    tags: ['儿童', '美育', '工作坊'],
    fit: { action: ['perceive'], linkage: ['migratory', 'cloud'], orientation: ['emotion', 'craft'] },
    recommendedFor: ['ccti_prc', 'ccti_pre', 'ccti_pmc'],
  },
  {
    id: 'campfire_night',
    title: '青年乡村篝火夜',
    type: '团队',
    summary: '组织 15-30 人的低门槛交流活动，目标是形成下一批任务小队。',
    tags: ['活动', '社群', '招募'],
    fit: { action: ['transform'], linkage: ['migratory', 'rooted'], orientation: ['emotion'] },
    recommendedFor: ['ccti_cre', 'ccti_crc', 'ccti_cme'],
  },
  {
    id: 'policy_sheet',
    title: '乡创项目风险清单',
    type: '云端',
    summary: '把一个项目拆成政策、产权、预算、运营和安全 5 类风险。',
    tags: ['政策', '流程', '风控'],
    fit: { action: ['perceive', 'transform'], linkage: ['cloud'], orientation: ['system'] },
    recommendedFor: ['ccti_pcs', 'ccti_pms', 'ccti_bms'],
  },
  {
    id: 'digital_nomad_week',
    title: '7 天数字游民共居试验',
    type: '候鸟',
    summary: '验证空间、网络、工作节奏和社群活动，输出一份营地复盘。',
    tags: ['营地', '远程办公', '共创'],
    fit: { action: ['transform', 'build'], linkage: ['migratory'], orientation: ['emotion', 'craft'] },
    recommendedFor: ['ccti_bme', 'ccti_cme', 'ccti_crc'],
  },
  {
    id: 'craft_microclass',
    title: '非遗手作体验课拆解',
    type: '在地',
    summary: '把一项在地技艺拆成可体验的 3 步课程，并设计报名页文案。',
    tags: ['非遗', '课程', '产品'],
    fit: { action: ['build', 'perceive'], linkage: ['rooted', 'migratory'], orientation: ['craft'] },
    recommendedFor: ['ccti_brc', 'ccti_pmc', 'ccti_pre'],
  },
  {
    id: 'team_roster',
    title: '共创小队角色招募',
    type: '团队',
    summary: '为一个乡村需求配置 4 类角色，发布招募文案并筛选候选人。',
    tags: ['组队', '人才', '资源'],
    fit: { action: ['transform'], linkage: ['cloud', 'migratory'], orientation: ['system', 'emotion'] },
    recommendedFor: ['ccti_crs', 'ccti_cmc', 'ccti_cms'],
  },
];
