import {publishedProfile} from './public-profile.mjs?v=2';
const key=new URL(location.href).searchParams.get('id'),p=publishedProfile(key);
const title=document.querySelector('h1'),details=document.querySelector('#details');
if(p){
 title.textContent=p.name;document.title=`${p.name} · 共壤公开示例档案`;
 const add=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;details.append(el);};
 add('p',p.role);add('h2','简介');add('p',p.bio);
 for(const [label,items] of [['经历',p.experiences],['资源与能力',p.resources]]){add('h2',label);const list=document.createElement('ul');for(const item of items){const li=document.createElement('li'),heading=document.createElement('h3'),description=document.createElement('p');heading.textContent=item.title;description.textContent=item.text;li.append(heading,description);list.append(li);}details.append(list);}
 add('h2','公开联系方式');add('p',p.contact);add('p','仅展示本人主动填写的信息；本示例没有真实联系方式。');
 const share=document.querySelector('#share');share.href='./profile.html?id='+encodeURIComponent(key);share.hidden=false;
 // The canonical URL remains copyable/openable in another tab. Activating the
 // current URL in this tab must not replace the referrer that returns to the
 // paused exploration document (including after a profile refresh).
 share.addEventListener('click',e=>{
  if(!e.defaultPrevented&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&share.href===location.href)e.preventDefault();
 });
}else title.textContent='没有这份公开档案';
const explore=document.querySelector('#explore');
if(document.referrer===explore.href && history.length>1) explore.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();history.back();}};
