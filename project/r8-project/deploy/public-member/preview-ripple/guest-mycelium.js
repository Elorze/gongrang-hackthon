import {nodes,edges,createProfiles} from './guest-presets.js';
import {createPersonDialog} from './guest-dialog.js';
import {createPersonSession} from './person-state.mjs?v=17';
const scene=document.querySelector('#journey-scene'),svg=document.querySelector('#flat-network'),profiles=createProfiles(nodes),ns='http://www.w3.org/2000/svg';
function el(tag,attrs,parent=svg){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent.append(n);return n;}
function dialog(){return scene.flatDialog??(lightDialog??=createPersonDialog({nodes,session:createPersonSession({now:()=>performance.now(),capture:()=>null,restore:()=>{}}),onSelect:()=>{},onResume:()=>{}}));}
const orbit=true;
let points=[],frame,applyPose=()=>{};
const overview={yaw:0,pitch:0,x:0,y:0,zoom:1},pose={...overview};
const MIN_ZOOM=.65,MAX_ZOOM=6;
// Preserve the projected point at `from` under `to`, using the clamped ratio.
function zoomAt(base,factor,from,to=from){
 const r=svg.getBoundingClientRect(),z=Math.max(MIN_ZOOM,Math.min(MAX_ZOOM,base.zoom*factor)),k=z/base.zoom;
 pose.x=(to[0]-r.left)/r.width-.5-k*((from[0]-r.left)/r.width-.5-base.x);
 pose.y=(to[1]-r.top)/r.height-.49-k*((from[1]-r.top)/r.height-.49-base.y);pose.zoom=z;
}
const tools=document.createElement('div');tools.id='graph-zoom';tools.setAttribute('role','group');tools.setAttribute('aria-label','网络视图');scene.append(tools);
function zoomButton(id,text,name,fn){const b=document.createElement('button');b.id=id;b.type='button';b.textContent=text;b.setAttribute('aria-label',name);b.title=name;b.onclick=fn;tools.append(b);return b;}
function step(f){const r=svg.getBoundingClientRect();zoomAt({...pose},f,[r.left+r.width/2,r.top+r.height/2]);applyPose(false);}
const minus=zoomButton('zoom-out','−','缩小网络',()=>step(1/1.4)),plus=zoomButton('zoom-in','＋','放大网络',()=>step(1.4));
zoomButton('zoom-fit','全览','重置网络全览',()=>{Object.assign(pose,overview);applyPose()});
svg.addEventListener('wheel',e=>{e.preventDefault();const unit=e.deltaMode===1?16:e.deltaMode===2?svg.clientHeight:1;zoomAt({...pose},Math.exp(-e.deltaY*unit*.002),[e.clientX,e.clientY]);applyPose(false)},{passive:false});
let lightDialog,locked=null,hover=null,metric='',views=[],lines=[];
const help=document.querySelector('#flat-help'),hint=document.createElement('span');help.append(hint);
function control(id,text,action){const b=document.createElement('button');b.id=id;b.type='button';b.textContent=text;b.onclick=action;help.append(b);return b;}
const open=control('flat-open','查看资料',()=>dialog().open(locked));

const peers=new Map(nodes.map(p=>[p.id,new Set([p.id,...edges.filter(e=>e.includes(p.id)).flat()])]));
// Place the six roots of each family along a meandering seam rather than
// around an empty hub. Consecutive roots send their real descendants to
// opposite banks; adjacent families meet through their original bridges.
const fronts=[[-.69,-.19,.34],[-.23,.02,-.38],[.22,-.09,.55],[.69,.16,-.28]];
const noise=i=>{const n=Math.sin(i*91.73+7.1)*43758.5;return n-Math.floor(n)-.5};
const sites=[],heading=[];
function grow(id,parent,turn,length){const a=heading[parent]+turn+.25*noise(id),[x,y]=sites[parent];heading[id]=a;sites[id]=[x+length*Math.cos(a),y+length*Math.sin(a)];}
for(const {id,circle} of nodes){
 if(id<24){const [x,y,axis]=fronts[circle],i=id%6,t=(i-2.5)*.084,side=i%2?1:-1;
  heading[id]=axis+side*(1.12+.36*noise(id));sites[id]=[x+t*Math.cos(axis),y+t*Math.sin(axis)+side*.049+.03*noise(id)];}
 else if(id<48)grow(id,id-24,-.46,.125+.055*noise(id));
 else if(id<96)grow(id,id-48,id<72?.8:-.82,.115+.055*noise(id));
 else {const i=id-96;grow(id,i%2?id-1:24+(i>>1),i%2?.31:.56,.125+.065*noise(id));}
}
// Separate close tips without drawing any extra filaments.
for(let k=0;k<30;k++)for(let i=0;i<sites.length;i++)for(let j=0;j<i;j++){
 const a=sites[i],b=sites[j],dx=a[0]-b[0],dy=a[1]-b[1],r=Math.hypot(dx,dy);if(r>=.068||!r)continue;
 const q=(.068-r)*.32/r;a[0]+=dx*q;b[0]-=dx*q;a[1]+=dy*q;b[1]-=dy*q;
}
for(const axis of [0,1]){const v=sites.map(p=>p[axis]),lo=Math.min(...v),hi=Math.max(...v);for(const p of sites)p[axis]=2*(p[axis]-lo)/(hi-lo)-1;}
// Each root takes a different bank in depth. Real descendants inherit its
// elevation and fork uphill/downhill, rather than sampling a height field.
const slopes=[];
for(const [id,p] of sites.entries()){
 const i=id-96,parent=id<24?-1:id<48?id-24:id<96?id-48:i%2?id-1:24+(i>>1);
 const phase=id%6*2.11+Math.floor(id/6)*.84;
 slopes[id]=parent<0?.29*Math.cos(phase):.55*slopes[parent]+.24*Math.sin(id*1.97);
 p[2]=parent<0?.59*Math.sin(phase):sites[parent][2]+slopes[id];
}
// Earliest arrival through real ties. Directional bud delays separate sibling tips.
const born=sites.map(()=>Infinity), pending=new Set(nodes.map(n=>n.id));
born[8]=0;
const flights=edges.map(([a,b],i)=>{
 const distance=Math.hypot(...sites[a].map((v,k)=>v-sites[b][k]));
 const travel=450+480*distance+190*(.5+noise(i));
 return {a,b,travel,delay:id=>100+470*(.5+noise(i*201+id))};
});
while(pending.size){let id;for(const n of pending)if(id===undefined||born[n]<born[id])id=n;
 if(!Number.isFinite(born[id]))born[id]=0;pending.delete(id);
 for(const f of flights){if(f.a!==id&&f.b!==id)continue;const to=f.a===id?f.b:f.a;
 born[to]=Math.min(born[to],born[id]+f.delay(id)+f.travel);}}
for(const f of flights){const A=born[f.a]+f.delay(f.a),B=born[f.b]+f.delay(f.b);f.reverse=B<A;f.start=Math.min(A,B);}
const end=Math.max(...flights.map(f=>f.start+f.travel));let elapsed=-1,startTime=null;
const pathD=pts=>pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('');
function prefix(path,t){if(t>=1)return path;if(t<=0)return [];const n=t*(path.length-1),i=Math.floor(n),a=path[i],b=path[i+1];return [...path.slice(0,i+1),a.map((v,k)=>v+(b[k]-v)*(n-i))];}
function growth(force=false){let dirty=force;
 for(const v of views){const visible=elapsed>=born[v.p.id];if(force||v.visible!==visible){v.visible=visible;v.g.style.display=visible?'':'none';dirty=true;}}
 for(const l of lines){if(!l.path)continue;const f=l.flight,t=Math.max(0,Math.min(1,(elapsed-f.start)/f.travel))**2;if(!force&&l.progress===t)continue;l.progress=t;
 const path=f.reverse?l.path.slice().reverse():l.path,pts=prefix(path,t);const d=pathD(pts);l.ink.setAttribute('d',d);l.hit.setAttribute('d',d);l.group.style.display=t?'':'none';l.hit.dataset.progress=t===1?'full':t?'partial':'waiting';
 for(let j=0;j<4;j++){const part=l.parts[f.reverse?3-j:j];part.setAttribute('d',pathD(pts.slice(j*4,j*4+5)));}}
 if(dirty)paint();}
function tick(now){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const u=Math.max(0,Math.min(1,(now-startTime)/(reduced?1200:8500*2/3)));
 // Warp the shared flight clock, not the geometry: a moving start and a steeper finish.
 elapsed=end*(reduced?u:u*(.4+.6*u));growth();if(u<1)requestAnimationFrame(tick);
}
function begin(){if(startTime!==null||scene.dataset.paperPhase!=='foreground')return;startTime=performance.now();requestAnimationFrame(tick);}
new MutationObserver(begin).observe(scene,{attributes:true,attributeFilter:['data-paper-phase']});begin();
function paint(){const id=locked??hover,near=peers.get(id);svg.dataset.focus=locked??'';svg.dataset.active=id??'';
 const labels=new Set(),boxes=[];
 for(const v of [...views].sort((a,b)=>b.z-a.z)){const {p,g,dot,label,z,x,y}=v,close=!near||near.has(p.id),selected=p.id===id,t=(1+z)/2;
 if(!v.visible){label.style.display='none';continue;}g.setAttribute('opacity',(close?1:.18)*(.38+.62*t));g.setAttribute('aria-pressed',p.id===locked);
 dot.setAttribute('r',(selected?6:3.7)*(.48+1.12*t));dot.setAttribute('fill',selected?'#946427':['#336f62','#517f70','#537768','#787348'][nodes[p.id].circle]);
 const width=p.role.length*11+12,l=x-width/2;let show=selected||(!near&&(pose.zoom>1.25||z>-.03)&&(pose.zoom>1.25||!labels.has(nodes[p.id].circle))&&x>width/2&&x<svg.clientWidth-width/2&&y>30&&y<svg.clientHeight&&boxes.every(([X,Y])=>Math.abs(x-X)>86||Math.abs(y-Y)>32));
 if(show){labels.add(nodes[p.id].circle);boxes.push([x,y]);}label.style.display=show?'':'none';}
 for(const {a,b,parts} of lines){const on=id===a||id===b;for(const part of parts){const t=(1+part.depth)/2;part.setAttribute('opacity',(near?(on?1:.14):1)*(.21+.76*t));part.setAttribute('stroke-width',(on?2.4:1.55)*(.40+1.21*t));}}
 minus.disabled=pose.zoom<=MIN_ZOOM;plus.disabled=pose.zoom>=MAX_ZOOM;open.hidden=locked===null;hint.textContent=locked===null?(matchMedia('(pointer:coarse)').matches?'单指旋转 · 双指缩放或平移':'滚轮缩放 · 拖动旋转 · Shift＋拖动平移'):profiles[locked].role;}
function render(){const w=svg.clientWidth,h=svg.clientHeight;if(!w||!h)return;metric=w+':'+h;svg.replaceChildren();views=[];lines=[];frame=el('g',{});el('rect',{'data-backdrop':'',width:w,height:h,fill:'transparent','pointer-events':'all'},frame);
 const bands=Array.from({length:12},()=>el('g',{},frame)),labels=el('g',{'pointer-events':'none'},frame);
 const band=z=>bands[Math.max(0,Math.min(11,Math.floor((1+z)*6)))];
 for(const [a,b] of edges){const route=Array.from({length:17},(_,i)=>{const t=i/16,A=sites[a],B=sites[b],dx=B[0]-A[0],dy=B[1]-A[1];
 const bend=Math.sin(Math.PI*t)*(.12*noise(a*257+b)*2+.075*Math.sin(2*Math.PI*t+heading[a]));
 return [A[0]+dx*t-dy*bend,A[1]+dy*t+dx*bend,A[2]+(B[2]-A[2])*t+Math.sin(Math.PI*t)*(.12*Math.sin(heading[a]+3*t)+.10*noise(b))]});
 const group=el('g',{},frame),ink=el('path',{fill:'none',stroke:nodes[a].circle===nodes[b].circle?'#507b68':'#a39060','data-ink':'','pointer-events':'none'},group),hit=el('path',{fill:'none',stroke:'transparent','stroke-width':w<h?9:12,'pointer-events':'stroke',tabindex:0,role:'button','aria-label':`${nodes[a].label} ↔ ${nodes[b].label}`,'data-edge':`${a},${b}`},group);
 hit.onclick=()=>dialog().openRelationship(a,b);hit.onkeydown=e=>{if(e.key==='Enter')hit.onclick()};// Subdivide long ties for local depth ordering; a midpoint alone can
 // put the wrong end in front of another branch. Keep one keyboard target.
 ink.setAttribute('visibility','hidden');
 const parts=Array.from({length:4},()=>el('path',{fill:'none',stroke:ink.getAttribute('stroke'),'stroke-linecap':'round','pointer-events':'none'},frame));
 lines.push({flight:flights[lines.length],a,b,ink,hit,group,route,parts});}
 for(const p of profiles){const g=el('g',{role:'button',tabindex:0,'data-node':p.id,'aria-label':p.label+' · '+p.role},frame);el('circle',{r:w<h?9:10,fill:'transparent','pointer-events':'all'},g);const dot=el('circle',{stroke:'#fffdf3','stroke-width':.75,'pointer-events':'none'},g);
 const label=el('g',{class:'flat-pill','aria-hidden':'true'},labels),W=p.role.length*11+12;el('rect',{x:-W/2,y:-27,width:W,height:18,rx:9,fill:'#fffef6',stroke:'#a7b8a8','stroke-width':.6},label);el('text',{y:-14,'text-anchor':'middle','font-size':11,fill:'#365747'},label).textContent=p.role;
 for(const target of [g,label]){target.onpointerenter=e=>{if(e.pointerType==='mouse'&&locked===null){hover=p.id;paint()}};target.onpointerleave=()=>{hover=null;paint()};target.onclick=()=>{locked=p.id;hover=null;paint()};target.ondblclick=()=>dialog().open(p.id);}g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(locked===p.id)dialog().open(p.id);else g.onclick();}};views.push({p,g,dot,label});}
 applyPose=(sort=true)=>{const cy=Math.cos(pose.yaw),sy=Math.sin(pose.yaw),cp=Math.cos(pose.pitch),sp=Math.sin(pose.pitch),sx=w*.435,syFit=h*.395,unit=Math.min(sx,syFit);
 const project=([X,Y,Z])=>{const u=(w<h?Y:X)*sx/unit,v=(w<h?-X:Y)*syFit/unit,x=u*cy+Z*sy,d=Z*cy-u*sy,y=v*cp-d*sp,z=d*cp+v*sp;const scale=pose.zoom*.88/(1-z/5.7);return [w*(.5+pose.x)+x*unit*scale,h*(.49+pose.y)+y*unit*scale,Math.tanh(z)]};
 for(const l of lines){const path=l.route.map(project);l.path=path;l.z=path[8][2];if(sort)band(l.z).append(l.group);
 for(const [j,part] of l.parts.entries()){const k=j*4;part.depth=path[k+2][2];const shelf=band(part.depth);if(part.parentNode!==shelf)shelf.prepend(part);}
}
 for(const v of views){[v.x,v.y,v.z]=project(sites[v.p.id]);const tr=`translate(${v.x} ${v.y})`;v.g.dataset.depth=v.z.toFixed(4);v.g.setAttribute('transform',tr);v.label.setAttribute('transform',tr);if(sort)band(v.z).append(v.g);}growth(true);};applyPose();}
if(orbit){
 const fingers=new Map();let downBlank=false,downPoint, touchTarget=null;let start,base,moved=false,pan=false,block=false;
 const blankAt=e=>{const t=document.elementFromPoint(e.clientX,e.clientY);return t===svg||t?.matches('[data-backdrop]')};
 const center=()=>[0,1].map(k=>[...fingers.values()].reduce((n,v)=>n+v[k],0)/fingers.size);
 const span=()=>{const [a,b]=fingers.values();return b?Math.hypot(a[0]-b[0],a[1]-b[1]):0};let startSpan;
 const rebase=()=>{start=center();startSpan=span();base={...pose}};
 scene.addEventListener('pointerdown',e=>{if(!svg.contains(e.target)||e.button!==0)return;
 if(!fingers.size){moved=false;block=false;pan=e.shiftKey;downPoint=[e.clientX,e.clientY];downBlank=blankAt(e);touchTarget=e.pointerType==='touch'?document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-node],[data-edge],.flat-pill'):null;}fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size>1){moved=pan=block=true}rebase();
 // Capture on the original target so stationary native double-clicks survive.
 e.target.setPointerCapture(e.pointerId);
 });
 scene.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);const [x,y]=center(),dx=x-start[0],dy=y-start[1];if(!moved&&Math.hypot(dx,dy)<6)return;
 if(!moved){hover=null;paint()}moved=block=true;const w=svg.clientWidth,h=svg.clientHeight;
 if(pan){zoomAt(base,startSpan?span()/startSpan:1,start,[x,y])}else{const gain=Math.PI/Math.min(w,h);pose.yaw=base.yaw+dx*gain;pose.pitch=base.pitch+dy*gain}applyPose(false);});
 const finish=e=>{if(!fingers.delete(e.pointerId))return;
 if(e.type!=='pointerup')block=true;
 if(!block&&!pan&&downBlank&&blankAt(e)&&e.type==='pointerup'&&Math.hypot(e.clientX-downPoint[0],e.clientY-downPoint[1])<6){locked=hover=null;block=true;paint()}
if(fingers.size){pan=fingers.size>1||e.shiftKey;rebase()}else if(moved){moved=false;applyPose()}};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(type,finish);
 window.addEventListener('pointerdown',()=>{if(!fingers.size)block=false},true);
 // Chromium may retarget a touch to a wide neighboring edge even when the
 // contact center lies on a marker. Resolve stationary touch by its center.
 window.addEventListener('click',e=>{const t=touchTarget;touchTarget=null;if(!block&&t&&svg.contains(e.target)&&t!==e.target.closest('[data-node],[data-edge],.flat-pill')){e.preventDefault();e.stopImmediatePropagation();t.onclick?.();}},true);
 for(const type of ['click','dblclick'])window.addEventListener(type,e=>{if(block&&e.detail&&scene.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}},true);
}
new ResizeObserver(()=>{if(metric!==svg.clientWidth+':'+svg.clientHeight)render();}).observe(svg);render();
