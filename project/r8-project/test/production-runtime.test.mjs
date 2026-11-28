import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,chmod,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import http from 'node:http';
const entry=await import('../deploy/public-member/preview-ripple/cloud-production.mjs').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND')return {};throw e;});
test('[FIXTURE: synthetic OAuth token/userinfo, real HTTP/SQLite; NOT real Semi login] state/PKCE/cookies, replay rejection, identity mapping and anonymous write denial',async()=>{
 const home=await mkdtemp(join(tmpdir(),'semi-production-'));
 const registration=join(home,'registration.fixture'),file=join(home,'public.sqlite');
 let calls=0,authorize,posts=[];
 const t=tenant();t.post=async(...args)=>posts.push(args);t.task=async()=>{throw Error('anonymous task must never dispatch');};
 await writeFile(registration,'Client ID: semi_'+'a'.repeat(32)+'\nClient Secret: '+'b'.repeat(64),{mode:0o600});
 const transport=async(endpoint,options)=>{
  calls++;assert.equal(options.redirect,'error');
  if(endpoint==='https://api.semi.im/oauth/token'){
   const body=new URLSearchParams(options.body);
   assert.equal(body.get('redirect_uri'),origin+'/callback');
   assert.equal(createHash('sha256').update(body.get('code_verifier')).digest('base64url'),authorize.searchParams.get('code_challenge'));
   return Response.json({access_token:'fixture-access-token',token_type:'Bearer',expires_in:300,scope:'openid profile'});
  }
  assert.equal(endpoint,'https://api.semi.im/oauth/userinfo');
  assert.equal(options.headers.Authorization,'Bearer fixture-access-token');
  return Response.json({sub:'fixture-only-subject',iss:'https://api.semi.im'});
 };
 try{
  const runtime=await entry.createProductionRuntime({env:{...env,SEMI_CREDENTIALS_PATH:registration},tenant:t,file,transport});
  await listen(runtime,async req=>{
   for(const path of ['/messages','/room-tasks/create','/room-tasks/claim','/room-tasks/complete'])assert.equal((await req('POST',path,{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},'text=fixture')).status,401,path);
   assert.equal((await req('POST','/login',{Origin:'https://evil.example'})).status,403);
   const begin=await req('POST','/login',{Origin:origin});assert.equal(begin.status,303);
   authorize=new URL(begin.headers.location);assert.equal(authorize.searchParams.get('redirect_uri'),origin+'/callback');
   assert.ok(authorize.searchParams.get('nonce'));assert.equal(authorize.searchParams.get('code_challenge_method'),'S256');
   assert.match(begin.headers['set-cookie'][0],/^__Host-open_tx=.*; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=300$/);
   const txCookie=begin.headers['set-cookie'][0].split(';')[0];
   const wrong='/callback?code=fixture&state=wrong';
   assert.equal((await req('GET',wrong,{Cookie:txCookie})).status,400);assert.equal(calls,0);
   const replay='/callback?code=fixture&state='+authorize.searchParams.get('state');
   assert.equal((await req('GET',replay,{Cookie:txCookie})).status,401);
   const again=await req('POST','/login',{Origin:origin});authorize=new URL(again.headers.location);
   const callback='/callback?code=fixture&state='+authorize.searchParams.get('state');
   const authenticated=await req('GET',callback,{Cookie:again.headers['set-cookie'][0].split(';')[0]});
   assert.equal(authenticated.status,303);assert.equal(authenticated.headers.location,'/v2/public');assert.equal(calls,2);
   const sid=authenticated.headers['set-cookie'].find(v=>v.startsWith('__Host-open_sid='));
   assert.match(sid,/; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600$/);
   assert.equal((await req('GET',callback,{Cookie:again.headers['set-cookie'][0].split(';')[0]})).status,401);assert.equal(calls,2);
   const headers={Origin:origin,Cookie:sid.split(';')[0],'Content-Type':'application/x-www-form-urlencoded'};
   t.people=async()=>[{name:'fixture member',handle:'@member-1',member:'1'}];
   t.boardPage=async()=>[{id:5,source:9,title:'fixture native task',creator:posts[0]?.[0]??1,claimed:null,result:null,reply:null}];
   const boardFragment=await req('GET','/v2/public?section=board',{Cookie:sid.split(';')[0],Accept:'application/vnd.gongrang.room+html'});
   assert.equal(boardFragment.status,200);
   assert.doesNotMatch(boardFragment.body,/<!doctype/i,'signed-in lazy navigation must return a fragment, not the white intermediate document');
   assert.match(boardFragment.body,/action="\/room-tasks\/claim"/,'signed-in native task controls must survive lazy rendering');
   assert.match(boardFragment.body,/data-guest-reader=/,'signed-in reader must use the same full-width material adapter');
   assert.equal((boardFragment.body.match(/class="reader-return"/g)||[]).length,1,'reader has one return control, not duplicated chrome');
   const signedDocument=await req('GET','/v2/public',{Cookie:sid.split(';')[0]});
   assert.match(signedDocument.body,/room-navigation\.js/,'OAuth return/reload must use the same lazy reader and material');
   assert.equal((await req('POST','/messages',{...headers,Origin:'https://evil.example'},'text=blocked')).status,403);assert.equal(posts.length,0);
   assert.equal((await req('POST','/messages',headers,'text=fixture-post')).status,303);
   assert.equal(posts.length,1);assert.equal(posts[0][1],'fixture-post');
   const db=new DatabaseSync(file);try{assert.equal(db.prepare('SELECT id FROM public_members WHERE sub=?').get('fixture-only-subject').id,posts[0][0]);assert.equal(db.prepare('SELECT count(*) n FROM public_members').get().n,1);}finally{db.close();}
   assert.equal((await req('POST','/logout',headers)).status,303);
   assert.equal((await req('POST','/messages',headers,'text=after-logout')).status,401);
   assert.equal((await req('GET','/v2/public')).status,200);
  });
 }finally{delete process.env.PUBLIC_ORIGIN;delete process.env.ENABLE_PUBLIC_WRITES;delete process.env.ALLOW_PUBLIC_PG_WRITER;await rm(home,{recursive:true,force:true});}
});

test('[FIXTURE: login preparation only] auth-only mode never enables PG or public mutations',async()=>{
 const home=await mkdtemp(join(tmpdir(),'semi-auth-only-'));
 try {
  const registration=join(home,'registration.fixture');await writeFile(registration,'Client ID: semi_'+'a'.repeat(32)+'\nClient Secret: '+'b'.repeat(64),{mode:0o600});
  const runtime=await entry.createProductionRuntime({env:{PUBLIC_ORIGIN:origin,ENABLE_PUBLIC_LOGIN:'true',SEMI_CREDENTIALS_PATH:registration},tenant:tenant(),file:join(home,'public.sqlite'),transport:async endpoint=>endpoint.endsWith('/token')?Response.json({access_token:'fixture-access',token_type:'Bearer',expires_in:300,scope:'openid profile'}):Response.json({sub:'fixture-read-only',iss:'https://api.semi.im'})});
  assert.equal(runtime.enabled,true);assert.equal(process.env.ENABLE_PUBLIC_WRITES,'false');assert.equal(process.env.ALLOW_PUBLIC_PG_WRITER,'false');
  await listen(runtime,async req=>{
   const begin=await req('POST','/login',{Origin:origin});assert.equal(begin.status,303);
   const state=new URL(begin.headers.location).searchParams.get('state');const callback=await req('GET','/callback?code=fixture&state='+state,{Cookie:begin.headers['set-cookie'][0].split(';')[0]});assert.equal(callback.status,303);
   const signed=callback.headers['set-cookie'].find(c=>c.startsWith('__Host-open_sid=')).split(';')[0];
   const fragment=await req('GET','/v2/public',{Cookie:signed,Accept:'application/vnd.gongrang.room+html'});
   assert.ok(fragment.body.includes('已登录 · 当前只读，留言与普通任务尚未开放'));assert.ok(!fragment.body.includes('已登录 · 可发布公开留言'));
   for(const path of ['/messages','/room-tasks/create','/room-tasks/claim','/room-tasks/complete'])assert.equal((await req('POST',path,{Origin:origin})).status,503);
   assert.equal((await req('GET','/callback')).status,401);
  });
 }finally{delete process.env.PUBLIC_ORIGIN;delete process.env.ENABLE_PUBLIC_WRITES;delete process.env.ALLOW_PUBLIC_PG_WRITER;await rm(home,{recursive:true,force:true});}
});

const origin='https://cloud.example';
const env={PUBLIC_ORIGIN:origin,ENABLE_PUBLIC_WRITES:'true',ALLOW_PUBLIC_PG_WRITER:'true'};
const tenant=()=>({messagePage:async()=>[],peoplePage:async()=>({people:[],next:null}),boardPage:async()=>[],rows:async()=>[],people:async()=>[],board:async()=>[],search:async()=>[],source:async()=>[],task:async()=>{},post:async()=>{}});
async function listen(runtime,fn){
 runtime.server.listen(0,'127.0.0.1');await once(runtime.server,'listening');
 const req=(method,path,headers={},body='')=>new Promise((resolve,reject)=>{const q=http.request({host:'127.0.0.1',port:runtime.server.address().port,method,path,headers:{Host:'cloud.example',...headers}},r=>{const a=[];r.on('data',c=>a.push(c));r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,body:Buffer.concat(a).toString()}));});q.on('error',reject);q.end(body);});
 try{await fn(req);}finally{runtime.server.closeAllConnections();await new Promise(r=>runtime.server.close(r));runtime.room.close();}
}

test('[FIXTURE: empty tenant, real HTTP + SQLite] disabled entry never reads credentials, starts OAuth or permits writes',async()=>{
 assert.equal(typeof entry.createProductionRuntime,'function');
 const home=await mkdtemp(join(tmpdir(),'semi-production-'));
 try {
 const runtime=await entry.createProductionRuntime({env:{PUBLIC_ORIGIN:origin,SEMI_CREDENTIALS_PATH:'/nonexistent'},file:join(home,'public.sqlite'),tenant:tenant(),transport(){throw Error('network forbidden');}});
 await listen(runtime,async req=>{
  assert.equal((await req('POST','/login',{Origin:origin})).status,503);
  assert.equal((await req('GET','/callback?code=fixture')).status,503);
  assert.equal((await req('POST','/messages',{Origin:origin})).status,503);
 });
 }finally{delete process.env.PUBLIC_ORIGIN;await rm(home,{recursive:true,force:true});}
});

test('[FIXTURE: startup only] enabled entry rejects missing/unsafe credentials before tenant or provider network',async()=>{
 assert.equal(typeof entry.createProductionRuntime,'function');
 await assert.rejects(entry.createProductionRuntime({env:{...env,SEMI_CREDENTIALS_PATH:'/nonexistent'}}));
 await assert.rejects(entry.createProductionRuntime({env:{...env,PUBLIC_ORIGIN:'http://cloud.example',SEMI_CREDENTIALS_PATH:'/nonexistent'}}),/HTTPS/);
 const home=await mkdtemp(join(tmpdir(),'semi-production-'));
 try{
 const file=join(home,'registration.fixture');await writeFile(file,'Client ID: semi_'+'a'.repeat(32)+'\nClient Secret: '+'b'.repeat(64),{mode:0o600});await chmod(file,0o644);
 await assert.rejects(entry.createProductionRuntime({env:{...env,SEMI_CREDENTIALS_PATH:file},tenant:tenant(),file:join(home,'public.sqlite')}),/private/i);
 }finally{await rm(home,{recursive:true,force:true});}
});
