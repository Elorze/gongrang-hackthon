import React,{useState,useEffect} from 'react';import {createRoot} from 'react-dom/client';
import {WorkspaceFrame} from './components/WorkspaceFrame';import V2Avatar from './components/V2Avatar';
// Narrow member entry: same Commonly pod and transcript, no agent or management actions.
const pod=location.pathname.split('/').pop();const path='/api/messages/'+pod;
async function json(path:string,opts?:RequestInit){const r=await fetch(path,opts);if(!r.ok)throw Error();return r.json();}
function Member(){const [messages,show]=useState<any[]>([]),[title,name]=useState(''),[user,who]=useState(''),[draft,edit]=useState(''),[error,fail]=useState(''),[busy,lock]=useState(false);
 const refresh=async()=>{const data=await json(path+'?limit=40');if(!Array.isArray(data))throw Error();show(data);};
 useEffect(()=>{Promise.all([json('/api/pods/'+pod),json('/api/auth/user'),refresh()]).then(([p,u])=>{name(p.name);who(u.username);}).catch(()=>fail('无法读取空间，请重新登录。'));},[]);
 async function send(e:React.FormEvent){e.preventDefault();if(busy||!draft.trim())return;lock(true);try{await json(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:draft.trim()})});edit('');await refresh();fail('');}catch{fail('请求未完成，请刷新核对后再试。');}finally{lock(false);}}
 return <WorkspaceFrame><main><h1>{title||'共壤 · 成员空间'}</h1><p>{user}</p><form action="/logout" method="post"><button>退出本浏览器</button></form><ol>{messages.map(m=><li key={m.id||m._id}><V2Avatar name={m.username||m.author_name||''}/><span>{m.content}</span></li>)}</ol><form onSubmit={send}><label>回复 <textarea required maxLength={2000} value={draft} onChange={e=>edit(e.target.value)}/></label><button disabled={!user||busy}>发送</button></form><p role="alert">{error}</p></main></WorkspaceFrame>;}
createRoot(document.getElementById('root')!).render(<Member/>);
