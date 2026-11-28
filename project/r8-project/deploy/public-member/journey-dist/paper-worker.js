var k=Object.defineProperty;var l=(o,f)=>k(o,"name",{value:f,configurable:!0});function w(o,f,x,p){let e=o.getContext("webgl2",{alpha:!0,antialias:!1,powerPreference:"high-performance"});if(!e)throw Error("WebGL2 unavailable");let c=e.createProgram();for(let[t,i]of[[e.VERTEX_SHADER,x],[e.FRAGMENT_SHADER,p]]){let r=e.createShader(t),n=t===e.VERTEX_SHADER?`#define attribute in
#define varying out
in vec3 position;uniform mat4 projectionMatrix,modelViewMatrix;`:`#define varying in
out vec4 outColor;
#define gl_FragColor outColor`;if(e.shaderSource(r,`#version 300 es
precision highp float;precision highp int;
`+n+`
`+i),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(r));e.attachShader(c,r),e.deleteShader(r)}if(e.linkProgram(c),!e.getProgramParameter(c,e.LINK_STATUS))throw Error(e.getProgramInfoLog(c));e.useProgram(c);let m={};function v(t,i,r,n){let s=m[t]=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferData(e.ARRAY_BUFFER,n?i.byteLength:i,n?e.DYNAMIC_DRAW:e.STATIC_DRAW);let d=e.getAttribLocation(c,t);e.enableVertexAttribArray(d),e.vertexAttribPointer(d,r,t==="ink"?e.UNSIGNED_BYTE:e.FLOAT,t==="ink",0,0),e.vertexAttribDivisor(d,n)}l(v,"attr"),v("position",new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3,0);for(let[t,i]of Object.entries(f))v(t,i,t==="ink"?4:3,1);e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),e.STATIC_DRAW);let a=Object.fromEntries(["modelViewMatrix","projectionMatrix","coreClip","frozenClip","clock","sequence","dissolve","travel","resolution"].map(t=>[t,e.getUniformLocation(c,t)]));return e.enable(e.BLEND),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA),e.enable(e.CULL_FACE),e.clearColor(0,0,0,0),{gl:e,readInk(){let t=new Uint8Array(o.width*o.height*4);return e.readPixels(0,0,o.width,o.height,e.RGBA,e.UNSIGNED_BYTE,t),t.some((i,r)=>r%4===3&&i>=8)},upload(t,i,r){if(!r)return;let n=f[t],s=t==="ink"?4:3;e.bindBuffer(e.ARRAY_BUFFER,m[t]),e.bufferSubData(e.ARRAY_BUFFER,i*s*n.BYTES_PER_ELEMENT,n,i*s,r*s)},render(t,i,r,n,s,d){e.viewport(0,0,o.width,o.height),e.clear(e.COLOR_BUFFER_BIT);for(let[u,y]of Object.entries(i))e.uniformMatrix4fv(a[u],!1,y.elements);e.uniform2f(a.resolution,o.width,o.height),e.uniform1f(a.clock,r),e.uniform1f(a.sequence,n),e.uniform1f(a.dissolve,s),e.uniform1f(a.travel,d),e.drawElementsInstanced(e.TRIANGLES,6,e.UNSIGNED_SHORT,0,t)},dispose(){e.getExtension("WEBGL_lose_context")?.loseContext()}}}l(w,"strokeGL");var E=`
attribute vec3 start,end,meta,landing;uniform mat4 coreClip,frozenClip;uniform float travel;attribute vec4 ink;uniform vec2 resolution;uniform float clock,sequence,dissolve;
varying vec4 vInk;varying vec2 vLocal;varying float ring;varying float depth;
void main(){
 float fade=(1.-smoothstep(18.,24.,clock-meta.y))*(1.-smoothstep(45000.,60000.,sequence-meta.z));
 // Reject deposits outside the *last painted* view before moving them.
 if(dissolve>0.){
  vec4 a=frozenClip*vec4(start,1.), b=frozenClip*vec4(end,1.);
  vec2 lo,hi;
  if(meta.x<=0.){ // Include the projected corners of the oriented ring quad.
   lo=vec2(1.e9);hi=-lo;
   for(int i=0;i<4;i++){
    vec2 s=vec2(i%2==0?-1.:1.,i<2?-1.:1.);
    vec4 corner=frozenClip*vec4(start+vec3(s.x*end.x,-s.y*end.x*end.y,s.y*end.x*end.z),1.);
    lo=min(lo,corner.xy/corner.w);hi=max(hi,corner.xy/corner.w);
   }
  }else{lo=min(a.xy/a.w,b.xy/b.w);hi=max(a.xy/a.w,b.xy/b.w);}
  if(any(greaterThan(lo,vec2(1.)))||any(lessThan(hi,vec2(-1.))))fade=0.;
 }
 float family=floor(meta.z/32.);
 float seed=fract(sin(family*1.731)*4375.13);
 float t=smoothstep(seed*.14,.84+seed*.14,dissolve)*travel;
 fade*=.84*(1.-smoothstep(travel*.68,1.,dissolve));
 vInk=vec4(ink.rgb,ink.a*fade);ring=step(meta.x,0.);vLocal=vec2(position.x*2.-1.,position.y);
 if(fade<.001){gl_Position=vec4(2.,2.,2.,1.);depth=0.;return;}
 if(ring>.5){
  vec3 point=start+vec3(vLocal.x*end.x,-vLocal.y*end.x*end.y,vLocal.y*end.x*end.z);
  vec4 eye=modelViewMatrix*vec4(point,1.);gl_Position=projectionMatrix*eye;depth=-eye.z;
 }else{
  vec4 a=modelViewMatrix*vec4(start,1.),b=modelViewMatrix*vec4(end,1.);vec4 ca=projectionMatrix*a,cb=projectionMatrix*b;
  vec2 d=normalize((cb.xy/cb.w-ca.xy/ca.w)*resolution+vec2(.000001));vec2 n=vec2(-d.y,d.x);
  vec4 clip=mix(ca,cb,position.x);clip.xy+=n*position.y*meta.x/resolution*clip.w;gl_Position=clip;depth=-mix(a.z,b.z,position.x);
 }
 if(t>0.){
  vec4 anchor=coreClip*vec4(landing,1.);
  vec4 root=projectionMatrix*modelViewMatrix*vec4(start,1.);
  vec2 src=gl_Position.xy/gl_Position.w, base=root.xy/root.w, dst=anchor.xy/anchor.w;
  vec2 delta=dst-base;
  vec2 bow=vec2(-delta.y,delta.x)*(seed-.5)*.38;
  gl_Position.xy=(mix(base,dst,t)+(src-base)*(1.-.94*t)+4.*t*(1.-t)*bow)*gl_Position.w;
 }
}`,_=`varying vec4 vInk;varying vec2 vLocal;varying float ring;varying float depth;
void main(){float aa;
 if(ring>.5){float r=length(vLocal);float dr=max(fwidth(r),.001);aa=(1.-smoothstep(.72*dr,1.55*dr,abs(r-.77)));}
 else aa=1.-smoothstep(.45,1.,abs(vLocal.y));
 float fog=smoothstep(1050.,2200.,depth)*.45;gl_FragColor=vec4(mix(vInk.rgb,vec3(1.,.996,.98),fog),vInk.a*aa);
}`;function R(o,f,x,p){let e=p.length,c=o.width=Math.min(1100,f),m=o.height=Math.round(c*x/f),v=c/m,a={start:new Float32Array(e*3),end:new Float32Array(e*3),landing:new Float32Array(e*3),ink:new Uint8Array(e*4),meta:new Float32Array(e*3)};p.forEach(([r,n,s,d,u,y],h)=>{let g=h*3,M=h/e,S=Math.floor(M*32)%4,b=l((C,F,A)=>[(C*.0022+A*45e-5)/v,F*.0021+A*3e-4,0],"pos");a.start.set(b(r,n,s),g),a.end.set(b(d,u,y),g),a.landing.set([r*32e-5/v,n*32e-5,0],g),a.ink.set([[100,85,56,170],[116,86,76,150],[100,115,99,160],[117,108,81,160]][S],h*4),a.meta.set([1.45,0,h],g)});let t={elements:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])},i=w(o,a,E,_);for(let r in a)i.upload(r,0,e);return(r,n)=>{let s=Math.floor(e*r);i.render(s,{modelViewMatrix:t,projectionMatrix:t,coreClip:t,frozenClip:t},9,s,n,1)}}l(R,"paper");var L;onmessage=l(({data:o})=>{try{o.canvas?L=R(o.canvas,o.width,o.height,o.segments):L(o.progress,o.fold),postMessage(!0)}catch{postMessage(!1),close()}},"onmessage");
