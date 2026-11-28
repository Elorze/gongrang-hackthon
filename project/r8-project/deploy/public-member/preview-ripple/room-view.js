export async function render(mount,signal){
 let css=document.querySelector('#lazy-room-style');let styled;
 if(!css){css=document.createElement('link');css.id='lazy-room-style';css.rel='stylesheet';css.media='not all';css.href='/journey/lazy-room.css';styled=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=()=>{css.remove();reject(Error('Room stylesheet unavailable'))}});document.head.append(css)}else styled=css.sheet?Promise.resolve():new Promise((resolve,reject)=>{css.addEventListener('load',resolve,{once:true});css.addEventListener('error',reject,{once:true})});
 const url=new URL(location.href);url.searchParams.set('section',url.hash.slice(1)||url.searchParams.get('section')||((url.searchParams.has('post')||url.searchParams.has('q'))?'search':'threads'));url.hash='';
 const [res]=await Promise.all([fetch(url,{signal,headers:{Accept:'application/vnd.gongrang.room+html'}}),styled]);if(!res.ok)throw Error('Room unavailable');const html=await res.text();if(signal.aborted)return;if(/^\s*<!doctype/i.test(html))throw Error('Expected room fragment');
 const template=document.createElement('template');template.innerHTML=html;const room=template.content.querySelector('.room');if(!room)throw Error('Missing room');await styled;if(signal.aborted)return;
 const panel=room.querySelector('.surface');panel.style.display='block';const heading=panel.querySelector('h2');if(heading)heading.tabIndex=-1;
 const section=url.searchParams.get('section');
 for(const link of room.querySelectorAll('.room-tabs a')){if(link.getAttribute('href')==='#'+section)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')}
 document.title=({board:'任务与 Agent',directory:'成员与 Agent',threads:'话题',chat:'聊天',search:'搜索'}[section]||'交流空间')+' · 共壤';
 mount.replaceChildren(room);
 room.addEventListener('change',e=>{const picker=e.target.closest('[data-picker]');if(!picker?.value)return;const t=document.getElementById(picker.dataset.picker);if(t){t.setRangeText(picker.value+' ',t.selectionStart,t.selectionEnd,'end');t.focus()}picker.value=''});
 if(room.querySelector('#public-thread-list')){const s=document.createElement('script');s.src='/public-transcript.js';s.onerror=()=>{if(!signal.aborted){const retry=document.createElement('button');retry.textContent='重新载入话题';retry.onclick=()=>dispatchEvent(new PopStateEvent('popstate'));panel.append(retry)}};document.head.append(s);signal.addEventListener('abort',()=>s.remove(),{once:true})}
}
