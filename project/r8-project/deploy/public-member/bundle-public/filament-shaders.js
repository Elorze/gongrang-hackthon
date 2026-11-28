// Original shader bodies (main v30, intro v9). Declarations supplied by strokeGL.
export const vertex=`
attribute vec3 start,end,meta,landing,tip;uniform mat4 coreClip,frozenClip;uniform float yarnRadius,travel;attribute vec4 ink;uniform vec2 resolution;uniform float clock,sequence,dissolve;
varying vec4 vInk;varying vec2 vLocal;varying float ring;varying float depth;
// Work in height-normalized screen space, never transform the paper quad.
vec2 wind(vec2 uv, float z, out float tension,out float front){
 float ar=resolution.x/resolution.y;vec2 p=uv*vec2(ar,1.);
 float strand=sin(2.3*p.x-1.6*p.y+z*.004);
 float edge=length(p*vec2(.82,1.));
 float wait=.055+.31*(1.-smoothstep(.12,1.26,edge))+.058*strand;
 tension=smoothstep(wait,wait+.54,dissolve);
 float phi=4.5*p.x+3.8*p.y+z*.011+2.7*tension;
 float lat=1.17*sin(2.2*p.y-1.35*p.x+z*.006);
 float tilt=.56*sin(z*.009+1.2*p.x)-.24;
 vec3 shell=vec3(cos(lat)*cos(phi),sin(lat),cos(lat)*sin(phi));front=shell.z;
 vec2 loop=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*shell.xy;
 loop*=vec2(1.,.73)*yarnRadius*(.85+.09*sin(phi*3.+lat)+.06*cos(z*.02));
 float angle=(1.35+.34*strand)*tension;
 vec2 swing=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
 return mix(swing,loop,tension)/vec2(ar,1.);
}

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
 vec4 root=frozenClip*vec4(start,1.);
 vec2 base=root.xy/max(.001,root.w);
 float wave=.5+.5*sin(base.x*3.2+base.y*2.3);
 float t=smoothstep(.12*wave,.91+.09*wave,dissolve);
 fade*=.84;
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
 if(dissolve>0.){
  float ten,front;vec2 source=gl_Position.xy/gl_Position.w;
  vec2 center=wind(base,start.z,ten,front);float q=smoothstep(.81,.995,dissolve);
  vec2 target=mix(landing.xy,tip.xy,position.x);vec2 tangent=normalize((tip.xy-landing.xy)*resolution+vec2(.00001));
  target+=vec2(-tangent.y,tangent.x)*position.y*1.35/resolution;
  vec2 moving;if(ring>.5){moving=center+(source-base)*mix(1.,.38,ten);}
  else{vec4 tail=frozenClip*vec4(end,1.);float et,ef;vec2 b=wind(tail.xy/tail.w,end.z,et,ef);vec2 d=normalize((b-center)*resolution+vec2(.00001));moving=mix(center,b,position.x)+vec2(-d.y,d.x)*position.y*mix(meta.x,max(.95,meta.x*.67),ten)/resolution;}
  gl_Position.xy=mix(moving,target,q)*gl_Position.w;
  vInk.rgb*=mix(1.,.91+.09*front,ten);
  // Paper-edge fragments lose their hard clipping boundary as the pull begins.
  float margin=1.-max(abs(source.x),abs(source.y));
  float feather=smoothstep(-.035,.095+.045*sin(start.z*.021+base.y*7.),margin);
  vInk.a*=mix(1.,.18+.82*feather,sin(3.14159*ten));
  vInk.a*=mix(1.,.7+.42*(.5+.5*front),ten)*(1.-.38*sin(3.14159*ten));
 }
}`;
export const fragment=`varying vec4 vInk;varying vec2 vLocal;varying float ring;varying float depth;
void main(){float aa;
 if(ring>.5){float r=length(vLocal);float dr=max(fwidth(r),.001);aa=(1.-smoothstep(.72*dr,1.55*dr,abs(r-.77)));}
 else aa=1.-smoothstep(.45,1.,abs(vLocal.y));
 float fog=smoothstep(1050.,2200.,depth)*.45;gl_FragColor=vec4(mix(vInk.rgb,vec3(1.,.996,.98),fog),vInk.a*aa);
}`;
