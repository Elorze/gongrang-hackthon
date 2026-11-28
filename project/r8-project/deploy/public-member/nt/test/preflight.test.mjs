import test from 'node:test';import assert from 'node:assert/strict';
const url=new URL('../preflight.mjs',import.meta.url);
const wallet='0x1111111111111111111111111111111111111111'; // FIXTURE only, never submitted by these tests
const metadata={result:'ok',token_classes:[{id:1,token_type:'ERC20',chain:'optimism',chain_id:10,address:'0x7563cb33148cD2b929ed85e69F697be13b515Bd0',symbol:'NT',name:'NT',decimals:18}]};
test('official Bedrock genesis block number is pinned exactly, not an invented block',async()=>{const {GENESIS}=await import(url);assert.equal(BigInt(GENESIS.number),105235063n);assert.equal(GENESIS.hash,'0xdbf6a80fef073de06add9b0d14026d6e5a86c85f6d102c36d3d8e9cf89c2afd3');});

test('negative RPC fixtures reject chain/genesis drift, missing code, ABI drift, and changed block without a zero fallback',async()=>{
 const {preflight,GENESIS,PIN}=await import(url);
 const h='0x'+'a'.repeat(64),word=v=>'0x'+BigInt(v).toString(16).padStart(64,'0');
 function fixture(fault){return {metadata:async()=>fault==='metadata'?{...metadata,token_classes:[{...metadata.token_classes[0],decimals:6}]}:metadata,rpc:async(method,params)=>{
  if(method==='eth_chainId')return fault==='chain'?'0x1':'0xa';
  if(method==='eth_getBlockByNumber'){
   if(params[0]===GENESIS.number)return {number:GENESIS.number,hash:fault==='genesis'?h:GENESIS.hash};
   if(params[0]==='0x0')return {number:'0x0',hash:h};
   return {number:'0xabcdef0',hash:fault==='reorg'&&params[0]!=='finalized'?'0x'+'b'.repeat(64):h};
  }
  if(method==='eth_getCode')return fault==='code'&&params[0]===PIN.address?'0x':'0x6000';
  if(method==='eth_call'){
   if(params[0].data==='0x313ce567')return word(fault==='decimals'?6:18);
   if(params[0].data==='0x95d89b41')return fault==='symbol'?'0x':word(32)+word(2).slice(2)+'4e54'+'0'.repeat(60);
   return fault==='balance'?'0x':word(123);
  }throw Error('UNEXPECTED_FIXTURE_METHOD');
 }};}
 for(const fault of ['metadata','chain','genesis','code','decimals','symbol','balance','reorg']){
  const r=await preflight({identifier:'nt',wallet,transport:fixture(fault)});
  assert.equal(r.readOnlyVerified,false,fault);assert.equal(r.ready,false);assert.equal(r.balanceUnits,null);assert.ok(r.checks.some(c=>!c.ok));
 }
});

test('literal asset/wallet format is rejected before any network; RPC failure never becomes UI zero',async()=>{
 const {preflight}=await import(url);let calls=0;
 const transport={metadata:async()=>{calls++;return metadata;},rpc:async()=>{calls++;throw Error('FIXTURE_TIMEOUT');}};
 for(const options of [{identifier:'NT',wallet},{identifier:'nt ',wallet},{identifier:'nt',wallet:'0x1b75…700F'},{identifier:'nt',wallet:'0x'+'1'.repeat(39)},{identifier:'nt',wallet:wallet+' '}]){
  const r=await preflight({...options,transport});assert.equal(r.ready,false);assert.equal(r.readOnlyVerified,false);assert.equal(calls,0);
 }
 const r=await preflight({identifier:'nt',wallet,transport});assert.equal(r.ready,false);assert.equal(r.readOnlyVerified,false);
 assert.equal(r.balanceUnits,null);assert.ok(r.checks.some(c=>c.error?.includes('FIXTURE_TIMEOUT')));assert.ok(calls>0);
});
