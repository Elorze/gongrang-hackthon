import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {OrderPreparationStore} from '../deploy/public-member/nt/store.mjs';
const p={issuer:'https://api.semi.im',sub:'FIXTURE-A',memberId:'1'};
test('private preparation fields persist as unconfirmed proposals and list is scoped after reopen',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'nt-fixture-'));let s;
 try{const file=join(dir,'orders.sqlite');s=new OrderPreparationStore(file,{authenticate:x=>x});const a=s.create(p,{mode:'8A',idempotencyKey:'a'});s.configure(p,a.orderUUID,1,{serviceBrief:'fixture requirement',acceptanceTerms:'fixture goal',amountUnits:'1000000000000000000'});const b=s.create(p,{mode:'8B',idempotencyKey:'b'});s.configure(p,b.orderUUID,1,{tenderScope:'fixture scope',deadlineProposal:'2027-01-01T00:00:00Z',publisherBudgetUnits:'2000000000000000000',refundTerms:'fixture refund'});s.close();s=new OrderPreparationStore(file,{authenticate:x=>x});assert.equal(s.list(p).length,2);assert.equal(s.get(p,a.orderUUID).configuration.serviceBrief.status,'unconfirmed');assert.equal(s.get(p,b.orderUUID).configuration.deadlineProposal.proposed,'2027-01-01T00:00:00Z');assert.equal(s.list({...p,sub:'other'}).length,0);assert.throws(()=>s.configure(p,a.orderUUID,2,{funded:true}),/UNSUPPORTED/);assert.throws(()=>s.requireAction(p,b.orderUUID,'publish'),/FUNDS_EXECUTION_DISABLED/);}
 finally{s?.close();await rm(dir,{recursive:true,force:true});}
});
