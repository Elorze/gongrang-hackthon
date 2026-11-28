import {originalAsset} from './original-assets.mjs';
import {topic,topicPage,stableOrigin} from './public-topic.mjs';
import http from 'node:http';
import {journeyAsset} from './journey-assets.mjs';
import {renderWorkspace,workspaceScriptSource,workspaceMarkup,workspaceCSS} from './workspace-service.mjs';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,createHash} from 'node:crypto';
import {openSync,closeSync,fstatSync,lstatSync,constants} from 'node:fs';
import {dirname,isAbsolute} from 'node:path';
import {mkdir,readFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {createProvider} from '../../semi-login/provider.mjs';
import {parseRegistration} from '../../semi-login/auth.mjs';

import {gzipSync} from 'node:zlib';
const roomAssets=new Map([['/public-transcript.js',[await readFile(new URL('./tenant/transcript.js',import.meta.url)),'text/javascript']],['/public-room.css',[workspaceCSS,'text/css']]].map(([path,[body,type]])=>[path,{body,type,gz:gzipSync(body)}]));
const canonical=stableOrigin;
const token=()=>randomBytes(32).toString('base64url');
const cookie=(key,value,age)=>`__Host-open_${key}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${age}`;


function recovery(message){return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>共壤 · 登录帮助</title><main><p>共壤 / 公共空间</p><h1>暂时无法继续</h1><p>${message}</p><a href="/v2/public">返回公开讨论室</a></main></html>`;}
export function room(canonicalProvider,file,report=()=>{},temporaryProvider=null,tenant=null,journeyScenes=null,previewHost='experiencing-aids-nuclear-jennifer.trycloudflare.com',market=null,nativeAdapter=null){
 // A durable auth store must never be created in a shared directory or through a link.
 if(file!==':memory:'){
  if(!isAbsolute(file))throw Error('Identity path must be absolute and private');
  const parent=lstatSync(dirname(file));
  if(!parent.isDirectory()||parent.isSymbolicLink()||(parent.mode&0o077)!==0||parent.uid!==process.getuid())throw Error('Identity directory must be private owner-only');
  const fd=openSync(file,constants.O_RDWR|constants.O_CREAT|constants.O_NOFOLLOW,0o600);
  try{const s=fstatSync(fd);if(!s.isFile()||(s.mode&0o077)!==0||s.uid!==process.getuid())throw Error('Identity store must be private owner-only');}finally{closeSync(fd);}
 }
 const db=new DatabaseSync(file);db.exec(`CREATE TABLE IF NOT EXISTS public_members(id INTEGER PRIMARY KEY,sub TEXT UNIQUE NOT NULL);CREATE TABLE IF NOT EXISTS public_posts(id INTEGER PRIMARY KEY,member INTEGER NOT NULL REFERENCES public_members(id),body TEXT NOT NULL,created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);`);
 db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS public_sessions(sid_hash TEXT PRIMARY KEY CHECK(length(sid_hash)=64),member INTEGER NOT NULL REFERENCES public_members(id),origin TEXT NOT NULL,expires_at INTEGER NOT NULL); CREATE INDEX IF NOT EXISTS public_sessions_expiry ON public_sessions(expires_at);`);
 const hashSid=sid=>typeof sid==='string'&&/^[A-Za-z0-9_-]{43}$/.test(sid)?createHash('sha256').update(sid).digest('hex'):null;
 const sessions={
  get(sid){const hash=hashSid(sid);return hash?db.prepare('SELECT member AS id,origin,expires_at AS until FROM public_sessions WHERE sid_hash=? AND expires_at>?').get(hash,Date.now()):undefined;},
  delete(sid){const hash=hashSid(sid);if(hash)db.prepare('DELETE FROM public_sessions WHERE sid_hash=?').run(hash);},
  rotate(old,next,value){db.exec('BEGIN IMMEDIATE');try{this.delete(old);db.prepare('INSERT INTO public_sessions(sid_hash,member,origin,expires_at) VALUES (?,?,?,?)').run(hashSid(next),value.id,value.origin,value.until);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}},
  get size(){return db.prepare('SELECT count(*) n FROM public_sessions').get().n;}
 };
 const txs=new Map();let starts=[];
 const server=http.createServer({requestTimeout:15000,headersTimeout:10000},async(req,res)=>{
  const finish=(status,body='',extra={})=>{res.writeHead(status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'strict-origin','X-Content-Type-Options':'nosniff','Content-Security-Policy':`default-src 'none'; script-src 'self' ${workspaceScriptSource}; style-src 'unsafe-inline'; img-src 'self'; form-action 'self' https://www.semi.im https://semi.im; frame-ancestors 'none'; base-uri 'none'`,...extra});res.end(body);};
  try{
   const now=Date.now();for(const [k,v] of txs)if(v.until<=now)txs.delete(k);db.prepare('DELETE FROM public_sessions WHERE expires_at<=?').run(now);
   const explicitOrigin=process.env.PUBLIC_ORIGIN;
   let origin=null;
   if(explicitOrigin!==undefined){
    let configured;try{configured=new URL(explicitOrigin);}catch{return finish(403);}
    if(!['http:','https:'].includes(configured.protocol)||configured.username||configured.password||configured.origin!==explicitOrigin||req.headers.host!==configured.host)return finish(403);
    origin=explicitOrigin;
   }else origin=req.headers.host==='cicimacbook-pro.tail6a4257.ts.net'?canonical:req.headers.host===previewHost&&temporaryProvider?'https://'+previewHost:null;
   if(!origin)return finish(403);
   const provider=origin===canonical?canonicalProvider:temporaryProvider;
   const cookies=new Map((req.headers.cookie||'').split(/;\s*/).map(v=>v.split('=')));const sid=cookies.get('__Host-open_sid'),session=sessions.get(sid)?.origin===origin?sessions.get(sid):null;
   const url=new URL(req.url,origin);if(url.origin!==origin)return finish(400);
   const route=req.method+' '+url.pathname;
   if(market&&(url.pathname==='/nt'||url.pathname.startsWith('/nt/')))return await market.handle(req,res,async()=>{
    if(!session||!tenant)return null;
    const member=db.prepare('SELECT sub FROM public_members WHERE id=?').get(session.id);
    if(!member||(await tenant.people()).every(p=>p.agent||String(p.member)!==String(session.id)))return null;
    return {issuer:'https://api.semi.im',sub:member.sub,memberId:String(session.id)};
   });
   const tracked=['POST /login','GET /callback','POST /messages','POST /logout'].includes(route);
   const outcome=(stage,status,body='',extra={})=>{if(tracked)report(`${route} ${status} app.${stage}`);return finish(status,body,extra);};
   const rows=()=>tenant?tenant.rows():db.prepare('SELECT member,created,body FROM public_posts ORDER BY id DESC LIMIT 100').all();
   const positive=v=>/^[1-9][0-9]{0,9}$/.test(v)&&Number(v)<=2147483647;
   const view=async()=>{if(!tenant)return undefined;const q=url.searchParams.get('q')||'',older=url.searchParams.get('older'),post=url.searchParams.get('post');if(q.length>120||(older!==null&&!positive(older))||(post!==null&&!positive(post)))throw Error('invalid query');const [tasks,hits]=await Promise.all([tenant.board(),post?tenant.source(post):tenant.search(q,older)]);return {tasks,hits,q,post,actor:session?.id};};
   const alias=false; // Both explicit origins support same-origin forms.
   const gz=/\bgzip\b/.test(req.headers['accept-encoding']||'');
   if(route==='GET /workspace-features.json')return finish(200,await readFile(new URL('./tenant/public-features.json',import.meta.url)),{'Content-Type':'application/json'});
   if(route==='GET /workspace-release.json')return finish(200,JSON.stringify({release:'commonly-public-pg-2-agent-1',scope:'single-public-pod',fullWorkspace:false}),{'Content-Type':'application/json'});
   if(route==='GET /public-verification.json')return finish(200,await readFile(new URL('./single-document/public-verification.json',import.meta.url)),{'Content-Type':'application/json; charset=utf-8'});
   if(route==='GET /journey-mycelium-frost.webp')return finish(200,await readFile(new URL('../../commonly/frontend/src/v2/assets/journey-mycelium-frost.webp',import.meta.url)),{'Content-Type':'image/webp'});
   const resource=roomAssets.get(url.pathname);if(resource&&req.method==='GET')return finish(200,gz?resource.gz:resource.body,{'Content-Type':resource.type+'; charset=utf-8',Vary:'Accept-Encoding',...(gz?{'Content-Encoding':'gzip'}:{})});
   if((req.method==='GET'||req.method==='HEAD')&&url.pathname==='/journey/tangled-threads'){
    let html;try{html=await readFile(new URL('./tangled-preview/preview.html',import.meta.url),'utf8')}catch(e){if(e.code==='ENOENT')return finish(404);throw e;}
    const {createHash}=await import('node:crypto');const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];const hash=createHash('sha256').update(script).digest('base64');return finish(200,gz?gzipSync(html):html,{'Content-Security-Policy':`default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`,Vary:'Accept-Encoding',...(gz?{'Content-Encoding':'gzip'}:{})});
   }
   const exact=journeyScenes&&origin!==canonical&&tenant;
   const withReturn=html=>{
    let adapted=!session&&exact&&journeyScenes.guestReader?journeyScenes.guestReader(html):session&&exact&&journeyScenes.memberDirectory?journeyScenes.memberDirectory(html):html;
    if(market)adapted=adapted.replace('<header class="room-head">','<header class="room-head"><a class="nt-preparation-entry" href="/nt">nt 服务准备 · 购买 / 质押招标（草稿）</a>');
    return adapted.includes('class="reader-return"')?adapted:adapted.replace('<header class="room-head">','<header class="room-head"><a class="reader-return" href="/journey/sage-honey.html">← 返回菌丝网络</a>');
   };
   const exactScene=exact&&req.method==='GET'&&journeyScenes.get(url.pathname);
   if(exactScene?.lazy)return finish(200,gz?gzipSync(exactScene.body):exactScene.body,{...exactScene.headers,Vary:"Accept-Encoding",...(gz?{"Content-Encoding":"gzip"}:{})});
   if(exactScene){const [messages,people,slice]=await Promise.all([rows(),tenant.people(),view()]);const markup=withReturn(workspaceMarkup(messages,!!session,false,people,slice));
    const html=exactScene.body.toString().replace(/(<template id="room-template">)[\s\S]*?<\/template>/,(_,start)=>start+markup+'</template>');
    return finish(200,gz?gzipSync(html):html,{...exactScene.headers,Vary:'Accept-Encoding',...(gz?{'Content-Encoding':'gzip'}:{})});}
   const scene=(req.method==='GET'||req.method==='HEAD')&&originalAsset(url.pathname);if(scene&&['/','/journey/','/journey/index.html'].includes(url.pathname)){
    const [current,people,slice]=await Promise.all([rows(),tenant?.people(),view()]);const html=scene.body.toString().replace('<!--PUBLIC_WORKSPACE-->',()=>workspaceMarkup(current,!!session,alias,people,slice));
    const headers={...scene.headers};if(!alias)headers['Content-Security-Policy']=headers['Content-Security-Policy'].replace("form-action 'none'","form-action 'self' https://www.semi.im https://semi.im");
    return finish(200,gz?gzipSync(html):html,{...headers,Vary:'Accept-Encoding',...(gz?{'Content-Encoding':'gzip'}:{})});
   }if(scene){const gzip=scene.compressed&&/(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers['accept-encoding']||'');return finish(200,gzip?scene.compressed:scene.body,{...scene.headers,Vary:'Accept-Encoding',...(gzip?{'Content-Encoding':'gzip'}:{})});}
   const asset=route==='GET /woodland.webp'&&journeyAsset('/woodland.webp');if(asset)return finish(200,asset.body,{'Content-Type':asset.type,'Content-Security-Policy':`default-src 'none'; script-src 'self'${url.pathname==='/'?" 'sha256-8hU3vAmB7JM9u9RDP8KRrQyt+57LmjFIIj+DUYTkF5Q='":""}; img-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`});
   if(exact&&journeyScenes.roomPage&&route==='GET /v2/public'){
    if(req.headers.accept==='application/vnd.gongrang.room+html'){
     const markup=await journeyScenes.roomPage(url,tenant,withReturn,{signed:!!session,actor:session?.id});return markup===null?finish(400):finish(200,markup);
    }
    return finish(200,journeyScenes.directRoom,{'Content-Security-Policy':journeyScenes.get('/').headers['Content-Security-Policy']});
   }
   if(route==='GET /v2/public'){const html=renderWorkspace(await rows(),!!session,alias,await tenant?.people(),await view());return finish(200,exact?withReturn(html):html);}
   if(req.method==='POST'&&req.headers.origin!==origin)return outcome('origin-rejected',403,recovery('未能确认提交来源。请返回讨论室后重试。'));
   const selected=tenant&&(route==='GET '+topic.path||route==='GET '+topic.ready||route==='POST '+topic.login);
   if(selected){
    if(url.search)return finish(400);
    const [row]=await tenant.source(topic.id);if(Number(row?.id)!==topic.id)return finish(404);
    if(url.pathname===topic.ready)return finish(200,'public-3',{'Content-Type':'text/plain','Access-Control-Allow-Origin':origin});
    if(req.method==='GET')return finish(200,topicPage(row,!!session));
   }
   const nativeStart=nativeAdapter&&route==='GET /login';
   if(nativeStart&&(url.searchParams.size!==1||url.searchParams.getAll('bridge').length!==1))return finish(400);
   if(route==='POST /login'||selected||nativeStart){
    starts=starts.filter(t=>t>now-60000);if(starts.length>=12||txs.size>=16||sessions.size>=2048)return finish(429,'请稍后再试。');starts.push(now);
    const nativeBridge=nativeStart?await nativeAdapter.prepare(req,url):null;
    const key=token(),tx={origin,topic:selected?topic.id:null,state:token(),nonce:token(),verifier:token(),until:now+300000,nativeBridge};txs.set(key,tx);
    return outcome('provider-redirect',303,'',{'Set-Cookie':cookie('tx',key,300),Location:String(await provider.authorizationUrl(tx))});
   }
   if(route==='GET /callback'){
    const key=cookies.get('__Host-open_tx'),tx=txs.get(key);if(!tx||tx.origin!==origin)return outcome('transaction-expired',401,recovery('登录请求已过期。请返回讨论室重新登录。'));txs.delete(key);
    let sub;try{const identity=await provider.complete(url,tx);if(tx.nativeBridge)await nativeAdapter.complete(tx.nativeBridge,identity);({sub}=identity);}catch{return outcome('callback-rejected',400,recovery('Semi 登录未完成。请返回讨论室后重试。'),{'Set-Cookie':cookie('tx','',0)});}db.prepare('INSERT OR IGNORE INTO public_members(sub) VALUES (?)').run(sub);
    const {id}=db.prepare('SELECT id FROM public_members WHERE sub=?').get(sub),next=token();sessions.rotate(sid,next,{id,origin,until:Date.now()+3600000});
    return outcome('session-created',303,'',{Location:tx.nativeBridge?'/v2/semi/complete':tx.topic===topic.id?topic.path:'/v2/public','Set-Cookie':[cookie('tx','',0),cookie('sid',next,3600)]});
   }
   if(route==='POST /logout'){sessions.delete(sid);return finish(303,'',{Location:'/v2/public','Set-Cookie':cookie('sid','',0)});}
   if(tenant&&['POST /room-tasks/create','POST /room-tasks/claim','POST /room-tasks/complete'].includes(route)){
    if(!session)return finish(401);if(req.headers['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded')return finish(415);
    let size=0,chunks=[];for await(const c of req){size+=c.length;if(size>24576)return finish(413);chunks.push(c);}const f=new URLSearchParams(Buffer.concat(chunks).toString()),op=url.pathname.split('/').pop(),target=f.get('target'),value=f.get('value')?.trim()??null;
    if(!positive(target)||[...f.keys()].sort().join(',')!==(op==='claim'?'target':'target,value')||(op!=='claim'&&(!value||value.length>(op==='create'?240:2000)||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value))))return finish(400);
    try{await tenant.task(session.id,op,target,value);}catch(e){return finish(({P0409:409,P0002:404,P0429:429,'42501':403,'22023':400})[e.code]||503,recovery('未能更新任务。请返回看板核对状态。'));}return finish(303,'',{Location:'/v2/public#board'});
   }
   if(route==='POST /messages'){
    if(!session)return outcome('session-required',401,recovery('请返回讨论室重新登录后再发布。'));if(req.headers['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded')return finish(415);
    let bytes=0,chunks=[];for await(const chunk of req){bytes+=chunk.length;if(bytes>24576)return finish(413);chunks.push(chunk);}
    const params=new URLSearchParams(Buffer.concat(chunks).toString()),text=params.get('text')?.trim();if(!text||text.length>2000||params.getAll('text').length!==1||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text))return finish(400,'请输入 1–2000 字符的纯文本。');
    if(tenant){const p=params.get('parent');if(params.getAll('parent').length>1||(p!==null&&!/^[1-9][0-9]{0,8}$/.test(p)))return finish(400);try{await tenant.post(session.id,text,p===null?null:Number(p));}catch(e){if(e.code==='22023')return finish(400,'Agent 提问正文最多 400 字。');if(e.code==='P0429')return finish(429,'发言过快，请稍后再试。');if(e.code==='P0002')return finish(400,'找不到回复目标。');return finish(503,'未能确认发布，请刷新后核对。');}return finish(303,'',{Location:p?'/v2/public#threads':'/v2/public'});}
    if(db.prepare("SELECT count(*) AS n FROM public_posts WHERE member=? AND created>datetime('now','-60 seconds')").get(session.id).n>=5)return finish(429,'发言过快，请稍后再试。');
    db.prepare('INSERT INTO public_posts(member,body) VALUES (?,?)').run(session.id,text);return finish(303,'',{Location:'/v2/public'});
   }
   return finish(404);
  }catch{return finish(400,'请求未完成。<a href="/v2/public">返回公开讨论室</a>');}
 });server.on('close',()=>db.close());return server;
}
export async function configuredPublicRoom(preview=false,journeyScenes=null){
 process.umask(0o077);const dir=join(homedir(),'.gongrang-open-room');await mkdir(dir,{recursive:true,mode:0o700});
 const credentials=parseRegistration(await readFile(new URL('../../.secrets/semi-app-registration.txt',import.meta.url),'utf8'));
 const current=preview==='currentGuest';const provider=current?null:await createProvider(credentials,{privateBeta:true,publicMember:true});

 const tenant=await (await import('./tenant/store.mjs')).openTenant();await tenant.rows();
 return room(provider,join(dir,'public.sqlite'),console.info,preview?await createProvider(credentials,{privateBeta:true,publicMember:true,temporaryRoom:current?'currentGuest':true}):null,tenant,journeyScenes,current?'vessels-gazette-nerve-brush.trycloudflare.com':undefined);
 }
 if(import.meta.main)(await configuredPublicRoom()).listen(4322,'127.0.0.1',()=>console.log('Public discussion listening at 127.0.0.1:4322'));
