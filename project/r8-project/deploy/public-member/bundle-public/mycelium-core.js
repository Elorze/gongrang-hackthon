import * as T from 'three/webgpu';
import {randomSeed} from './forest/random.js';

// Former transformed foreground AABB in pivot-local units. Keep the layout
// contract, not the original object's vertices, material or collision mesh.
const size=new T.Vector3(2.22939,1.46772,1.90482), center=new T.Vector3(-.00018,-.031,.01446);
const tau=2*Math.PI;
export function createMycelium(){
 const random=randomSeed(72539),xyz=[],colors=[],indices=[];
 const vec=()=>new T.Vector3(),unit=()=>{const z=2*random()-1,a=tau*random(),r=Math.sqrt(1-z*z);return vec().set(r*Math.cos(a),z,r*Math.sin(a));};
 const nodes=[],leaves=[];let fibers=0,forks=0,fusions=0;
 // Individual RGB8 deposits, sampled at freeze in forest-yarn-2.
 const strands=[0x000000,0x0080c6,0x00a8c6,0x00c695,0x00c6bc,0x0059c6,0x6e1e62,0xbcbdad,0xbdb2ad,0xbdb5ad,0xbdb8ad,0xbdbbad,0xce187f,0xce1e18,0xe17318,0xe19b18,0xe11835,0xe12318,0xe14b18,0xe2fa28,0xfa6900,0xfa6a28,0xfa9428,0xfa9b00,0xfabe28,0xfacd00,0xfa0500,0xfa3700,0xffffff,0x43be00,0x5a1e6e].map(c=>new T.Color(c));
 // A locally bowed internode, with a gently tapering circular cross section.
 function stem(a,b,r,end,ink){
  const d=b.clone().sub(a),len=d.length(),axis=d.normalize(),u=axis.clone().cross(Math.abs(axis.y)<.85?vec().set(0,1,0):vec().set(1,0,0)).normalize(),v=axis.clone().cross(u);
  const bend=unit().multiplyScalar(len*(.045+.105*random())),base=xyz.length/3;
  for(let k=0;k<3;k++){const t=k/2,p=a.clone().lerp(b,t).addScaledVector(bend,4*t*(1-t)),rad=r+(end-r)*t;
   for(let i=0;i<4;i++){const q=p.clone().addScaledVector(u,rad*Math.cos(tau*i/4)).addScaledVector(v,rad*Math.sin(tau*i/4));
    xyz.push(q.x,q.y,q.z);const shade=.75+.19*Math.cos(tau*i/4);colors.push(ink.r*shade,ink.g*shade,ink.b*shade);
    if(k){const h=base+4*(k-1)+i,j=base+4*(k-1)+(i+1)%4;indices.push(h,j,h+4,j,j+4,h+4);}
   }
  }fibers++;
 }
 function grow(p,heading,r,level,depth,tree,tone){
  const dir=heading.clone().addScaledVector(unit(),.34).normalize(),step=(.12+.11*random())*Math.pow(.88,level),end=p.clone().addScaledVector(dir,step);
  const terminal=level===depth||(level>3&&random()<.085),tip=Math.max(.0023,r*(.80+.14*random()));
  const ink=strands[(tree*17)%strands.length].clone().multiplyScalar(.91+.18*tone+.018*level);
  stem(p,end,r,terminal?r*.14:tip,ink);nodes.push({p:end,tree});
  if(terminal){leaves.push({p:end,tree,r,ink});return;}
  // Opposite lateral components make a real Y, in a fresh 3D plane at every fork.
  const side=unit();side.addScaledVector(dir,-side.dot(dir)).normalize();
  const tilted=sign=>dir.clone().addScaledVector(side,sign*(.48+1.32*random())).addScaledVector(unit(),.22).normalize();
  forks++;grow(end,tilted(1),tip,level+1,depth,tree,tone);grow(end,tilted(-1),tip*(.82+.18*random()),level+1,depth,tree,tone);
 }
 const nuclei=[[-.42,.09,.04],[.06,.23,-.19],[.34,-.07,.11],[-.16,-.24,.18]];
 nuclei.forEach((coords,n)=>{const p=vec().fromArray(coords);for(let i=0;i<8;i++)grow(p,unit(),.0053+.002*random(),0,6+(random()<.34?1:0),8*n+i,.22+.42*random());});
 for(const leaf of leaves){if(fusions>=100)break;if(random()>.075)continue;let nearest=null,dist=.11**2;for(const n of nodes){if(n.tree===leaf.tree)continue;const d=n.p.distanceToSquared(leaf.p);if(d>.025**2&&d<dist){dist=d;nearest=n;}}if(nearest){stem(leaf.p,nearest.p,leaf.r*.65,leaf.r*.48,leaf.ink);fusions++;}}
 const g=new T.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.center();const fit=size.clone().divide(g.boundingBox.getSize(vec()));g.scale(fit.x,fit.y,fit.z);g.computeBoundingSphere();
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true}));mesh.name='沉积菌丝 · 交流空间入口';mesh.position.copy(center);
 // An inset ellipsoid represents the dense mass, not the loose perimeter.
 // This analytic query has no scene object/depth pass; taps can also hit a
 // real strand outside it. World-space distance permits comparison with ties.
 const sphere=new T.Sphere(vec(),1),inverse=new T.Matrix4(),radii=size.clone().multiplyScalar(.40),ray=new T.Ray(),contact=vec();
 function envelopeHit(worldRay){
  mesh.updateWorldMatrix(true,false);inverse.copy(mesh.matrixWorld).scale(radii).invert();ray.copy(worldRay).applyMatrix4(inverse);
  if(!ray.intersectSphere(sphere,contact))return null;
  return contact.multiply(radii).applyMatrix4(mesh.matrixWorld).distanceTo(worldRay.origin);
 }
 let seconds=0;
 function breathe(dt,paused,reduced){if(paused)return;if(!reduced)seconds+=Math.min(.06,Math.max(0,dt));mesh.scale.setScalar(reduced?1:1+.014*Math.sin(seconds*tau/8));}
 function state(){return {kind:'mycelium',fibers,forks,fusions,nuclei:nuclei.length,batches:1,triangles:indices.length/3,restSize:size.toArray(),scale:mesh.scale.x,seconds};}
 return {mesh,breathe,state,envelopeHit};
}
