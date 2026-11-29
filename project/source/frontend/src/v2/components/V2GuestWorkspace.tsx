import React, { useEffect, useRef, useState } from 'react';
import { WorkspaceShell } from './WorkspaceShell';
import { WorkspaceFrame } from './WorkspaceFrame';
import { RailView } from './V2NavRail';
import V2MobileTabs from './V2MobileTabs';
import V2ThreadMessages from './V2ThreadMessages';
import type { V2Message } from '../hooks/useV2PodDetail';
import { buildThreadView } from '../utils/threadView';
import { applyV2Theme, getV2Theme } from '../utils/theme';
import getApiBaseUrl from '../../utils/apiBaseUrl';
import '../v2.css';
import '../primitives/primitives.css';
import '../chat/chat-message.css';
import '../chat/chat-pane.css';
import '../chat/chat-composer.css';
import '../chat/chat-inspector.css';
import '../chat/chat-states.css';
import '../workspace-glass.css';
import './guest-workspace.css';

// The publication list is editorial, never selected from a member's pods.
const sample = (id: string, author: string, content: string): V2Message => ({
  id, pod_id: 'public-garden', user_id: author, user: { username: author },
  message_type: 'text', content, created_at: '',
});
const messages = [
  sample('garden', '共学手记', '小空间种植时，怎样留下便于接续的观察记录？'),
  {...sample('example', '示例回复', '先记下日期和叶片变化，再把下一次要观察的问题留给伙伴。'), thread_root_id: 'garden'},
  sample('task', '演示任务', '整理一份季节种植记录。'),
];
const empty = new Map(), keys = new Set<string>();
const view = buildThreadView(messages, empty);
const noop = () => {};
const threadState = { byRoot: empty, toggleCollapsed: noop, toggleFollowing: noop };
const labels = {'garden-reply': '回复', 'garden-claim': '认领任务'} as const;
type Intent = keyof typeof labels;

const getSemiBaseUrl = () => getApiBaseUrl().replace(/\/$/, '');
const getSemiLoginUrl = () => `${getSemiBaseUrl()}/api/auth/semi/login`;

function Consent({intent, close}: {intent: Intent; close: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [attempt, retry] = useState(0);
  const [state, setState] = useState<'checking'|'ready'|'offline'>('checking');
  const start = getSemiLoginUrl();
  useEffect(() => {
    dialog.current?.showModal();
    const resume = (event: PageTransitionEvent) => { if (event.persisted) dialog.current?.close(); };
    window.addEventListener('pageshow', resume);
    return () => window.removeEventListener('pageshow', resume);
  }, []);
  useEffect(() => {
    const ctl = new AbortController(); let active = true;
    setState('checking');
    const timer = setTimeout(() => ctl.abort(), 4500);
    fetch(`${getSemiBaseUrl()}/api/auth/semi/available`, {credentials:'include', cache:'no-store', redirect:'error', signal:ctl.signal})
      .then(r => { if (active) setState(r.status === 204 ? 'ready' : 'offline'); })
      .catch(() => { if (active) setState('offline'); });
    return () => { active = false; clearTimeout(timer); ctl.abort(); };
  }, [attempt]);
  return <dialog className="guest-consent" ref={dialog} onClose={close} aria-labelledby="guest-action">
    <h2 id="guest-action">{labels[intent]} · 阳台种植</h2>
    <p>参与需要本人通过 Semi 授权。登录后仅提示所选话题与操作，不会自动回复或认领。</p>
    <p role="status">{state === 'ready' ? 'Semi 登录服务可用。授权后进入共壤交流空间。' : state === 'checking' ? '正在检查 Semi 登录服务…' : 'Semi 登录服务暂未配置或未就绪，请稍后重新检测。'}</p>
    {state === 'ready' && <a className="v2p-b v2p-b-s" href={`${start}?intent=${intent}`}>继续到 Semi 授权</a>}
    {state === 'offline' && <button onClick={() => retry(x => x+1)}>重新检测</button>}
    <button autoFocus className="v2p-b v2p-b-g" onClick={() => dialog.current?.close()}>取消，继续阅读</button>
  </dialog>;
}

export default function V2GuestWorkspace() {
  const [intent, setIntent] = useState<Intent | null>(null);
  const [semiReady, setSemiReady] = useState(false);
  const list = useRef<HTMLDivElement>(null), end = useRef<HTMLDivElement>(null);
  const local = ['http://127.0.0.1:3196','http://localhost:3196'].includes(location.origin);
  const forest = local ? `http://${location.hostname}:4191/journey/` : '/journey/';
  const start = getSemiLoginUrl();
  useEffect(() => { applyV2Theme(getV2Theme()); document.title = '阳台种植 · 共壤公开讨论'; }, []);
  useEffect(() => {
    let active = true;
    fetch(`${getSemiBaseUrl()}/api/auth/semi/available`, { credentials: 'include', cache: 'no-store' })
      .then((r) => { if (active) setSemiReady(r.status === 204); })
      .catch(() => { if (active) setSemiReady(false); });
    return () => { active = false; };
  }, []);
  const reply = () => setIntent('garden-reply');
  return <div className="v2-root guest-workspace" lang="zh-CN"><WorkspaceShell><WorkspaceFrame>
    <RailView guest count={null} />
    <aside className="v2-pane v2-pods-aside"><div className="v2-pods"><div className="v2-space-brand">共壤 · 交流空间</div><div className="v2-pods__body"><h2 className="v2-pods__section-head">公开讨论</h2><div className="v2-pods__row v2-pods__row--active" style={{display:"flex",alignItems:"center",gap:8}}><span className="v2-pods__row-mark">共</span><span className="v2-pods__row-name">共学手记</span></div></div></div></aside>
    <main className="v2-pane v2-pane--main"><div className="v2-chat v2-thread">
      <header className="v2-chat__header guest-header"><a className="guest-login" href={semiReady ? start : undefined} aria-disabled={!semiReady} title={semiReady ? undefined : '此站点未配置 Semi 身份桥接。'}>登录</a><small>共学手记　/　公开演示话题 01</small><h1>阳台种植</h1><p>以访客身份阅读。这里仅展示虚构示例，不显示成员空间的消息。</p>{location.hash === '#login-incomplete' && <p role="status">这次登录没有完成。你可以继续阅读，或点击「登录」重试。</p>}</header>
      <div className="v2-thread__transcript"><V2ThreadMessages publicReading messages={messages} threadView={view} threadState={threadState}
        decisionByMessageId={empty} settledDecisionByMessageId={empty} agentDisplayNames={empty} agentAuthorKeys={keys}
        onReply={reply} onAimAtThread={reply} hasMore={false} loadingOlder={false} onLoadOlder={noop} loading={false} error={null}
        messagesContainerRef={list} messagesEndRef={end} afterMessage={{messageId:'task',content:<button className="v2p-b v2p-b-s guest-claim" onClick={() => setIntent('garden-claim')}>认领任务</button>}} /></div>
      <footer className="guest-foot"><button className="v2p-b v2p-b-s" onClick={reply}>回复</button><a href={forest} onClick={e => {
        // A full referrer is not guaranteed across origins. Never trust a
        // caller-provided return URL or send a direct visitor back in history.
        if (document.referrer === new URL(forest, location.href).href && history.length > 1 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
          e.preventDefault(); history.back();
        }
      }}>返回公开探索</a><a href="/privacy/">隐私</a><a href="/terms/">条款</a></footer>
    </div></main><V2MobileTabs guest needsYouCount={0} />
    {intent && <Consent intent={intent} close={() => setIntent(null)} />}
  </WorkspaceFrame></WorkspaceShell></div>;
}
