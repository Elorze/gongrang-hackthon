// Alternate rasterizer only. The original emitter, deposits, camera and clock are shared.
function paper2D(canvas, g) {
 const ctx=canvas.getContext('2d'), smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 return {upload(){},dispose(){},render(n,m,time,sequence){
  const w=canvas.width,h=canvas.height, a=m.projectionMatrix.clone().multiply(m.modelViewMatrix).elements;
  const {start,end,ink,meta}=g;ctx.clearRect(0,0,w,h);
  function point(x,y,z){const t=1/(a[3]*x+a[7]*y+a[11]*z+a[15]);return [(1+(a[0]*x+a[4]*y+a[8]*z+a[12])*t)*w/2,(1-(a[1]*x+a[5]*y+a[9]*z+a[13])*t)*h/2]}
  for(let i=0;i<n;i++){const j=i*3,k=i*4,alpha=ink[k+3]/255*.84*(1-smooth((time-meta[j+1]-18)/6))*(1-smooth((sequence-meta[j+2]-45000)/15000));if(alpha<.002)continue;
   const x=start[j],y=start[j+1],z=start[j+2],[u,v]=point(x,y,z);if(u < -20 || v < -20 || u>w+20 || v>h+20)continue;
   ctx.globalAlpha=alpha;ctx.strokeStyle=`rgb(${ink[k]},${ink[k+1]},${ink[k+2]})`;ctx.beginPath();
   if(meta[j]>0){ctx.lineWidth=Math.max(.3,meta[j]*.73);ctx.moveTo(u,v);ctx.lineTo(...point(end[j],end[j+1],end[j+2]))}
   else {const r=end[j]*.77,A=point(x+r,y,z),B=point(x,y-r*end[j+1],z+r*end[j+2]);ctx.save();ctx.transform(A[0]-u,A[1]-v,B[0]-u,B[1]-v,u,v);ctx.arc(0,0,1,0,2*Math.PI);ctx.restore();ctx.lineWidth=.75}ctx.stroke();
  }ctx.globalAlpha=1;
 }}
}