import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {once} from 'node:events';
const policy=await import('../deploy/public-member/preview-ripple/production-policy.mjs').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND')return {};throw e;});
const enabled={PUBLIC_ORIGIN:'https://cloud.example',ENABLE_PUBLIC_WRITES:'true',ALLOW_PUBLIC_PG_WRITER:'true',SEMI_CREDENTIALS_PATH:'/fixture/private-registration.txt'};
test('[FIXTURE: config only] production defaults closed; enable requires exact HTTPS, credential path and separate writer approval',()=>{
 assert.equal(typeof policy.productionConfig,'function');
 assert.equal(policy.productionConfig({PUBLIC_ORIGIN:'http://stage.example'}).enabled,false);
 assert.equal(policy.productionConfig({...enabled,ENABLE_PUBLIC_WRITES:'1'}).enabled,false);
 for(const env of [{}, {...enabled,PUBLIC_ORIGIN:'http://cloud.example'},{...enabled,PUBLIC_ORIGIN:'https://cloud.example/'},{...enabled,SEMI_CREDENTIALS_PATH:undefined},{...enabled,SEMI_CREDENTIALS_PATH:'relative'},{...enabled,ALLOW_PUBLIC_PG_WRITER:undefined}]) assert.throws(()=>policy.productionConfig(env));
 assert.deepEqual(policy.productionConfig(enabled),{enabled:true,origin:'https://cloud.example',host:'cloud.example',credentialsPath:'/fixture/private-registration.txt'});
});

test('[FIXTURE: boundary only] production handler defaults to read-only unless explicitly enabled',async()=>{
 let called=0;
 const q={headers:{host:'cloud.example',origin:enabled.PUBLIC_ORIGIN},method:'POST',url:'/login'};
 const r={writeHead(status){this.status=status;},end(){}};
 policy.createProductionHandler({origin:enabled.PUBLIC_ORIGIN,next(){called++;}})(q,r);
 assert.equal(r.status,503);assert.equal(called,0);
});

test('[FIXTURE: injected downstream] production boundary exact Host/Origin, no generic APIs or malformed targets',async()=>{
 assert.equal(typeof policy.createProductionHandler,'function');
 let called=0;
 const s=http.createServer(policy.createProductionHandler({origin:enabled.PUBLIC_ORIGIN,enabled:true,next:(q,r)=>{called++;r.end('fixture downstream');}}));
 s.listen(0,'127.0.0.1');await once(s,'listening');
 const req=(method,path,headers={})=>new Promise((resolve,reject)=>{const q=http.request({host:'127.0.0.1',port:s.address().port,method,path,headers:{Host:'cloud.example',...headers}},r=>{r.resume();r.on('end',()=>resolve(r.statusCode));});q.on('error',reject);q.end();});
 try {
  assert.equal(await req('POST','/login'),403);
  assert.equal(await req('POST','/login',{Origin:'https://evil.example'}),403);
  assert.equal(await req('POST','/messages',{Origin:'https://cloud.example.evil'}),403);
  assert.equal(await req('GET','/callback',{Host:'evil.example','x-forwarded-host':'cloud.example'}),403);
  for(const path of ['//evil.example','http://cloud.example/login','/%63allback','/foo/../callback','/\\evil','/%zz']) assert.equal(await req('GET',path),400,path);
  for(const method of ['PUT','DELETE','PATCH','OPTIONS']) assert.equal(await req(method,'/messages',{Origin:enabled.PUBLIC_ORIGIN}),405);
  assert.equal(await req('POST','/api/messages',{Origin:enabled.PUBLIC_ORIGIN}),404);
  assert.equal(called,0);
  assert.equal(await req('POST','/login',{Origin:enabled.PUBLIC_ORIGIN,'x-forwarded-host':'evil.example'}),200);
  assert.equal(await req('GET','/callback?code=fixture&state=fixture'),200);
  assert.equal(called,2);
  const nativePosts=['/login/public-3','/logout','/messages','/room-tasks/create','/room-tasks/claim','/room-tasks/complete'];
  for(const path of nativePosts)assert.equal(await req('POST',path,{Origin:enabled.PUBLIC_ORIGIN}),200,path);
  assert.equal(called,2+nativePosts.length);
 }finally{s.closeAllConnections();await new Promise(r=>s.close(r));}
});
