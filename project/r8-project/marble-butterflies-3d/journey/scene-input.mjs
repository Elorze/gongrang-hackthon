// A tap is a completed single-pointer gesture, not a canvas click. Once any
// finger drags or a second finger joins, that sequence can never activate.
export function bindGestures(canvas,{enabled,hover,stopOrbit,rotate,zoom,finish,tap}){
 const active=new Map();let first=null,pinch=0;
 const distance=()=>{const [a,b]=active.values();return Math.hypot(a.x-b.x,a.y-b.y);};
 const listen=(type,fn)=>canvas.addEventListener(type,fn,{capture:true});
 listen('pointerdown',e=>{
  if(!enabled()||e.button!==0)return;
  active.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
  if(first){first.drag=true;pinch=active.size===2?distance():0;hover(null);stopOrbit();return;}
  first={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};
 });
 listen('pointermove',e=>{
  if(!enabled())return;
  if(!first){if(e.pointerType!=='touch')hover(e);return;}
  const last=active.get(e.pointerId);if(!last)return;
  if(active.size===1 && !first.drag && Math.hypot(e.clientX-first.x,e.clientY-first.y)<=6){e.stopImmediatePropagation();return;}
  active.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(active.size>1){const d=distance();if(pinch&&d)zoom(d/pinch);pinch=d;return;}
  if(!first.drag){first.drag=true;hover(null);stopOrbit();}
  rotate(e.clientX-last.x,e.clientY-last.y);
 });
 function end(e,cancelled){
  if(!active.delete(e.pointerId))return;const g=first;
  pinch=active.size===2?distance():0;if(active.size){g.drag=true;return;}
  first=null;finish();
  if(!cancelled && enabled() && !g.drag && e.pointerId===g.id && Math.hypot(e.clientX-g.x,e.clientY-g.y)<=6)tap(e);
 }
 listen('pointerup',e=>end(e,false));listen('pointercancel',e=>end(e,true));listen('lostpointercapture',e=>end(e,true));
 return {get holdingTap(){return !!first&&!first.drag;},reset(){first=null;pinch=0;active.clear();}};
}
