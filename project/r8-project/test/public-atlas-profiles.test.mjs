import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const load = p => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const [profiles, edges] = load('deploy/public-member/preview-ripple/public-atlas-detail.json');
const [beforeProfiles, beforeEdges] = load('tools/atlas-profiles/public-atlas-detail.before.json');
const han = s => (s?.match(/\p{Script=Han}/gu) || []).length;
const stripIdentity = s => s.replace(/示例(?:成员|角色)\d+/g, '人物');
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

test('人物与关系的身份、顺序及全部非文案字段保持不变', () => {
  assert.equal(Object.keys(profiles).length, 320);
  assert.equal(Object.keys(edges).length, 378);
  assert.deepEqual(Object.keys(profiles), Object.keys(beforeProfiles));
  assert.deepEqual(Object.keys(edges), Object.keys(beforeEdges));
  for (const [id, p] of Object.entries(profiles)) {
    assert.deepEqual(Object.keys(p).sort(), Object.keys(beforeProfiles[id]).sort(), id);
    for (const key of Object.keys(p).filter(k => !['bio','longBio','notice','experiences','resources'].includes(k))) {
      assert.deepEqual(p[key], beforeProfiles[id][key], `${id}.${key}`);
    }
  }
  for (const [id, e] of Object.entries(edges)) {
    assert.deepEqual(Object.keys(e).sort(), Object.keys(beforeEdges[id]).sort(), id);
    for (const key of Object.keys(e).filter(k => k !== 'note')) assert.deepEqual(e[key], beforeEdges[id][key], `${id}.${key}`);
  }
});

test('320份档案逐项具有可读案例、三段经历、两份可直接阅读的资源', () => {
  failures.length = 0;
  for (const [id, p] of Object.entries(profiles)) {
    check(han(p.bio) >= 35, `${id}: bio不足35汉字`);
    check(han(p.longBio) >= 160, `${id}: longBio不足160汉字`);
    check(/虚构/.test(p.notice) && /非真实人物/.test(p.notice), `${id}: 缺少明确虚构提示`);
    for (const marker of ['问题', '行动', '结果', '下一步']) check(p.longBio.includes(marker), `${id}: 案例缺少${marker}`);
    check(p.experiences.length >= 3, `${id}: 经历少于3条`);
    check(p.resources.length >= 2, `${id}: 资源少于2条`);
    for (const [i, e] of p.experiences.entries()) {
      check(Boolean(e.title?.trim()) && han(e.text) >= 45, `${id}: 经历${i}不足45汉字或无标题`);
    }
    for (const [i, r] of p.resources.entries()) {
      check(Boolean(r.title?.trim()) && han(r.text) >= 40, `${id}: 资源${i}不足40汉字或无标题`);
      check(/示例|虚构/.test(r.text), `${id}: 资源${i}未标记示例`);
    }
    check(!/从一个小问题开始|希望在协作中听见不同经验|可共同交流.+的方法与基础步骤|虚构的共学材料。/.test(JSON.stringify(p)), `${id}: 仍含旧泛化占位文案`);
    // Match actionable claims, not negated boundaries such as “不借用真实成员的话”.
    check(!/https?:|点击下载|下载地址|可立即预约|已通过认证/.test(JSON.stringify(p)), `${id}: 不应伪造真实服务或下载`);
    check(/不代表真实库存、下载文件或已开放服务/.test(p.notice), `${id}: 资源边界不明确`);
  }
  assert.equal(failures.length, 0, `${failures.length}项不合格；前24项：\n${failures.slice(0,24).join('\n')}`);
});

test('去掉人物编号后，全部简介、长档案、经历和资源仍唯一', () => {
  for (const field of ['bio', 'longBio', 'experiences', 'resources']) {
    const values = Object.values(profiles).map(p => stripIdentity(typeof p[field] === 'string' ? p[field] : JSON.stringify(p[field])));
    assert.equal(new Set(values).size, 320, `${field}不得只更换人物编号`);
  }
});

test('每一条经历与资源正文去编号后仍不重复，且与既有主题及真实邻接关系相符', () => {
  const topics = load('tools/atlas-profiles/topics.json').topics;
  for (const field of ['experiences', 'resources']) {
    const texts = Object.values(profiles).flatMap(p => p[field].map(x => stripIdentity(x.text)));
    assert.equal(new Set(texts).size, texts.length, `${field}中的单条正文重复`);
  }
  for (const [id,p] of Object.entries(profiles)) {
    const original = beforeProfiles[id];
    const topic = Number(id) < 48 ? topics[Number(id)] : topics.filter(t => original.role.includes(t[1])).sort((a,b) => b[1].length-a[1].length)[0];
    assert.ok(topic, `${id}: 未映射既有主题`);
    assert.ok(p.longBio.includes(topic[0]) && p.longBio.includes(topic[7]), `${id}: 案例缺少主题具体样例`);
    assert.ok(p.longBio.includes(topic[9]), `${id}: 缺少本主题边界`);
    const neighborIds = Object.values(edges).filter(e => e.ends.includes(p.id)).flatMap(e => e.ends).filter(n => n !== p.id);
    assert.ok(neighborIds.some(n => p.longBio.includes(profiles[String(n)].label)), `${id}: 协作伙伴不是现有邻居`);
  }
});

test('378条关系都有两端人物、角色、材料与具体协作说明', () => {
  const bad = [];
  for (const [id, e] of Object.entries(edges)) {
    const [a,b] = e.ends.map(k => profiles[String(k)]);
    if (!a || !b || han(e.note) < 70 || !e.note.includes(a.label) || !e.note.includes(b.label)
      || !e.note.includes(a.role) || !e.note.includes(b.role) || !/虚构/.test(e.note)
      || !/《.+》/.test(e.note) || !/交接|核对|试读|对照|反馈|复核/.test(e.note)) bad.push(id);
  }
  assert.deepEqual(bad, [], `${bad.length}条关系不完整，前20条：${bad.slice(0,20)}`);
  assert.equal(new Set(Object.values(edges).map(e => e.note)).size, 378);
});

test('既有脚本匹配原始快照或逐文件审查批准的并行修改，不静默重置基线', () => {
  const hashes = load('tools/atlas-profiles/protected-files.before.json');
  const approved = load('reports/approved-parallel-files.json');
  for (const [path, review] of Object.entries(approved)) {
    assert.equal(review.before, hashes[path], `${path}: 原始快照不可被替换`);
    assert.ok(review.reason?.trim(), `${path}: 缺少并行修改说明`);
  }
  for (const [path, hash] of Object.entries(hashes)) {
    const expected=approved[path]?.approved??hash;
    assert.equal(createHash('sha256').update(readFileSync(resolve(root,path))).digest('hex'), expected, path);
  }
});
