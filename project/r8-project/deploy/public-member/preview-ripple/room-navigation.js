const scene=document.querySelector('#journey-scene'),mount=document.querySelector('#lazy-room'),title=document.title;let request,opener,returnURL='/journey/sage-honey.html';
const sceneStyles=scene?[...document.head.querySelectorAll('style,link[rel=stylesheet]')].map(el=>[el,el.media]):[];
let motionPaused=false;
function applyMotion(){
 const room=mount.querySelector('.room');room?.querySelector('.v2-shell')?.style.setProperty('--mycelium-play',motionPaused?'paused':'running');
 if(scene){if(motionPaused&&location.pathname==='/v2/public')scene.dataset.roomMotion='paused';else delete scene.dataset.roomMotion}
 const button=mount.querySelector('[data-room-motion]');if(button)button.textContent=motionPaused?'恢复背景动态':'暂停背景动态';
}
function back(){if(scene){history.pushState(null,'',returnURL);route()}else location.assign('/journey/sage-honey.html')}
async function route(){
 request?.abort();const ctl=request=new AbortController(),opened=location.pathname==='/v2/public';
 if(!opened){for(const [el,media] of sceneStyles)el.media=media;document.body.classList.toggle('v2-canvas',false);document.body.classList.toggle('room-reading',false);if(scene){scene.hidden=false;scene.inert=false;delete scene.dataset.roomBackground;delete scene.dataset.roomMotion}const css=document.querySelector('#lazy-room-style');if(css)css.media='not all';mount.hidden=true;mount.replaceChildren();document.title=title;opener?.focus({preventScroll:true});return}
 // Leave the current map (or current section) painted and interactive while fetching.
 // Only swap once the real section and its stylesheet are both ready.
 document.title='共壤交流空间';mount.dataset.loading='true';opener?.setAttribute('aria-busy','true');
 try{const {render}=await import('/journey/room-view.js');if(ctl.signal.aborted)return;await render(mount,ctl.signal);if(ctl.signal.aborted)return;
  document.querySelector('#lazy-room-style').media='all';mount.hidden=false;document.body.classList.toggle('v2-canvas',true);document.body.classList.toggle('room-reading',true);
  if(scene){for(const [el] of sceneStyles)el.media='not all';scene.hidden=false;scene.inert=true;scene.dataset.roomBackground='true'}
  const button=document.createElement('button');button.type='button';button.className='reader-motion';button.dataset.roomMotion='';
  const backLink=mount.querySelector('.reader-return');if(backLink){const tools=document.createElement('div');tools.className='reader-tools';backLink.before(tools);tools.append(backLink,button)}applyMotion();
  const intent=new URL(location.href).searchParams.get('intent');
  const caseId=new URL(location.href).searchParams.get('case');
  const target=caseId&&/^[a-z0-9-]{1,80}$/.test(caseId)?mount.querySelector('#case-'+caseId):mount.querySelector(intent==='publish'?'#task-publish':intent==='accept'?'#native-tasks':'.surface h2');
  target?.focus({preventScroll:true});
  if(intent==='publish'||intent==='accept'||caseId)target?.scrollIntoView({block:'start',behavior:'instant'});
 }catch{if(ctl.signal.aborted)return;const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='公开空间暂时无法载入，请重试。';const retry=document.createElement('button');retry.textContent='重试';retry.onclick=route;const ret=document.createElement('button');ret.textContent='← 返回菌丝网络';ret.onclick=back;mount.replaceChildren(ret,msg,retry);mount.hidden=false;
 }finally{if(!ctl.signal.aborted){delete mount.dataset.loading;opener?.removeAttribute('aria-busy')}}
}
function go(url){history.pushState(null,'',url);route()}
document.addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a');if(!a||a.target||a.origin!==location.origin)return;if(mount.contains(a)&&a.classList.contains('reader-return')){e.preventDefault();back();return}if(a.pathname!=='/v2/public'||!(mount.contains(a)||scene?.contains(a)))return;e.preventDefault();if(scene?.contains(a)){opener=a;returnURL=location.pathname+location.search+location.hash}const u=new URL(a.href);if(a.getAttribute('href').startsWith('#'))u.search='';go(u)});
mount.addEventListener('click',e=>{if(e.target.closest('[data-room-motion]')){motionPaused=!motionPaused;applyMotion()}});
mount.addEventListener('submit',e=>{const f=e.target;if(f.method!=='get')return;e.preventDefault();const u=new URL(f.action);u.search=new URLSearchParams(new FormData(f));go(u)});addEventListener('popstate',route);if(location.pathname==='/v2/public')route();
