import * as T from 'three/webgpu';
import {getCurvePoints,colorMap} from './source-core.js?v=2';

function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
// Keep bridge-facing circles, but loosen their spacing, latitude and height.
const circles=[[-1,1,1,-30,1],[1,-1,1,-60,-1],[-1,-1,-1,0,1],[1,1,-1,-120,-1]];
export function shellPositions(radius){return circles.flatMap(([x,y,z,roll,winding],c)=>{
 const pole=new T.Vector3(x,y,z).normalize(),u=new T.Vector3(0,1,0).cross(pole).normalize(),v=pole.clone().cross(u);
 const rand=seeded((c+1)*19231);
 return Array.from({length:6},(_,i)=>{
  const t=T.MathUtils.degToRad(roll+60*winding*i+20*(rand()-.5)),spread=.54+.18*rand();
  return pole.clone().addScaledVector(u,spread*Math.cos(t)).addScaledVector(v,spread*Math.sin(t)).setLength(radius+.10*(rand()-.3));
 });
});}

// One indexed mesh per relationship. Deposit successive versions of the same
// history, not independent decorative paths. End knots never receive jitter.
export function relationBundle(A,B,a,b){
 const rand=seeded(Math.imul(a+17,134775813)^Math.imul(b+31,1234567));
 const axis=B.clone().sub(A).normalize(),out=A.clone().add(B).normalize();
 out.addScaledVector(axis,-out.dot(axis)).normalize();
 const side=axis.clone().cross(out),length=A.distanceTo(B),bend=.06+rand()*.13,sway=(rand()-.5)*.34;
 const knots=7,count=2+Math.floor(rand()*3),history=[],strokes=[];
 for(let i=0;i<knots;i++){
  const t=i/(knots-1),w=Math.sin(Math.PI*t);
  history.push(A.clone().lerp(B,t).addScaledVector(out,w*length*bend).addScaledVector(side,w*length*(sway+.08*Math.sin(t*Math.PI*2))));
 }
 const xyz=[],indices=[],colors=[],ink=new T.Color([colorMap.yellow,colorMap.copper,colorMap.grey,colorMap.orange][Math.floor(rand()*4)]).lerp(new T.Color(colorMap.white),.62);
 const thickness=.007+rand()*.003,drift=(rand()<.5?-1:1)*(.010+.010*rand());
 for(let layer=0;layer<count;layer++){
  if(layer)for(let i=1;i<knots-1;i++){
   const w=Math.sin(Math.PI*i/(knots-1)),p=history[i];
   // Same signed per-coordinate jitter rule as source-core, scaled into
   // shell units; a coherent side drift feathers each accumulated impression.
   for(const k of ['x','y','z'])p[k]+=(rand()>.5?1:-1)*.006*w;
   p.addScaledVector(side,drift*w*(1+.48*Math.cos(i+layer)));
  }
  const path=getCurvePoints(history,.40+.17*rand(),false,4).filter((_,i)=>!i||i%5!==0).map(p=>new T.Vector3(p.x,p.y,p.z));
  strokes.push(path);
  const base=xyz.length/3;
  path.forEach((p,i)=>{
   const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize();
   const u=tangent.clone().cross(out).normalize(),v=tangent.clone().cross(u);
   const w=Math.sin(Math.PI*i/(path.length-1)),r=thickness*(layer?.40:1)*(.45+.55*w);
   const color=ink.clone().multiplyScalar(layer?.74:1);
   for(let j=0;j<4;j++){
    const q=p.clone().addScaledVector(u,r*Math.cos(j*Math.PI/2)).addScaledVector(v,r*Math.sin(j*Math.PI/2));xyz.push(q.x,q.y,q.z);colors.push(color.r,color.g,color.b);
    if(i){const h=base+(i-1)*4+j,k=base+(i-1)*4+(j+1)%4;indices.push(h,k,h+4,k,k+4,h+4);}
   }
  });
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(indices);
 return {geometry,path:strokes[0],strokes};
}
