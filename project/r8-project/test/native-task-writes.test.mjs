import test from 'node:test';
import assert from 'node:assert/strict';
const entry=await import('../deploy/public-member/tenant/native-task-writes.mjs').catch(e=>{if(e.code==='ERR_MODULE_NOT_FOUND')return {};throw e;});
test('native tasks use an explicit write transaction without disabling read-only pool defaults',async()=>{
 assert.equal(typeof entry.createNativeTaskWriter,'function','explicit task write integration is missing');
 const calls=[];const client={query:async(sql,args)=>{calls.push([sql,args]);return {rows:[{room_task:77}]};},release(){calls.push(['release']);}};
 const pool={query:async()=>({rows:[{ok:true}]}),connect:async()=>client};
 const task=await entry.createNativeTaskWriter({pool,origin:'https://tasks.example'});
 assert.equal(await task(31,'create','9','source task'),77);
 assert.deepEqual(calls,[['BEGIN READ WRITE',undefined],['SELECT public.room_task($1,$2,$3,$4)',[31,'create','9','source task']],['COMMIT',undefined],['release']]);
});
test('native task opt-in refuses HTTP or non-origin strings before touching PG',async()=>{
 let touched=false;const pool={query:async()=>{touched=true;}};
 for(const origin of ['http://tasks.example','https://tasks.example/','https://tasks.example/path','https://u:p@tasks.example']) await assert.rejects(()=>entry.createNativeTaskWriter({pool,origin}));
 assert.equal(touched,false);
});
test('SQL refusal rolls back, returns original code and releases its client',async()=>{
 const calls=[];const refused=Object.assign(new Error('transition'),{code:'P0409'});
 const pool={query:async()=>({rows:[{ok:true}]}),connect:async()=>({query:async(sql)=>{calls.push(sql);if(sql.startsWith('SELECT'))throw refused;},release(){calls.push('release');}})};
 const task=await entry.createNativeTaskWriter({pool,origin:'https://tasks.example'});
 await assert.rejects(()=>task(1,'complete','9','x'),e=>e===refused);
 assert.deepEqual(calls,['BEGIN READ WRITE','SELECT public.room_task($1,$2,$3,$4)','ROLLBACK','release']);
});

test('ordinary messages use a bounded explicit write transaction and preserve defaults',async()=>{
 assert.equal(typeof entry.createNativeMessageWriter,'function');
 const calls=[];const pool={query:async()=>({rows:[{ok:true}]}),connect:async()=>({query:async(sql,args)=>{calls.push([sql,args]);return {rows:[{agent_post:88}]};},release(){calls.push(['release']);}})};
 const post=await entry.createNativeMessageWriter({pool,origin:'https://tasks.example'});
 assert.equal(await post(31,'fixture',null),88);
 assert.deepEqual(calls,[['BEGIN READ WRITE',undefined],['SELECT public.agent_post($1,$2,$3)',[31,'fixture',null]],['COMMIT',undefined],['release']]);
});
