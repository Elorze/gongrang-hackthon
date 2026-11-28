import {createHash} from 'node:crypto';
import {ISSUER,REDIRECT,equalSecret} from './auth.mjs';

// Explicit OAuth identity adapter, NOT an OIDC fallback or ID Token validator.
export async function createProvider({clientId,clientSecret},{transport=fetch,privateBeta=false,publicMember=false,temporaryRoom=false,redirectUri}={}) {
 const redirect=redirectUri??(publicMember&&temporaryRoom==='currentGuest'?'https://vessels-gazette-nerve-brush.trycloudflare.com/callback':publicMember&&temporaryRoom?'https://experiencing-aids-nuclear-jennifer.trycloudflare.com/callback':publicMember?'https://cicimacbook-pro.tail6a4257.ts.net/callback':privateBeta?'https://cicimacbook-pro.tail6a4257.ts.net:9443/callback':REDIRECT);
 if(redirectUri!==undefined) {
  let u;try {u=new URL(redirectUri);}catch {throw Error('Invalid redirect URI');}
  if(typeof redirectUri!=='string'||u.protocol!=='https:'||u.username||u.password||u.origin+'/callback'!==redirectUri) throw Error('Invalid redirect URI');
 }
 if(process.env.NODE_TLS_REJECT_UNAUTHORIZED==='0') throw new Error('TLS required');
 const tokenEndpoint=ISSUER+'/oauth/token', userEndpoint=ISSUER+'/oauth/userinfo';
 async function json(endpoint,options) {
  if(![tokenEndpoint,userEndpoint].includes(endpoint)||!endpoint.startsWith('https://')) throw new Error('Endpoint rejected');
  const r=await transport(endpoint,{...options,redirect:'error',signal:AbortSignal.timeout(15000)});
  if(r.status!==200||r.redirected||(r.url&&r.url!==endpoint)||!/^application\/json(?:\s*;|$)/i.test(r.headers.get('content-type')??'')) throw new Error('Response rejected');
  const reader=r.body.getReader();let size=0, chunks=[];
  try {while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>65536)throw new Error('Response too large');chunks.push(value);}}finally{await reader.cancel();}
  const b=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if(!b||typeof b!=='object'||Array.isArray(b)||'error' in b||b.result==='error'||b.success===false)throw new Error('Provider error');
  return b;
 }
 return {
  async authorizationUrl(tx) {return new URL('https://www.semi.im/oauth/authorize?'+new URLSearchParams({client_id:clientId,redirect_uri:redirect,response_type:'code',scope:'openid profile',state:tx.state,...privateBeta||redirectUri!==undefined?{nonce:tx.nonce}:{},code_challenge:createHash('sha256').update(tx.verifier).digest('base64url'),code_challenge_method:'S256'}));},
  async complete(url,tx) {
   const q=url.searchParams;
   if(url.origin+url.pathname!==redirect||q.has('error')||q.getAll('code').length!==1||!q.get('code')||q.getAll('state').length!==1||!equalSecret(tx.state,q.get('state'))||!/^[-._~A-Za-z0-9]{43,128}$/.test(tx.verifier))throw new Error('Callback rejected');
   const token=await json(tokenEndpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Accept:'application/json'},body:new URLSearchParams({grant_type:'authorization_code',code:q.get('code'),client_id:clientId,client_secret:clientSecret,redirect_uri:redirect,code_verifier:tx.verifier}).toString()});
   if(typeof token.access_token!=='string'||!/^[-A-Za-z0-9._~+/]+=*$/.test(token.access_token)||token.access_token.length>8192||typeof token.token_type!=='string'||token.token_type.toLowerCase()!=='bearer'||(token.expires_in!==undefined&&(!Number.isFinite(token.expires_in)||token.expires_in<=0))||(token.scope!==undefined&&(typeof token.scope!=='string'||token.scope.split(' ').some(x=>!['openid','profile'].includes(x)))))throw new Error('Token rejected');
   const user=await json(userEndpoint,{method:'GET',headers:{Authorization:'Bearer '+token.access_token,Accept:'application/json'}});
   if(typeof user.sub!=='string'||!user.sub||user.sub.length>255||user.sub.trim()!==user.sub||/[\u0000-\u0020\u007f]/.test(user.sub)||(user.iss!==undefined&&user.iss!==ISSUER))throw new Error('Subject rejected');
   return {issuer:ISSUER,sub:user.sub,...typeof user.handle==='string'&&user.handle.length<=100?{handle:user.handle}:{}};
  }
 };
}
