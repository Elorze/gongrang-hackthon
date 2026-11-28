import {forceSimulation,forceLink,forceManyBody,forceCollide,forceX,forceY} from './d3-force-3.0.0.js';
import {nodes,edges,createProfiles} from './guest-presets.js';
import {createPersonDialog} from './guest-dialog.js';
import {createPersonSession} from './person-state.mjs?v=17';
const scene=document.querySelector('#journey-scene'),svg=document.querySelector('#flat-network'),profiles=createProfiles(nodes),ns='http://www.w3.org/2000/svg';
function el(tag,attrs,parent=svg){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent.append(n);return n;}
function dialog(){return scene.flatDialog??(lightDialog??=createPersonDialog({nodes,session:createPersonSession({now:()=>performance.now(),capture:()=>null,restore:()=>{}}),onSelect:()=>{},onResume:()=>{}}));}
const orbit=svg.dataset.build==='gongrang-orbit-presets-48';
let points=[],frame,applyPose=()=>{};
const pose={yaw:0,pitch:0,x:0,y:0};
let lightDialog,locked=null,hover=null,metric='',views=[],lines=[];
const help=document.querySelector('#flat-help'),hint=document.createElement('span');help.append(hint);
function control(id,text,action){const b=document.createElement('button');b.id=id;b.type='button';b.textContent=text;b.onclick=action;help.append(b);return b;}
const open=control('flat-open','查看资料',()=>dialog().open(locked));
const clear=control('flat-clear','取消聚焦',()=>{locked=hover=null;paint()});
const peers=new Map(nodes.map(p=>[p.id,new Set([p.id,...edges.filter(e=>e.includes(p.id)).flat()])]));
function paint(){const id=locked??hover,near=peers.get(id);svg.dataset.focus=locked??'';svg.dataset.active=id??'';
 for(const {p,g,dot,label} of views){const close=!near||near.has(p.id),selected=p.id===id;g.setAttribute('opacity',close?1:.2);g.setAttribute('aria-pressed',p.id===locked);dot.setAttribute('r',selected?6:close?4.5:3.5);dot.setAttribute('fill',selected?'#004f47':'#355e53');label.setAttribute('opacity',close?1:.12);label.style.visibility=(id===null?[0,12,30,42].includes(p.id):selected)?'visible':'hidden';}
 for(const {a,b,ink} of lines){const on=id===a||id===b;ink.setAttribute('opacity',!near ? .57:on?1:.12);ink.setAttribute('stroke-width',on?2:1.15);}
 open.hidden=clear.hidden=locked===null;hint.textContent=locked===null?(orbit?(matchMedia('(pointer:coarse)').matches?'单指旋转 · 双指平移 · 点选成员或连线':'拖动旋转 · Shift＋拖动平移 · 点选成员或连线'):'点成员聚焦 · 点连线看关系 · d3-force'):profiles[locked].role;}
function layout(w,h){const tall=w<h,W=tall?410:1050,H=tall?800:700;
 const anchors=tall?[[.25,.22],[.73,.34],[.28,.65],[.72,.79]]:[[.23,.29],[.71,.22],[.32,.72],[.78,.66]];
 const data=nodes.map(p=>({...p})),links=edges.map(([source,target])=>({source,target}));
 forceSimulation(data).stop().force('links',forceLink(links).id(p=>p.id).distance(e=>e.source.circle===e.target.circle?(tall?49:76):W*.41).strength(e=>e.source.circle===e.target.circle?.54:.065)).force('repel',forceManyBody().strength(tall?-275:-550)).force('separate',forceCollide(tall?18:23)).force('x',forceX(p=>W*anchors[p.circle][0]).strength(.13)).force('y',forceY(p=>H*anchors[p.circle][1]).strength(.14)).tick(300);
 // Fit the settled drawing into the safe frame without changing its topology.
 const xs=data.map(n=>n.x),ys=data.map(n=>n.y),fit=(v,list,lo,hi)=>lo+(v-Math.min(...list))*(hi-lo)/(Math.max(...list)-Math.min(...list));return data.map(p=>[fit(p.x,xs,w*.07,w*.93),fit(p.y,ys,h*.15,h*.83)]);}
function render(){const w=svg.clientWidth,h=svg.clientHeight;if(!w||!h)return;metric=w+':'+h;points=layout(w,h);svg.replaceChildren();views=[];lines=[];frame=el('g',{});if(orbit){
 // Leave the fixed camera and a native pick aperture over the core untouched.
 const clip=el('clipPath',{id:'graph-aperture'},el('defs',{})),r=Math.min(w,h)*.037,c=w/2,e=h/2;
 el('path',{'clip-rule':'evenodd',d:`M0 0H${w}V${h}H0Z M${c-r} ${e}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`},clip);
 frame.setAttribute('clip-path','url(#graph-aperture)');el('rect',{width:w,height:h,fill:'transparent','pointer-events':'all'},frame);
 }const inks=el('g',{'pointer-events':'none'},frame),hits=el('g',{},frame),labels=el('g',{},frame),dots=el('g',{},frame);
 for(const [a,b] of edges){const [x,y]=points[a],[X,Y]=points[b];let ctrl=null,d=`M${x},${y} L${X},${Y}`;
 const dx=X-x,dy=Y-y,t=Math.max(0,Math.min(1,((w/2-x)*dx+(h/2-y)*dy)/(dx*dx+dy*dy)));if(Math.hypot((x+t*dx-w/2)/(w*.105),(y+t*dy-h/2)/(h*.11))<1){const sign=a%2?1:-1;ctrl=[(x+X)/2+sign*Math.sign(dy)*w*.32,(y+Y)/2-sign*Math.sign(dx)*h*.25];d=`M${x},${y} Q${ctrl} ${X},${Y}`;}
 const ink=el('path',{d,'data-ink':'',fill:'none',stroke:'#416658'},inks);const hit=el('path',{d,fill:'none',stroke:'transparent','stroke-width':18,'pointer-events':'stroke',tabindex:0,role:'button','aria-label':`${nodes[a].label} ↔ ${nodes[b].label}`,'data-edge':`${a},${b}`},hits);lines.push({a,b,ink,hit,ctrl});hit.onclick=()=>dialog().openRelationship(a,b);hit.onkeydown=e=>{if(e.key==='Enter')hit.onclick()};}
 const boxes=[];for(const p of profiles){const [x,y]=points[p.id],g=el('g',{role:'button',tabindex:0,'data-node':p.id,'aria-label':p.label+' · '+p.role},dots);el('circle',{cx:x,cy:y,r:w<h?16:14,fill:'transparent','pointer-events':'all'},g);const dot=el('circle',{cx:x,cy:y,stroke:'white','stroke-width':1,'pointer-events':'none'},g);
 const W=p.role.length*12+14,H=20;let best=null;for(const [dx,dy] of [[8,-23],[-W-8,-23],[8,3],[-W-8,3],[-W/2,-29],[-W/2,9]]){const l=Math.max(2,Math.min(w-W-2,x+dx)),t=y+dy,score=points.filter(([X,Y])=>X>l-5&&X<l+W+5&&Y>t-5&&Y<t+H+5).length*9+boxes.filter(([L,T])=>l<L+W&&l+W>L&&t<T+H&&t+H>T).length;if(!best||score<best[2])best=[l,t,score];}const [l,t]=best;boxes.push([l,t]);const label=el('g',{class:'flat-pill','aria-hidden':'true'},labels);el('rect',{x:l,y:t,width:W,height:H,rx:10,fill:'#fffef7',stroke:'#708c7e','stroke-width':.7},label);el('text',{x:l+W/2,y:t+14,'text-anchor':'middle','font-size':12,fill:'#244536'},label).textContent=p.role;
 for(const target of [g,label]){target.onpointerenter=e=>{if(e.pointerType==='mouse'&&locked===null){hover=p.id;paint()}};target.onpointerleave=()=>{hover=null;paint()};target.onclick=()=>{locked=p.id;hover=null;paint()};target.ondblclick=()=>dialog().open(p.id);}g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(locked===p.id)dialog().open(p.id);else g.onclick();}};views.push({p,g,dot,label});}if(orbit){
 // Orthographic projection of the settled force sheet with deterministic depth.
 const depth=nodes.map((p,i)=>Math.min(w,h)*(.16*Math.sin(p.circle*2.1+.6)+.12*Math.sin(i*2.4)));
 applyPose=()=>{const {yaw,pitch}=pose,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const project=([X,Y],z)=>{const x=X-w/2,y=Y-h/2;return [w*(.5+pose.x)+x*cy+z*sy,h*(.5+pose.y)+y*cp+(x*sy-z*cy)*sp]};
 const screen=points.map((v,i)=>project(v,depth[i]));for(const {p,g,label} of views){const i=p.id, t=`translate(${screen[i][0]-points[i][0]} ${screen[i][1]-points[i][1]})`;g.setAttribute('transform',t);label.setAttribute('transform',t)}
 for(const {a,b,ink,hit,ctrl} of lines){const d=`M${screen[a]} ${ctrl?'Q'+project(ctrl,(depth[a]+depth[b])/2):'L'} ${screen[b]}`;ink.setAttribute('d',d);hit.setAttribute('d',d)}
 };applyPose();}paint();}
if(orbit){
 const fingers=new Map();let start,base,moved=false,pan=false,block=false;
 const center=()=>[0,1].map(k=>[...fingers.values()].reduce((n,v)=>n+v[k],0)/fingers.size);
 const rebase=()=>{start=center();base={...pose}};
 scene.addEventListener('pointerdown',e=>{if(!svg.contains(e.target)||e.button!==0)return;
 if(!fingers.size){moved=false;block=false;pan=e.shiftKey}fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size>1){moved=pan=block=true}rebase();
 // Capture on the original target so stationary native double-clicks survive.
 e.target.setPointerCapture(e.pointerId);
 });
 scene.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);const [x,y]=center(),dx=x-start[0],dy=y-start[1];if(!moved&&Math.hypot(dx,dy)<6)return;
 if(!moved){hover=null;paint()}moved=block=true;const w=svg.clientWidth,h=svg.clientHeight;
 if(pan){pose.x=Math.max(-.4,Math.min(.4,base.x+dx/w));pose.y=Math.max(-.4,Math.min(.4,base.y+dy/h))}else{const gain=Math.PI/Math.min(w,h);pose.yaw=base.yaw+dx*gain;pose.pitch=base.pitch+dy*gain}applyPose();});
 const finish=e=>{if(!fingers.delete(e.pointerId))return;if(fingers.size)rebase();else moved=false};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(type,finish);
 window.addEventListener('pointerdown',()=>{if(!fingers.size)block=false},true);
 for(const type of ['click','dblclick'])window.addEventListener(type,e=>{if(block&&e.detail&&scene.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}},true);
}
new ResizeObserver(()=>{if(metric!==svg.clientWidth+':'+svg.clientHeight)render();}).observe(svg);render();
