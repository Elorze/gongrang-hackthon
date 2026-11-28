#!/usr/bin/env python3
"""Expand only the fictional public atlas copy from the immutable before snapshot.

No remote calls, database writes, graph/layout edits, invented downloads or people.
Run from any directory: python3 tools/atlas-profiles/generate.py
"""
import copy
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
TARGET = ROOT / 'deploy/public-member/preview-ripple/public-atlas-detail.json'
FIELDS = ('focus', 'artifact', 'setting', 'problem', 'action', 'result', 'next', 'sample', 'check', 'boundary')
TOPICS = [dict(zip(FIELDS, row, strict=True)) for row in json.loads((HERE / 'topics.json').read_text())['topics']]
SUFFIXES = ('采录员', '校订员', '试用员', '复核员', '导览员', '整理员')


def topic_for(key, profile):
    if int(key) < 48:
        return TOPICS[int(key)]
    matches = [t for t in TOPICS if t['artifact'] in profile['role']]
    if not matches:
        raise ValueError(f'Unmapped role: {key} {profile["role"]}')
    return max(matches, key=lambda t: len(t['artifact']))


def material_for(key, profile, topic):
    if int(key) < 48:
        return topic['artifact']
    for suffix in SUFFIXES:
        if profile['role'].endswith(suffix):
            return profile['role'][:-len(suffix)]
    raise ValueError(profile['role'])


def layer_for(material):
    # Inspect only the added layer, not a word embedded in the base material
    # (e.g. 藏品索引复核单 is a review sheet, 藏品索引索引 a lookup layer).
    bases = [t['artifact'] for t in TOPICS if material.startswith(t['artifact'])]
    base = max(bases, key=len) if bases else ''
    added = material[len(base):]
    if '入门页' in added:
        return ('入口试读', '先找到第一步，再看例外；不能要求新人先读完整本说明',
                '将第一步和可暂时跳过的说明分开，读到不懂处就停下标记')
    if '索引' in added:
        return ('查找接续', '目录里的词必须能回到具体记录，不能只增加分类名',
                '用材料原名和常见叫法分别查找，核对是否回到同一条证据')
    if '复核单' in added:
        return ('证据追溯', '复核结论要能逐句回到原记，改动理由不能只写已经确认',
                '把待核句与原记编号连起来，给每一次接受或退回写下理由')
    return ('现场交接', '先说明记录发生的条件，再决定能否和另一条记录比较',
            '把现场原记与后来的解释分开放置，沿编号找回每一次修改')


def case_for(key, profile, t):
    m = material_for(key, profile, t)
    layer, principle, method = layer_for(m)
    role = profile['role']
    if int(key) < 48:
        return dict(material=m, phase='实践试作', problem=t['problem'], action=t['action'],
                    result=t['result'], next=t['next'],
                    habit=f'在{t["setting"]}做小范围试作，习惯先留一份不理想的记录，再决定要不要改方法',
                    job=f'亲手比对{t["focus"]}中的局部差异，不把第一次顺利完成当成定论',
                    exercise=f'在同一张纸上并排写下原判断与新证据，例如“{t["sample"]}”，指出哪句话仍需保留疑问')
    if role.endswith('导览员'):
        return dict(material=m, phase='入门走读',
                    problem=f'《{m}》只有步骤标题，初次阅读者看到“{t["sample"]}”时，不知道应该先填写哪一项',
                    action=f'从{t["setting"]}的一个小任务进入，示范怎样读这条样例；{method}',
                    result=f'试读稿把入口指向可见证据，并在容易误读处加了提醒：{t["check"]}',
                    next=f'让另一位角色不听口头解释再读一次，卡住的地方返回《{m}》改写，不把读完当成学会',
                    habit=f'把{t["focus"]}的术语放回具体操作中解释，宁可少讲一页，也先让新人找到开始的位置',
                    job=f'带读《{m}》，帮助第一次接触{t["focus"]}的人看懂一条记录',
                    exercise=f'先读“{t["sample"]}”，用自己的话说明记录条件；再指出哪一栏现在无法确定，允许留下空白')
    if role.endswith('整理员'):
        return dict(material=m, phase='目录整理',
                    problem=f'《{m}》按提交先后排序，关于“{t["problem"]}”的记录散在不同页，查找者容易只看到结论',
                    action=f'以{t["artifact"]}的材料名作入口，给样例、反例和待核事项建立相互指向；{method}',
                    result=f'示例目录能从“{t["sample"]}”回到问题页，尚未核实的记录仍有位置，没有被藏在最终稿后面',
                    next=f'用另一种常见叫法检索，并抽查《{m}》中的链接指向是否仍能找到原句',
                    habit=f'围绕{t["focus"]}整理材料时先问别人会用什么词来找，保留改名与原编号的对应',
                    job=f'为《{m}》建立样例、反例和待核条目的查找路径',
                    exercise=f'将“{t["sample"]}”编到样例入口，同时写明不能从它推出什么；目录里还须留出待核栏')
    if role.endswith('试用员'):
        return dict(material=m, phase='独立试用',
                    problem=f'拿到《{m}》后可以照抄栏目，却未必能发现现场的例外：{t["problem"]}',
                    action=f'在{t["setting"]}模拟独立接手，不向编写者询问答案，先照样例填写，再把无法判断的地方圈出；{method}',
                    result=f'试用手记补上停顿点，并留下“{t["sample"]}”这条反向检查线索，没有替原稿填上猜测的答案',
                    next=f'把试用中最先卡住的一步交还编写角色，仅改这一处后再试，不将一次试用描述为普遍有效',
                    habit=f'从不熟悉《{m}》的接手者立场检查{t["focus"]}，会把看似简单却需要追问的步骤写下来',
                    job=f'在不依赖口头补充的条件下，试走《{m}》的{layer}环节',
                    exercise=f'遮住解释段，只凭“{t["sample"]}”尝试接续；把不能决定的动作留在停顿栏，随后再打开说明对照')
    if role.endswith('复核员'):
        return dict(material=m, phase='证据复核',
                    problem=f'《{m}》把一条局部记录写成通用结论，原句与摘要之间少了条件：{t["check"]}',
                    action=f'将结论逐句连回{t["artifact"]}中的原始样例，标出观察、转述与推测；{method}',
                    result=f'复核单撤下越过证据的表述，并保留“{t["sample"]}”的原记；通过与待核条目分开，而不是全页盖上通过',
                    next=f'优先重查条件改变过的条目，再请编写角色解释修改依据，未获解释的结论继续标待核',
                    habit=f'核对{t["focus"]}材料时沿结论倒查原句，尤其留意为了文字简洁而消失的条件',
                    job=f'复核《{m}》中结论与原记的对应，划清已知与仍待核实的部分',
                    exercise=f'把“{t["sample"]}”当作证据卡，对照摘要逐句划线；划不出出处的句子写待核，不替作者补出依据')
    if role.endswith('采录员'):
        return dict(material=m, phase='来源采录',
                    problem=f'《{m}》收到转抄片段后缺了发生条件，下一位接手者无法判断它是否在说同一件事：{t["problem"]}',
                    action=f'在{t["setting"]}的虚构场景里先给记录编号，把原样描述、发生位置与后加注释拆开；{method}',
                    result=f'采录页保住“{t["sample"]}”中的限制条件，不能补齐的栏明确写未记录，校订时有了可对照的底稿',
                    next=f'将原记连同疑问交给实际相邻的校订或整理角色，只追问缺失条件，不要求重写一个更好看的结果',
                    habit=f'为《{m}》保存{t["focus"]}的现场线索，先保留观察者怎么说，再讨论怎样编排',
                    job=f'采录《{m}》的来源、条件与原话，使后续校订不必凭摘要猜现场',
                    exercise=f'采录示例：“{t["sample"]}”；在旁边写原记与补注两栏，缺失条件记未记录，不从常识填空')
    if role.endswith('校订员'):
        return dict(material=m, phase='修订留痕',
                    problem=f'《{m}》在转写时压缩了限制条件，读者可能把片段当作完整结论，尤其容易忽略：{t["check"]}',
                    action=f'把采录底稿与整理稿并排，逐句注明保留、改写与待问，遇到判断改变先退回原记；{method}',
                    result=f'校订稿恢复了“{t["sample"]}”中尚不确定的部分，修改理由单独可读，未确认内容没有被编辑成确定说法',
                    next=f'把待问句送回相邻采录角色，检查其补注是否真的回答问题，再决定是否接纳修改',
                    habit=f'校订{t["focus"]}资料时特别在意一句话是谁的判断，会为删掉或恢复一个词留下理由',
                    job=f'校订《{m}》的转写与修订理由，避免编辑过程中丢掉观察边界',
                    exercise=f'原记保留“{t["sample"]}”；校订栏写清哪处压缩会改变含义，再给出保留原意的改写，不新增事实')
    raise ValueError(f'Unmapped phase: {key} {role}')


def generate():
    before = json.loads((HERE / 'public-atlas-detail.before.json').read_text())
    profiles, edges = copy.deepcopy(before)
    topics = {k: topic_for(k, p) for k, p in profiles.items()}
    cases = {k: case_for(k, p, topics[k]) for k, p in profiles.items()}
    neighbors = {k: [] for k in profiles}
    for edge in edges.values():
        a, b = map(str, edge['ends'])
        neighbors[a].append(b)
        neighbors[b].append(a)
    for key, p in profiles.items():
        t, c = topics[key], cases[key]
        peer_key = neighbors[key][0]
        peer = profiles[peer_key]
        context = layer_for(c['material'])
        p['bio'] = f'{p["role"]}，关注{t["focus"]}。{c["job"]}；用具体样例说明限制，不把虚构试作写成已验证的服务。'
        p['longBio'] = (
            f'这是一份虚构档案。{p["label"]}在设定中是{p["role"]}，关注{t["focus"]}；{c["habit"]}。这类记录需要遵守一条约定：{context[1]}。'
            f'这次围绕《{c["material"]}》的{c["phase"]}留下一个小案例。问题：{c["problem"]}。'
            f'行动：{c["action"]}。结果：{c["result"]}。材料摘句：“{t["sample"]}”。下一步：{c["next"]}。'
            f'在现有示例关系中，与{peer["label"]}（{peer["role"]}）交接材料，双方先对照样例里的条件，再决定需要追问什么。'
            f'{t["boundary"]}；上述经历与结果仅用于理解角色，不代表真实履历。'
        )
        p['notice'] = '虚构示例档案，非真实人物。人物、经历、案例结果与协作均为编撰；资源是本页可读的文字示例，不代表真实库存、下载文件或已开放服务。'
        p['experiences'] = [
            {'title': f'{c["phase"]} · 找到具体问题',
             'text': f'在{t["setting"]}这一虚构实践场景中，承担{p["role"]}的分工。问题是{c["problem"]}。先把它留在《{c["material"]}》的问题栏，区分已经看见的现象与还不能下的判断。'},
            {'title': f'{c["material"]} · 实际怎样改',
             'text': f'本次示例行动：{c["action"]}。与{peer["label"]}（{peer["role"]}）交接时，附上可直接试读的一句“{t["sample"]}”，请对方指出是否缺少接续条件。'},
            {'title': f'{t["focus"]} · 保留结果与未完成处',
             'text': f'虚构案例的局部结果：{c["result"]}。下一步准备{c["next"]}。这一环节的交接约束是：{context[1]}。回看时还须核对：{t["check"]}；不把仍待确认的部分写成已经解决。'}
        ]
        p['resources'] = [
            {'title': f'{c["material"]} · 可读样例',
             'text': f'本页文字示例：“{t["sample"]}”。使用时先说清{t["focus"]}的观察或编辑条件，再按{c["phase"]}的分工接续；{context[1]}。核对提醒：{t["check"]}。仅有这段虚构样例，没有另附下载文件。'},
            {'title': f'{c["phase"]} · 接手练习',
             'text': f'虚构能力演练：{c["exercise"]}。练习时由{p["role"]}负责说明判断依据，再请伙伴复述哪里仍不明确。边界：{t["boundary"]}；此处不提供实际服务。'}
        ]
    for key, e in edges.items():
        a, b = map(str, e['ends'])
        pa, pb, ta, tb, ca, cb = profiles[a], profiles[b], topics[a], topics[b], cases[a], cases[b]
        identity = f'虚构协作：{pa["label"]}（{pa["role"]}）与{pb["label"]}（{pb["role"]}）'
        if ta['artifact'] == tb['artifact']:
            e['note'] = (
                f'{identity}围绕《{ca["material"]}》与《{cb["material"]}》交接。'
                f'前者的分工是{ca["job"]}，交出“{ta["sample"]}”这一样例；后者负责{cb["job"]}，'
                f'对照材料时重点复核：{ta["check"]}。双方把不能确认的条件留在待问栏，再反馈给记录的上一环节；不把示例中的接手写成真实服务。'
            )
        else:
            e['note'] = (
                f'{identity}进行一次跨主题材料对读。前者用《{ca["material"]}》解释“{ta["sample"]}”，'
                f'后者带来《{cb["material"]}》中的“{tb["sample"]}”。'
                f'交接时不互相代下专业结论，而是核对两份记录有没有把条件删掉：一方提醒“{ta["check"]}”，另一方反馈“{tb["check"]}”。'
                f'两人把各自材料的待核句圈出并交回原记录者角色，合作结果仅是这份虚构对读批注。'
            )
    # Guard the write surface before touching the publication copy.
    assert len(profiles) == 320 and len(edges) == 378
    for k, p in profiles.items():
        assert all(p[f] == before[0][k][f] for f in ('id','role','label'))
    for k, e in edges.items():
        assert all(e[f] == before[1][k][f] for f in ('ends','labels'))
    output = json.dumps([profiles, edges], ensure_ascii=False, indent=2) + '\n'
    TARGET.write_text(output)
    print(json.dumps({'profiles': len(profiles), 'edges': len(edges), 'themes': len(TOPICS),
                      'sha256': hashlib.sha256(output.encode()).hexdigest(), 'target': str(TARGET)}, ensure_ascii=False))


if __name__ == '__main__':
    generate()
