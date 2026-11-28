import samples from './gather-targets.json' with {type:'json'};
// Coordinates in the two actual forest stills, with their CSS center/cover crop.
// Hit the projected fibers, not an arbitrary rectangle over the still.
export function hitsStillCore(x,y,w,h){const tolerance=Math.max(5,Math.min(w,h)*.012);for(let i=0;i<384;i++){const [a,b,c,d]=bakedTarget(i,w,h),dx=c-a,dy=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(a+t*dx-x,b+t*dy-y)<=tolerance)return true;}return false;}
export function bakedTarget(seq,w,h){const portrait=w/h<=.8, a=samples[+portrait],s=Math.max(w/(portrait?390:1280),h/(portrait?844:664)),j=(seq%384)*4;return [w/2+s*a[j],h/2+s*a[j+1],w/2+s*a[j+2],h/2+s*a[j+3]];}
