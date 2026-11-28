// Only the originating history entry owns this checkpoint. No URL or storage keys.
const key='journeyCoreViewV1';
export function rememberEntryView(history,view){
 try{history.replaceState({...history.state,[key]:view},'');}catch{/* Navigation still works when history is unavailable. */}
}
export function takeEntryView(history,type){
 const state=history.state;if(!state||!Object.hasOwn(state,key))return null;
 const {[key]:v,...rest}=state;
 try{history.replaceState(Object.keys(rest).length?rest:null,'');}catch{return null;}
 const tuple=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
 return type==='back_forward'&&v?.controlsEnabled===true&&typeof v.orbitRequested==='boolean'&&
  tuple(v.position,3)&&tuple(v.target,3)&&tuple(v.quaternion,4)&&tuple(v.modelQuaternion,4)&&
  Number.isFinite(v.zoom)&&v.zoom>=.65&&v.zoom<=2?v:null;
}
