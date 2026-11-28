import * as T from 'three/webgpu';
import {nodes,edges} from './network-data.js';
import {createMycelium} from './mycelium-core.js?v=2';

import {shellPositions,relationBundle} from './shell-growth.js?v=16';

export function createNetwork(){
 const group=new T.Group();group.position.set(0,2.2,0);
 const tuft=createMycelium(),core=tuft.mesh;group.add(core);
 // Fixed original layout frame: replacing the center must not move the graph.
 const bound=new T.Sphere(new T.Vector3(-.04436216544725925,-.015835414237332923,.0007772316789708932),1.2343581278192373);
 const graph=new T.Group();graph.name='Detached mycelium sphere';graph.position.copy(bound.center);group.add(graph);
 const shellRadius=bound.radius+.33,positions=shellPositions(shellRadius);
 const bead=new T.OctahedronGeometry(.049),personColor='#a6e8d7';
 const anchors=nodes.map(n=>{const a=new T.Mesh(bead,new T.MeshBasicMaterial({color:personColor}));a.position.copy(positions[n.id]);a.name=n.label;graph.add(a);return a;});
 let minSurfaceClearance=Infinity,maxEndpointError=0;
 const bundles=edges.map(([a,b])=>{
  const {geometry,path,strokes}=relationBundle(positions[a],positions[b],a,b);
  // The forest lens reads scene depth. An idle chord must supply its own
  // depth even over empty sky, not borrow the depth of whatever is behind it.
  const line=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,depthWrite:true,transparent:false}));
  line.name=`demo relation ${a+1}–${b+1}`;line.userData={endpoints:[a,b],path,strokes};graph.add(line);
  const {index,attributes:{position}}=geometry,tri=new T.Triangle(),origin=new T.Vector3(),nearest=new T.Vector3();
  for(let k=0;k<index.count;k+=3){[tri.a,tri.b,tri.c].forEach((p,j)=>p.fromBufferAttribute(position,index.getX(k+j)));minSurfaceClearance=Math.min(minSurfaceClearance,tri.closestPointToPoint(origin,nearest).length()-bound.radius);}
  maxEndpointError=Math.max(maxEndpointError,path[0].distanceTo(positions[a]),path.at(-1).distanceTo(positions[b]));return line;
 });
 const visited=new Set([0]);for(let i=0;i<nodes.length;i++)for(const [a,b] of edges){if(visited.has(a))visited.add(b);if(visited.has(b))visited.add(a);}
 const ray=new T.Ray(),delta=new T.Vector3();
 function worldPosition(id){return graph.localToWorld(positions[id].clone());}
 function visible(id,camera){const p=worldPosition(id);ray.set(camera.position,delta.copy(p).sub(camera.position).normalize());const d=tuft.envelopeHit(ray);return d===null||d>=p.distanceTo(camera.position)-.04;}
 const pickRay=new T.Raycaster(),pickMeshes=[...anchors,...bundles,core];
 function overCore(ndc,camera){pickRay.setFromCamera(ndc,camera);return tuft.envelopeHit(pickRay.ray)!==null;}
 function pick(ndc,camera,occluder){
  pickRay.far=camera.far;pickRay.setFromCamera(ndc,camera);
  const d=tuft.envelopeHit(pickRay.ray);if(d!==null)pickRay.far=Math.min(d,camera.far);
  const [hit]=pickRay.intersectObjects(pickMeshes,false);
  if(!hit&&(d===null||d>camera.far))return null;
  pickRay.far=hit?.distance??d;
  if(occluder&&pickRay.intersectObject(occluder,true).length)return null;
  if(!hit||hit.object===core)return {kind:'core'};
  return hit.object.userData.endpoints?{kind:'edge',pair:hit.object.userData.endpoints}:{kind:'person',id:anchors.indexOf(hit.object)};
 }
 let selected=null,neighbors=[];
 function select(id){selected=id;neighbors=[];
  bundles.forEach((line,i)=>{const [a,b]=edges[i],active=id===a||id===b;if(active)neighbors.push(id===a?b:a);
   line.userData.emphasized=active;
   line.material.color.set(active?'#fff1b7':id!==null?'#655c50':'#ffffff');});
  anchors.forEach((a,i)=>{const linked=neighbors.includes(i);a.scale.setScalar(i===id?1.55:linked?1.24:1);a.material.color.set(i===id?'#ffffff':linked?'#bffff0':id===null?personColor:'#5b7970');});
 }
 select(null);
 function proof(){group.updateMatrixWorld(true);return {modelQuaternion:group.quaternion.toArray(),modelMatrix:group.matrixWorld.toArray(),core:tuft.state(),foregroundStoneCount:0};}
 return {group,graph,core,breathe:tuft.breathe,coreEnvelopeHit:tuft.envelopeHit,overCore,positions,anchors,bundles,worldPosition,visible,pick,proof,select,get neighbors(){return neighbors;},get selected(){return selected;},stats:{shellRadius,coreEnvelopeRadius:bound.radius,occlusionTriangles:0,nodeCount:nodes.length,edgeCount:edges.length,strokeCount:bundles.reduce((sum,m)=>sum+m.userData.strokes.length,0),maxEndpointError,minSurfaceClearance,allNodesConnected:visited.size===nodes.length}};
}
