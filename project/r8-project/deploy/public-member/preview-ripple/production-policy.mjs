import {MARKET_POST} from '../nt/market.mjs';
import {isAbsolute} from 'node:path';
import {validateOrigin} from './staging-policy.mjs';

export function productionConfig(env=process.env) {
 if(env.ENABLE_NT_FUNDS!==undefined&&env.ENABLE_NT_FUNDS!=='false')throw Error('FUNDS_EXECUTION_DISABLED');
 const {origin,host}=validateOrigin(env.PUBLIC_ORIGIN);
 const writes=env.ENABLE_PUBLIC_WRITES==='true';
 const enabled=writes||env.ENABLE_PUBLIC_LOGIN==='true';
 if(!enabled)return {enabled:false,origin,host};
 if(!origin.startsWith('https://'))throw Error('Production requires HTTPS PUBLIC_ORIGIN');
 if(writes&&env.ALLOW_PUBLIC_PG_WRITER!=='true')throw Error('Explicit ALLOW_PUBLIC_PG_WRITER=true is required');
 if(typeof env.SEMI_CREDENTIALS_PATH!=='string'||!isAbsolute(env.SEMI_CREDENTIALS_PATH))throw Error('Absolute SEMI_CREDENTIALS_PATH is required');
 return {enabled:true,origin,host,credentialsPath:env.SEMI_CREDENTIALS_PATH,...(!writes?{writes:false}:{})};
}

// Only the bounded, session-aware room surface may mutate. Never proxy a generic backend API.
const posts=new Set(['/login','/login/public-3','/logout','/messages','/room-tasks/create','/room-tasks/claim','/room-tasks/complete']);
export function createProductionHandler({origin,enabled=false,writes=true,next}) {
 const {host}=validateOrigin(origin);
 if(!origin.startsWith('https://'))throw Error('Production requires HTTPS');
 return (q,r)=>{
  const reject=status=>{r.writeHead(status,{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});r.end();};
  if(q.headers.host!==host)return reject(403);
  if(!q.url?.startsWith('/')||q.url.startsWith('//')||q.url.includes('\\'))return reject(400);
  let u,path;try{u=new URL(q.url,origin);path=decodeURIComponent(u.pathname);}catch{return reject(400);}
  // Reject aliases/normalization rather than let one layer parse a different route.
  if(u.origin!==origin||path!==u.pathname||q.url.split('?')[0]!==path||path.includes('\\'))return reject(400);
  if(enabled!==true&&(!['GET','HEAD'].includes(q.method)||path==='/callback'))return reject(503);
  if(!['GET','HEAD','POST'].includes(q.method))return reject(405);
  if(q.method==='POST'){
   if(q.headers.origin!==origin)return reject(403);
   if(!posts.has(path)&&!MARKET_POST.test(path))return reject(404);
   if(!writes&&!['/login','/login/public-3','/logout'].includes(path))return reject(503);
   if(u.search)return reject(400);
  }
  if(q.method==='HEAD'){
   q.originalMethod='HEAD';
   if(path==='/callback')return reject(405);
   q.method='GET';
  }
  return next(q,r);
 };
}
