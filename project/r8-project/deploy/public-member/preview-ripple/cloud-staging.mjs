import http from 'node:http';
import {mkdir} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {validateOrigin,createReadOnlyHandler} from './staging-policy.mjs';

// The notice belongs to the reader, not the forest or its artwork.
export function migrationNotice(html) {
  const notice='<p role="status" data-staging-readonly style="margin:8px 12px;padding:7px 10px;border:1px solid #a8b7a7;border-radius:8px;background:#fffef5;color:#345a4c;font:13px/1.5 system-ui">只读迁移预览 · HTTPS 与登录待配置；登录、发布和 Agent 调用均不可用。</p>';
  html=html.replace(/<details id="semi-login">[\s\S]*?<\/details>/g,'').replace(/<form id="semi-login"[^>]*>[\s\S]*?<\/form>/g,'');
  if(html.includes('<header class="room-head">')) return html.replace('<header class="room-head">',notice+'<header class="room-head">');
  if(html.includes('<body>')) return html.replace('<body>','<body>'+notice);
  return notice+html;
}

export async function createStagingRuntime({origin,tenant,file}) {
  const configured=validateOrigin(origin);
  const {stableOrigin}=await import('../public-topic.mjs');
  if(origin===stableOrigin) throw Error('Staging must not use the canonical production origin');
  if(process.env.PUBLIC_ORIGIN && process.env.PUBLIC_ORIGIN!==origin) throw Error('PUBLIC_ORIGIN disagrees with runtime origin');
  process.env.PUBLIC_ORIGIN=origin;
  const {scenes,routes,custom,originalAsset}=await import('./cloud-ui.mjs');
  const {room}=await import('../original-room.mjs');
  const stagedScenes=new Map(scenes);
  Object.assign(stagedScenes,{roomPage:scenes.roomPage,directRoom:migrationNotice(scenes.directRoom),guestReader:html=>migrationNotice(scenes.guestReader(html)),memberDirectory:scenes.memberDirectory});
  const disabled=Object.freeze({authorizationUrl(){throw Error('Staging login disabled');},complete(){throw Error('Staging callback disabled');}});
  const inner=room(null,file,()=>{},disabled,tenant,stagedScenes,configured.host);
  const server=http.createServer({requestTimeout:15000,headersTimeout:10000},createReadOnlyHandler({origin,next:async(q,r)=>{
    try {
      const path=q.url.split('?')[0];
      if(routes.has(q.method+' '+path)) {inner.emit('request',q,r);return;}
      const a=custom.get(path)||originalAsset(path);
      if(!a){r.writeHead(404,{'Cache-Control':'no-store'});r.end();return;}
      const zip=a.compressed&&/\bgzip\b/.test(q.headers['accept-encoding']||'');
      r.writeHead(200,{'Cache-Control':'no-store','Referrer-Policy':'strict-origin','X-Content-Type-Options':'nosniff',...a.headers,...(zip?{'Content-Encoding':'gzip','Vary':'Accept-Encoding'}:{})});r.end(zip?a.compressed:a.body);
    }catch{if(!r.headersSent)r.writeHead(503,{'Cache-Control':'no-store'});r.end('只读迁移预览：暂不可用。');}
  }}));
  return {server,room:inner};
}

if(import.meta.main) {
  const {origin}=validateOrigin(process.env.PUBLIC_ORIGIN);
  process.umask(0o077);
  const directory=join(homedir(),'.gongrang-open-room');
  await mkdir(directory,{recursive:true,mode:0o700});
  // This entry is unconditionally read-only, even under an inherited production environment.
  Object.assign(process.env,{ENABLE_PUBLIC_WRITES:'false',ALLOW_PUBLIC_PG_WRITER:'false'});
  const {openTenant}=await import('../tenant/store.mjs');
  const tenant=await openTenant();
  const runtime=await createStagingRuntime({origin,tenant,file:join(directory,'public.sqlite')});
  if(process.argv.includes('--check')) {console.log('Current UI assets and public tenant verified; read-only staging only');runtime.room.close();await tenant.close();}
  else {
    runtime.server.listen(14329,'127.0.0.1',()=>console.log('Read-only staging listening on 127.0.0.1:14329 for '+origin));
    for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>{runtime.server.close(async()=>{runtime.room.close();await tenant.close();});});
  }
}
