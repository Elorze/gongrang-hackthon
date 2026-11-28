import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
test('[FIXTURE: CLI tenant module, no DB] read-only staging clears inherited writer gates before opening tenant',async()=>{
 const home=await mkdtemp(join(tmpdir(),'staging-force-readonly-'));
 const loader=join(home,'tenant-fixture-loader.mjs');
 const fixture=`if(process.env.ENABLE_PUBLIC_WRITES==='true'||process.env.ALLOW_PUBLIC_PG_WRITER==='true')throw Error('inherited writer flags reached tenant');export async function openTenant(){return {close:async()=>{}}}`;
 await writeFile(loader,`import {registerHooks} from 'node:module';registerHooks({resolve(s,c,n){if(s==='../tenant/store.mjs')return {url:${JSON.stringify('data:text/javascript,'+encodeURIComponent(fixture))},shortCircuit:true};return n(s,c);}});`);
 try{
  const r=spawnSync(process.execPath,[...process.execArgv,'--import',loader,new URL('../deploy/public-member/preview-ripple/cloud-staging.mjs',import.meta.url).pathname,'--check'],{encoding:'utf8',env:{...process.env,HOME:home,PUBLIC_ORIGIN:'https://stage.example',ENABLE_PUBLIC_WRITES:'true',ALLOW_PUBLIC_PG_WRITER:'true'}});
  assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/read-only staging only/);
 }finally{await rm(home,{recursive:true,force:true});}
});
