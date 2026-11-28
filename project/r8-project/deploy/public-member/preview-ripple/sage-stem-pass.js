// Embedded in the trial document so the first tap never waits on a GPU import.
// Each record is the three ring centers, fork depth, diameter and palette index
// of one internode in the seeded trial mesh, in its actual pivot-local frame.
const stemGlass=document.createElement('canvas');$('#fiber-glass').append(stemGlass);
const stemCtx=stemGlass.getContext('2d'), records=new Int16Array(Uint8Array.from(atob('__STEMS__'),c=>c.charCodeAt(0)).buffer);
let stemStart=null,stemSize='',runs=[],lastStage=-1;
function stemFrame(now){
 if(!tap||document.hidden||scene.hidden)return;
 if(stemStart===null)stemStart=now;
 const w=innerWidth,h=innerHeight,key=w+':'+h,age=(now-stemStart)/1000;
 if(key!==stemSize){stemSize=key;lastStage=-1;runs=[];
  const dpr=Math.min(devicePixelRatio,2);stemGlass.width=Math.round(w*dpr);stemGlass.height=Math.round(h*dpr);stemCtx.setTransform(dpr,0,0,dpr,0,0);
  // Same 38-degree home camera and portrait distance correction as sage-main.
  const dist=Math.hypot(1.2,1.25,5),xz=Math.hypot(1.2,5),f=h/(2*Math.tan(19*Math.PI/180)),cam=dist*Math.max(1,.95*h/w);
  for(let i=0;i<records.length;i+=12){const p=[];let scale;
   for(let k=i;k<i+9;k+=3){const x=records[k]/1e4,y=records[k+1]/1e4,z=records[k+2]/1e4;scale=f/(cam-(1.2*x+1.25*y+5*z)/dist);p.push(w/2+scale*(5*x-1.2*z)/xz,h/2-scale*(xz*y-(1.2*x+5*z)*1.25/xz)/dist)}
   runs.push({p,depth:records[i+9],width:Math.max(.62,records[i+10]*scale/1e4),color:['#43877D','#92B8AA','#D8AA58'][records[i+11]],j:(i/12%19)/19});}
 }
 const stage=Math.min(10,age*10+.7);if(stage===lastStage)return;lastStage=stage;stemCtx.clearRect(0,0,w,h);stemCtx.lineCap='round';
 for(const {p,depth,width,color,j} of runs){const t=Math.min(1,Math.max(0,stage-depth*.89-j*.5));if(!t)continue;stemCtx.lineWidth=width;stemCtx.strokeStyle=color;stemCtx.beginPath();stemCtx.moveTo(p[0],p[1]);const u=Math.min(1,t*2);stemCtx.lineTo(p[0]+u*(p[2]-p[0]),p[1]+u*(p[3]-p[1]));if(t>.5)stemCtx.lineTo(p[2]+(2*t-1)*(p[4]-p[2]),p[3]+(2*t-1)*(p[5]-p[3]));stemCtx.stroke()}
}
