import {assertSlicePrivileges} from './store.mjs';

// Opt-in for the authenticated HTTPS gateway only. The staging entry never imports
// this module. Keep the shared reader pool's default_transaction_read_only=on.
export async function createNativeTaskWriter({pool,origin}) {
 const url=new URL(origin);
 if(url.protocol!=='https:'||url.origin!==origin||url.username||url.password) throw Error('Native tasks require an exact HTTPS origin');
 await assertSlicePrivileges(pool);
 return async(actor,op,target,value)=>{
  const client=await pool.connect();
  try {
   await client.query('BEGIN READ WRITE');
   const {rows:[row]}=await client.query('SELECT public.room_task($1,$2,$3,$4)',[actor,op,target,value]);
   await client.query('COMMIT');
   return row.room_task;
  } catch(error) {
   await client.query('ROLLBACK').catch(()=>{});
   throw error;
  } finally {client.release();}
 };
}

// Ordinary messages use only the existing ACL-constrained public agent_post function.
export async function createNativeMessageWriter({pool,origin}) {
 const url=new URL(origin);
 if(url.protocol!=='https:'||url.origin!==origin||url.username||url.password)throw Error('Messages require an exact HTTPS origin');
 await assertSlicePrivileges(pool);
 return async(actor,text,parent)=>{
  const client=await pool.connect();
  try{await client.query('BEGIN READ WRITE');const {rows:[row]}=await client.query('SELECT public.agent_post($1,$2,$3)',[actor,text,parent]);await client.query('COMMIT');return row.agent_post;}
  catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}finally{client.release();}
 };
}
