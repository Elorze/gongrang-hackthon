import { spawn } from 'node:child_process';
import { PIN } from './preflight.mjs';
export const OFFICIAL_RPC='https://mainnet.optimism.io';
export const OFFICIAL_METADATA='https://api.semi.im/get_token_classes';
function curlJSON(url,{body,proxy=''}){
 return new Promise((resolve,reject)=>{
  const args=['--silent','--show-error','--fail-with-body','--proto','=https','--tlsv1.2','--connect-timeout','8','--max-time','20','--max-filesize','2097152','--proxy',proxy];
  if(body!==undefined)args.push('-H','content-type: application/json','--data-binary','@-');
  args.push(url);const child=spawn('curl',args,{stdio:['pipe','pipe','pipe']});let out='',err='';let exceeded=false;
  child.stdout.on('data',d=>{out+=d;if(out.length>2097152){exceeded=true;child.kill();}});child.stderr.on('data',d=>{err+=d;});child.on('error',reject);
  child.on('close',code=>{if(code!==0||exceeded)return reject(Error('HTTPS_READ_FAILED '+url+' '+(exceeded?'BODY_LIMIT':err.trim()||'exit '+code)));try{resolve(JSON.parse(out));}catch{reject(Error('INVALID_JSON_RESPONSE '+url));}});
  child.stdin.on('error',()=>{});child.stdin.end(body===undefined?undefined:JSON.stringify(body));
 });
}
export function createTransport({endpoint=OFFICIAL_RPC,proxy=''}={}){
 if(endpoint!==OFFICIAL_RPC)throw Error('ENDPOINT_NOT_ALLOWED');
 if(!['','http://127.0.0.1:10080'].includes(proxy))throw Error('PROXY_NOT_ALLOWED');
 let id=0;
 return Object.freeze({
  metadata:()=>curlJSON(OFFICIAL_METADATA,{proxy}),
  async rpc(method,params){
   if(!['eth_chainId','eth_getBlockByNumber','eth_getCode','eth_call'].includes(method))throw Error('RPC_METHOD_NOT_ALLOWED');
   const block=v=>typeof v==='string'&&/^0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)$/.test(v);
   const address=v=>typeof v==='string'&&/^0x[0-9a-fA-F]{40}$/.test(v);
   let valid=Array.isArray(params);
   if(method==='eth_chainId')valid&&=params.length===0;
   if(method==='eth_getBlockByNumber')valid&&=params.length===2&&(block(params[0])||params[0]==='finalized')&&params[1]===false;
   if(method==='eth_getCode')valid&&=params.length===2&&address(params[0])&&block(params[1]);
   if(method==='eth_call')valid&&=params.length===2&&params[0]?.to===PIN.address&&Object.keys(params[0]).length===2&&block(params[1])&&typeof params[0].data==='string'&&(/^(0x313ce567|0x95d89b41)$/.test(params[0].data)||/^0x70a082310{24}[0-9a-fA-F]{40}$/.test(params[0].data));
   if(!valid)throw Error('RPC_PARAMS_NOT_ALLOWED');
   const requestId=++id;const r=await curlJSON(endpoint,{proxy,body:{jsonrpc:'2.0',id:requestId,method,params}});
   if(r.jsonrpc!=='2.0'||r.id!==requestId)throw Error('RPC_RESPONSE_ID_MISMATCH');
   if(r.error)throw Error('RPC_ERROR '+JSON.stringify(r.error));
   if(!Object.hasOwn(r,'result'))throw Error('RPC_RESULT_MISSING');return r.result;
  }
 });
}
