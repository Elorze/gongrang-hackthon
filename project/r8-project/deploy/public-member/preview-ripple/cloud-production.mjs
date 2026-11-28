import http from 'node:http';
import {configuredNativeSemiAdapter} from '../native-semi-adapter.mjs';
import {open,mkdir} from 'node:fs/promises';
import {constants} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {productionConfig,createProductionHandler} from './production-policy.mjs';
import {createCaseMedia} from '../case-media.mjs';
import {media} from '../service-data.mjs';
import {createProvider} from '../../../semi-login/provider.mjs';
import {parseRegistration} from '../../../semi-login/auth.mjs';

async function credentialsAt(path) {
 // Do not follow links, print credentials or accept a shared/group-readable file.
 const f=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW);
 try {
  const s=await f.stat();
  if(!s.isFile()||(s.mode&0o077)!==0||(process.getuid&&s.uid!==process.getuid())||s.size>16384)throw Error('Credentials must be a private owner-only regular file');
  return parseRegistration(await f.readFile('utf8'));
 }finally{await f.close();}
}

export async function createProductionRuntime({env=process.env,tenant,file,transport}={}) {
 const config=productionConfig(env);
 const nativeAdapter=configuredNativeSemiAdapter(env);
 if(nativeAdapter&&!config.enabled)throw Error('Native bridge requires existing approved Semi login');
 // Validate all auth configuration before creating a tenant, opening a DB, or setting writer flags.
 const credentials=config.enabled?await credentialsAt(config.credentialsPath):null;
 const provider=config.enabled?await createProvider(credentials,{redirectUri:config.origin+'/callback',privateBeta:true,publicMember:true,...transport?{transport}:{}}):null;
 if(process.env.PUBLIC_ORIGIN&&process.env.PUBLIC_ORIGIN!==config.origin)throw Error('PUBLIC_ORIGIN disagrees with runtime origin');
 const writes=config.enabled&&config.writes!==false;
 Object.assign(process.env,{PUBLIC_ORIGIN:config.origin,ENABLE_PUBLIC_WRITES:writes?'true':'false',ALLOW_PUBLIC_PG_WRITER:writes?'true':'false'});
 const owned=!tenant;
 if(!tenant)tenant=await (await import('../tenant/store.mjs')).openTenant();
 try {
  if(!file){const directory=join(homedir(),'.gongrang-open-room');await mkdir(directory,{recursive:true,mode:0o700});file=join(directory,'public.sqlite');}
  if(!config.enabled)return {...await (await import('./cloud-staging.mjs')).createStagingRuntime({origin:config.origin,tenant,file}),tenant,enabled:false};
  const {scenes,routes,custom,originalAsset}=await import('./cloud-ui.mjs');
  const {discussion,memberDirectory}=await import('./direct-discussion.mjs');
  const productionScenes=new Map(scenes);
  Object.assign(productionScenes,{roomPage:scenes.roomPage,directRoom:scenes.directRoom,guestReader:scenes.guestReader,memberDirectory:html=>discussion(memberDirectory(writes?html:html.replaceAll('已登录 · 可发布公开留言','已登录 · 当前只读，留言与普通任务尚未开放')))});
  const {room}=await import('../original-room.mjs');
  const market=env.ENABLE_NT_PREPARATION==='true'?await (await import('../nt/market.mjs')).createMarket({directory:join(homedir(),'.gongrang-market'),origin:config.origin}):null;
  const inner=room(provider,file,()=>{},provider,tenant,productionScenes,config.host,market,nativeAdapter);
  if(market)inner.on('close',()=>market.close());
  const caseMedia=await createCaseMedia(media);
  const auth=new Set([...(nativeAdapter?['GET /login']:[]),'POST /login','POST /login/public-3','GET /callback','POST /logout','POST /messages','POST /room-tasks/create','POST /room-tasks/claim','POST /room-tasks/complete']);
  const server=http.createServer({requestTimeout:15000,headersTimeout:10000},createProductionHandler({origin:config.origin,enabled:config.enabled,writes,next:(q,r)=>{
   if(caseMedia(q,r))return;
   const path=q.url.split('?')[0];
   if((market&&(path==='/nt'||path.startsWith('/nt/')))||routes.has(q.method+' '+path)||auth.has(q.method+' '+path)){inner.emit('request',q,r);return;}
   const a=custom.get(path)||originalAsset(path);
   if(!a){r.writeHead(404,{'Cache-Control':'no-store'});r.end();return;}
   const zip=a.compressed&&/\bgzip\b/.test(q.headers['accept-encoding']||'');
   r.writeHead(200,{'Cache-Control':'no-store','Referrer-Policy':'strict-origin','X-Content-Type-Options':'nosniff',...a.headers,...(zip?{'Content-Encoding':'gzip','Vary':'Accept-Encoding'}:{})});r.end(zip?a.compressed:a.body);
  }}));
  return {server,room:inner,tenant,enabled:true,writes};
 }catch(e){if(owned)await tenant.close();throw e;}
}

if(import.meta.main){
 process.umask(0o077);
 const runtime=await createProductionRuntime();
 if(process.argv.includes('--check')){console.log(runtime.enabled?'Auth configuration and tenant checked; public writes '+(runtime.writes?'enabled':'disabled')+'; no provider login attempted':'Read-only mode; login and writes disabled');runtime.room.close();await runtime.tenant.close();}
 else {
  runtime.server.listen(14329,'127.0.0.1',()=>console.log('Cloud room listening on 127.0.0.1:14329; login '+(runtime.enabled?'enabled':'disabled')+'; writes '+(runtime.writes?'explicitly enabled':'disabled')));
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>runtime.server.close(async()=>{runtime.room.close();await runtime.tenant.close();}));
 }
}
