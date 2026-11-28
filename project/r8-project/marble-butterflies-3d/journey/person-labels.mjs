// Coordinates are CSS pixels, shared by label painting and pointer picking.
export function placeLabels(points,width,height,measure,focus,neighbors,previous=null){
 const visible=points.filter(p=>p.visible),boxes=[];
 const ordered=visible.filter(p=>focus===null||p.id===focus||neighbors.includes(p.id)).sort((a,b)=>Number(b.id===focus)-Number(a.id===focus)||a.depth-b.depth);
 for(const p of ordered){const w=Math.ceil(measure(p.text))+12,h=22;
  const options=[[0,21],[0,-21],[w/2+11,0],[-w/2-11,0]];
  if(previous && p.id===focus && previous.id===focus)options.unshift([(previous.left+previous.right)/2-p.x,(previous.top+previous.bottom)/2-p.y]);
  for(const dy of [35,-35,55,-55,78,-78])for(const dx of [0,w*.52,-w*.52])options.push([dx,dy]);
  for(const [dx,dy] of options){const left=Math.max(6,Math.min(width-w-6,p.x+dx-w/2)),top=p.y+dy-h/2,right=left+w,bottom=top+h;
   if(top<100||bottom>height-85||boxes.some(b=>left<b.right+3&&right>b.left-3&&top<b.bottom+3&&bottom>b.top-3))continue;
   if(visible.some(q=>q.x>left-8&&q.x<right+8&&q.y>top-8&&q.y<bottom+8))continue;
   boxes.push({id:p.id,text:p.text,left,top,right,bottom});break;
  }
 }return boxes;
}
export function pickPerson(points,boxes,x,y,radius=14){
 const label=boxes.find(b=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom);if(label)return label.id;
 let best=null,d=radius;for(const p of points){if(!p.visible)continue;const gap=Math.hypot(x-p.x,y-p.y);if(gap<d){best=p.id;d=gap;}}return best;
}
