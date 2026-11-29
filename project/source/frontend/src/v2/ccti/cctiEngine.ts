import {
  ActionKey,
  CCTI_ARCHETYPES,
  CCTI_AXIS,
  CCTI_QUESTIONS,
  CCTI_TASKS,
  CctiArchetype,
  CctiTaskItem,
  FatigueKey,
  LINKAGE_LABELS,
  LinkageKey,
  OrientationKey,
  STAGE_LABELS,
  StageKey,
  VILLAGE_PROFILES,
  VillageProfile,
} from './cctiData';

export interface CctiScoreBuckets {
  linkage: Record<LinkageKey, number>;
  stage: Record<StageKey, number>;
  action: Record<ActionKey, number>;
  orientation: Record<OrientationKey, number>;
  energy: Record<string, number>;
  fatigue: Record<FatigueKey, number>;
}

export interface ComputedCctiResult {
  primary: CctiArchetype;
  secondary: CctiArchetype;
  scores: CctiScoreBuckets;
  action: ActionKey;
  linkage: LinkageKey;
  orientation: OrientationKey;
  stage: StageKey;
  energy: number;
  fatigue: FatigueKey;
  drive: string;
  domain: string;
  social: string;
  positions: {
    action: number;
    linkage: number;
    orientation: number;
    stage: number;
  };
}

export interface TeamSuggestion {
  name: string;
  role: string;
  reason: string;
  archetype?: CctiArchetype;
}

export function getArchetypeById(idOrCode?: string | null): CctiArchetype | undefined {
  if (!idOrCode) return undefined;
  const norm = idOrCode.trim().toLowerCase();
  return CCTI_ARCHETYPES.find((a) => a.id === norm || a.code.toLowerCase() === norm || a.name === idOrCode.trim());
}

function dominant<K extends string>(bucket: Record<K, number>): { key: K; value: number } {
  const entries = Object.entries(bucket) as Array<[K, number]>;
  return entries.reduce(
    (best, [k, v]) => (v > best.value ? { key: k, value: v } : best),
    { key: entries[0][0], value: entries[0][1] },
  );
}

function proportionalScore<K extends string>(bucket: Record<K, number>, key: K): number {
  const total = Object.values<number>(bucket).reduce((sum, v) => sum + v, 0);
  if (!total) return 0;
  return (bucket[key] || 0) / total;
}

function ordinalPosition<K extends string>(order: K[], key: K): number {
  const idx = Math.max(0, order.indexOf(key));
  return Math.round((idx / (order.length - 1)) * 100);
}

function inferCctiStage(action: ActionKey, linkage: LinkageKey, orientation: OrientationKey): StageKey {
  if (linkage === 'cloud' && orientation === 'system') return 'node';
  if (action === 'transform' || orientation === 'system') return 'value';
  if (linkage === 'rooted') return 'connect';
  return 'escape';
}

export function calculateScores(answers: Array<number | null>): CctiScoreBuckets {
  const scores: CctiScoreBuckets = {
    linkage: { rooted: 0, migratory: 0, cloud: 0 },
    stage: { escape: 0, connect: 0, value: 0, node: 0 },
    action: { perceive: 0, build: 0, transform: 0 },
    orientation: { emotion: 0, craft: 0, system: 0 },
    energy: { full: 0, steady: 0, tired: 0, overdrawn: 0, empty: 0 },
    fatigue: { meaning: 0, body: 0, social: 0, lonely: 0 },
  };

  answers.forEach((answer, qIdx) => {
    if (answer === null || !Number.isInteger(answer)) return;
    const option = CCTI_QUESTIONS[qIdx]?.options[answer];
    if (!option) return;
    (Object.entries(option.scores) as Array<[keyof CctiScoreBuckets, Record<string, number>]>).forEach(
      ([dim, entries]) => {
        const target = scores[dim] as Record<string, number>;
        Object.entries(entries).forEach(([k, v]) => {
          target[k] = (target[k] || 0) + v;
        });
      },
    );
  });

  return scores;
}

export function computeEnergy(energyBucket: Record<string, number>): number {
  const weighted =
    (energyBucket.full || 0) * 92
    + (energyBucket.steady || 0) * 76
    + (energyBucket.tired || 0) * 56
    + (energyBucket.overdrawn || 0) * 36
    + (energyBucket.empty || 0) * 18;
  const total =
    (energyBucket.full || 0)
    + (energyBucket.steady || 0)
    + (energyBucket.tired || 0)
    + (energyBucket.overdrawn || 0)
    + (energyBucket.empty || 0);
  return total ? Math.round(weighted / total) : 72;
}

export function energyLabel(value: number): string {
  if (value >= 85) return '满电';
  if (value >= 65) return '稳定';
  if (value >= 45) return '需要休息';
  if (value >= 25) return '透支';
  return '快没电';
}

export function fatigueLabel(key?: string | null): string {
  const map: Record<string, string> = {
    meaning: '意义感疲劳',
    body: '身体过载',
    social: '关系消耗',
    lonely: '孤独型疲劳',
  };
  return (key && map[key]) || '状态波动';
}

export function computeCctiResult(answers: Array<number | null>): ComputedCctiResult {
  const scores = calculateScores(answers);
  const action = dominant(scores.action).key;
  const linkage = dominant(scores.linkage).key;
  const orientation = dominant(scores.orientation).key;
  const domStage = dominant(scores.stage);
  const stage: StageKey = domStage.value ? domStage.key : inferCctiStage(action, linkage, orientation);

  const ranked = CCTI_ARCHETYPES.map((type) => {
    let score = 0;
    if (type.action === action) score += 38;
    if (type.linkageMode === linkage) score += 34;
    if (type.orientation === orientation) score += 38;
    score += proportionalScore(scores.action, type.action) * 16;
    score += proportionalScore(scores.linkage, type.linkageMode) * 14;
    score += proportionalScore(scores.orientation, type.orientation) * 16;
    return { type, score };
  }).sort((a, b) => b.score - a.score);

  const primary = ranked[0].type;
  const secondary = ranked.find((entry) => entry.type.id !== primary.id)?.type || ranked[1].type;
  const energy = computeEnergy(scores.energy);
  const domFatigue = dominant(scores.fatigue);

  return {
    primary,
    secondary,
    scores,
    action,
    linkage: primary.linkage,
    orientation,
    stage,
    energy,
    fatigue: domFatigue.value ? domFatigue.key : 'meaning',
    drive: primary.drive,
    domain: primary.domain,
    social: primary.social,
    positions: {
      action: ordinalPosition<ActionKey>(['perceive', 'build', 'transform'], action),
      linkage: ordinalPosition<LinkageKey>(['rooted', 'migratory', 'cloud'], linkage),
      orientation: ordinalPosition<OrientationKey>(['emotion', 'craft', 'system'], orientation),
      stage: ordinalPosition<StageKey>(['escape', 'connect', 'value', 'node'], stage),
    },
  };
}

export function answersRecordToArray(record?: Record<string, number> | null): Array<number | null> {
  const arr: Array<number | null> = Array(CCTI_QUESTIONS.length).fill(null);
  if (!record) return arr;
  Object.entries(record).forEach(([k, v]) => {
    const idx = Number(k);
    if (Number.isInteger(idx) && idx >= 0 && idx < arr.length && Number.isInteger(v)) {
      arr[idx] = v;
    }
  });
  return arr;
}

export function answersArrayToRecord(answers: Array<number | null>): Record<string, number> {
  const out: Record<string, number> = {};
  answers.forEach((v, i) => {
    if (v !== null && Number.isInteger(v)) out[String(i)] = v;
  });
  return out;
}

export function getRecommendedTeam(result: ComputedCctiResult): TeamSuggestion[] {
  const roles = ['风控翻译', '现场执行', '资源链接'];
  return result.primary.pairings.map((name, index) => {
    const arch = CCTI_ARCHETYPES.find((item) => item.name === name);
    return {
      name,
      role: roles[index] || '协作补位',
      archetype: arch,
      reason: arch
        ? `补上${arch.strength}，平衡你在「${result.primary.blindspot.replace(/。$/, '')}」上的盲区。`
        : '用于补足团队结构，让创意、执行、链接和长期运营更完整。',
    };
  });
}

export function getRecommendedVillages(result: ComputedCctiResult): Array<VillageProfile & { sortScore: number; reason: string }> {
  return VILLAGE_PROFILES.map((village) => {
    let score = 0;
    const matches: string[] = [];
    if (village.fit.action.includes(result.action)) {
      score += 22;
      matches.push(CCTI_AXIS.action[result.action].label);
    }
    if (village.fit.linkage.includes(result.linkage)) {
      score += 20;
      matches.push(CCTI_AXIS.linkage[result.linkage].label);
    }
    if (village.fit.orientation.includes(result.orientation)) {
      score += 18;
      matches.push(CCTI_AXIS.orientation[result.orientation].label);
    }
    if (village.stage.includes(result.stage)) {
      score += 12;
      matches.push(STAGE_LABELS[result.stage]);
    }
    result.primary.villages.forEach((vName) => {
      if (village.type.includes(vName.replace('型', '')) || vName.includes(village.type.replace('型', ''))) {
        score += 8;
      }
    });
    const reason = matches.length
      ? `适配 ${matches.slice(0, 3).join('、')}，可先从「${village.needs[0]}」切入。`
      : '这个村庄适合作为跨类型探索样本。';
    return { ...village, sortScore: score, reason };
  }).sort((a, b) => b.sortScore - a.sortScore);
}

export function getRecommendedTasks(
  result: ComputedCctiResult,
  skillsText = '',
): Array<CctiTaskItem & { sortScore: number }> {
  const lower = skillsText.toLowerCase();
  return CCTI_TASKS.map((task) => {
    let score = 0;
    if (task.recommendedFor.includes(result.primary.id)) score += 40;
    if (task.recommendedFor.includes(result.secondary.id)) score += 16;
    if (task.fit.action?.includes(result.action)) score += 12;
    if (task.fit.linkage?.includes(result.linkage)) score += 12;
    if (task.fit.orientation?.includes(result.orientation)) score += 12;
    task.tags.forEach((tag) => {
      if (lower && lower.includes(tag.toLowerCase())) score += 5;
    });
    return { ...task, sortScore: score };
  }).sort((a, b) => b.sortScore - a.sortScore);
}

export function getPersonalizedAdvice(
  result: ComputedCctiResult,
  profile?: { mode?: string; skills?: string; availability?: string },
): string {
  const modeKey = (profile?.mode as LinkageKey | undefined) || result.linkage;
  const mode = LINKAGE_LABELS[modeKey] || LINKAGE_LABELS[result.linkage];
  const skills = profile?.skills ? `结合你的技能「${profile.skills}」，` : '';
  const avail = profile?.availability ? `在「${profile.availability}」的节奏内，` : '';
  return `${skills}${avail}建议以「${mode}」方式先完成一个可展示的小成果。你的优势在于${result.primary.strength}，最适合先和「${result.primary.pairings[0]}」型伙伴搭档，让想法、现场与交付形成闭环。`;
}

// ── 1080×1620 Canvas Share Poster Exporter (SymSoil branded) ──────────────
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): void {
  const chars = String(text).split('');
  let line = '';
  let lines = 0;
  for (let i = 0; i < chars.length; i += 1) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      line = chars[i];
      lines += 1;
      if (lines >= maxLines) return;
    } else {
      line = testLine;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y + lines * lineHeight);
  }
}

export async function exportCctiCardPng(
  result: ComputedCctiResult,
  displayName: string,
): Promise<string> {
  const width = 1080;
  const height = 1620;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 不可用');

  const type = result.primary;

  const img = await new Promise<HTMLImageElement | null>((resolve) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => resolve(null);
    el.src = type.figUrl;
  });

  ctx.fillStyle = '#f5f3e9';
  ctx.fillRect(0, 0, width, height);

  // Subtle hills background
  ctx.fillStyle = type.colors[0];
  ctx.beginPath();
  ctx.moveTo(0, height * 0.78);
  ctx.bezierCurveTo(width * 0.2, height * 0.71, width * 0.35, height * 0.86, width * 0.55, height * 0.77);
  ctx.bezierCurveTo(width * 0.75, height * 0.68, width * 0.88, height * 0.82, width, height * 0.74);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = type.colors[1];
  ctx.beginPath();
  ctx.moveTo(0, height * 0.87);
  ctx.bezierCurveTo(width * 0.25, height * 0.81, width * 0.4, height * 0.94, width * 0.62, height * 0.86);
  ctx.bezierCurveTo(width * 0.82, height * 0.81, width * 0.92, height * 0.89, width, height * 0.84);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Main card frame
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 64, 76, width - 128, height - 152, 28);
  ctx.fill();
  ctx.strokeStyle = '#173026';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Top identity header band
  ctx.fillStyle = type.colors[0];
  roundRect(ctx, 96, 110, width - 192, 330, 22);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let i = 0; i < 9; i += 1) {
    ctx.fillRect(120 + i * 92, 136, 36, 260);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 26px "PingFang SC", sans-serif';
  ctx.fillText('SYMSOIL · 共壤社区 CCTI', 132, 174);

  ctx.font = '900 76px "PingFang SC", sans-serif';
  ctx.fillText(type.name, 132, 278);

  ctx.font = '700 30px ui-monospace, monospace';
  ctx.fillText(`${type.code} · ${type.faction}`, 132, 336);

  if (img) {
    const ratio = Math.min(268 / img.width, 308 / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    ctx.drawImage(img, width - 124 - dw, 110 + (330 - dh) / 2, dw, dh);
  }

  const ink = '#173026';
  const accent = type.colors[0];

  ctx.fillStyle = ink;
  ctx.font = '800 32px "PingFang SC", sans-serif';
  ctx.fillText('你的乡创定位', 132, 560);
  ctx.fillStyle = accent;
  roundRect(ctx, 132, 574, 54, 7, 3.5);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = '30px "PingFang SC", sans-serif';
  wrapText(ctx, type.tagline, 132, 628, width - 264, 48, 3);

  const chips = [type.faction, ...type.tags.slice(0, 3), `精神电量 ${result.energy}%`];
  let chipX = 132;
  let chipY = 800;
  ctx.font = '700 24px "PingFang SC", sans-serif';
  chips.forEach((chip) => {
    const cw = ctx.measureText(chip).width + 44;
    if (chipX + cw > width - 132) {
      chipX = 132;
      chipY += 58;
    }
    ctx.fillStyle = '#e7f2ee';
    roundRect(ctx, chipX, chipY, cw, 42, 21);
    ctx.fill();
    ctx.fillStyle = '#1c4939';
    ctx.fillText(chip, chipX + 22, chipY + 29);
    chipX += cw + 12;
  });

  ctx.fillStyle = ink;
  ctx.font = '800 32px "PingFang SC", sans-serif';
  ctx.fillText('最佳互补队友', 132, 996);
  ctx.fillStyle = accent;
  roundRect(ctx, 132, 1010, 54, 7, 3.5);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = '28px "PingFang SC", sans-serif';
  wrapText(ctx, type.pairings.join(' / '), 132, 1058, width - 264, 42, 2);

  ctx.fillStyle = ink;
  ctx.font = '800 32px "PingFang SC", sans-serif';
  ctx.fillText('适配村格', 132, 1184);
  ctx.fillStyle = accent;
  roundRect(ctx, 132, 1198, 54, 7, 3.5);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = '28px "PingFang SC", sans-serif';
  wrapText(ctx, type.villages.join(' / '), 132, 1246, width - 264, 42, 2);

  ctx.fillStyle = '#e5c85b';
  roundRect(ctx, 132, 1364, width - 264, 96, 18);
  ctx.fill();
  ctx.fillStyle = '#173026';
  ctx.font = '900 30px "PingFang SC", sans-serif';
  ctx.fillText(displayName || '一位正在靠近乡村的共创者', 168, 1418);
  ctx.font = '22px "PingFang SC", sans-serif';
  ctx.fillText(`共壤 SYMSOIL · 副人格：${result.secondary.name}（${result.secondary.code}）`, 168, 1448);

  return canvas.toDataURL('image/png');
}
