// One instanced quad pass; the forest still owns its independent WebGPU renderer.
export function strokeGL(canvas, arrays, vertex, fragment){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL2 unavailable');
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);const prefix=type===gl.VERTEX_SHADER?'#define attribute in\n#define varying out\nin vec3 position;uniform mat4 projectionMatrix,modelViewMatrix;':'#define varying in\nout vec4 outColor;\n#define gl_FragColor outColor';gl.shaderSource(shader,'#version 300 es\nprecision highp float;precision highp int;\n'+prefix+'\n'+source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const buffers={};function attr(name,array,size,divisor){const b=buffers[name]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,divisor?array.byteLength:array,divisor?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,name==='ink'?gl.UNSIGNED_BYTE:gl.FLOAT,name==='ink',0,0);gl.vertexAttribDivisor(loc,divisor);}
 attr('position',new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3,0);
 for(const [name,array] of Object.entries(arrays))attr(name,array,name==='ink'?4:3,1);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),gl.STATIC_DRAW);
 const u=Object.fromEntries(['modelViewMatrix','projectionMatrix','coreClip','frozenClip','clock','sequence','dissolve','travel','resolution'].map(n=>[n,gl.getUniformLocation(program,n)]));
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
 return {gl,readInk(){const b=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,b);return b.some((v,i)=>i%4===3&&v>=8);},upload(name,first,count){if(!count)return;const a=arrays[name],size=name==='ink'?4:3;gl.bindBuffer(gl.ARRAY_BUFFER,buffers[name]);gl.bufferSubData(gl.ARRAY_BUFFER,first*size*a.BYTES_PER_ELEMENT,a,first*size,count*size)},render(count,matrices,clock,sequence,dissolve,travel){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);for(const [name,m] of Object.entries(matrices))gl.uniformMatrix4fv(u[name],false,m.elements);gl.uniform2f(u.resolution,canvas.width,canvas.height);gl.uniform1f(u.clock,clock);gl.uniform1f(u.sequence,sequence);gl.uniform1f(u.dissolve,dissolve);gl.uniform1f(u.travel,travel);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0,count)},dispose(){gl.getExtension('WEBGL_lose_context')?.loseContext()}};
}
