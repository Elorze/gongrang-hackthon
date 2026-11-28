import test from 'node:test';import assert from 'node:assert/strict';import {spawnSync,spawn} from 'node:child_process';import {mkdtempSync,rmSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
const worker=new URL('./fixture-store-worker.mjs',import.meta.url).pathname;
function run(args){const p=spawnSync(process.execPath,[worker,...args],{encoding:'utf8'});assert.equal(p.status,0,p.stderr||p.stdout);return JSON.parse(p.stdout);}
function concurrent(args){return new Promise((resolve,reject)=>{const p=spawn(process.execPath,[worker,...args]);let out='',err='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);p.on('error',reject);p.on('close',code=>{try{assert.equal(code,0,err||out);resolve(JSON.parse(out));}catch(e){reject(e);}});});}
test('opening during a short independent writer lock waits before journal/schema PRAGMAs',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'nt-lock-fixture-')),path=join(dir,'fixture.sqlite');
 let holder;
 try{run(['bootstrap',path]);holder=spawn(process.execPath,['--input-type=module','-e',`import {DatabaseSync} from 'node:sqlite';const d=new DatabaseSync(process.argv[1]);d.exec('BEGIN EXCLUSIVE');console.log('locked');Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,350);d.exec('COMMIT');d.close();`,path]);await new Promise((resolve,reject)=>{holder.stdout.once('data',resolve);holder.once('error',reject);});const {OrderPreparationStore}=await import('../store.mjs');const s=new OrderPreparationStore(path);s.close();}
 finally{if(holder)await new Promise(resolve=>{if(holder.exitCode!==null)resolve();else holder.once('close',resolve);});rmSync(dir,{recursive:true,force:true});}
});
test('independent process restarts and simultaneous create/CAS use the real SQLite file',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'semi-nt-process-fixture-')),path=join(dir,'fixture.sqlite');
 try{
  const first=run(['bootstrap',path]);assert.equal(first.fixture,true);assert.notEqual(first.a.orderUUID,first.b.orderUUID);
  const second=run(['bootstrap',path]);assert.deepEqual(second,first);
  const writes=await Promise.all([concurrent(['configure',path,first.a.orderUUID,'1','11']),concurrent(['configure',path,first.a.orderUUID,'1','22'])]);
  assert.deepEqual(writes.map(x=>x.outcome).sort(),['updated','version-conflict']);
  const read=run(['inspect',path,first.a.orderUUID]);assert.equal(read.order.version,2);assert.equal(read.history.length,2);assert.ok(['11','22'].includes(read.order.configuration.amountUnits.proposed));
  const creates=await Promise.all([concurrent(['create-race',path]),concurrent(['create-race',path])]);assert.equal(creates[0].orderUUID,creates[1].orderUUID);
  assert.equal(readFileSync(path).subarray(0,16).toString(),'SQLite format 3\0');
 }finally{rmSync(dir,{recursive:true,force:true});}
});
