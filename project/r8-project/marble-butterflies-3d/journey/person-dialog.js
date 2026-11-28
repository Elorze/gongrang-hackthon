import {createProfiles} from './person-data.mjs?v=5';
import {profilePath} from './public-profile.mjs';
import {edges} from './network-data.js';
export function createPersonDialog({nodes,session,onSelect,onResume}){
 const profiles=createProfiles(nodes),dialog=document.querySelector('#person-dialog'),body=dialog.querySelector('.person-content'),closeButton=dialog.querySelector('.person-close');
 let returnFocus=null,backdropDown=false;
 const text=(tag,value,className)=>{const el=document.createElement(tag);el.textContent=value;if(className)el.className=className;return el;};
 function button(label,action,className){const el=text('button',label,className);el.type='button';el.onclick=action;return el;}
 function render(){
  body.replaceChildren();dialog.scrollTop=0;const state=session.snapshot();
  if(state.view==='relationship'){
   const [a,b]=state.pair.map(id=>profiles.find(p=>p.id===id));
   const title=text('h2',`${a.label} ↔ ${b.label}`);title.id='person-title';title.tabIndex=-1;
   const image=document.createElement('img');image.src='./relation-demo.svg';image.width=260;image.style.maxWidth='100%';image.alt='关系示意：两端的成员通过弯曲菌丝相连';
   body.append(text('p','关系卡片 / 虚构演示','person-eyebrow'),title,image,
    text('p',`在这个示例中，${a.role}带来${a.resources[1].title}，${b.role}带来${b.resources[1].title}，两人交换记录并讨论下一次共学。`),
    text('p',`标签：${a.resources[0].title} · ${b.resources[0].title}`),text('p','示例插画与协作说明，非真实人物关系。','person-notice'));
   const origin=state.personId;
   body.append(button(origin===null?'返回关系网络':'← 返回成员资料',()=>{
    if(origin===null)return close();
    session.back();render();body.querySelector(`[data-connection-id="${origin===a.id?b.id:a.id}"] button`)?.focus();
   },'person-back'));title.focus();return;
  }
  if(state.view==='members'){
   const title=text('h2',`成员列表 · ${profiles.length}`);title.id='person-title';title.tabIndex=-1;body.append(title,text('p','示例资料，非真实人物','person-notice'));
   const list=document.createElement('ul');list.className='member-list';
   for(const p of profiles){const li=document.createElement('li');li.append(button(`${p.label} · ${p.role}`,()=>open(p.id)));list.append(li);}body.append(list);title.focus();return;
  }
  const p=profiles.find(p=>p.id===state.personId),full=state.view==='profile';
  if(full)body.append(button('← 返回人物卡片',()=>{session.card();render();},'person-back'));
  body.append(text('p',full?'公开档案 / 示例':'人物卡片 / 示例','person-eyebrow'));
  const identity=document.createElement('div');identity.className='person-identity';const avatar=text('div',String(p.id+1).padStart(2,'0'),'person-avatar');avatar.setAttribute('aria-hidden','true');
  const names=document.createElement('div'),title=text('h2',p.label);title.id='person-title';title.tabIndex=-1;names.append(title,text('p',p.role,'person-role'));identity.append(avatar,names);body.append(identity,text('p',p.notice,'person-notice'));
  const section=(heading)=>{const el=document.createElement('section');el.append(text('h3',heading));body.append(el);return el;};
  section('简介').append(text('p',full?p.longBio:p.bio));
  const links=edges.filter(edge=>edge.includes(p.id)).map(edge=>profiles.find(q=>q.id===edge.find(id=>id!==p.id)));
  const connections=document.createElement('ul');connections.className='direct-links';
  for(const q of links){const li=document.createElement('li');li.dataset.connectionId=q.id;li.append(button(`${q.label} · ${q.role}`,()=>openRelationship(p.id,q.id))); connections.append(li);}
  section(`直接连接 · ${links.length}`).append(connections);
  const history=section('经历');const list=document.createElement('ol');list.className='person-history';for(const item of p.experiences.slice(0,full?3:2)){const li=document.createElement('li');li.append(text('h4',item.title));if(full)li.append(text('p',item.text));list.append(li);}history.append(list);
  const resources=section('可提供的资源与能力');for(const item of p.resources){resources.append(text('h4',item.title));if(full)resources.append(text('p',item.text));}
  if(full){const href=profilePath(p.id);if(href){const publicLink=text('a','打开可分享的公开示例档案');publicLink.href=href;body.append(publicLink);}
   section('公开联系方式').append(text('p',p.contact),text('p','仅展示本人主动填写的信息；本示例没有真实联系方式。','person-muted'));}
  else body.append(button('查看完整档案',()=>{session.profile();render();},'person-primary'));
  body.append(text('p','关闭后回到刚才的位置与角度','person-footnote'));title.focus();
 }
 function openRelationship(a,b){
  const edge=edges.find(([x,y])=>(x===a&&y===b)||(x===b&&y===a));if(!edge)return;
  if(!dialog.open)enter(null);session.relationship(edge);render();
 }
 function enter(id){
  if(!dialog.open){returnFocus=document.activeElement;session.open(id);document.body.classList.add('person-open');document.querySelector('#journey-scene').inert=true;dialog.showModal();}
  else session.open(id);
 }
 function open(id=null){enter(id);if(id!==null)onSelect(id);render();
 }
 function close(){if(!dialog.open)return;dialog.close();session.close();document.body.classList.remove('person-open');document.querySelector('#journey-scene').inert=false;onResume();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}
 closeButton.onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 dialog.addEventListener('pointerdown',e=>{backdropDown=e.target===dialog&&outside(e);});
 dialog.addEventListener('pointerup',e=>{if(backdropDown&&e.target===dialog&&outside(e))close();backdropDown=false;});
 function outside(e){const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;}
 dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const items=[...dialog.querySelectorAll('button:not([disabled]),[href],input,[tabindex="0"]')];const first=items[0],last=items.at(-1);if(e.shiftKey&&(document.activeElement===first||!items.includes(document.activeElement))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(document.activeElement===last||!items.includes(document.activeElement))){e.preventDefault();first.focus();}});
 return {open,openRelationship,close};
}
