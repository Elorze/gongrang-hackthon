import rawCultureData from './jiuhuaCultureData.json';
import { VillageResourceRecord } from './villageResourcesData';

export interface CulturePoem {
  title: string;
  author: string;
  lines: string[];
}

export interface CultureQuiz {
  question: string;
  options: string[];
  correct: number;
  answer: string;
}

export interface CultureLook {
  title: string;
  text: string;
}

export interface CulturePhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  credit: string;
  date?: string;
  sourcePage?: string | null;
  originalUrl?: string;
  refs?: string[];
  rights?: string;
}

export interface CultureSource {
  id: string;
  title: string;
  type: string;
  date?: string;
  url?: string;
  status?: string;
  scope?: string;
}

export interface CultureClaim {
  text: string;
  refs: string[];
}

export interface CulturePeak {
  id: string;
  name: string;
  aliases: string[];
  theme: string;
  evidence: string;
  title: string;
  short: string;
  pages: string;
  x: number;
  y: number;
  sources: string[];
  claims: CultureClaim[];
  clues: { place: string }[];
  questions: string[];
  archives: string[];
  photoIds?: string[];
  visitor: {
    id: string;
    hook: string;
    intro: string;
    story: string[];
    takeaway?: string;
    refs: string[];
    quiz: CultureQuiz;
    look: CultureLook;
    poem?: CulturePoem;
  };
}

export interface CultureArchive {
  id: string;
  name: string;
  title: string;
  category: string;
  evidence: string;
  aliases: string[];
  pages: string;
  sources: string[];
  claims: CultureClaim[];
  clues: { place: string }[];
  questions: string[];
  related: string[];
  storyLinks?: string[];
  photoIds?: string[];
  visitor: {
    id: string;
    hook: string;
    intro: string;
    story: string[];
    takeaway?: string;
    refs: string[];
    themes: string[];
    poem?: CulturePoem;
    fun?: {
      id: string;
      tags?: string[];
      themes?: string[];
      look: CultureLook;
      quiz: CultureQuiz;
      estimatedRead?: number;
      refs?: string[];
    };
  };
}

export interface CultureVillage {
  id: string;
  name: string;
  kind: string;
  intro: string;
  archives: string[];
  defaultArchive: string;
  refs: string[];
  aliases?: string[];
}

export interface CulturePeakRoute {
  id: string;
  theme: string;
  title: string;
  subtitle: string;
  peaks: string[];
  prompt: string;
  deliverables: string[];
  archives: string[];
}

export interface CultureVillageRoute {
  id: string;
  title: string;
  subtitle: string;
  intro: string;
  villages: string[];
  storyByVillage?: Record<string, string>;
}

export interface JiuhuaCultureDataset {
  version: string;
  themes: { id: string; name: string }[];
  categories: { id: string; name: string }[];
  sources: CultureSource[];
  peaks: CulturePeak[];
  routes: CulturePeakRoute[];
  archives: CultureArchive[];
  villages: CultureVillage[];
  villageRoutes: CultureVillageRoute[];
  photos: CulturePhoto[];
  visitor: {
    featured: string[];
    routeCopy: Record<string, { title: string; subtitle: string; intro: string }>;
  };
}

export type StoryItem = CulturePeak | CultureArchive;

export interface ZineFieldData {
  date: string;
  place: string;
  recorder: string;
  method: string;
  materials: string;
  permission: string;
}

export interface ZineCard {
  id: string;
  draft: string;
  notes: string;
  stage: 'collected' | 'draft' | 'review';
  field: ZineFieldData;
}

export interface ZineEditorState {
  cards: ZineCard[];
}

export const CULTURE_DATA = rawCultureData as unknown as JiuhuaCultureDataset;

export const ZINE_STORAGE_KEY = 'jiuhua-atlas-editor-v1';

export const ZINE_FIELD_LABELS: Record<keyof ZineFieldData, string> = {
  date: '记录日期',
  place: '记录地点',
  recorder: '记录人',
  method: '记录方式',
  materials: '照片／录音编号',
  permission: '署名与使用许可',
};

export const ZINE_METHOD_LABELS: Record<string, string> = {
  observation: '散步发现',
  interview: '听来的故事',
  document: '阅读摘记',
  mixed: '随手记',
};

export function isArchiveItem(p: StoryItem | undefined | null): p is CultureArchive {
  return Boolean(p && 'category' in p);
}

export function getPeak(id: string | null | undefined): CulturePeak | undefined {
  if (!id) return undefined;
  return CULTURE_DATA.peaks.find((p) => p.id === id);
}

export function getArchive(id: string | null | undefined): CultureArchive | undefined {
  if (!id) return undefined;
  return CULTURE_DATA.archives.find((a) => a.id === id);
}

export function getStoryItem(id: string | null | undefined): StoryItem | undefined {
  return getPeak(id) || getArchive(id);
}

export function getCultureVillage(id: string | null | undefined): CultureVillage | undefined {
  if (!id) return undefined;
  return CULTURE_DATA.villages.find((v) => v.id === id);
}

export function getPhoto(id: string | null | undefined): CulturePhoto | undefined {
  if (!id) return undefined;
  return CULTURE_DATA.photos.find((p) => p.id === id);
}

export function getSource(id: string | null | undefined): CultureSource | undefined {
  if (!id) return undefined;
  return CULTURE_DATA.sources.find((s) => s.id === id);
}

export function getStoryPhotos(p: StoryItem | undefined): CulturePhoto[] {
  if (!p?.photoIds?.length) return [];
  return p.photoIds.map((id) => getPhoto(id)).filter((x): x is CulturePhoto => Boolean(x));
}

export function getLinkedArchivesForResourceVillage(v: VillageResourceRecord): CultureArchive[] {
  const ids = new Set<string>();
  for (const cvId of v.linkedCultureVillageIds) {
    const cv = getCultureVillage(cvId);
    if (cv) {
      cv.archives.forEach((aid) => ids.add(aid));
    }
  }
  (v.linkedExtraArchiveIds || []).forEach((aid) => ids.add(aid));
  return Array.from(ids)
    .map((id) => getArchive(id))
    .filter((a): a is CultureArchive => Boolean(a));
}

export function filterPeaks(theme = 'all', query = ''): CulturePeak[] {
  const q = query.trim().toLocaleLowerCase();
  return CULTURE_DATA.peaks.filter((p) => {
    if (theme !== 'all' && theme !== 'nature' && p.theme !== theme) return false;
    if (!q) return true;
    const text = [
      p.name,
      p.title,
      p.short,
      p.visitor.hook,
      p.visitor.intro,
      ...p.visitor.story,
      ...(p.visitor.poem?.lines || []),
      ...p.aliases,
      ...p.questions,
      ...p.claims.map((c) => c.text),
      ...p.clues.map((c) => c.place),
    ]
      .join(' ')
      .toLocaleLowerCase();
    return text.includes(q);
  });
}

export function getCultureVillageStories(
  v: CultureVillage,
  theme = 'all',
  query = '',
): CultureArchive[] {
  const q = query.trim().toLocaleLowerCase();
  const nameMatch = [v.name, v.intro, ...(v.aliases || [])]
    .join(' ')
    .toLocaleLowerCase()
    .includes(q);
  return v.archives
    .map((id) => getArchive(id))
    .filter((p): p is CultureArchive => {
      if (!p) return false;
      if (theme !== 'all' && !p.visitor.themes.includes(theme)) return false;
      if (!q || nameMatch) return true;
      const text = [
        p.name,
        p.visitor.hook,
        p.visitor.intro,
        ...p.visitor.story,
        ...(p.visitor.poem?.lines || []),
        ...p.claims.map((c) => c.text),
      ]
        .join(' ')
        .toLocaleLowerCase();
      return text.includes(q);
    });
}

export function filterCultureVillages(theme = 'all', query = ''): CultureVillage[] {
  return CULTURE_DATA.villages.filter((v) => getCultureVillageStories(v, theme, query).length > 0);
}

export function filterArchives(category = 'all', query = ''): CultureArchive[] {
  const q = query.trim().toLocaleLowerCase();
  return CULTURE_DATA.archives.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (!q) return true;
    const text = [
      p.name,
      p.title,
      p.visitor.hook,
      p.visitor.intro,
      ...p.visitor.story,
      ...(p.visitor.poem?.lines || []),
      ...p.aliases,
      ...p.claims.map((c) => c.text),
    ]
      .join(' ')
      .toLocaleLowerCase();
    return text.includes(q);
  });
}

export function filterSources(group = 'all', query = ''): CultureSource[] {
  const q = query.trim().toLocaleLowerCase();
  return CULTURE_DATA.sources.filter((r) => {
    if (group !== 'all' && !r.id.startsWith(group)) return false;
    if (!q) return true;
    return [r.id, r.title, r.type, r.date || '', r.status || '', r.scope || '']
      .join(' ')
      .toLocaleLowerCase()
      .includes(q);
  });
}

export function getSourceUses(sourceId: string): { id: string; name: string; archive: boolean }[] {
  const all: StoryItem[] = [...CULTURE_DATA.peaks, ...CULTURE_DATA.archives];
  return all
    .filter(
      (p) =>
        p.claims.some((c) => c.refs.includes(sourceId)) ||
        p.visitor.refs.includes(sourceId),
    )
    .map((p) => ({
      id: p.id,
      name: p.name,
      archive: isArchiveItem(p),
    }));
}

export function getVillageEntryStory(
  v: CultureVillage,
  villageRouteId?: string | null,
): string {
  const route = CULTURE_DATA.villageRoutes.find(
    (r) => r.id === villageRouteId && r.villages.includes(v.id),
  );
  const mapped = route?.storyByVillage?.[v.id];
  return mapped && v.archives.includes(mapped) ? mapped : v.defaultArchive;
}

export function estimateReadSeconds(p: CultureArchive): number {
  return (
    p.visitor.fun?.estimatedRead ||
    Math.max(30, Math.ceil(p.visitor.story.join('').length / 25) * 5)
  );
}

export function sanitizeField(raw?: Partial<ZineFieldData>): ZineFieldData {
  const field: ZineFieldData = {
    date: typeof raw?.date === 'string' ? raw.date : '',
    place: typeof raw?.place === 'string' ? raw.place : '',
    recorder: typeof raw?.recorder === 'string' ? raw.recorder : '',
    method: typeof raw?.method === 'string' ? raw.method : '',
    materials: typeof raw?.materials === 'string' ? raw.materials : '',
    permission: typeof raw?.permission === 'string' ? raw.permission : '',
  };
  if (!Object.prototype.hasOwnProperty.call(ZINE_METHOD_LABELS, field.method)) {
    field.method = '';
  }
  if (
    field.date &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(field.date) ||
      Number.isNaN(Date.parse(field.date)) ||
      new Date(field.date).toISOString().slice(0, 10) !== field.date)
  ) {
    field.date = '';
  }
  return field;
}

export function sanitizeZine(raw: unknown): ZineEditorState {
  const seen = new Set<string>();
  const rawCards = (raw as { cards?: unknown[] } | null)?.cards;
  if (!Array.isArray(rawCards)) return { cards: [] };
  const cards: ZineCard[] = [];
  for (const itemRaw of rawCards) {
    const c = itemRaw as Partial<ZineCard> | null;
    if (!c || typeof c.id !== 'string' || !getStoryItem(c.id) || seen.has(c.id)) continue;
    seen.add(c.id);
    const stage =
      c.stage === 'collected' || c.stage === 'draft' || c.stage === 'review'
        ? c.stage
        : 'collected';
    cards.push({
      id: c.id,
      draft: typeof c.draft === 'string' ? c.draft : '',
      notes: typeof c.notes === 'string' ? c.notes : '',
      stage,
      field: sanitizeField(c.field),
    });
  }
  return { cards };
}

export function loadZineFromStorage(): { state: ZineEditorState; canStore: boolean } {
  try {
    const raw = localStorage.getItem(ZINE_STORAGE_KEY);
    return {
      state: sanitizeZine(raw ? JSON.parse(raw) : { cards: [] }),
      canStore: true,
    };
  } catch {
    return { state: { cards: [] }, canStore: false };
  }
}

export function saveZineToStorage(editor: ZineEditorState): boolean {
  try {
    localStorage.setItem(ZINE_STORAGE_KEY, JSON.stringify(editor));
    return true;
  } catch {
    return false;
  }
}

export function collectZineCards(editor: ZineEditorState, ids: string[]): ZineEditorState {
  const next = sanitizeZine(editor);
  for (const id of ids) {
    if (getStoryItem(id) && !next.cards.some((c) => c.id === id)) {
      next.cards.push({
        id,
        draft: '',
        notes: '',
        stage: 'collected',
        field: sanitizeField(),
      });
    }
  }
  return next;
}

export function mergeZineCards(editor: ZineEditorState, incoming: unknown): ZineEditorState {
  const next = sanitizeZine(editor);
  for (const c of sanitizeZine(incoming).cards) {
    const existing = next.cards.find((x) => x.id === c.id);
    if (!existing) {
      next.cards.push(c);
    } else {
      if (!existing.draft) existing.draft = c.draft;
      if (!existing.notes) existing.notes = c.notes;
      (Object.keys(ZINE_FIELD_LABELS) as (keyof ZineFieldData)[]).forEach((k) => {
        if (!existing.field[k]) existing.field[k] = c.field[k];
      });
    }
  }
  return next;
}

export function reorderZineCards(editor: ZineEditorState, id: string, delta: number): ZineEditorState {
  const next = sanitizeZine(editor);
  const i = next.cards.findIndex((c) => c.id === id);
  const j = i + delta;
  if (i >= 0 && j >= 0 && j < next.cards.length) {
    const tmp = next.cards[i];
    next.cards[i] = next.cards[j];
    next.cards[j] = tmp;
  }
  return next;
}

export function removeZineCard(editor: ZineEditorState, id: string): ZineEditorState {
  return { cards: sanitizeZine(editor).cards.filter((c) => c.id !== id) };
}

function fieldLines(c: ZineCard): string[] {
  return (Object.entries(ZINE_FIELD_LABELS) as [keyof ZineFieldData, string][])
    .filter(([k]) => Boolean(c.field[k]))
    .map(([k, labelText]) => {
      const value = k === 'method' ? ZINE_METHOD_LABELS[c.field[k]] || c.field[k] : c.field[k];
      return `- ${labelText}：${value}`;
    });
}

export function exportZineChecklist(editor: ZineEditorState): string {
  const chunks = [
    '# 九华文化探索地图 · 灵感清单',
    `版本 ${CULTURE_DATA.version}`,
    '把喜欢的地方、故事与小发现收在一起。',
  ];
  sanitizeZine(editor).cards.forEach((c, i) => {
    const p = getStoryItem(c.id);
    if (!p) return;
    const look = isArchiveItem(p) ? p.visitor.fun?.look : p.visitor.look;
    chunks.push(
      `## ${i + 1}. ${p.name}｜${p.visitor.hook}`,
      ...fieldLines(c),
      ...(look ? [`- [ ] ${look.title}：${look.text}`] : []),
      '### 我的笔记',
      c.notes || '（留白）',
    );
  });
  return `${chunks.join('\n\n')}\n`;
}

export function exportZineMarkdown(editor: ZineEditorState): string {
  const refs = new Set<string>();
  const chunks = ['# 九华文化探索地图 · 我的小册子', `版本 ${CULTURE_DATA.version}`];
  sanitizeZine(editor).cards.forEach((c, i) => {
    const p = getStoryItem(c.id);
    if (!p) return;
    const look = isArchiveItem(p) ? p.visitor.fun?.look : p.visitor.look;
    const quiz = isArchiveItem(p) ? p.visitor.fun?.quiz : p.visitor.quiz;
    (p.visitor.refs || []).forEach((id) => refs.add(id));
    chunks.push(
      `## ${i + 1}. ${p.name}｜${p.visitor.hook}`,
      p.visitor.intro,
      ...p.visitor.story,
      ...(p.visitor.poem
        ? [
            '### 读两句诗',
            `${p.visitor.poem.author} · 《${p.visitor.poem.title}》节选`,
            p.visitor.poem.lines.map((line) => `> ${line}`).join('\n'),
          ]
        : []),
      ...(p.visitor.takeaway ? [p.visitor.takeaway] : []),
      ...(look ? ['### 一个小发现', look.title, look.text] : []),
      ...(quiz ? ['### 猜猜看', quiz.question, quiz.answer] : []),
    );
    if (p.photoIds?.length) {
      chunks.push(
        '### 配图',
        ...p.photoIds
          .map((id) => getPhoto(id))
          .filter((ph): ph is CulturePhoto => Boolean(ph))
          .map(
            (photo) =>
              `- ${photo.caption}｜${photo.credit}｜${photo.date || ''}\n  [图片](${photo.src})${photo.sourcePage ? ` · [来源文章](${photo.sourcePage})` : ''}`,
          ),
      );
    }
    const fLines = fieldLines(c);
    chunks.push(
      '### 我的正文',
      c.draft || '（留白）',
      '### 我的笔记',
      c.notes || '（留白）',
      ...(fLines.length ? ['### 素材信息', ...fLines] : []),
    );
  });
  chunks.push(
    '## 延伸阅读',
    ...CULTURE_DATA.sources
      .filter((r) => refs.has(r.id))
      .map((r) => `- ${r.title}${r.date ? `｜${r.date}` : ''}${r.url ? `\n  ${r.url}` : ''}`),
  );
  return `${chunks.join('\n\n')}\n`;
}

export function triggerTextDownload(text: string, filename: string, mimeType: string) {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
