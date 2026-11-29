import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { extractApiError } from '../community/bountyApi';
import '../community/brain-shell.css';
import {
  AGE_OPTIONS,
  AVAILABILITY_OPTIONS,
  ActionKey,
  CCTI_ARCHETYPES,
  CCTI_AXIS,
  CCTI_QUESTIONS,
  CctiArchetype,
  GROWTH_STAGES,
  LINKAGE_LABELS,
  LinkageKey,
  OCCUPATION_OPTIONS,
  PROVINCE_REGIONS,
  STAGE_LABELS,
} from './cctiData';
import {
  ComputedCctiResult,
  answersArrayToRecord,
  answersRecordToArray,
  computeCctiResult,
  energyLabel,
  exportCctiCardPng,
  fatigueLabel,
  getArchetypeById,
  getPersonalizedAdvice,
  getRecommendedTasks,
  getRecommendedTeam,
  getRecommendedVillages,
} from './cctiEngine';
import {
  CctiProfileFields,
  CctiProfileRecord,
  CctiResultHistoryItem,
  fetchMyCcti,
  saveMyCctiProfile,
  submitMyCcti,
} from './cctiApi';
import './ccti.css';

type CctiTab = 'test' | 'result' | 'atlas';

const EMPTY_PROFILE: CctiProfileFields = {
  displayName: '',
  city: '',
  skills: '',
  mode: 'migratory',
  availability: '一次周末',
  contact: '',
  age: '',
  occupation: '',
};

export const V2CctiPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') as CctiTab | null;

  const [tab, setTab] = useState<CctiTab>(
    requestedTab && ['test', 'result', 'atlas'].includes(requestedTab) ? requestedTab : 'test',
  );
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<CctiProfileRecord | null>(null);
  const [history, setHistory] = useState<CctiResultHistoryItem[]>([]);

  // Quiz state
  const [answers, setAnswers] = useState<Array<number | null>>(() =>
    Array(CCTI_QUESTIONS.length).fill(null),
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Profile editor state (bound to user account)
  const [profileForm, setProfileForm] = useState<CctiProfileFields>(EMPTY_PROFILE);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);

  // Share / export state
  const [exportingPng, setExportingPng] = useState(false);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);

  // Atlas filter & modal
  const [atlasFilter, setAtlasFilter] = useState<'all' | ActionKey>('all');
  const [atlasModal, setAtlasModal] = useState<CctiArchetype | null>(null);

  const switchTab = useCallback(
    (next: CctiTab) => {
      setTab(next);
      setSearchParams({ tab: next }, { replace: true });
    },
    [setSearchParams],
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetchMyCcti();
        if (!alive) return;
        setRecord(res.record);
        setHistory(res.history || []);
        if (res.record) {
          setProfileForm({
            displayName: res.record.profile.displayName || '',
            city: res.record.profile.city || '',
            skills: res.record.profile.skills || '',
            mode: res.record.profile.mode || res.record.linkage || 'migratory',
            availability: res.record.profile.availability || '一次周末',
            contact: res.record.profile.contact || '',
            age: res.record.profile.age || '',
            occupation: res.record.profile.occupation || '',
          });
          const savedArr = answersRecordToArray(res.record.answers);
          if (savedArr.some((v) => v !== null)) {
            setAnswers(savedArr);
          }
          if (!requestedTab) {
            setTab('result');
          }
        } else if (requestedTab === 'result') {
          setTab('test');
        }
      } catch {
        // user can still take the quiz
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [requestedTab]);

  const answeredCount = useMemo(() => answers.filter((a) => a !== null).length, [answers]);
  const allAnswered = answeredCount === CCTI_QUESTIONS.length;

  const computedResult: ComputedCctiResult | null = useMemo(() => {
    if (record && Object.keys(record.answers || {}).length > 0) {
      return computeCctiResult(answersRecordToArray(record.answers));
    }
    if (record?.personality?.primaryId) {
      const arch = getArchetypeById(record.personality.primaryId);
      if (arch) {
        const fallback = computeCctiResult(Array(CCTI_QUESTIONS.length).fill(0));
        return {
          ...fallback,
          primary: arch,
          secondary: getArchetypeById(record.personality.secondaryId) || fallback.secondary,
          energy: typeof record.energy === 'number' ? record.energy : fallback.energy,
        };
      }
    }
    if (allAnswered) {
      return computeCctiResult(answers);
    }
    return null;
  }, [record, answers, allAnswered]);

  const livePreviewResult = useMemo(() => {
    if (answeredCount === 0) return null;
    return computeCctiResult(answers);
  }, [answers, answeredCount]);

  const handleSelectOption = (optionIdx: number) => {
    setSubmitError(null);
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIdx] = optionIdx;
      return next;
    });
    if (currentIdx < CCTI_QUESTIONS.length - 1) {
      window.setTimeout(() => {
        setCurrentIdx((idx) => Math.min(CCTI_QUESTIONS.length - 1, idx + 1));
      }, 150);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!allAnswered) {
      const firstMissing = answers.findIndex((a) => a === null);
      if (firstMissing >= 0) setCurrentIdx(firstMissing);
      setSubmitError(`还有 ${CCTI_QUESTIONS.length - answeredCount} 道题未完成，已为你定位到未答题。`);
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const computed = computeCctiResult(answers);
      const ansRecord = answersArrayToRecord(answers);
      const payload = {
        answers: ansRecord,
        personality: {
          primaryId: computed.primary.id,
          primaryCode: computed.primary.code,
          primaryName: computed.primary.name,
          secondaryId: computed.secondary.id,
          secondaryCode: computed.secondary.code,
          secondaryName: computed.secondary.name,
          action: computed.action,
          linkage: computed.linkage,
          orientation: computed.orientation,
          stage: computed.stage,
          drive: computed.drive,
          domain: computed.domain,
          social: computed.social,
          energy: computed.energy,
          fatigue: computed.fatigue,
          scores: computed.scores as unknown as Record<string, Record<string, number>>,
        },
        profile: {
          ...profileForm,
          mode: profileForm.mode || computed.linkage,
        },
        energy: computed.energy,
        stage: computed.stage,
        linkage: computed.linkage,
        action: computed.action,
        orientation: computed.orientation,
      };
      const res = await submitMyCcti(payload);
      setRecord(res.record);
      setProfileForm((prev) => ({
        ...prev,
        mode: res.record.profile.mode || computed.linkage,
      }));
      const refreshed = await fetchMyCcti();
      setHistory(refreshed.history || []);
      switchTab('result');
    } catch (err) {
      setSubmitError(extractApiError(err, '提交失败，请稍后重试'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartRetest = () => {
    setAnswers(Array(CCTI_QUESTIONS.length).fill(null));
    setCurrentIdx(0);
    setSubmitError(null);
    switchTab('test');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileFeedback(null);
    try {
      const updated = await saveMyCctiProfile(profileForm);
      setRecord(updated);
      setProfileFeedback('已保存到你的共壤账号档案，可在「成员图」和「我的」页面随时查看。');
    } catch (err) {
      setProfileFeedback(extractApiError(err, '保存失败，请先完成一次 CCTI 测试'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDownloadPoster = async () => {
    if (!computedResult) return;
    setExportingPng(true);
    try {
      const url = await exportCctiCardPng(computedResult, profileForm.displayName);
      const a = document.createElement('a');
      a.href = url;
      a.download = `共壤CCTI_${computedResult.primary.code}_${computedResult.primary.name}.png`;
      a.click();
    } catch {
      setCopyMessage('生成海报失败，请稍后重试。');
    } finally {
      setExportingPng(false);
    }
  };

  const handleCopySummary = async () => {
    if (!computedResult) return;
    const text = `我在共壤 SYMSOIL 完成了 CCTI 乡创人格测试！\n主型：${computedResult.primary.name}（${computedResult.primary.code}）· 副型：${computedResult.secondary.name}\n精神电量：${computedResult.energy}%（${energyLabel(computedResult.energy)}）· 成长阶段：${STAGE_LABELS[computedResult.stage]}\n最佳互补队友：${computedResult.primary.pairings.join(' / ')}\n适配村格：${computedResult.primary.villages.join(' / ')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage('已复制分享文案到剪贴板！');
      window.setTimeout(() => setCopyMessage(null), 2600);
    } catch {
      setCopyMessage('浏览器未授权剪贴板，请手动复制。');
    }
  };

  const currentQuestion = CCTI_QUESTIONS[currentIdx];
  const progressPct = Math.round((answeredCount / CCTI_QUESTIONS.length) * 100);

  const filteredArchetypes = useMemo(() => {
    if (atlasFilter === 'all') return CCTI_ARCHETYPES;
    return CCTI_ARCHETYPES.filter((a) => a.action === atlasFilter);
  }, [atlasFilter]);

  const recommendedTeam = useMemo(
    () => (computedResult ? getRecommendedTeam(computedResult) : []),
    [computedResult],
  );
  const recommendedVillages = useMemo(
    () => (computedResult ? getRecommendedVillages(computedResult).slice(0, 3) : []),
    [computedResult],
  );
  const recommendedTasks = useMemo(
    () => (computedResult ? getRecommendedTasks(computedResult, profileForm.skills).slice(0, 4) : []),
    [computedResult, profileForm.skills],
  );

  return (
    <div className="brain-page" data-testid="ccti-page">
      <div className="brain-container">
        <div className="ccti-page">
          {/* Top bar */}
        <header className="ccti-page-header">
          <div>
            <Link to="/v2/members" className="ccti-btn-ghost" style={{ paddingLeft: 0 }}>
              ← 返回「成员图」3D 关系星图
            </Link>
            <h1>CCTI 乡创人格与协作图谱</h1>
            <p>
              三维定位：行为倾向（感知 P / 建造 B / 转化 C）× 城乡联结（在地 R / 流动 M / 云端 C）× 价值本位（情感 E / 技艺 C / 组织 S）
            </p>
          </div>
          <div className="ccti-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'test'}
              className={`ccti-tab-btn${tab === 'test' ? ' is-active' : ''}`}
              onClick={() => switchTab('test')}
            >
              人格测评（30题）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'result'}
              className={`ccti-tab-btn${tab === 'result' ? ' is-active' : ''}`}
              disabled={!computedResult}
              onClick={() => switchTab('result')}
            >
              我的报告与档案
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'atlas'}
              className={`ccti-tab-btn${tab === 'atlas' ? ' is-active' : ''}`}
              onClick={() => switchTab('atlas')}
            >
              27 类人格图鉴
            </button>
          </div>
        </header>

        {loading ? (
          <div className="ccti-card">正在加载你的 CCTI 状态…</div>
        ) : null}

        {/* TAB 1: 30-Question Quiz */}
        {!loading && tab === 'test' ? (
          <section className="ccti-card" aria-label="CCTI 30道场景题">
            <div className="ccti-question-meta">
              <span className="ccti-scene-pill">场景：{currentQuestion.scene}</span>
              <span>
                第 <strong>{currentIdx + 1}</strong> / {CCTI_QUESTIONS.length} 题 · 已作答 {answeredCount} 题（{progressPct}%）
              </span>
            </div>

            <div className="ccti-progress-bar" aria-hidden="true">
              <div className="ccti-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>

            <h2 className="ccti-question-title">{currentQuestion.title}</h2>

            <div className="ccti-options-grid">
              {currentQuestion.options.map((opt, idx) => {
                const selected = answers[currentIdx] === idx;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    className={`ccti-option-btn${selected ? ' is-selected' : ''}`}
                    onClick={() => handleSelectOption(idx)}
                  >
                    <span className="ccti-option-key">{opt.key}</span>
                    <span className="ccti-option-text">
                      <strong>{opt.label}</strong>
                      <small>{opt.helper}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            {livePreviewResult ? (
              <div style={{ marginTop: 14, fontSize: 12.5, color: '#4d645a' }}>
                当前实时倾向：{CCTI_AXIS.action[livePreviewResult.action].label} ·{' '}
                {CCTI_AXIS.linkage[livePreviewResult.linkage].label} ·{' '}
                {CCTI_AXIS.orientation[livePreviewResult.orientation].label}本位（约{' '}
                <strong>{livePreviewResult.primary.name}</strong>）
              </div>
            ) : null}

            {submitError ? (
              <p style={{ color: '#b42318', fontSize: 13, marginTop: 12 }}>{submitError}</p>
            ) : null}

            <div className="ccti-test-footer">
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="ccti-btn-secondary"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                >
                  上一题
                </button>
                <button
                  type="button"
                  className="ccti-btn-secondary"
                  disabled={currentIdx === CCTI_QUESTIONS.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(CCTI_QUESTIONS.length - 1, i + 1))}
                >
                  下一题
                </button>
              </div>

              <button
                type="button"
                className="ccti-btn-primary"
                disabled={submitting || !allAnswered}
                onClick={() => void handleSubmitQuiz()}
              >
                {submitting
                  ? '正在生成并绑定到我的账号…'
                  : allAnswered
                  ? '完成测试并绑定到我的账号 ✓'
                  : `请先完成全部 30 题（还差 ${CCTI_QUESTIONS.length - answeredCount} 题）`}
              </button>
            </div>

            <div className="ccti-question-dots" aria-label="题号快速跳转">
              {CCTI_QUESTIONS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`ccti-dot-btn${idx === currentIdx ? ' is-current' : answers[idx] !== null ? ' is-answered' : ''}`}
                  onClick={() => setCurrentIdx(idx)}
                  title={`第 ${idx + 1} 题`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {/* TAB 2: Result Report & Account-Bound Profile */}
        {!loading && tab === 'result' && computedResult ? (
          <>
            {/* Hero */}
            <section
              className="ccti-result-hero"
              style={{
                background: `linear-gradient(125deg, ${computedResult.primary.colors[0]} 0%, ${computedResult.primary.colors[1]} 100%)`,
              }}
            >
              <div className="ccti-result-hero-info">
                <span className="ccti-result-hero-code">
                  #{computedResult.primary.number} · {computedResult.primary.code} · {computedResult.primary.faction}
                </span>
                <h2>{computedResult.primary.name}</h2>
                <p>{computedResult.primary.tagline}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
                  <span className="ccti-result-hero-code">
                    副人格：{computedResult.secondary.name}（{computedResult.secondary.code}）
                  </span>
                  <span className="ccti-result-hero-code">
                    成长阶段：{STAGE_LABELS[computedResult.stage]}
                  </span>
                  <span className="ccti-result-hero-code">
                    精神电量：{computedResult.energy}% · {energyLabel(computedResult.energy)}
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
                  <button
                    type="button"
                    className="ccti-btn-secondary"
                    disabled={exportingPng}
                    onClick={() => void handleDownloadPoster()}
                  >
                    {exportingPng ? '正在生成海报…' : '下载 1080×1620 人格海报'}
                  </button>
                  <button
                    type="button"
                    className="ccti-btn-secondary"
                    onClick={() => void handleCopySummary()}
                  >
                    复制分享文案
                  </button>
                  <button
                    type="button"
                    className="ccti-btn-secondary"
                    onClick={handleStartRetest}
                  >
                    重新测试
                  </button>
                </div>
                {copyMessage ? (
                  <p style={{ marginTop: 8, fontSize: 12.5 }}>{copyMessage}</p>
                ) : null}
              </div>

              <div className="ccti-result-hero-art">
                <img
                  src={computedResult.primary.figUrl}
                  alt={computedResult.primary.name}
                />
                <small style={{ color: '#4d6058', marginTop: 6 }}>
                  {computedResult.primary.code} · {computedResult.primary.name}
                </small>
              </div>
            </section>

            {/* 3D Axis + Energy & Stage */}
            <div className="ccti-grid-2">
              <section className="ccti-card">
                <h3 style={{ marginTop: 0 }}>三维人格坐标</h3>
                <div className="ccti-axis-row">
                  <div className="ccti-axis-head">
                    <span>感知 (P)</span>
                    <strong>行为轴：{CCTI_AXIS.action[computedResult.action].label}</strong>
                    <span>转化 (C)</span>
                  </div>
                  <div className="ccti-axis-track">
                    <div
                      className="ccti-axis-marker"
                      style={{ left: `${computedResult.positions.action}%` }}
                    />
                  </div>
                </div>

                <div className="ccti-axis-row">
                  <div className="ccti-axis-head">
                    <span>在地 (R)</span>
                    <strong>联结轴：{CCTI_AXIS.linkage[computedResult.linkage].label}</strong>
                    <span>云端 (C)</span>
                  </div>
                  <div className="ccti-axis-track">
                    <div
                      className="ccti-axis-marker"
                      style={{ left: `${computedResult.positions.linkage}%` }}
                    />
                  </div>
                </div>

                <div className="ccti-axis-row">
                  <div className="ccti-axis-head">
                    <span>情感 (E)</span>
                    <strong>本位轴：{CCTI_AXIS.orientation[computedResult.orientation].label}</strong>
                    <span>组织 (S)</span>
                  </div>
                  <div className="ccti-axis-track">
                    <div
                      className="ccti-axis-marker"
                      style={{ left: `${computedResult.positions.orientation}%` }}
                    />
                  </div>
                </div>

                <div className="ccti-mini-card" style={{ marginTop: 14 }}>
                  <h4>优势与盲区</h4>
                  <p>
                    <strong>核心优势：</strong>
                    {computedResult.primary.strength}
                  </p>
                  <p style={{ marginTop: 6 }}>
                    <strong>注意盲区：</strong>
                    {computedResult.primary.blindspot}
                  </p>
                  <p style={{ marginTop: 6 }}>
                    <strong>下一步小实验：</strong>
                    {computedResult.primary.nextStep}
                  </p>
                </div>
              </section>

              <section className="ccti-card">
                <h3 style={{ marginTop: 0 }}>精神电量与成长阶段</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: '#173026' }}>
                    {computedResult.energy}%
                  </span>
                  <span className="member-ccti-chip is-gold">
                    {energyLabel(computedResult.energy)} · 疲劳倾向：{fatigueLabel(computedResult.fatigue)}
                  </span>
                </div>
                <div className="ccti-energy-bar">
                  <div
                    className="ccti-energy-fill"
                    style={{ width: `${Math.max(6, Math.min(100, computedResult.energy))}%` }}
                  />
                </div>

                <div className="ccti-mini-card" style={{ marginTop: 14 }}>
                  <h4>当前阶段：{GROWTH_STAGES[computedResult.stage].name}</h4>
                  <p>
                    <strong>阶段重心：</strong>
                    {GROWTH_STAGES[computedResult.stage].focus}
                  </p>
                  <p style={{ marginTop: 6 }}>
                    <strong>推荐任务：</strong>
                    {GROWTH_STAGES[computedResult.stage].mission}
                  </p>
                  <p style={{ marginTop: 6 }}>
                    <strong>适合同行导师：</strong>
                    {GROWTH_STAGES[computedResult.stage].mentor}
                  </p>
                </div>

                <p style={{ marginTop: 12, fontSize: 13.5, lineHeight: 1.65, color: '#3b4f47' }}>
                  {getPersonalizedAdvice(computedResult, profileForm)}
                </p>
              </section>
            </div>

            {/* Teammates & Villages */}
            <div className="ccti-grid-2">
              <section className="ccti-card">
                <h3 style={{ marginTop: 0 }}>最佳互补队友</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {recommendedTeam.map((t) => (
                    <div key={t.name} className="ccti-mini-card">
                      <h4>
                        {t.name}
                        {t.archetype ? `（${t.archetype.code}）` : ''} · <small>{t.role}</small>
                      </h4>
                      <p>{t.reason}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="ccti-card">
                <h3 style={{ marginTop: 0 }}>最适配的村落类型</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {recommendedVillages.map((v) => (
                    <div key={v.id} className="ccti-mini-card">
                      <h4>
                        {v.name} <small style={{ color: '#5b6f66' }}>· {v.location}</small>
                      </h4>
                      <p>{v.reason}</p>
                      <p style={{ marginTop: 4, fontSize: 12, color: '#5d6e67' }}>
                        参考样本：{v.caseName} — {v.caseSummary}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Recommended Micro-Tasks */}
            <section className="ccti-card">
              <h3 style={{ marginTop: 0 }}>适合你切入的轻量共创任务</h3>
              <div className="ccti-grid-2">
                {recommendedTasks.map((task) => (
                  <div key={task.id} className="ccti-mini-card">
                    <h4>
                      {task.title} <span className="member-ccti-chip">{task.type}</span>
                    </h4>
                    <p>{task.summary}</p>
                    <div className="member-ccti-chips">
                      {task.tags.map((tg) => (
                        <span key={tg} className="member-ccti-chip">
                          {tg}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Account-Bound Profile Form */}
            <section className="ccti-card" aria-label="补充乡创身份档案（绑定当前账号）">
              <h3 style={{ marginTop: 0 }}>绑定到我的账号 · 乡创青年身份档案（选填）</h3>
              <p style={{ marginTop: -4, fontSize: 13, color: '#52655d' }}>
                填写以下资料后，将直接与你的共壤账号及本次 CCTI 人格绑定，方便在「我的」中心查看及社区组队匹配。
              </p>

              <form onSubmit={(e) => void handleSaveProfile(e)} className="ccti-form-grid">
                <div className="ccti-field">
                  <label htmlFor="ccti-name">称呼 / 昵称</label>
                  <input
                    id="ccti-name"
                    type="text"
                    value={profileForm.displayName}
                    onChange={(e) => setProfileForm((p) => ({ ...p, displayName: e.target.value }))}
                    placeholder="你在社区里的称呼"
                  />
                </div>

                <div className="ccti-field">
                  <label htmlFor="ccti-city">常驻地区 / 城市</label>
                  <input
                    id="ccti-city"
                    list="ccti-province-list"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="如：云南·大理 / 浙江·杭州"
                  />
                  <datalist id="ccti-province-list">
                    {PROVINCE_REGIONS.map((r) => (
                      <option key={r.name} value={r.name} />
                    ))}
                  </datalist>
                </div>

                <div className="ccti-field">
                  <label htmlFor="ccti-age">年龄段</label>
                  <select
                    id="ccti-age"
                    value={profileForm.age}
                    onChange={(e) => setProfileForm((p) => ({ ...p, age: e.target.value }))}
                  >
                    <option value="">请选择</option>
                    {AGE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ccti-field">
                  <label htmlFor="ccti-occ">当前职业 / 身份</label>
                  <select
                    id="ccti-occ"
                    value={profileForm.occupation}
                    onChange={(e) => setProfileForm((p) => ({ ...p, occupation: e.target.value }))}
                  >
                    <option value="">请选择</option>
                    {OCCUPATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ccti-field">
                  <label htmlFor="ccti-mode">偏好参与方式</label>
                  <select
                    id="ccti-mode"
                    value={profileForm.mode}
                    onChange={(e) => setProfileForm((p) => ({ ...p, mode: e.target.value }))}
                  >
                    {(Object.entries(LINKAGE_LABELS) as Array<[LinkageKey, string]>).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ccti-field">
                  <label htmlFor="ccti-avail">可投入节奏</label>
                  <select
                    id="ccti-avail"
                    value={profileForm.availability}
                    onChange={(e) => setProfileForm((p) => ({ ...p, availability: e.target.value }))}
                  >
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ccti-field is-full">
                  <label htmlFor="ccti-skills">擅长技能 / 可提供支持（逗号或空格分隔）</label>
                  <input
                    id="ccti-skills"
                    type="text"
                    value={profileForm.skills}
                    onChange={(e) => setProfileForm((p) => ({ ...p, skills: e.target.value }))}
                    placeholder="例如：摄影、视觉设计、前端开发、活动策展、木工、运营"
                  />
                </div>

                <div className="ccti-field is-full">
                  <label htmlFor="ccti-contact">联系方式（微信号 / 邮箱，仅管理员人才看板与你本人可见）</label>
                  <input
                    id="ccti-contact"
                    type="text"
                    value={profileForm.contact}
                    onChange={(e) => setProfileForm((p) => ({ ...p, contact: e.target.value }))}
                    placeholder="选填，便于后续乡村项目组队联系"
                  />
                </div>

                <div className="ccti-field is-full" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <button type="submit" className="ccti-btn-primary" disabled={savingProfile}>
                    {savingProfile ? '正在保存…' : '保存档案到我的账号'}
                  </button>
                  <Link to="/v2/me" className="ccti-btn-secondary">
                    前往「我的」个人中心查看
                  </Link>
                </div>
              </form>

              {profileFeedback ? (
                <p style={{ marginTop: 10, fontSize: 13, color: '#1f5b43', fontWeight: 600 }}>
                  {profileFeedback}
                </p>
              ) : null}
            </section>

            {/* Test History */}
            {history.length > 1 ? (
              <section className="ccti-card">
                <h3 style={{ marginTop: 0 }}>我的历史测评记录（{history.length} 次）</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {history.map((item) => (
                    <div
                      key={item.resultId}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap',
                        fontSize: 13,
                        padding: '8px 12px',
                        borderRadius: 10,
                        background: '#f7f9f7',
                      }}
                    >
                      <strong>
                        {item.personality?.primaryName}（{item.personality?.primaryCode}）
                      </strong>
                      <span>
                        精神电量 {item.energy ?? '—'}% ·{' '}
                        {new Date(item.createdAt).toLocaleString('zh-CN')}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : null}

        {/* TAB 3: 27 Archetype Atlas */}
        {!loading && tab === 'atlas' ? (
          <section className="ccti-card">
            <h3 style={{ marginTop: 0 }}>CCTI 27 类乡创人格图鉴</h3>
            <div className="ccti-atlas-filters">
              {([
                ['all', '全部 27 类'],
                ['perceive', '感知者 (P · 9 类)'],
                ['build', '建造者 (B · 9 类)'],
                ['transform', '转化者 (C · 9 类)'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`ccti-tab-btn${atlasFilter === key ? ' is-active' : ''}`}
                  onClick={() => setAtlasFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="ccti-atlas-grid">
              {filteredArchetypes.map((arch) => {
                const isMine = computedResult?.primary.id === arch.id;
                return (
                  <button
                    key={arch.id}
                    type="button"
                    className={`ccti-archetype-tile${isMine ? ' is-mine' : ''}`}
                    onClick={() => setAtlasModal(arch)}
                  >
                    <img src={arch.figUrl} alt={arch.name} className="ccti-archetype-thumb" />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 15, color: '#173026' }}>{arch.name}</strong>
                      <span className="member-ccti-chip">{arch.code}</span>
                    </div>
                    <small style={{ color: '#4d6057', fontSize: 12 }}>
                      {isMine ? '★ 我的人格 · ' : ''}
                      {arch.faction}
                    </small>
                    <p style={{ margin: 0, fontSize: 12.5, color: '#586a62', lineHeight: 1.5 }}>
                      {arch.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Archetype Detail Modal */}
        {atlasModal ? (
          <div
            className="ccti-modal-backdrop"
            onClick={() => setAtlasModal(null)}
            role="dialog"
            aria-modal="true"
            aria-label={atlasModal.name}
          >
            <div className="ccti-modal-dialog" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="member-ccti-chip">
                  #{atlasModal.number} · {atlasModal.code} · {atlasModal.faction}
                </span>
                <button
                  type="button"
                  className="ccti-btn-secondary"
                  onClick={() => setAtlasModal(null)}
                >
                  关闭
                </button>
              </div>
              <div style={{ display: 'flex', gap: 18, alignItems: 'center', marginTop: 14, flexWrap: 'wrap' }}>
                <img
                  src={atlasModal.figUrl}
                  alt={atlasModal.name}
                  style={{ width: 130, height: 130, objectFit: 'contain', background: '#f6f8f4', borderRadius: 14, padding: 8 }}
                />
                <div style={{ flex: 1, minWidth: 220 }}>
                  <h2 style={{ margin: '0 0 8px', color: '#173026' }}>{atlasModal.name}</h2>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: '#394c44' }}>
                    {atlasModal.summary}
                  </p>
                </div>
              </div>
              <div className="ccti-mini-card" style={{ marginTop: 14 }}>
                <p>
                  <strong>核心优势：</strong>
                  {atlasModal.strength}
                </p>
                <p style={{ marginTop: 6 }}>
                  <strong>常见盲区：</strong>
                  {atlasModal.blindspot}
                </p>
                <p style={{ marginTop: 6 }}>
                  <strong>行动建议：</strong>
                  {atlasModal.nextStep}
                </p>
                <p style={{ marginTop: 6 }}>
                  <strong>推荐搭档：</strong>
                  {atlasModal.pairings.join(' / ')}
                </p>
                <p style={{ marginTop: 6 }}>
                  <strong>适配村格：</strong>
                  {atlasModal.villages.join(' / ')}
                </p>
              </div>
            </div>
          </div>
        ) : null}
        </div>
      </div>
    </div>
  );
};

export default V2CctiPage;
