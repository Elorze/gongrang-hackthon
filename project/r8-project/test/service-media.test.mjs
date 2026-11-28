import test from 'node:test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';import {mkdtemp,writeFile,rm,symlink} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import http from 'node:http';
test('exact media streaming supports HEAD, seek, suffix, download and refuses traversal/write/symlink',async()=>{
 const module=new URL('../deploy/public-member/case-media.mjs',import.meta.url);assert.ok(existsSync(module),'media handler required');
 const {createCaseMedia}=await import(module);const dir=await mkdtemp(join(tmpdir(),'case-media-test-'));
 await writeFile(join(dir,'fixture.mp4'),Buffer.from('FIXTURE-0123456789'));await symlink(join(dir,'fixture.mp4'),join(dir,'link.mp4'));
 const previewEntry={url:'/case-media/fixture.mp4',file:join(dir,'fixture.mp4'),previewApproved:true,publicApproved:false};
 await assert.rejects(()=>createCaseMedia([previewEntry]),/approval/);
 await assert.doesNotReject(()=>createCaseMedia([previewEntry],{allowPreview:true}));
 await assert.rejects(()=>createCaseMedia([{...previewEntry,publicApproved:true,sha256:'0'.repeat(64)}]),/digest/);
 const handler=await createCaseMedia([{url:'/case-media/fixture.mp4',file:join(dir,'fixture.mp4'),publicApproved:true}]);
 await assert.rejects(()=>createCaseMedia([{url:'/case-media/link.mp4',file:join(dir,'link.mp4'),publicApproved:true}]),/regular/);
 const s=http.createServer((q,r)=>{if(!handler(q,r)){r.writeHead(404);r.end();}});await new Promise(r=>s.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+s.address().port;
 try{
  const full=await fetch(base+'/case-media/fixture.mp4');assert.equal(full.status,200);assert.equal(full.headers.get('content-type'),'video/mp4');assert.equal(await full.text(),'FIXTURE-0123456789');
  const part=await fetch(base+'/case-media/fixture.mp4',{headers:{range:'bytes=8-11'}});assert.equal(part.status,206);assert.equal(part.headers.get('content-range'),'bytes 8-11/18');assert.equal(await part.text(),'0123');
  const suffix=await fetch(base+'/case-media/fixture.mp4',{headers:{range:'bytes=-3'}});assert.equal(await suffix.text(),'789');
  const head=await fetch(base+'/case-media/fixture.mp4',{method:'HEAD'});assert.equal(head.headers.get('content-length'),'18');assert.equal(await head.text(),'');
  assert.equal((await fetch(base+'/case-media/fixture.mp4',{headers:{range:'bytes=100-'}})).status,416);
  assert.equal((await fetch(base+'/case-media/fixture.mp4',{headers:{range:'bytes=0-1,4-5'}})).status,416);
  assert.equal((await fetch(base+'/case-media/fixture.mp4',{method:'POST'})).status,405);
  assert.equal((await fetch(base+'/case-media/private.sqlite')).status,404);
  const download=await fetch(base+'/case-media/fixture.mp4?download=1');assert.match(download.headers.get('content-disposition'),/^attachment/);
 }finally{await new Promise(r=>s.close(r));await rm(dir,{recursive:true,force:true});}
});
