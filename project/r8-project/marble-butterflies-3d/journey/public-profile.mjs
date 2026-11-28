import {nodes} from './network-data.js';
import {createProfiles} from './person-data.mjs?v=5';
// Editorial opt-in for the original fictional fixtures only. Not an account mapping.
const publishedIds=new Set(Array.from({length:24},(_,i)=>i));
export function profilePath(id){return publishedIds.has(id)?`./profile.html?id=sample-${String(id+1).padStart(2,'0')}`:null;}
export function publishedProfile(key){
 const node=nodes.find(n=>publishedIds.has(n.id)&&profilePath(n.id).endsWith('='+key));
 if(!node)return null;
 const p=createProfiles(nodes).find(p=>p.id===node.id);
 return {name:p.label,role:p.role,bio:p.longBio,contact:p.contact,experiences:p.experiences.map(({title,text})=>({title,text})),resources:p.resources.map(({title,text})=>({title,text}))};
}
