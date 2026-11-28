// Bounded source-derived renderer adapted from ../full/main.js. See provenance.
import {Matrix4} from './vendor/three/src/math/Matrix4.js';
import {Vector3} from './vendor/three/src/math/Vector3.js';
import {strokeGL} from './stroke-gl.js';
import {vertex,fragment} from './filament-shaders.js';
import {bakedTarget} from './gather-target.js';
import records from './butterflies.json' with {type:'json'};
import {introDistance} from './intro-framing.mjs';
import {config,tick,reset,state,getCurvePoints} from './source-core.js';
const data=records.filter(d=>d.color!=='brown');
data.forEach(d=>d.size=d.wingspan.split(' ')[0].toLowerCase());
const leaders=data.filter(d=>d.species!=='Skippers'&&d.color!=='white'&&d.size==='medium');
export async function createIntro(canvas,core,forestCamera){
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const position=new Vector3(),origin=new Vector3(),up=new Vector3(0,1,0),model=new Matrix4(),modelViewMatrix=new Matrix4(),projectionMatrix=new Matrix4(),coreClip=new Matrix4(),frozenClip={value:new Matrix4()};let aspect=1;
const CAP=60000,LIFE=24;
let coreVertices=core?.geometry.attributes.position;
const arrays={landing:new Float32Array(CAP*3),start:new Float32Array(CAP*3),end:new Float32Array(CAP*3),ink:new Uint8Array(CAP*4),meta:new Float32Array(CAP*3)};
const pass=strokeGL(canvas,arrays,vertex,fragment);
function land(seq,k){if(coreVertices){const v=((Math.floor(seq/32)*7919%Math.floor(coreVertices.count/12))*12+seq%12)*3;arrays.landing.set(coreVertices.array.subarray(v,v+3),k);}else{const [x,y]=bakedTarget(Math.floor(seq/32),innerWidth,innerHeight);arrays.landing.set([2*x/innerWidth-1,1-2*y/innerHeight,0],k);}}
function retarget(){for(let seq=Math.max(0,total-CAP);seq<total;seq++)land(seq,(seq%CAP)*3);pass.upload('landing',0,Math.min(CAP,total));}
let total=0,uploaded=0,frame=0,elapsed=0,running=!reduced.matches,rotate=!reduced.matches,yaw=-.12,pitch=.08,distance=1120;
let last=performance.now(),acc=0,raf=0,renderFrames=0,renderTime=0,fps=0,fpsStart=last,fpsFrames=0,uiSecond=-1,recording={state:'idle'},box=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity],rings=0,lines=0,discardedMs=0;
const pointers=new Map();let gesture=null;
function wake(){}
function resize(){const s=Math.min(960/innerWidth,540/innerHeight,1);canvas.width=Math.round(innerWidth*s);canvas.height=Math.round(innerHeight*s);aspect=innerWidth/innerHeight;const top=Math.tan(43*Math.PI/360);projectionMatrix.makePerspective(-aspect*top,aspect*top,top,-top,1,5000);wake();}
function deposit(a,b,d,width,alpha,isRing=false){
 const n=total%CAP,k=n*3,c=n*4;
 // Adjacent deposits land on neighboring vertices of one real core internode.

 land(total,k);
 const rgb=d.rgb||(d.rgb=tinycolor(d.color).toRgb());
 arrays.start[k]=a.x-550;arrays.start[k+1]=330-a.y;arrays.start[k+2]=a.z;
 arrays.end[k]=isRing?b.x:b.x-550;arrays.end[k+1]=isRing?b.y:330-b.y;arrays.end[k+2]=b.z;
 arrays.ink[c]=rgb.r;arrays.ink[c+1]=rgb.g;arrays.ink[c+2]=rgb.b;arrays.ink[c+3]=Math.round(Math.min(.48,d.opacity*alpha)*255);
 arrays.meta[k]=isRing?-width:width;arrays.meta[k+1]=elapsed/1000;arrays.meta[k+2]=total;
 for(let j=0;j<3;j++){box[j]=Math.min(box[j],arrays.start[k+j]);box[j+3]=Math.max(box[j+3],arrays.start[k+j]);}
 total++;if(isRing)rings++;else lines++;
}
function paint(d){
 if(d.id>=3&&frame%10!==d.id%10)return;
 if(d.id<3&&d.pos.length>6&&frame%4!==0)return;
 if(d.species==='Skippers'){
  const co=Math.cos(d.elevation),si=Math.sin(d.elevation);
  for(let j=0;j<d.pos.length-1;j++){const p=d.pos[j];deposit({x:p.x+(Math.random()-.5)*2*d.lineWidth,y:p.y+(Math.random()-.5)*2*d.lineWidth,z:p.z},{x:Math.max(.18,p.radius)/.77,y:co,z:si},d,.8,2.8,true);}
 }else{
  const pts=getCurvePoints(d.pos,Math.random(),false,2);let pathLength=0;
  for(let j=1;j<pts.length;j++){const a=pts[j-1],b=pts[j],len=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);pathLength+=len;if(len<.03)continue;
   if(d.lineWidth<=1.5*config.scaling&&pathLength%(d.lineWidth*4.125)>Math.max(.55,d.lineWidth/8))continue;
   deposit(a,b,d,Math.max(.65,d.lineWidth*.85),5.3);
  }
 }
}
function upload(){if(uploaded===total)return;const delta=total-uploaded,first=uploaded%CAP;
 for(const name of Object.keys(arrays)){if(delta>=CAP)pass.upload(name,0,CAP);else{const n=Math.min(delta,CAP-first);pass.upload(name,first,n);pass.upload(name,0,delta-n)}}uploaded=total;
}
reset(); resize();
let born=0;
let disposed=false,gathering=false,baked=false;

function draw(seconds=0,dissolve=0){
 if(disposed)return;

 const target=Math.floor(Math.min(seconds,8.5)*40);
 // Target remains 2x the original 20Hz growth. Never amplify a delayed rAF
 // into a 12-tick CPU burst: three ticks allow 40Hz at >=14 display FPS,
 // retaining every simulation step while recovering gradually after a stall.
 for(let n=0;!gathering&&frame<target&&n<3;n++){elapsed+=50;frame++;
  // Three legible center seeds, then increasingly frequent independent births.
  const births=frame<6?0:frame<15?1:frame<25?2:3+Math.floor(116*((frame-25)/315)**1.35);
  tick(data,paint,births-born,leaders);born=births;}
 upload();
 // 70 degrees in 30 real seconds; keep the same continuous path during fade.
 const viewSeconds=reduced.matches?0:seconds;
 if(!gathering){yaw=-.6+viewSeconds*(70*Math.PI/180)/30;pitch=.08+.045*Math.sin(viewSeconds*Math.PI/30);
 distance=introDistance(aspect);model.makeRotationZ(aspect<.8?Math.PI/2:0);
 position.set(Math.sin(yaw)*Math.cos(pitch)*distance,Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance);modelViewMatrix.lookAt(position,origin,up).setPosition(position).invert().multiply(model);}
 if(core&&!baked){core.updateWorldMatrix(true,false);forestCamera.updateMatrixWorld();
 coreClip.multiplyMatrices(forestCamera.projectionMatrix,forestCamera.matrixWorldInverse).multiply(core.matrixWorld);}
 pass.render(Math.min(total,CAP),{projectionMatrix,modelViewMatrix,coreClip,frozenClip:frozenClip.value},elapsed/1000,total,dissolve,reduced.matches?0:1);renderFrames++;
}
draw();
return {canvas,draw,resize,attach(destination,camera){core=destination;forestCamera=camera;coreVertices=core.geometry.attributes.position;
 if(!gathering)retarget();},freeze(ms){baked=!!ms&&!core; if(baked){coreClip.identity();retarget();}if(!gathering&&total<80){for(let i=0;i<16&&total<80;i++)draw(1.2);}gathering=true;frozenClip.value.multiplyMatrices(projectionMatrix,modelViewMatrix);},readInk:()=>pass.readInk(),stats:()=>({steps:frame,simulationSeconds:elapsed/1000,prewarmSteps:0,prewarmSimulationSeconds:0,prewarmMs:0,primitives:Math.min(total,CAP),cap:CAP,renderFrames,disposed,camera:{yaw,pitch,distance,position:position.toArray()},...state()}),dispose(){disposed=true;pass.dispose();reset();}};
}
