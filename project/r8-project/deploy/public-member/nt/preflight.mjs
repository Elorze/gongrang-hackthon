import { createHash } from 'node:crypto';
export const PIN=Object.freeze({requestedIdentifier:'nt',symbol:'NT',tokenClassId:1,chainId:10,decimals:18,address:'0x7563cb33148cD2b929ed85e69F697be13b515Bd0'});
export const GENESIS=Object.freeze({number:'0x645c277',hash:'0xdbf6a80fef073de06add9b0d14026d6e5a86c85f6d102c36d3d8e9cf89c2afd3'});
const addressRE=/^0x[0-9a-fA-F]{40}$/;
const hashRE=/^0x[0-9a-fA-F]{64}$/;
function requireValue(ok,message){if(!ok)throw Error(message);}
function quantity(v){requireValue(typeof v==='string'&&/^0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)$/.test(v),'INVALID_RPC_QUANTITY');return BigInt(v);}
function codeSummary(v){requireValue(typeof v==='string'&&/^0x(?:[0-9a-fA-F]{2})*$/.test(v),'INVALID_CODE');return {bytes:(v.length-2)/2,sha256:createHash('sha256').update(Buffer.from(v.slice(2),'hex')).digest('hex'),classification:v==='0x'?'no-runtime-observed-not-control-proof':'contract-runtime-observed-AA-or-Safe-not-yet-classified'};}
function uintWord(v){requireValue(typeof v==='string'&&/^0x[0-9a-fA-F]{64}$/.test(v),'INVALID_ABI_UINT');return BigInt(v);}
function symbol(v){requireValue(typeof v==='string'&&/^0x[0-9a-fA-F]+$/.test(v)&&v.length===194,'INVALID_ABI_SYMBOL');requireValue(BigInt('0x'+v.slice(2,66))===32n&&BigInt('0x'+v.slice(66,130))===2n,'INVALID_ABI_SYMBOL');requireValue(v.slice(130).toLowerCase()==='4e54'+'0'.repeat(60),'SYMBOL_MISMATCH');return 'NT';}
export async function preflight({identifier,wallet,transport}){
 const result={requestedIdentifier:identifier,wallet:addressRE.test(wallet??'')?wallet.slice(0,6)+'…'+wallet.slice(-4):null,asset:{...PIN},ready:false,readOnlyVerified:false,balanceUnits:null,checks:[],reasons:['FUNDS_EXECUTION_DISABLED','AMOUNTS_COUNTERPARTIES_FEES_NOT_AUTHORIZED','CUSTODY_AND_TOKEN_BEHAVIOR_NOT_REVIEWED']};
 const check=async(name,fn)=>{try{const value=await fn();result.checks.push({name,ok:true,value});return value;}catch(e){result.checks.push({name,ok:false,error:String(e.message).replace(/0x[0-9a-fA-F]{40}(?![0-9a-fA-F])/g,a=>a.slice(0,6)+'…'+a.slice(-4))});result.reasons.push(name+'_FAILED');return undefined;}};
 const input=await check('literalInput',()=>{requireValue(identifier==='nt','IDENTIFIER_MUST_BE_LITERAL_nt');requireValue(typeof wallet==='string'&&addressRE.test(wallet),'FULL_WALLET_ADDRESS_REQUIRED');return true;});
 if(!input)return result;
 const meta=await check('officialMetadata',async()=>{const m=await transport.metadata();requireValue(m.result==='ok'&&Array.isArray(m.token_classes),'INVALID_OFFICIAL_RESPONSE');const entries=m.token_classes.filter(x=>x.id===1);requireValue(entries.length===1,'TOKEN_CLASS_NOT_UNIQUE');const t=entries[0];requireValue(addressRE.test(t.address),'INVALID_OFFICIAL_ADDRESS');requireValue(t.token_type==='ERC20'&&t.chain==='optimism'&&t.chain_id===10&&t.decimals===18&&t.symbol==='NT'&&t.name==='NT'&&t.address===PIN.address,'OFFICIAL_METADATA_DRIFT');return t;});
 const chain=await check('chainId',async()=>{const id=await transport.rpc('eth_chainId',[]);requireValue(quantity(id)===10n,'CHAIN_ID_MISMATCH');return id;});
 const genesis=await check('bedrockGenesis',async()=>{const b=await transport.rpc('eth_getBlockByNumber',[GENESIS.number,false]);requireValue(b?.number===GENESIS.number&&b.hash===GENESIS.hash,'GENESIS_MISMATCH');return {number:b.number,hash:b.hash};});
 await check('legacyBlockZero',async()=>{const b=await transport.rpc('eth_getBlockByNumber',['0x0',false]);requireValue(b?.number==='0x0'&&hashRE.test(b.hash),'INVALID_LEGACY_BLOCK_ZERO');return {number:b.number,hash:b.hash,note:'observed legacy block zero; identity pinned by official Bedrock genesis'};});
 const head=await check('finalizedBlock',async()=>{const b=await transport.rpc('eth_getBlockByNumber',['finalized',false]);requireValue(b&&quantity(b.number)>=BigInt(GENESIS.number)&&hashRE.test(b.hash),'INVALID_FINALIZED_BLOCK');return {number:b.number,hash:b.hash,timestamp:b.timestamp};});
 if(!meta||!chain||!genesis||!head){result.reasons.push('DEPENDENT_ASSET_AND_BALANCE_READS_SKIPPED');return result;}
 const call=data=>transport.rpc('eth_call',[{to:PIN.address,data},head.number]);
 const code=await check('tokenCode',async()=>{const c=codeSummary(await transport.rpc('eth_getCode',[PIN.address,head.number]));requireValue(c.bytes>0,'TOKEN_CODE_EMPTY');return c;});
 await check('decimals',async()=>{const d=uintWord(await call('0x313ce567'));requireValue(d===18n,'DECIMALS_MISMATCH');return d.toString();});
 await check('symbol',async()=>symbol(await call('0x95d89b41')));
 await check('walletCode',async()=>codeSummary(await transport.rpc('eth_getCode',[wallet,head.number])));
 const balance=await check('balanceOf',async()=>{requireValue(code,'TOKEN_CODE_NOT_VERIFIED');return uintWord(await call('0x70a08231'+wallet.slice(2).padStart(64,'0'))).toString();});
 const stable=await check('blockConsistency',async()=>{const b=await transport.rpc('eth_getBlockByNumber',[head.number,false]);requireValue(b?.hash===head.hash,'BLOCK_CHANGED_OR_REORG');return {number:b.number,hash:b.hash};});
 result.readOnlyVerified=result.checks.every(c=>c.ok);
 if(result.readOnlyVerified&&stable)result.balanceUnits=balance;
 return result;
}
