import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,stat,chmod,symlink,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {room} from '../deploy/public-member/original-room.mjs';
const origin='https://session.fixture';
const provider={authorizationUrl:async()=>new URL('https://www.semi.im/fixture'),complete:async()=>({sub:'FIXTURE-ONLY-NOT-REAL-SEMI'})};
async function open(file){
 const s=room(provider,file,()=>{},provider);s.listen(0,'127.0.0.1');await once(s,'listening');
 return {close:async()=>{s.closeAllConnections();await new Promise(r=>s.close(r));},req:(method,path,cookie='',host='session.fixture')=>new Promise((resolve,reject)=>{const q=http.request({host:'127.0.0.1',port:s.address().port,method,path,headers:{Host:host,Origin:'https://'+host,Cookie:cookie,'Content-Type':'application/x-www-form-urlencoded'}},r=>{let body='';r.on('data',c=>body+=c);r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,body}));});q.on('error',reject);q.end(method==='POST'&&path==='/messages'?'text=FIXTURE-PRIVATE-TEST':'');})};
}
async function login(s,cookie=''){
 const start=await s.req('POST','/login');assert.equal(start.status,303);
 const tx=start.headers['set-cookie'][0].split(';')[0];
 const end=await s.req('GET','/callback',tx+(cookie?'; '+cookie:''));assert.equal(end.status,303);
 const value=end.headers['set-cookie'].find(x=>x.startsWith('__Host-open_sid='));assert.match(value,/; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600$/);
 return value.split(';')[0];
}
test('[FIXTURE OAuth; real HTTP+SQLite] pre-restart server cookie works in independent reopened server; expiry/origin/logout/rotation fail closed',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'durable-session-')),file=join(dir,'identity.sqlite');let s;
 const old=process.env.PUBLIC_ORIGIN;process.env.PUBLIC_ORIGIN=origin;
 try{
  s=await open(file);const cookie=await login(s);await s.close();s=await open(file);
  assert.match((await s.req('GET','/v2/public',cookie)).body,/action="\/logout"/,'same server-issued cookie must remain signed after closing and reopening actual DB');
  const raw=cookie.split('=')[1],hash=createHash('sha256').update(raw).digest('hex');
  let db=new DatabaseSync(file);assert.equal(db.prepare('SELECT count(*) n FROM public_sessions WHERE sid_hash=?').get(hash).n,1);assert.equal(db.prepare('SELECT count(*) n FROM public_sessions WHERE sid_hash=?').get(raw).n,0);db.close();
  process.env.PUBLIC_ORIGIN='https://other.fixture';assert.doesNotMatch((await s.req('GET','/v2/public',cookie,'other.fixture')).body,/action="\/logout"/);process.env.PUBLIC_ORIGIN=origin;
  const rotated=await login(s,cookie);assert.doesNotMatch((await s.req('GET','/v2/public',cookie)).body,/action="\/logout"/);
  await s.close();s=await open(file);assert.match((await s.req('GET','/v2/public',rotated)).body,/action="\/logout"/);
  assert.equal((await s.req('POST','/logout',rotated)).status,303);await s.close();s=await open(file);assert.doesNotMatch((await s.req('GET','/v2/public',rotated)).body,/action="\/logout"/);
  const expiring=await login(s);db=new DatabaseSync(file);db.prepare('UPDATE public_sessions SET expires_at=?').run(Date.now()-1);db.close();await s.close();s=await open(file);assert.doesNotMatch((await s.req('GET','/v2/public',expiring)).body,/action="\/logout"/);
  db=new DatabaseSync(file);assert.equal(db.prepare('SELECT count(*) n FROM public_sessions').get().n,0);assert.equal(db.prepare('SELECT count(*) n FROM public_members').get().n,1);db.close();
  assert.equal((await stat(file)).mode&0o777,0o600);
 }finally{if(s)await s.close().catch(()=>{});if(old===undefined)delete process.env.PUBLIC_ORIGIN;else process.env.PUBLIC_ORIGIN=old;await rm(dir,{recursive:true,force:true});}
});

test('private store refuses shared file/directory and symlink paths',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'session-permissions-'));
 try{const file=join(dir,'identity.sqlite');await writeFile(file,'',{mode:0o644});assert.throws(()=>room(provider,file),/private/);await chmod(file,0o600);const link=join(dir,'link.sqlite');await symlink(file,link);assert.throws(()=>room(provider,link));await chmod(dir,0o755);assert.throws(()=>room(provider,file),/private/);assert.throws(()=>room(provider,'relative.sqlite'),/absolute/);}
 finally{await rm(dir,{recursive:true,force:true});}
});
