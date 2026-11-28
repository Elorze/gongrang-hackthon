import * as T from 'three/webgpu';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createHabitat} from './forest/habitat.js';
import {installMossFireflies} from './moss-fireflies.js';
import {createMaterials} from './forest/materials.js';
import {createSettings} from './forest/settings.js';
import {createPostProcessing} from './glass-post.js';
import {AUTO_SECONDS,GATHER_SECONDS,phaseLabel} from './opening-clock.mjs';
const createIntro=async(...args)=>(await import('./opening.bundle.js?v=living-paper-cut-1')).createIntro(...args);
import {createNetwork} from './network.js?v=19';
import {bindGestures} from './scene-input.mjs';
import {placeLabels,pickPerson} from './person-labels.mjs?v=14';
import {createProfiles} from './person-data.mjs?v=5';
import {nodes,edges} from './network-data.js';
import {createPersonSession,captureView,restoreView} from './person-state.mjs?v=17';
import {rememberEntryView,takeEntryView} from './entry-view.mjs';
import {createPersonDialog} from './person-dialog.js?v=18';
export async function startForest(opening,device,session){
const $=s=>document.querySelector(s),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const forest=$('#forest'),labels=$('#labels'),ctx=labels.getContext('2d'),overlay=$('#intro');
let phase='PREPARING',started=0,dissolveStart=0,dissolveDuration=GATHER_SECONDS,intro=null,lastIntro=null,ready=false,error=null,opacity=1,seconds=0;
let frames=0,introFrames=0,fps=0,measureAt=performance.now(),measureFrames=0,renderMs=0,raf=0,selected=null,projected=[],recording={state:'idle'};
const profiles=createProfiles(nodes);let hovered=null,labelBoxes=[];
function hover(id){if(hovered!==id){hovered=id;network.select(hovered??selected);}forest.style.cursor=id===null?'':'pointer';}
const events=[{phase,at:performance.now()}];
const settings=createSettings(reduced.matches);settings.msaa=false;settings.quality=.8;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,innerWidth/innerHeight,.015,120);
const network=createNetwork();performance.mark('network-ready');scene.add(network.group);
// Four ring vertices per sample in each actual relationship stroke. Move the
// specular band in curve coordinates, independent of camera or orbit.
const goldEdges=network.bundles.filter((_,i)=>i%3===0).map(line=>{
 const u=[];for(const stroke of line.userData.strokes)stroke.forEach((_,i)=>{for(let j=0;j<4;j++)u.push(i/(stroke.length-1));});return {u,col:line.geometry.attributes.color};
});const bronze=new T.Color('#aa8244'),glint=new T.Color('#ffe5a2');
function flowGold(t){goldEdges.forEach(({u,col},edge)=>{for(let i=0;i<u.length;i+=4){let x=((u[i]-t/(3.4+edge%4*.5)+edge*.173)%1+1)%1,v=Math.max(0,1-Math.abs(x-.5)*11);v=v*v*(3-2*v);for(let j=i;j<i+4;j++)col.setXYZ(j,bronze.r+(glint.r-bronze.r)*v,bronze.g+(glint.g-bronze.g)*v,bronze.b+(glint.b-bronze.b)*v);}col.needsUpdate=true;});}

const controls=new OrbitControls(camera,forest);controls.enableDamping=false;controls.enableRotate=false;controls.touches.ONE=null;controls.touches.TWO=null;controls.enabled=false;controls.enablePan=false;controls.minDistance=2.8;controls.maxDistance=8*Math.max(1,.95/camera.aspect);controls.minPolarAngle=.55;controls.maxPolarAngle=1.65;controls.zoomSpeed=.65;
let orbitRequested=!reduced.matches,lastControlTime=performance.now();
let personSession=null,personDialog=null;
const paused=()=>personSession?.snapshot().backgroundPaused||false;
controls.autoRotateSpeed=2.5/6; // OrbitControls speed 1 = 6 degrees per second.
const autoActive=()=>phase==='EXPLORE'&&!paused()&&orbitRequested&&!reduced.matches;
function syncOrbit(){controls.autoRotate=false;$('#orbit').setAttribute('aria-pressed',String(autoActive()));$('#orbit').disabled=phase!=='EXPLORE'||reduced.matches;}
function stopOrbit(){orbitRequested=false;syncOrbit();}
function home(){if(paused())return;selected=null;hover(null);network.select(null);network.group.quaternion.identity();camera.zoom=1;camera.updateProjectionMatrix();controls.autoRotate=false;const damping=controls.enableDamping;controls.enableDamping=false;controls.update(0);controls.target.set(0,2.2,0);camera.position.set(1.2,3.45,5).sub(controls.target).multiplyScalar(Math.max(1,.95/camera.aspect)).add(controls.target);controls.update(0);controls.enableDamping=damping;orbitRequested=!reduced.matches;syncOrbit();}
home();opening?.prime?.(network.core,camera);
const renderer=new T.WebGPURenderer({device:await device,canvas:forest,alpha:true,antialias:false,forceWebGL:false});
if(!navigator.gpu)throw Error('此森林需要支持 WebGPU 的浏览器。');
session.check();await renderer.init();session.check();performance.mark('device-ready');if(!renderer.backend.isWebGPUBackend)throw Error('未找到 WebGPU，森林未降级替换。');
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=settings.exposure;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.onDeviceLost=info=>fail(new Error('图形设备中断：'+info.message));
const materials=createMaterials(settings);
$('#loading').textContent='正在生成原始森林、地表与天空…';
const habitat=await createHabitat(scene,renderer,materials,settings);
scene.remove(habitat.woodland.group,habitat.sky);scene.background=null;renderer.setClearAlpha(0);
session.check();performance.mark('habitat-ready');
// Original DOF pipeline retained; the focus volume now encloses person anchors.
const fireflies=installMossFireflies(renderer,scene);
let fireflyTime=0;
const post=createPostProcessing(renderer,scene,camera,settings,network.group,fireflies);
const veil=progress=>`rgba(255,254,250,${progress})`;
let adaptiveScale=Math.max(1,.95/camera.aspect),resizePending=false;
const forestBundles=[];
scene.traverse(object=>{if(object.isBundleGroup)forestBundles.push(object);});
function resize(){if(paused()){resizePending=true;return;}resizePending=false;const oldWidth=forest.width,oldHeight=forest.height;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();const nextScale=Math.max(1,.95/camera.aspect);camera.position.sub(controls.target).multiplyScalar(nextScale/adaptiveScale).add(controls.target);adaptiveScale=nextScale;controls.maxDistance=8*adaptiveScale;const scale=Math.min(1280/innerWidth,720/innerHeight,1);renderer.setPixelRatio(scale*.85);renderer.setSize(innerWidth,innerHeight,false);
 // A larger clustered-light grid can replace its storage buffer. Recorded forest
 // bundles retain the old binding until re-encoded, even as new frames advance.
 if(forest.width!==oldWidth||forest.height!==oldHeight){for(const bundle of forestBundles)bundle.needsUpdate=true;}
 labels.width=innerWidth;labels.height=innerHeight;intro?.resize();}
resize();addEventListener('resize',resize);
function drawLabels(){
 ctx.clearRect(0,0,labels.width,labels.height);
 projected=profiles.map(({id,role:text})=>{const p=network.worldPosition(id).project(camera),x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2;
  return {id,text,x,y,depth:p.z,visible:p.z>-1&&p.z<1&&x>8&&x<innerWidth-8&&y>105&&y<innerHeight-88&&network.visible(id,camera)};});
 if(phase!=='EXPLORE'){labelBoxes=[];return;}
 const focus=network.selected,neighbors=network.neighbors;
 ctx.font="500 13px 'PingFang SC',sans-serif";ctx.textAlign='center';ctx.textBaseline='middle';
 labelBoxes=placeLabels(projected,innerWidth,innerHeight,t=>ctx.measureText(t).width,focus,neighbors,labelBoxes.find(b=>b.id===hovered));
 for(const b of labelBoxes){const p=projected[b.id];ctx.strokeStyle='#c5dcc2';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(Math.min(b.right,Math.max(b.left,p.x)),Math.min(b.bottom,Math.max(b.top,p.y)));ctx.stroke();
  ctx.fillStyle=b.id===focus?'#245247':'#172c28ed';ctx.beginPath();ctx.roundRect(b.left,b.top,b.right-b.left,b.bottom-b.top,5);ctx.fill();ctx.fillStyle='#fffcec';ctx.fillText(b.text,(b.left+b.right)/2,(b.top+b.bottom)/2);
 }
 // A fixed-size outlined diamond is a person even when zoom and DOF shrink the mesh.
 for(const p of projected.filter(p=>p.visible)){const active=focus===p.id||neighbors.includes(p.id),r=active?6.5:5;
  ctx.beginPath();ctx.moveTo(p.x,p.y-r);ctx.lineTo(p.x+r,p.y);ctx.lineTo(p.x,p.y+r);ctx.lineTo(p.x-r,p.y);ctx.closePath();ctx.fillStyle=focus===null||active?'#b5f1db':'#71877d';ctx.strokeStyle='#17332e';ctx.lineWidth=2;ctx.fill();ctx.stroke();}
}
function change(next){phase=next;lastControlTime=performance.now();syncOrbit();events.push({phase,at:performance.now(),introSeconds:started?(performance.now()-started)/1000:0});}
// Reveal the existing indexed fibers in place, without spawning a proxy.
function revealCore(t){const g=network.core.geometry;g.setDrawRange(0,Math.floor(g.index.count/3*t)*3);network.core.visible=t>0;}
function revealGraph(t){network.graph.visible=t>0;for(const m of network.bundles){const g=m.geometry;g.setDrawRange(0,Math.floor(g.index.count/3*t)*3);}for(const a of network.anchors)a.scale.setScalar(t);}
function finishIntro(){revealCore(1);revealGraph(1);const moveFocus=document.activeElement===$('#skip');opacity=0;overlay.style.background='transparent';overlay.hidden=true;overlay.style.pointerEvents='none';if(intro){lastIntro=intro.stats();session.keepPaper(intro,started);intro=null;}controls.enabled=true;document.body.classList.add('explore');$('#subtitle').textContent=`${nodes.length} 位示例成员 · 拖动旋转 · 轻点中央菌丝进入共壤交流空间 · 点成员或连线查看卡片`;$('#phase').textContent='人物关系网络 · 示例';change('EXPLORE');$('#replay').disabled=false;$('#home').disabled=false;if(moveFocus)forest.focus({preventScroll:true});}
function dissolve(){if(ready&&phase==='INTRO')finishIntro();}
async function replay(){if(paused()||!ready||phase!=='EXPLORE')return;$('#replay').disabled=true;controls.enabled=false;change('PREPARING');
 session.stopPaper();if(intro)intro.dispose();const old=$('#wisps');const canvas=document.createElement('canvas');canvas.id='wisps';old?.remove();overlay.append(canvas);overlay.classList.remove('gather');intro=await createIntro(canvas,network.core,camera);post.render();frames++;begin();}
function begin(origin=performance.now()){revealCore(0);revealGraph(0);opacity=1;overlay.hidden=false;overlay.style.pointerEvents='auto';overlay.style.background=veil(1);document.body.classList.remove('explore');selected=null;hover(null);network.select(null);$('#subtitle').textContent='生长让彼此相遇 · 轻点任意处进入';$('#skip').disabled=false;$('#loading').hidden=true;seconds=0;started=origin;change('INTRO');}
const inEntry=()=>phase==='INTRO'||phase==='DISSOLVE';
const skip=()=>{if(phase==='INTRO')dissolve();};
let skipClick=false;
window.addEventListener('pointerdown',e=>{skipClick=inEntry()&&!e.target.closest('a');if(skipClick){e.preventDefault();e.stopImmediatePropagation();skip();}},true);
window.addEventListener('click',e=>{if((inEntry()&&!e.target.closest('a'))||(skipClick&&e.detail!==0)){e.preventDefault();e.stopImmediatePropagation();skip();}skipClick=false;},true);
$('#replay').onclick=()=>replay().catch(fail);$('#home').onclick=home;
$('#orbit').onclick=()=>{orbitRequested=!orbitRequested;syncOrbit();};
personSession=createPersonSession({now:()=>performance.now(),capture:()=>{const saved=captureView(camera,controls,orbitRequested,network.group);controls.enabled=false;controls.autoRotate=false;return saved;},restore:saved=>{restoreView(camera,controls,saved,network.group);orbitRequested=saved.orbitRequested&&!reduced.matches;lastControlTime=performance.now();}});
personDialog=createPersonDialog({nodes,session:personSession,onSelect:id=>{selected=id;hover(null);network.select(id);post.render();frames++;drawLabels();},onResume:()=>{if(resizePending)resize();selected=null;hover(null);network.select(null);lastControlTime=performance.now();measureAt=lastControlTime;measureFrames=0;syncOrbit();}});
const spaceEntry=$('.space-entry');
// Both the ray-picked filament tap and the accessible link navigate through here.
spaceEntry.addEventListener('click',e=>{
 if(phase==='EXPLORE'&&!paused()&&!e.defaultPrevented&&e.button===0&&
    !e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&(!spaceEntry.target||spaceEntry.target==='_self')&&
    spaceEntry.href===new URL('//127.0.0.1:3196/v2/public',location.href).href)
  rememberEntryView(history,captureView(camera,controls,orbitRequested,network.group));
});
$('#members').onclick=()=>{if(phase==='EXPLORE')personDialog.open();};
// A pointer-down is not a drag. Capture listeners gate tiny movements before OrbitControls.
function rotateObject(dx,dy){const q=new T.Quaternion().setFromEuler(new T.Euler(dy*.006,dx*.006,0,'YXZ'));network.group.quaternion.premultiply(q);network.group.updateMatrixWorld(true);}
const ndcAt=(x,y)=>new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight);
function sceneHit(x,y,radius){
 const person=pickPerson(projected,labelBoxes,x,y,radius);if(person!==null)return {kind:'person',id:person};
 return network.pick(ndcAt(x,y),camera,null);
}
const gestures=bindGestures(forest,{
 enabled:()=>phase==='EXPLORE'&&!paused(),stopOrbit,rotate:rotateObject,
 zoom:ratio=>{camera.zoom=T.MathUtils.clamp(camera.zoom*ratio,.65,2);camera.updateProjectionMatrix();},
 finish:()=>{lastControlTime=performance.now();},
 hover:e=>{const id=e?pickPerson(projected,labelBoxes,e.clientX,e.clientY):null;hover(id);
  if(e&&id===null&&network.overCore(ndcAt(e.clientX,e.clientY),camera))forest.style.cursor='pointer';},
 tap:e=>{const hit=sceneHit(e.clientX,e.clientY,e.pointerType==='touch'?24:14);
  if(hit?.kind==='person')personDialog.open(hit.id);
  else if(hit?.kind==='edge')personDialog.openRelationship(...hit.pair);
  else if(hit?.kind==='core')spaceEntry.click();}
});
forest.addEventListener('pointerleave',()=>{if(!paused())hover(null);});
forest.addEventListener('wheel',()=>{if(phase==='EXPLORE'&&!paused())stopOrbit();},{capture:true,passive:true});
// Read-only QA handle: coordinates, not a synthetic open. Pause orbit before using.
function edgeClickTarget(){
 if(phase!=='EXPLORE'||paused())return null;
 for(const line of network.bundles){const {path,endpoints}=line.userData;
  for(const t of [.5,.33,.67]){const pt=network.graph.localToWorld(path[Math.floor(t*(path.length-1))].clone()).project(camera);
   const x=Math.round((1+pt.x)*innerWidth/2),y=Math.round((1-pt.y)*innerHeight/2);
   if(document.elementFromPoint(x,y)!==forest||pickPerson(projected,labelBoxes,x,y,24)!==null)continue;
   if(sceneHit(x,y,24)?.pair===endpoints)return {x,y,pair:[...endpoints].sort((a,b)=>a-b)};
  }
 }return null;
}
// Read-only: prove the rounded screen coordinate intersects actual drawn
// fibers as well as winning the same touch-sized hit test as pointerup.
function coreClickTarget(){
 if(phase!=='EXPLORE'||paused())return null;
 const ray=new T.Raycaster();
 for(const [dx,dy] of [[0,0],[.18,0],[-.18,0],[0,.15],[0,-.15],[.27,.18],[-.27,-.18],[.38,-.12],[-.38,.12]]){
  const pt=network.core.localToWorld(new T.Vector3(dx,dy,0)).project(camera);
  const x=Math.round((1+pt.x)*innerWidth/2),y=Math.round((1-pt.y)*innerHeight/2);
  if(document.elementFromPoint(x,y)!==forest||sceneHit(x,y,24)?.kind!=='core')continue;
  ray.setFromCamera(ndcAt(x,y),camera);if(ray.intersectObject(network.core,false).length)return {x,y};
 }return null;
}
forest.addEventListener('keydown',e=>{if(phase!=='EXPLORE')return;const offset=camera.position.clone().sub(controls.target);if(e.key==='Home'){home();return;}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stopOrbit();rotateObject(e.key==='ArrowLeft'?-20:20,0);return;}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();stopOrbit();rotateObject(0,e.key==='ArrowUp'?-20:20);return;}else if(e.key==='+'||e.key==='=')offset.multiplyScalar(.94);else if(e.key==='-')offset.multiplyScalar(1.06);else return;e.preventDefault();stopOrbit();camera.position.copy(controls.target).add(offset);controls.update(0);});
function fail(e){session.fail(e);error=e.message;cancelAnimationFrame(raf);$('#loading').hidden=false;$('#loading').textContent='暂时无法继续：'+e.message;console.error(e);}
function snapshot(){return {cardState:personSession.snapshot().view,profileId:personSession.snapshot().personId,backgroundPaused:paused(),person:personSession.snapshot(),cameraQuaternion:camera.quaternion.toArray(),cameraZoom:camera.zoom,phase,seconds,now:performance.now(),wallISO:new Date().toISOString(),opacity,forestReady:ready,introReady:!!intro,error,reducedMotion:reduced.matches,...network.stats,selected,hovered,focusId:network.selected,neighborIds:[...network.neighbors],emphasizedEdges:network.bundles.filter(m=>m.userData.emphasized).map(m=>m.userData.endpoints),labelBoxes,camera:camera.position.toArray(),target:controls.target.toArray(),controlsEnabled:controls.enabled,autoRotate:autoActive(),modelFrameAt:lastControlTime,...network.proof(),orbitRequested,orbitDegreesPerSecond:2.5,renderCounters:{forest:frames,intro:introFrames,fps,renderMs},intro:intro?.stats()||lastIntro,introDisposed:!intro,overlay:{hidden:overlay.hidden,pointerEvents:getComputedStyle(overlay).pointerEvents,hit:document.elementFromPoint(innerWidth*.5,innerHeight*.5)?.id},buffer:[forest.width,forest.height],woodland:habitat.woodland.stats,focus:[post.focusNear.value,post.focusFar.value],positions:network.positions.map(p=>p.toArray()),projected,events:[...events],recording:{state:recording.state,bytes:recording.bytes,wallSeconds:recording.wallSeconds}};}
// Composite actual, live rendered canvases; no recreated forest or labels.
let composite=null,compositeContext=null;
function compositeFrame(){if(!composite)return;const c=compositeContext,w=composite.width,h=composite.height;c.clearRect(0,0,w,h);c.drawImage(forest,0,0,w,h);c.drawImage(labels,0,0,w,h);if(intro&&!overlay.hidden){c.fillStyle=veil(opacity);c.fillRect(0,0,w,h);c.drawImage(intro.canvas,0,0,w,h);}}
async function record(seconds=41){if(recording.state==='recording')throw Error('Already recording');await replay();composite=document.createElement('canvas');composite.width=1280;composite.height=Math.round(1280*innerHeight/innerWidth);compositeContext=composite.getContext('2d');intro.draw(0,0);compositeFrame();
 const stream=composite.captureStream(30),chunks=[],mime=['video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:9000000}),start=performance.now();recording={state:'recording',mime};
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=()=>{const blob=new Blob(chunks,{type:mime}),reader=new FileReader();reader.onload=()=>{recording={state:'complete',mime,bytes:blob.size,base64:reader.result.split(',')[1],wallSeconds:(performance.now()-start)/1000};composite=null;compositeContext=null;};reader.readAsDataURL(blob);stream.getTracks().forEach(t=>t.stop());};rec.start(1000);setTimeout(()=>rec.stop(),seconds*1000);return {seconds,mime};}
window.journey={snapshot,coreClickTarget,edgeClickTarget,replay,captureFrame:()=>composite?.toDataURL('image/png'),skip,home,record,get recording(){return recording;}};
$('#loading').textContent='正在编译森林景深与菌丝…';await post.compile();session.check();performance.mark('post-compiled');
const returnedView=takeEntryView(history,performance.getEntriesByType('navigation')[0]?.type);
// A submitted and completed frame, not adapter acquisition or shader discovery.
if(returnedView){restoreView(camera,controls,returnedView,network.group);orbitRequested=returnedView.orbitRequested&&!reduced.matches;}
// Paint the complete landing view once behind the paper. Do not compete with
// the short flight by resubmitting the expensive forest on every gather frame.
post.render();frames++;await (await device).queue.onSubmittedWorkDone();session.check();
if(session.light||returnedView){if(session.light)await session.settled;session.check();session.handoff();started=performance.now();ready=true;finishIntro();drawLabels();session.ready();}
else{session.handoff();intro=opening;opening.attach(network.core,camera);ready=true;begin(opening.started);session.ready();}
performance.mark('forest-ready');
function loop(now){raf=requestAnimationFrame(loop);if(document.hidden||paused()||gestures.holdingTap){lastControlTime=now;return;}try{
 seconds=(now-started)/1000;
 if(phase==='INTRO'&&seconds>=(reduced.matches?2:AUTO_SECONDS))dissolve();
 const t=performance.now(),controlDelta=Math.max(0,(now-lastControlTime)/1000);lastControlTime=now;controls.update(controlDelta);if(autoActive()&&hovered===null)network.group.rotateOnWorldAxis(new T.Vector3(0,1,0),controlDelta*2.5*Math.PI/180);
 if(phase==='EXPLORE'){flowGold(reduced.matches?0:now/1000);network.breathe(controlDelta,false,reduced.matches);}
 if(!reduced.matches)fireflyTime+=Math.min(controlDelta,.05);
 fireflies.update(fireflyTime,settings.fireflies,settings.fireflyBrightness,settings.fireflyLighting);
 if(phase!=='INTRO'||composite){post.render();frames++;drawLabels();}
 if(intro){intro.draw(reduced.matches?Math.min(seconds,.4):seconds,0);introFrames++;}
 renderMs=performance.now()-t;compositeFrame();measureFrames++;if(now-measureAt>1000){fps=measureFrames*1000/(now-measureAt);measureAt=now;measureFrames=0;}
 if(phase==='INTRO')$('#phase').textContent=phaseLabel(seconds);
 if(phase==='DISSOLVE')$('#phase').textContent='菌丝汇合，相遇浮现';
 }catch(e){fail(e);}}
raf=requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{lastControlTime=performance.now();});
reduced.addEventListener('change',()=>{if(reduced.matches)stopOrbit();if(reduced.matches&&phase==='INTRO')dissolve(.65);syncOrbit();});
// BFCache freezes this same document; keep its live GPU resources for history back.
addEventListener('pagehide',e=>{gestures.reset();cancelAnimationFrame(raf);if(e.persisted)return;intro?.dispose();controls.dispose();post.dispose();fireflies.dispose();habitat.dispose();materials.dispose();renderer.dispose();});
addEventListener('pageshow',e=>{if(!e.persisted||error)return;takeEntryView(history);lastControlTime=performance.now();measureAt=lastControlTime;measureFrames=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);});
}
