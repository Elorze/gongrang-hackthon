import http from 'node:http';
import {createHmac,randomBytes} from 'node:crypto';
import {openSync,closeSync,fstatSync,constants} from 'node:fs';
import {readFileSync} from 'node:fs';
import {isAbsolute} from 'node:path';
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const refuse=()=>{throw Error('Native Semi bridge refused');};

/** node:http deliberately preserves the canonical Host; Node fetch rewrites it. */
export function bridgeHttpTransport(url,options) {
 return new Promise((resolve,reject)=>{
  const req=http.request(url,{method:'POST',headers:{...options.headers,'content-length':Buffer.byteLength(options.body)},signal:options.signal,agent:false},res=>{
   res.resume();res.once('end',()=>resolve({status:res.statusCode,redirected:false}));res.once('error',()=>reject(Error('Bridge transport refused')));
  });
  req.once('error',()=>reject(Error('Bridge transport refused')));req.end(options.body);
 });
}
/** Server-only capability, called exclusively after the existing provider.complete. */
export function createNativeSemiAdapter({origin,backend,secret,transport=bridgeHttpTransport,now=Date.now}) {
 const front=new URL(origin),target=new URL(backend);
 if(front.protocol!=='https:'||front.origin!==origin||front.username||front.password||!hex(secret)
   ||target.protocol!=='http:'||target.hostname!=='127.0.0.1'||!target.port||target.username||target.password||target.pathname!=='/'||target.search||target.hash)refuse();
 const pending=new WeakMap();
 async function post(stage,body) {
  const path='/api/auth/semi/'+stage,wire=JSON.stringify(body),stamp=String(now()),requestId=randomBytes(32).toString('hex');
  const signature=createHmac('sha256',secret).update(['POST',path,origin,stamp,requestId,wire].join('\n')).digest('hex');
  let response;
  try{response=await transport(target.origin+path,{method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),headers:{host:front.host,'content-type':'application/json','x-semi-bridge-timestamp':stamp,'x-semi-bridge-request':requestId,'x-semi-bridge-signature':signature},body:wire});}catch{refuse();}
  if(response.status!==204||response.redirected)refuse();
 }
 return Object.freeze({
  async prepare(req,url) {
   if(req.headers.host!==front.host||url.origin!==origin||url.pathname!=='/login'||url.searchParams.size!==1||url.searchParams.getAll('bridge').length!==1||url.hash||req.headers['sec-fetch-site']==='cross-site')refuse();
   const state=url.searchParams.get('bridge'),parts=String(req.headers.cookie||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith('cm-semi='));
   const nonce=parts.length===1?parts[0].slice(8):'';
   if(!hex(state)||!hex(nonce))refuse();
   await post('bind',{state,nonce});
   const context=Object.freeze({});pending.set(context,{state,expires:now()+300000});return context;
  },
  async complete(context,identity) {
   const row=pending.get(context);pending.delete(context);
   if(!row||row.expires<=now()||identity?.issuer!=='https://api.semi.im'||typeof identity.sub!=='string'||!identity.sub||identity.sub.length>255||identity.sub.trim()!==identity.sub||/[\u0000-\u0020\u007f]/.test(identity.sub))refuse();
   await post('attest',{state:row.state,provider:'semi',issuer:'https://api.semi.im',sub:identity.sub});
  }
 });
}

export function configuredNativeSemiAdapter(env=process.env) {
 if(env.ENABLE_NATIVE_SEMI_BRIDGE!=='true')return null;
 const file=env.SEMI_BRIDGE_SECRET_FILE;
 if(!file||!isAbsolute(file))refuse();
 const fd=openSync(file,constants.O_RDONLY|constants.O_NOFOLLOW);
 try{
  const stat=fstatSync(fd);
  if(!stat.isFile()||stat.uid!==process.getuid()||(stat.mode&0o077)!==0||stat.size>128)refuse();
  return createNativeSemiAdapter({origin:env.PUBLIC_ORIGIN,backend:env.SEMI_BRIDGE_BACKEND,secret:readFileSync(fd,'utf8').trim()});
 }finally{closeSync(fd);}
}
