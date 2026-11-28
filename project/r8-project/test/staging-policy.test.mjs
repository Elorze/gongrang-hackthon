import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {once} from 'node:events';

async function withBoundary(run) {
  assert.equal(typeof policy.createReadOnlyHandler, 'function', 'read-only boundary must exist');
  const seen=[];
  const server=http.createServer(policy.createReadOnlyHandler({origin:'http://stage.example',next:(q,r)=>{seen.push({method:q.method,url:q.url,host:q.headers.host});r.end('real injected test handler');}}));
  server.listen(0,'127.0.0.1'); await once(server,'listening');
  const request=(method,path='/',headers={})=>new Promise((resolve,reject)=>{
    const q=http.request({host:'127.0.0.1',port:server.address().port,method,path,headers:{Host:'stage.example',...headers}},r=>{const chunks=[];r.on('data',c=>chunks.push(c));r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,body:Buffer.concat(chunks).toString()}));});q.on('error',reject);q.end();
  });
  try {await run(request,seen);} finally {server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
}

const policy = await import('../deploy/public-member/preview-ripple/staging-policy.mjs').catch(e => { if(e.code==='ERR_MODULE_NOT_FOUND') return {}; throw e; });

test('host is exact and forwarded headers cannot authorize or rewrite a request',async()=>withBoundary(async(request,seen)=>{
  assert.equal((await request('GET','/',{Host:'evil.example','x-forwarded-host':'stage.example',forwarded:'host=stage.example;proto=https'})).status,403);
  assert.equal((await request('GET','/',{Host:'stage.example:80'})).status,403);
  const valid=await request('GET','/',{'x-forwarded-host':'evil.example','x-forwarded-proto':'https'});
  assert.equal(valid.status,200);assert.equal(seen.length,1);assert.equal(seen[0].host,'stage.example');
}));
test('mutations and OAuth callbacks never reach the real injected downstream handler',async()=>withBoundary(async(request,seen)=>{
  for(const method of ['POST','PUT','PATCH','DELETE','OPTIONS','TRACE']) for(const path of ['/login','/login/public-3','/messages','/logout','/room-tasks/create','/room-tasks/claim','/room-tasks/complete','/anything']) {
    const r=await request(method,path);assert.equal(r.status,503,method+' '+path);assert.match(r.body,/只读迁移预览/);assert.match(r.body,/HTTPS/);assert.equal(r.headers['set-cookie'],undefined);
  }
  for(const method of ['GET','HEAD']) for(const path of ['/callback?code=blocked','/%63allback?code=blocked','/callback/../callback']) assert.equal((await request(method,path)).status,503,path);
  assert.equal(seen.length,0);
}));

test('invalid targets fail closed and HEAD reaches the same read-only GET path',async()=>withBoundary(async(request,seen)=>{
  for(const path of ['//evil.example/','http://evil.example/','/\\evil','/%zz','/%2f%2fevil']) assert.equal((await request('GET',path)).status,400,path);
  const r=await request('HEAD','/v2/public?q=hi');assert.equal(r.status,200);assert.equal(r.body,'');
  assert.deepEqual(seen,[{method:'GET',url:'/v2/public?q=hi',host:'stage.example'}]);
}));

test('PUBLIC_ORIGIN must be an explicit canonical http(s) origin', () => {
  assert.equal(typeof policy.validateOrigin, 'function', 'origin validator must exist');
  for(const value of [undefined,'','null','ftp://stage.example','https://u:p@stage.example','https://stage.example/path','https://stage.example/','https://stage.example?q=x','https://stage.example#x','https://STAGE.example',' http://stage.example','http://stage.example:80']) assert.throws(()=>policy.validateOrigin(value));
  assert.deepEqual(policy.validateOrigin('http://192.0.2.10'), {origin:'http://192.0.2.10',host:'192.0.2.10'});
  assert.deepEqual(policy.validateOrigin('https://stage.example:8443'), {origin:'https://stage.example:8443',host:'stage.example:8443'});
});
