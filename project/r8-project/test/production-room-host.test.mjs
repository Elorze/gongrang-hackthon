import test from 'node:test';
import assert from 'node:assert/strict';
import {room} from '../deploy/public-member/original-room.mjs';
import {once} from 'node:events';
import http from 'node:http';
async function run(fn){
 const provider={authorizationUrl:async()=>new URL('https://www.semi.im/fixture'),complete:async()=>{throw Error('fixture not an account');}};
 const s=room(provider,':memory:',()=>{},provider,null,null,'temporary.example');s.listen(0,'127.0.0.1');await once(s,'listening');
 const req=(host,origin)=>new Promise((resolve,reject)=>{const q=http.request({host:'127.0.0.1',port:s.address().port,method:'POST',path:'/login',headers:{Host:host,Origin:origin}},r=>{r.resume();r.on('end',()=>resolve(r.statusCode));});q.on('error',reject);q.end();});
 try{await fn(req);}finally{s.closeAllConnections();await new Promise(r=>s.close(r));delete process.env.PUBLIC_ORIGIN;}
}
test('[FIXTURE: real room, no Semi network] explicit origin is exclusive, not an extra legacy host allowance',async()=>run(async req=>{
 process.env.PUBLIC_ORIGIN='https://cloud.example';
 assert.equal(await req('cicimacbook-pro.tail6a4257.ts.net','https://cicimacbook-pro.tail6a4257.ts.net'),403);
 assert.equal(await req('temporary.example','https://temporary.example'),403);
 assert.equal(await req('cloud.example','https://evil.example'),403);
 assert.equal(await req('cloud.example','https://cloud.example'),303);
}));
test('[FIXTURE: legacy temporary-origin regression] with no explicit origin, approved temporary host still requires exact CSRF origin',async()=>run(async req=>{
 delete process.env.PUBLIC_ORIGIN;
 assert.equal(await req('temporary.example','https://evil.example'),403);
 assert.equal(await req('temporary.example','https://temporary.example'),303);
 assert.equal(await req('evil.example','https://evil.example'),403);
}));
