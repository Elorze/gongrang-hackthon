import test from 'node:test';import assert from 'node:assert/strict';
test('real transport has a closed read-only RPC allowlist and fixed TLS endpoints',async()=>{
 const {createTransport}=await import('../transport.mjs');
 assert.throws(()=>createTransport({endpoint:'https://unapproved.invalid'}),/ENDPOINT_NOT_ALLOWED/);
 assert.throws(()=>createTransport({proxy:'http://unapproved.invalid'}),/PROXY_NOT_ALLOWED/);
 const t=createTransport();
 for(const method of ['eth_sendRawTransaction','eth_sendTransaction','personal_sign','eth_sign','eth_estimateGas','wallet_switchEthereumChain'])await assert.rejects(t.rpc(method,[]),/RPC_METHOD_NOT_ALLOWED/);
 await assert.rejects(t.rpc('eth_call',[{to:'0x1111111111111111111111111111111111111111',data:'0xa9059cbb'},'latest']),/RPC_PARAMS_NOT_ALLOWED/);
});
