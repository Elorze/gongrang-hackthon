// DOM/GPU-independent overlay transaction: one capture for the whole visit.
export function createPersonSession({now,capture,restore}){
 let pair=null,previous=null,view='closed',personId=null,saved=null,openedAt=0,pausedMs=0;
 return {
  open(id=null){if(view==='closed'){saved=capture();openedAt=now();}personId=id;view=id===null?'members':'card';},
  relationship(endpoints){previous=view;pair=[...endpoints].sort((a,b)=>a-b);view='relationship';},
  back(){if(view==='relationship'){view=previous;pair=null;previous=null;}},
  profile(){if(view==='card')view='profile';},
  card(){if(view==='profile')view='card';},
  close(){if(view==='closed')return;pausedMs+=now()-openedAt;restore(saved);saved=null;pair=null;previous=null;view='closed';personId=null;},
  time(at=now()){return (view==='closed'?at:openedAt)-pausedMs;},
  snapshot(){return {view,personId,pair:pair?.slice()??null,backgroundPaused:view!=='closed',pausedMs};}
 };
}
// Clear only pending input, never call update() to flush damping: that moves the view.
export function captureView(camera,controls,orbitRequested,model){return {position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),target:controls.target.toArray(),zoom:camera.zoom,orbitRequested,controlsEnabled:controls.enabled,...(model?{modelQuaternion:model.quaternion.toArray()}: {})};}
export function restoreView(camera,controls,saved,model){
 if(model&&saved.modelQuaternion){model.quaternion.fromArray(saved.modelQuaternion);model.updateMatrixWorld(true);}
 controls._sphericalDelta.set(0,0,0);controls._panOffset.set(0,0,0);controls._scale=1;controls._performCursorZoom=false;
 camera.position.fromArray(saved.position);camera.quaternion.fromArray(saved.quaternion);camera.zoom=saved.zoom;controls.target.fromArray(saved.target);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);controls.enabled=saved.controlsEnabled;
}
