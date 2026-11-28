import React from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import getApiBaseUrl from '../../utils/apiBaseUrl';
import './V2CapabilityCases.css';

export interface TrialArtifact {
  file: string; kind: 'text' | 'image' | 'video'; label: string;
  sha256: string; poster?: string; width?: number; height?: number;
}
export interface TrialCase {
  id: string; agent: string; agentRole: string; title: string;
  modeLabel: string; capability: string; input: string; deliverable: string;
  invocation: string; requirement: string; outputLabel: string;
  conclusion: string; userFeedback: string; contributors?: string; contentNote?: string;
  executionChannel?: string; fundsLabel?: string;
  communication: Array<{ stage: string; summary: string }>;
  artifacts: TrialArtifact[];
  nativeContextRef?: { podId: string; messageId?: string } | null;
  nativeTaskRef?: { podId: string; taskId: string } | null;
}
export interface TrialCasesResponse { cases: TrialCase[]; communicationNotice?: string; availabilityNotice?: string; fundsNotice?: string }

const assetUrl = (file: string) => `${getApiBaseUrl()}/api/community/cases/assets/${encodeURIComponent(file)}`;
const MEDIA_DIMENSIONS: Record<string, [number, number]> = {
  'gamma-guava-api.png': [2400, 3000], 'gamma-guava-revision.png': [1024, 1280],
  'hypit-guava-15s.mp4': [960, 960],
};
const TrialText: React.FC<{ artifact: TrialArtifact }> = ({ artifact }) => {
  const [text, setText] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState('');
  const fieldId = React.useId();
  React.useEffect(() => {
    let active = true;
    axios.get<string>(assetUrl(artifact.file), { responseType: 'text' }).then(res => {
      if (active && typeof res.data === 'string') setText(res.data);
    }).catch(() => { if (active) setNotice('原文暂时无法读取，请重试或下载原始文件。'); });
    return () => { active = false; };
  }, [artifact.file]);
  const copy = async () => {
    if (text === null) return;
    try { await navigator.clipboard.writeText(text); setNotice('三条原文已复制。'); }
    catch { setNotice('复制未获允许，请在原文框中选择并复制。'); }
  };
  return <div className="v2-cases__text">
    <label htmlFor={fieldId}>三条原始配文</label>
    {text !== null && <><textarea id={fieldId} readOnly value={text} rows={8} /><button type="button" onClick={() => void copy()}>复制三条原文</button></>}
    <p role="status">{notice}</p>
  </div>;
};
const TrialMedia: React.FC<{ artifact: TrialArtifact }> = ({ artifact }) => {
  const dims = MEDIA_DIMENSIONS[artifact.file] || [960, 960];
  const width = artifact.width || dims[0];
  const height = artifact.height || dims[1];
  return <figure className="v2-cases__media">
    <figcaption>{artifact.label}</figcaption>
    {artifact.kind === 'video' ? <>
      <video controls playsInline preload="none" width={width} height={height} poster={artifact.poster ? assetUrl(artifact.poster) : undefined} src={assetUrl(artifact.file)} aria-label={artifact.label} aria-describedby="case-video-description">浏览器无法播放时，请下载原片。</video>
      <details id="case-video-description"><summary>视频画面与屏幕文案说明</summary><p>屏幕文案／画面说明，非音轨转录；音轨字幕尚待核对。时序来自制作源，画面已按公开成片逐段核对。</p>
        <ol>{[
          ['0.00–1.13 秒 · 胭脂红番石榴汁', '粉色背景中并列展示瓶装产品、果汁杯和番石榴。'],
          ['1.13–2.60 秒 · 一口，切换度假模式', '戴眼镜的男子在室外手持饮品，身旁有电脑。'],
          ['2.60–3.90 秒 · 看见番石榴本色', '切开的红心番石榴特写。'],
          ['3.90–5.57 秒 · 冰一下，更清爽', '果汁倒入装有冰块与青柠的杯子，绿色背景中展示产品瓶。'],
          ['5.57–7.03 秒 · 慢下来，喝一口', '男子用吸管喝果汁，杯口配有水果装饰。'],
          ['7.03–8.57 秒 · 把清爽倒满', '果汁倒入透明高杯的近景。'],
          ['8.57–10.33 秒 · 粉色好心情', '红色果汁杯口与果肉质感特写。'],
          ['10.33–11.77 秒 · 调一杯夏日灵感', '粉色背景下展示调制饮品、青柠与产品瓶。'],
          ['11.77–13.17 秒 · 每一口，自有滋味', '黑色背景中并列展示不同杯型饮品与产品瓶。'],
          ['13.17–15.00 秒 · 胭脂红番石榴汁', '回到粉色产品收尾画面，瓶装果汁与高杯并列。'],
        ].map(([label, text]) => <li key={label}><strong>{label}</strong><p>{text}</p></li>)}</ol>
      </details>
    </> : artifact.kind === 'image' ? <a href={assetUrl(artifact.file)}><img src={assetUrl(artifact.file)} alt={artifact.label} width={width} height={height} loading="lazy" /></a> : <TrialText artifact={artifact} />}
    <a href={`${assetUrl(artifact.file)}?download=1`} download={artifact.file}>下载{artifact.label}</a>
  </figure>;
};

const V2CapabilityCases: React.FC = () => {
  const { caseId } = useParams<{ caseId: string }>();
  const [data, setData] = React.useState<TrialCasesResponse | null>(null);
  const [error, setError] = React.useState(false);
  const [retry, setRetry] = React.useState(0);
  React.useEffect(() => {
    let active = true;
    setError(false);
    axios.get<TrialCasesResponse>('/api/community/cases').then(res => {
      if (!Array.isArray(res.data?.cases)) throw new Error('Invalid case response');
      if (active) setData(res.data);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [retry]);
  const selected = data?.cases.find(item => item.id === caseId);
  React.useEffect(() => { document.title = `${selected?.title || '能力与案例'} · 共壤`; }, [selected?.title]);
  if (data && caseId) return <div className="v2-feature__scroll v2-cases">
    <header className="v2-cases__head"><Link to="/v2/agents/cases">返回能力与案例</Link><h1>{selected?.title || '未找到案例'}</h1></header>
    {selected ? <>
      <p className="v2-cases__meta">{selected.agent} · {selected.modeLabel} · 历史试用</p>
      <section className="v2-cases__section"><h2>需求</h2><p>{selected.requirement}</p><p>{selected.capability}</p></section>
      <section className="v2-cases__section"><h2>沟通与修改</h2><p className="v2-cases__meta">{data.communicationNotice}</p>
        <ol>{selected.communication.map((step, index) => <li key={index}><h3>{step.stage}</h3><p>{step.summary}</p></li>)}</ol>
      </section>
      <section className="v2-cases__section"><h2>作品与反馈</h2><p>{selected.outputLabel}</p><div className="v2-cases__artifacts">{selected.artifacts.map(artifact => <TrialMedia key={artifact.file} artifact={artifact} />)}</div><p>{selected.conclusion}</p><p>{selected.userFeedback}</p>{selected.contributors && <p>{selected.contributors}</p>}{selected.contentNote && <p>{selected.contentNote}</p>}</section>
      <nav className="v2-cases__native" aria-label="相关社区记录">
        {selected.nativeContextRef && <Link to={`/v2/pods/${encodeURIComponent(selected.nativeContextRef.podId)}${selected.nativeContextRef.messageId ? `?message=${encodeURIComponent(selected.nativeContextRef.messageId)}` : ''}`}>查看讨论</Link>}
        {selected.nativeTaskRef && <Link to={`/v2/pods/${encodeURIComponent(selected.nativeTaskRef.podId)}/tasks/${encodeURIComponent(selected.nativeTaskRef.taskId)}/record`}>任务记录</Link>}
        {selected.nativeContextRef && <Link to={`/v2/artifacts?podId=${encodeURIComponent(selected.nativeContextRef.podId)}`}>空间成果库</Link>}
      </nav>
      <section className="v2-cases__section"><h2>发起下一次协作</h2><p>{selected.invocation}</p><p>在交流空间中讨论需求，再由源消息创建任务；由人确认结果并回到讨论与成果库。</p><Link to="/v2">前往交流空间</Link></section>
      <details className="v2-cases__notes"><summary>来源与结算说明</summary><p>{selected.executionChannel}</p><p>{selected.fundsLabel || data.fundsNotice}</p></details>
    </> : <p>请从能力与案例列表重新选择。</p>}
  </div>;
  return <div className="v2-feature__scroll v2-cases">
    <header className="v2-cases__head"><Link to="/v2/agents">团队 Agent</Link><h1>能力与案例</h1><p>从需求、沟通与修改，到一份实际作品。</p></header>
    {error ? <div role="alert"><p>案例资料暂时无法加载。团队与工作区功能不受影响。</p><button type="button" onClick={() => setRetry(n => n + 1)}>重试</button></div> : !data ? <p role="status">正在读取案例…</p> : <>
      <div className="v2-cases__list">{data.cases.map(item => <article key={item.id} className="v2-cases__row">
        <p className="v2-cases__meta">{item.agentRole} · {item.agent}</p>
        <h2><Link to={`/v2/agents/cases/${encodeURIComponent(item.id)}`}>{item.title}</Link></h2>
        <p>{item.capability}</p>
        <dl><div><dt>需要</dt><dd>{item.input}</dd></div><div><dt>交付</dt><dd>{item.deliverable}</dd></div></dl>
        <p className="v2-cases__meta">委托试用 · 无NT质押</p>
        <p className="v2-cases__status">历史试用 · 未接入自动执行</p>
      </article>)}</div>
      <details className="v2-cases__notes"><summary>关于试用、来源与结算</summary><p>{data.availabilityNotice}</p><p>{data.fundsNotice}</p></details>
    </>}
  </div>;
};
export default V2CapabilityCases;
