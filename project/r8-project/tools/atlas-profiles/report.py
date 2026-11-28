#!/usr/bin/env python3
"""Independent full-data audit and human-readable coverage report, no network/DB."""
import hashlib
import json
from pathlib import Path
import re
from statistics import median

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'reports/atlas-profiles'
TARGET = ROOT / 'deploy/public-member/preview-ripple/public-atlas-detail.json'


def han(text):
    return len(re.findall('[\u3400-\u4dbf\u4e00-\u9fff]', text))


def no_identity(text):
    return re.sub(r'示例(?:成员|角色)\d+', '人物', text)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def metrics(profiles, edges):
    return {
        'profiles': len(profiles), 'relationships': len(edges),
        'bio_ge_35_han': sum(han(p['bio']) >= 35 for p in profiles.values()),
        'long_bio_ge_160_han': sum(han(p['longBio']) >= 160 for p in profiles.values()),
        'three_experiences': sum(len(p['experiences']) >= 3 for p in profiles.values()),
        'two_resources': sum(len(p['resources']) >= 2 for p in profiles.values()),
        'exactly_one_experience_and_resource': sum(len(p['experiences']) == len(p['resources']) == 1 for p in profiles.values()),
        'experiences_total': sum(len(p['experiences']) for p in profiles.values()),
        'resources_total': sum(len(p['resources']) for p in profiles.values()),
        'experience_text_ge_45_han': sum(han(e['text']) >= 45 for p in profiles.values() for e in p['experiences']),
        'resource_text_ge_40_han': sum(han(r['text']) >= 40 for p in profiles.values() for r in p['resources']),
        'four_part_case': sum(all(s in p['longBio'] for s in ('问题', '行动', '结果', '下一步')) for p in profiles.values()),
        'explicit_fiction_notice': sum('虚构' in p['notice'] and '非真实人物' in p['notice'] for p in profiles.values()),
        'empty_relationship_notes': sum(not e['note'].strip() for e in edges.values()),
        'relationship_notes_ge_70_han': sum(han(e['note']) >= 70 for e in edges.values()),
        'unique_bios_without_member_numbers': len({no_identity(p['bio']) for p in profiles.values()}),
        'unique_long_bios_without_member_numbers': len({no_identity(p['longBio']) for p in profiles.values()}),
        'unique_experience_texts_without_member_numbers': len({no_identity(e['text']) for p in profiles.values() for e in p['experiences']}),
        'unique_resource_texts_without_member_numbers': len({no_identity(r['text']) for p in profiles.values() for r in p['resources']}),
        'unique_relationship_notes': len({e['note'] for e in edges.values()}),
    }


def main():
    profiles, edges = json.loads(TARGET.read_text())
    baseline_path = HERE / 'public-atlas-detail.before.json'
    old_profiles, old_edges = json.loads(baseline_path.read_text())
    topics = json.loads((HERE / 'topics.json').read_text())['topics']
    protected = json.loads((HERE / 'protected-files.before.json').read_text())
    rows, edge_rows, theme_counts = [], [], {}
    for key, p in profiles.items():
        topic = topics[int(key)] if int(key) < 48 else max((t for t in topics if t[1] in p['role']), key=lambda t: len(t[1]))
        theme_counts[topic[0]] = theme_counts.get(topic[0], 0) + 1
        adjacent = {str(n) for e in edges.values() if p['id'] in e['ends'] for n in e['ends'] if n != p['id']}
        checks = {
            'identity_and_extra_fields_preserved': {k:v for k,v in p.items() if k not in ('bio','longBio','notice','experiences','resources')} == {k:v for k,v in old_profiles[key].items() if k not in ('bio','longBio','notice','experiences','resources')},
            'bio_minimum': han(p['bio']) >= 35,
            'long_bio_minimum': han(p['longBio']) >= 160,
            'three_experiences': len(p['experiences']) >= 3,
            'all_experiences_minimum': all(han(e['text']) >= 45 and e['title'] for e in p['experiences']),
            'two_resources': len(p['resources']) >= 2,
            'all_resources_minimum': all(han(r['text']) >= 40 and r['title'] for r in p['resources']),
            'four_part_case': all(x in p['longBio'] for x in ('问题', '行动', '结果', '下一步')),
            'fiction_notice': '虚构' in p['notice'] and '非真实人物' in p['notice'],
            'theme_and_sample': topic[0] in p['longBio'] and topic[7] in p['longBio'],
            'theme_boundary': topic[9] in p['longBio'],
            'actual_neighbor_named': any(profiles[n]['label'] in p['longBio'] for n in adjacent),
            'content_rewritten': all(p[f] != old_profiles[key][f] for f in ('bio','longBio','experiences','resources')),
        }
        rows.append({'id': key, 'label': p['label'], 'role': p['role'], 'theme': topic[0],
                     'bio_han': han(p['bio']), 'long_bio_han': han(p['longBio']),
                     'experiences_han': [han(e['text']) for e in p['experiences']],
                     'resources_han': [han(r['text']) for r in p['resources']],
                     'checks': checks, 'pass': all(checks.values())})
    for key, e in edges.items():
        a, b = [profiles[str(n)] for n in e['ends']]
        checks = {
            'ends_and_labels_preserved': {k:v for k,v in e.items() if k != 'note'} == {k:v for k,v in old_edges[key].items() if k != 'note'},
            'minimum_length': han(e['note']) >= 70,
            'both_members': a['label'] in e['note'] and b['label'] in e['note'],
            'both_roles': a['role'] in e['note'] and b['role'] in e['note'],
            'concrete_material': bool(re.search('《.+》', e['note'])),
            'fiction_marker': '虚构' in e['note'],
            'interaction': bool(re.search('交接|核对|试读|对照|反馈|复核', e['note'])),
        }
        edge_rows.append({'id': key, 'ends': e['ends'], 'note_han': han(e['note']), 'checks': checks, 'pass': all(checks.values())})
    protection_checks = {path: digest(ROOT / path) == sha for path, sha in protected.items()}
    before, after = metrics(old_profiles, old_edges), metrics(profiles, edges)
    lengths = {
        'bio_han': [r['bio_han'] for r in rows],
        'long_bio_han': [r['long_bio_han'] for r in rows],
        'experience_han': [n for r in rows for n in r['experiences_han']],
        'resource_han': [n for r in rows for n in r['resources_han']],
        'relationship_note_han': [r['note_han'] for r in edge_rows],
    }
    summary = {k: {'min': min(v), 'median': median(v), 'max': max(v)} for k,v in lengths.items()}
    report = {
        'scope': '只改发布副本的公开虚构数据；未部署、未操作远端、未写入数据库。',
        'method': '48组人工策划主题，结合既有角色、材料层级、实践/导览/整理/试用/复核/采录/校订分工与实际相邻人物编撰；自动检查结构及可验证质量约束，不把长度或去重等同于文学质量。',
        'target': str(TARGET.relative_to(ROOT)), 'data_sha256': digest(TARGET),
        'baseline_sha256': digest(baseline_path), 'before': before, 'after': after,
        'han_length_distribution': summary, 'theme_coverage': theme_counts,
        'profile_pass_count': sum(r['pass'] for r in rows), 'relationship_pass_count': sum(r['pass'] for r in edge_rows),
        'protected_preview_file_count': len(protection_checks), 'protected_preview_files': protection_checks,
        'protected_preview_file_pass_count': sum(protection_checks.values()),
        'protected_preview_drift': [path for path, ok in protection_checks.items() if not ok],
        'profiles': rows, 'relationships': edge_rows,
    }
    assert len(rows) == 320 and all(r['pass'] for r in rows)
    assert len(edge_rows) == 378 and all(r['pass'] for r in edge_rows)
    # Keep concurrent edits visible without losing the complete data audit.
    # Never rebase the initial snapshot or overwrite another task's files.
    assert after['unique_experience_texts_without_member_numbers'] == after['experiences_total'] == 960
    assert after['unique_resource_texts_without_member_numbers'] == after['resources_total'] == 640
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'coverage.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    text = [
        '# 共壤虚构人物与关系资料覆盖报告', '',
        report['scope'], '', report['method'], '',
        '## 范围与验证', '',
        '- 仅重写 `deploy/public-member/preview-ripple/public-atlas-detail.json` 中的文案字段。',
        '- 人物 id / role / label、全部关系 ends / labels、顶层顺序与非文案字段逐项保留。',
        f'- 预览目录其余 {len(protected)} 个既有文件中，{sum(protection_checks.values())} 个与初始哈希一致。本子任务没有写入这些脚本、页面或样式。',
        f'- 保护快照差异：{", ".join(report["protected_preview_drift"]) or "无"}。若有差异，保留初始快照与测试告警，由主代理核对其他任务的后续改动；不会覆盖或悄悄接受新哈希。',
        '- `tools/atlas-profiles/public-atlas-detail.before.json` 为可回滚的完整初始副本。',
        '- `red.txt` 保存初始不足（3个测试失败）；`red-quality.txt` 保存加强单段去重后捕获32处重复的过程；`green.txt` 保存资料完成时6项全通过的记录。随后只读回归结果见 `regression.txt`；它会继续检测其他任务后续产生的保护文件差异，不将旧的通过结果冒充当前整项目全绿。',
        '- `data-green.txt` 是检测到保护文件差异后，对5项数据专项测试的独立复验：5通过、0失败。它显式只运行资料/身份/去重/主题/关系检查，不等同于保护文件检查通过。',
        '- 初始测试中的服务关键词规则一度误报否定句，已修正为检查可执行下载/预约声明及明确资源边界；未为通过测试删除正常的否定说明。',
        '- 逐项数据检查不是实际领域试验、真人访谈、产品验收或可下载资源的证明。', '',
        '## 前后对照（由程序计算）', '', '| 指标 | 修复前 | 修复后 |', '|---|---:|---:|',
    ]
    text += [f'| {k} | {before[k]} | {after[k]} |' for k in after]
    text += ['', '## 汉字长度（不把标点和数字算作汉字）', '', '| 字段 | 最少 | 中位数 | 最多 |', '|---|---:|---:|---:|']
    text += [f'| {k} | {v["min"]} | {v["median"]} | {v["max"]} |' for k,v in summary.items()]
    text += ['', '## 主题覆盖', '', '| 既有主题 | 人物数 |', '|---|---:|']
    text += [f'| {k} | {v} |' for k,v in theme_counts.items()]
    text += ['', '## 三个不同主题的实际资料摘录', '']
    for key in ('0','14','217'):
        p = profiles[key]
        text += [f'### id={key} · {p["label"]} · {p["role"]}', '', p['longBio'], '', f'资源示例：{p["resources"][0]["text"]}', '']
    text += ['## 全部人物逐项检测', '', '下表每行通过均表示身份保留、长度、三条经历、两条资源、四段案例、虚构提示、具体主题样例、主题边界与实际邻居全部通过；完整检查布尔值见 `coverage.json`。', '',
             '| id | 人物 / 角色 | 主题 | bio汉字 | 长档案汉字 | 三条经历汉字 | 两条资源汉字 | 结果 |', '|---|---|---|---:|---:|---|---|---|']
    text += [f'| {r["id"]} | {r["label"]} / {r["role"]} | {r["theme"]} | {r["bio_han"]} | {r["long_bio_han"]} | {", ".join(map(str,r["experiences_han"]))} | {", ".join(map(str,r["resources_han"]))} | 通过 |' for r in rows]
    text += ['', '## 全部关系逐项检测', '', '| 关系id | 两端人物id | note汉字 | 身份/材料/互动/虚构标记 |', '|---|---|---:|---|']
    text += [f'| {r["id"]} | {r["ends"][0]} → {r["ends"][1]} | {r["note_han"]} | 通过 |' for r in edge_rows]
    text += ['', '## 复验命令', '', '```sh', 'python3 tools/atlas-profiles/generate.py',
             'node --test test/public-atlas-profiles.test.mjs', 'python3 tools/atlas-profiles/report.py', '```', '',
             f'数据 SHA-256：`{report["data_sha256"]}`', f'初始副本 SHA-256：`{report["baseline_sha256"]}`', '']
    (OUT / 'coverage.md').write_text('\n'.join(text))
    print(json.dumps({k:report[k] for k in ('before','after','han_length_distribution','profile_pass_count','relationship_pass_count','protected_preview_file_count','protected_preview_file_pass_count','protected_preview_drift','data_sha256')}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
