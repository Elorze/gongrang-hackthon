// Test-only worker. No production identity or session is read. All rows are fixtures.
import {OrderPreparationStore} from '../store.mjs';
const [action,path,id,version,amount]=process.argv.slice(2);
const s=new OrderPreparationStore(path,{authenticate:session=>{
 if(session!=='fixture-session')throw Error('UNAUTHENTICATED');return {issuer:'https://fixture.invalid',sub:'fixture-subject',memberId:'fixture-member'};
}});
try{
 if(action==='bootstrap')console.log(JSON.stringify({fixture:true,a:s.create('fixture-session',{mode:'8A',idempotencyKey:'fixture-direct'}),b:s.create('fixture-session',{mode:'8B',idempotencyKey:'fixture-tender'})}));
 else if(action==='inspect')console.log(JSON.stringify({fixture:true,order:s.get('fixture-session',id),history:s.history('fixture-session',id),blockers:s.blockers('fixture-session',id)}));
 else if(action==='configure'){
  try{const o=s.configure('fixture-session',id,Number(version),{amountUnits:amount});console.log(JSON.stringify({fixture:true,outcome:'updated',version:o.version}));}
  catch(e){if(e.message!=='VERSION_CONFLICT')throw e;console.log(JSON.stringify({fixture:true,outcome:'version-conflict'}));}
 }else if(action==='create-race')console.log(JSON.stringify(s.create('fixture-session',{mode:'8A',idempotencyKey:'fixture-simultaneous-create'})));
 else throw Error('UNKNOWN_FIXTURE_ACTION');
}finally{s.close();}
