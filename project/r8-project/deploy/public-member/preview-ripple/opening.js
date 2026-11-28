const $=s=>document.querySelector(s),scene=$('#journey-scene'),gate=$('#intro'),out=$('#background'),ctx=out.getContext('2d',{alpha:false,willReadFrequently:true});
out.style.filter='invert(1) brightness(1.65) invert(1)';
const paper=document.createElement('canvas');let tap=null,elapsed=0,last=null,phase='clear';
function mark(name){scene.dataset.paperPhase=phase=name;performance.mark(name)}
for(const type of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend'])window.addEventListener(type,e=>{if(phase!=='foreground'&&scene.contains(e.target))e.stopImmediatePropagation()},true);
window.addEventListener('click',e=>{if(phase==='foreground'||!scene.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();if(!tap&&e.button===0&&e.isTrusted){const r=gate.getBoundingClientRect();tap=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}},true);
function fail(e){console.error(e);scene.hidden=true;$('#startup').hidden=false}
const next=()=>new Promise(requestAnimationFrame);
function delta(now){const dt=last===null?0:Math.min(.1,(now-last)/1000);last=now;return document.hidden?0:Math.max(0,dt)}
document.addEventListener('visibilitychange',()=>last=null);
async function wait(seconds){for(let t=0;t<seconds;)t+=delta(await next())}
async function open(){
 const {createIntro}=await import('/journey/opening.bundle.js?v=three-crest-1');const intro=await createIntro(paper);scene.dataset.paperRenderer=paper.dataset.raster||'webgl2';
 function resize(){intro.resize();out.width=paper.width;out.height=paper.height}resize();addEventListener('resize',resize);mark('clear');
 let release;const settled=new Promise(r=>release=r);const prepare=async()=>{
 const fade=els=>{for(const el of els)el.animate([{opacity:0},{opacity:1}],{duration:850,easing:'ease-out'})};
 try{if(paper.dataset.raster==='2d')throw Error('Canvas2D');const adapter=await navigator.gpu?.requestAdapter({featureLevel:'compatibility'});if(!adapter)throw Error('WebGPU unavailable');const {startForest}=await import('/journey/main.js?v=living-paper-cut-1');await startForest(null,adapter.requestDevice({requiredFeatures:[...adapter.features]}),{light:true,settled,check(){},handoff(){},ready(){scene.classList.remove('opening');fade([$('#forest'),$('#labels')]);mark('foreground');$('#replay').onclick=()=>location.reload()},fail});}
 catch(e){await settled;const light=$('#light');for(const n of ['core','graph']){const im=new Image();im.src=`/journey/yarn-${innerWidth/innerHeight>=.8?'wide':'tall'}-${n}.webp`;await im.decode()}$('#forest').hidden=$('#labels').hidden=gate.hidden=true;scene.classList.remove('opening');document.body.classList.add('light');light.classList.add('on');light.inert=false;fade([light]);mark('foreground');light.addEventListener('click',e=>{if(e.target===light&&Math.hypot(e.clientX-innerWidth/2,e.clientY-innerHeight/2)<.23*Math.min(innerWidth,innerHeight))light.querySelector('footer a').click()})}
};const foreground=prepare();
 // One emitter and one optical pipeline survive the transition and the reveal.
 const fog=document.createElement('canvas'), f=fog.getContext('2d',{alpha:false,willReadFrequently:true});
 // Integrate ink density, not quantized blur colors. The 64-sample field is
 // never painted as an enlarged bitmap: reconstruct each output pixel in float.
 const sampler=document.createElement('canvas'), sc=sampler.getContext('2d',{willReadFrequently:true});
 let field,work,pixels,noise;
 function diffuse(w,h){
  const scale=64/Math.min(w,h),a=Math.round(w*scale),b=Math.round(h*scale);
  if(!pixels||pixels.width!==w||pixels.height!==h){sampler.width=a;sampler.height=b;field=new Float32Array(a*b*3);work=new Float32Array(field.length);pixels=f.createImageData(w,h);noise=new Float32Array(w*h);let seed=731;for(let i=0;i<noise.length;i++){seed=(Math.imul(seed,1664525)+1)>>>0;noise[i]=seed/4294967296-.5}}
  sc.imageSmoothingEnabled=true;sc.imageSmoothingQuality='high';sc.drawImage(out,0,0,a,b);
  const raw=sc.getImageData(0,0,a,b).data;
  for(let i=0;i<a*b;i++)for(let k=0;k<3;k++)field[3*i+k]=255-raw[4*i+k];
  // Three separable box integrals approximate Gaussian scatter. Outside is white.
  function sweep(src,dst,lines,len,step,pitch,r){for(let n=0;n<lines;n++)for(let k=0;k<3;k++){const base=n*pitch+k;let sum=0;for(let j=0;j<=r&&j<len;j++)sum+=src[base+j*step];for(let j=0;j<len;j++){dst[base+j*step]=sum/(2*r+1);if(j>=r)sum-=src[base+(j-r)*step];if(j+r+1<len)sum+=src[base+(j+r+1)*step]}}}
  for(const r of [7,8,10]){sweep(field,work,b,a,3,a*3,r);sweep(work,field,a,b,a*3,3,r)}
  const D=pixels.data;
  for(let y=0;y<h;y++){const v=Math.max(0,(y+.5)*b/h-.5),j=Math.floor(v),t=v-j,q=Math.min(j+1,b-1);
   for(let x=0;x<w;x++){const u=Math.max(0,(x+.5)*a/w-.5),i=Math.floor(u),s=u-i,l=Math.min(i+1,a-1),n=y*w+x;
    for(let k=0;k<3;k++){const top=field[(j*a+i)*3+k]*(1-s)+field[(j*a+l)*3+k]*s,bot=field[(q*a+i)*3+k]*(1-s)+field[(q*a+l)*3+k]*s;D[4*n+k]=253-(k===2?1:0)-2.35*(top+(bot-top)*t)+noise[n]}D[4*n+3]=255}}
  f.putImageData(pixels,0,0);
 }
 let ink=false,waveTime=0,waveLast=null,released=false,coveredAt=null;
 document.addEventListener('visibilitychange',()=>waveLast=null);
 while(scene.isConnected){
  const now=await next(),dt=delta(now);if(document.hidden||scene.hidden)continue;elapsed+=dt;
  intro.draw(elapsed,0);const w=out.width,h=out.height,W=innerWidth,H=innerHeight;
  ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(paper,0,0);
  if(!ink&&intro.stats().primitives){ink=true;performance.mark('paper-ink')}
  if(!tap||!ink)continue;if(phase==='clear')mark('wave');
  if(waveLast!==null)waveTime+=(now-waveLast)/1000;waveLast=now;
  if(fog.width!==w||fog.height!==h){fog.width=w;fog.height=h}
  diffuse(w,h);
  const cx=tap[0]*W,cy=tap[1]*H,far=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy));
  const crests=3,spacing=Math.min(84,Math.min(W,H)*.14);
  const end=far*1.06+spacing*crests,radius=end*Math.min(1,waveTime/2.4);
  if(radius<end){
   const sharp=ctx.getImageData(0,0,w,h), mist=f.getImageData(0,0,w,h),dst=ctx.createImageData(w,h),S=sharp.data,F=mist.data,D=dst.data;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const dx=(x+.5)*W/w-cx,dy=(y+.5)*H/h-cy,dist=Math.hypot(dx,dy),z=(radius-dist)/spacing,i=4*(y*w+x);
    if(z<=0||z>=crests){const src=z<=0?S:F;D[i]=src[i];D[i+1]=src[i+1];D[i+2]=src[i+2];D[i+3]=255;continue}
    const a=Math.min(1,z/.52),frost=a*a*(3-2*a),u=Math.max(0,(z-.12)),envelope=Math.exp(-.31*u)*Math.min(1,crests-z)*Math.min(1,z*5),angle=2*Math.PI*u;
    const offset=spacing*.92*envelope*Math.sin(angle)/Math.max(.01,dist),j=4*(Math.max(0,Math.min(h-1,Math.round(y+dy*offset*h/H)))*w+Math.max(0,Math.min(w-1,Math.round(x+dx*offset*w/W))));
    // Following crests refract the diffused plate, never the clear source.
    const gleam=envelope*Math.cos(angle)*2.8;
    for(let k=0;k<3;k++)D[i+k]=S[i+k]*(1-frost)+(F[j+k]+gleam)*frost;D[i+3]=255;
   }ctx.putImageData(dst,0,0);
  }else{ctx.drawImage(fog,0,0);if(phase==='wave'){mark('frost');coveredAt=waveTime}if(!released&&waveTime-coveredAt>=.3){released=true;release();foreground.catch(fail)}}
 }
}
open().catch(fail);