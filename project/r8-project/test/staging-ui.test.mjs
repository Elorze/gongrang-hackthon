import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import http from 'node:http';
const entry=await import('../deploy/public-member/preview-ripple/cloud-staging.mjs').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND')return {};throw e;});
test('current scene and real room handler run with an isolated test tenant, no login and no write calls',async()=>{
  assert.equal(typeof entry.createStagingRuntime,'function','isolated staging entry must exist');
  const home=await mkdtemp(join(tmpdir(),'gongrang-staging-test-'));
  let writes=0;
  const tenant={messagePage:async()=>[],peoplePage:async()=>({people:[],next:null}),boardPage:async()=>[],rows:async()=>[],people:async()=>[],board:async()=>[],search:async()=>[],source:async()=>[],task:async()=>{writes++;throw Error('write attempted');},post:async()=>{writes++;throw Error('write attempted');}};
  const runtime=await entry.createStagingRuntime({origin:'http://stage.example',tenant,file:join(home,'public.sqlite')});
  runtime.server.listen(0,'127.0.0.1');await once(runtime.server,'listening');
  const get=(path,opts={})=>new Promise((resolve,reject)=>{
    const q=http.request({host:'127.0.0.1',port:runtime.server.address().port,path,method:opts.method||'GET',headers:{host:'stage.example',...opts.headers}},r=>{const chunks=[];r.on('data',c=>chunks.push(c));r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,text:async()=>Buffer.concat(chunks).toString()}));});q.on('error',reject);q.end(opts.body);
  });
  try{
    const scene=await get('/');assert.equal(scene.status,200);const html=await scene.text();assert.match(html,/gongrang-quartz-atlas-320-opening-recovery-2/);assert.match(html,/gongrang-navigation-lazy-1/);assert.match(html,/room-navigation.js/);
    const direct=await get('/v2/public');assert.equal(direct.status,200);assert.match(await direct.text(),/只读迁移预览.*登录.*Agent 调用.*不可用/);
    const room=await get('/v2/public?section=threads',{headers:{accept:'application/vnd.gongrang.room+html'}});assert.equal(room.status,200);const markup=await room.text();assert.match(markup,/只读迁移预览/);assert.doesNotMatch(markup,/<form[^>]*action="\/(?:login|messages)/);
    for(const path of ['/journey/quartz-atlas-main.js','/journey/opening.bundle.js','/journey/room-navigation.js','/public-room.css','/journey-mycelium-frost.webp']) assert.equal((await get(path)).status,200,path);
    assert.equal((await get('/callback?code=x')).status,503);
    assert.equal((await get('/messages',{method:'POST',body:'text=blocked'})).status,503);
    assert.equal((await get('/',{headers:{host:'evil.example','x-forwarded-host':'stage.example'}})).status,403);
    assert.equal(writes,0);
  }finally{runtime.server.closeAllConnections();await new Promise(resolve=>runtime.server.close(resolve));runtime.room.close();await rm(home,{recursive:true,force:true});}
});
