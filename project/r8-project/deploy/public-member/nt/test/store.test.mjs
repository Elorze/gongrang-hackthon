import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
const moduleURL = new URL('../store.mjs', import.meta.url);
const fixtureAuth = session => {
  if (!['fixture-alice','fixture-bob'].includes(session)) throw Error('UNAUTHENTICATED');
  return {issuer:'https://fixture.invalid',sub:session,memberId:session};
};
test('draft configuration versions use SQLite CAS, exact integers, owner ACL and deny financial transitions',async()=>{
  const {OrderPreparationStore}=await import(moduleURL);const e=env();
  let s=new OrderPreparationStore(e.path,{authenticate:fixtureAuth});
  try {
    const a=s.create('fixture-alice',{mode:'8A',idempotencyKey:'fixture-config'});
    const b=s.create('fixture-alice',{mode:'8B',idempotencyKey:'fixture-config-b'});
    assert.throws(()=>s.get('fixture-bob',a.orderUUID),/FORBIDDEN/);
    assert.throws(()=>s.get({issuer:'https://fixture.invalid',sub:'fixture-alice'},a.orderUUID),/UNAUTHENTICATED/);
    assert.throws(()=>s.configure('fixture-bob',a.orderUUID,1,{amountUnits:'1'}),/FORBIDDEN/);
    const exact='900719925474099300000000000000000001';
    const updated=s.configure('fixture-alice',a.orderUUID,1,{amountUnits:exact});
    assert.equal(updated.configuration.amountUnits.proposed,exact);
    assert.equal(updated.configuration.amountUnits.status,'unconfirmed');assert.equal(updated.version,2);
    const peer=new OrderPreparationStore(e.path,{authenticate:fixtureAuth});
    assert.throws(()=>peer.configure('fixture-alice',a.orderUUID,1,{amountUnits:'2'}),/VERSION_CONFLICT/);peer.close();
    for(const v of [1,1.2,'1.2','1e18','-1',' 1','01','0',(2n**256n).toString()])assert.throws(()=>s.configure('fixture-alice',a.orderUUID,2,{amountUnits:v}),/INVALID_AMOUNT/);
    for(const patch of [{locked:true},{txHash:'0xabc'},{balance:'999'},{funded:true},{ready:true},{asset:{symbol:'LAB'}},{recipientAddress:'0x123'},{amountUnits:null}])assert.throws(()=>s.configure('fixture-alice',a.orderUUID,2,patch));
    assert.equal(s.get('fixture-alice',b.orderUUID).version,1);
    assert.equal(s.get('fixture-alice',b.orderUUID).configuration.amountUnits.proposed,null);
    for(const modeOrder of [a,b])for(const action of ['fund','publish','release-private-work','refund'])assert.throws(()=>s.requireAction('fixture-alice',modeOrder.orderUUID,action),/FUNDS_EXECUTION_DISABLED/);
    assert.ok(s.blockers('fixture-alice',b.orderUUID).includes('PUBLISH_TIME_LOCK_NOT_VERIFIED'));
    assert.ok(s.blockers('fixture-alice',a.orderUUID).includes('UNCONFIRMED_providerMemberId'));
    assert.throws(()=>s.create('fixture-alice',{mode:'8B',idempotencyKey:'fixture-config'}),/IDEMPOTENCY_CONFLICT/);
    s.close();s=new OrderPreparationStore(e.path,{authenticate:fixtureAuth});
    assert.equal(s.get('fixture-alice',a.orderUUID).version,2);
    assert.equal(s.history('fixture-alice',a.orderUUID).length,2);
  }finally{s.close();rmSync(e.dir,{recursive:true,force:true});}
});

test('create rejects client custody/identity claims rather than accepting extra fields',async()=>{
 const {OrderPreparationStore}=await import(moduleURL);const e=env();const s=new OrderPreparationStore(e.path,{authenticate:fixtureAuth});
 try{for(const extra of [{funded:true},{locked:true},{issuer:'forged'},{sub:'forged'},{memberId:'forged'},{asset:'LAB'}])assert.throws(()=>s.create('fixture-alice',{mode:'8A',idempotencyKey:'fixture-extra',...extra}),/UNSUPPORTED_CREATE_FIELD/);}finally{s.close();rmSync(e.dir,{recursive:true,force:true});}
});

test('issuer and member changes cannot read or edit another binding; failed patch is atomic; raw SQLite rejects non-draft state',async()=>{
 const {OrderPreparationStore}=await import(moduleURL);const {DatabaseSync}=await import('node:sqlite');const e=env();
 const authenticate=session=>({issuer:session==='fixture-other-issuer'?'https://other.fixture.invalid':'https://fixture.invalid',sub:'fixture-same-sub',memberId:session==='fixture-other-member'?'fixture-other-member':'fixture-member'});
 const s=new OrderPreparationStore(e.path,{authenticate});
 try{
  const a=s.create('fixture-owner',{mode:'8A',idempotencyKey:'fixture-owner'});
  for(const session of ['fixture-other-issuer','fixture-other-member']){
   assert.throws(()=>s.get(session,a.orderUUID),/FORBIDDEN/);
   assert.throws(()=>s.configure(session,a.orderUUID,1,{amountUnits:'1'}),/FORBIDDEN/);
   assert.throws(()=>s.history(session,a.orderUUID),/FORBIDDEN/);
  }
  assert.throws(()=>s.configure('fixture-owner',a.orderUUID,1,{amountUnits:'1',locked:true}),/UNSUPPORTED_CONFIG_FIELD/);
  assert.equal(s.get('fixture-owner',a.orderUUID).version,1);assert.equal(s.get('fixture-owner',a.orderUUID).configuration.amountUnits.proposed,null);assert.equal(s.history('fixture-owner',a.orderUUID).length,1);
  const raw=new DatabaseSync(e.path);
  for(const sql of ["UPDATE orders SET state='funded'","UPDATE orders SET token_address='0x0000000000000000000000000000000000000000'","UPDATE orders SET chain_id=11155111","UPDATE orders SET requested_identifier='LAB'"])assert.throws(()=>raw.exec(sql),/CHECK constraint failed/);
  assert.throws(()=>raw.exec('INSERT INTO configuration_versions SELECT * FROM configuration_versions'),/UNIQUE constraint failed/);
  assert.equal(raw.prepare('PRAGMA integrity_check').get().integrity_check,'ok');raw.close();
 }finally{s.close();rmSync(e.dir,{recursive:true,force:true});}
 const e2=env();const unauthenticated=new OrderPreparationStore(e2.path);try{assert.throws(()=>unauthenticated.create({sub:'client'},{mode:'8A',idempotencyKey:'fixture'}),/SESSION_ADAPTER_NOT_CONFIGURED/);}finally{unauthenticated.close();rmSync(e2.dir,{recursive:true,force:true});}
});

function env() { const dir=mkdtempSync(join(tmpdir(),'semi-nt-fixture-')); return {dir,path:join(dir,'fixture.sqlite')}; }

test('SQLite fixture orders survive close/reopen, idempotency and separate 8A/8B UUIDs',async()=>{
  const {OrderPreparationStore}=await import(moduleURL); const e=env();
  try {
    let s=new OrderPreparationStore(e.path,{authenticate:fixtureAuth});
    const a=s.create('fixture-alice',{mode:'8A',idempotencyKey:'fixture-direct'});
    const b=s.create('fixture-alice',{mode:'8B',idempotencyKey:'fixture-tender'});
    assert.notEqual(a.orderUUID,b.orderUUID); assert.equal(a.version,1);
    s.close(); assert.equal(readFileSync(e.path).subarray(0,16).toString(),'SQLite format 3\0');
    s=new OrderPreparationStore(e.path,{authenticate:fixtureAuth});
    assert.deepEqual(s.create('fixture-alice',{mode:'8A',idempotencyKey:'fixture-direct'}),a);
    assert.equal(s.get('fixture-alice',b.orderUUID).mode,'8B');
    assert.equal(a.asset.requestedIdentifier,'nt');assert.equal(a.asset.chainId,10);
    assert.equal(a.asset.address,'0x7563cb33148cD2b929ed85e69F697be13b515Bd0');
    assert.equal(a.ready,false);assert.equal(a.state,'draft');s.close();
  } finally {rmSync(e.dir,{recursive:true,force:true});}
});
