import http from 'node:http';import {readFileSync} from 'node:fs';import {originalAsset} from '../original-assets.mjs';import {workspaceMarkup,workspaceCSS,renderWorkspace,workspaceScriptSource} from '../workspace-ui.mjs';
const root=originalAsset('/'), html=root.body.toString().replace('<!--PUBLIC_WORKSPACE-->',()=>workspaceMarkup([],false,true));const custom=new Map(['/','/journey/','/journey/index.html'].map(p=>[p,{...root,body:html,compressed:null}]));custom.set('/v2/public',{body:renderWorkspace([],false,true),headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':`default-src 'none'; script-src 'self' ${workspaceScriptSource}; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`}});custom.set('/public-room.css',{body:workspaceCSS,headers:{'Content-Type':'text/css'}});
import {opening} from './preview-opening.mjs';opening(custom,root,html);
import {paletteTrial} from './palette-trial.mjs';paletteTrial(custom,{localLogin:true});

import {openTenant} from '../tenant/store.mjs';
import {gzipSync} from 'node:zlib';
const entry='/journey/sage-honey.html';
for(const [file,type] of [['d3-force-3.0.0.js','text/javascript'],['d3-force-NOTICES.txt','text/plain; charset=utf-8']])custom.set('/journey/'+file,{body:readFileSync(new URL('./'+file,import.meta.url)),headers:{'Content-Type':type}});
// Give the guest SVG and its cards the same fixture; keep the forest's GPU
// model, selection indices and every tenant-facing asset unchanged.
const jsHeaders={'Content-Type':'text/javascript'};
custom.set('/journey/guest-presets.js',{body:readFileSync(new URL('./guest-presets.js',import.meta.url)),headers:jsHeaders});
function substitute(src,from,to){if(!src.includes(from))throw Error('Guest graph integration mismatch: '+from);return src.replace(from,to)}
const dialogSource=substitute(originalAsset('/journey/person-dialog.js').body.toString(),"section('简介').append",`const chips=document.createElement('ul');chips.className='profile-tags';chips.setAttribute('aria-label','示例档案标签');chips.setAttribute('role','list');
  const topic=p.experiences?.[0]?.title.match(/^初次探索 · (.+)$/)?.[1];
  for(const [label,value] of [['角色',p.role],['关注',topic],['能力',p.resources?.[0]?.title],['资源',p.resources?.[1]?.title]])if(value)chips.append(text('li',label+'：'+value));body.append(chips);
  section('简介').append`);
custom.set('/journey/guest-dialog.js',{headers:jsHeaders,body:substitute(substitute(dialogSource,"'./person-data.mjs?v=5'","'./guest-presets.js'"),"'./network-data.js'","'./guest-presets.js'")});
import {createHash} from 'node:crypto';
custom.set('/journey/flat-network.js',{body:readFileSync(new URL('./guest-mycelium.js',import.meta.url)),headers:jsHeaders});
const graphPage=custom.get(entry);
const digest=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
let page=String(graphPage.body).replace(/<link rel="preload" as="image"[^>]*sage-yarn-[^>]*>/g,'').replaceAll(/url\(\/journey\/sage-yarn-[^)]+\)/g,'none');
page=page.replace(/(<script type="module">)([\s\S]*?)(<\/script>)/g,(all,tag,src,end)=>{
 if(!src.includes('function stemFrame'))return all;
 const start=src.indexOf('// Embedded in the trial'),stop=src.indexOf('function mark(name)'),a=src.indexOf(' let release;'),b=src.indexOf(' // One emitter');
 if(!(start>0&&stop>start&&a>stop&&b>a))throw Error('Opening integration mismatch');
 const after=src.slice(0,start)+src.slice(stop,a)+` function release(){gate.hidden=true;scene.classList.remove('opening');mark('foreground')}
`+substitute(src.slice(b),'if(radius<end){',`if(radius<end){
   // Reveal the settled optics behind the moving crest, on the same wave clock.
   const glass=out.parentElement.style;
   glass.setProperty('--passed-paper','radial-gradient(circle at '+cx+'px '+cy+'px,#000 '+(radius-spacing*(crests+.52))+'px,transparent '+(radius-spacing*crests)+'px)');`).replace('stemFrame(now);','').replace('foreground.catch(fail)','');
 graphPage.headers={...graphPage.headers,'Content-Security-Policy':substitute(graphPage.headers['Content-Security-Policy'],digest(src),digest(after))};return tag+after+end;
});
page=substitute(page,'gongrang-flat-1','gongrang-continuous-frost-200-v9').replace('data-core-timing="living-stems-2"','data-foreground="mycelial-network"').replace('<small id="flat-help">','<a id="guest-space" href="/v2/public">交流空间</a><small id="flat-help">');
graphPage.body=page.replace('</head>',`<style>
#journey-scene #forest,#journey-scene #light{display:none!important}#guest-space{display:none}
#journey-scene[data-paper-phase="foreground"] #guest-space{display:block;position:absolute;z-index:6;top:max(16px,env(safe-area-inset-top));right:16px;padding:10px 16px;color:#345a4c;background:#fffef5df;border:1px solid #a8b7a7;border-radius:24px;text-decoration:none;line-height:22px}
#graph-zoom{display:none}#journey-scene[data-paper-phase="foreground"]:not(.opening) #graph-zoom{display:flex;gap:4px;position:absolute;z-index:6;left:12px;top:max(16px,env(safe-area-inset-top))}#graph-zoom button{min-width:44px;height:44px;border:1px solid #9bad9e;border-radius:22px;background:#fffdf5ed;color:#244536;cursor:pointer}#graph-zoom button:disabled{opacity:.55}#graph-zoom button:focus-visible{outline:2px solid #336f62;outline-offset:2px}
.profile-tags{display:flex;flex-wrap:wrap;gap:.4rem;list-style:none;padding:0;margin:.75rem 0}.profile-tags li{max-width:100%;box-sizing:border-box;overflow-wrap:anywhere;color:#244536;background:#edf1e7;border:1px solid #a6b8a5;border-radius:1em;padding:.25em .65em;font:inherit}
#flat-help button{pointer-events:auto;min-height:42px;margin-left:6px;border:1px solid #9bad9e;border-radius:20px;background:#fffdf5;color:#244536;padding:0 10px;cursor:pointer}
#journey-scene[data-paper-phase="foreground"]:not(.opening) #flat-network,#journey-scene #flat-network *{touch-action:none;user-select:none;-webkit-user-select:none}
#journey-scene:is([data-paper-phase="wave"],[data-paper-phase="frost"],[data-paper-phase="foreground"]) #fiber-glass::after{content:"";position:absolute;inset:0;background:rgba(255,254,249,.54);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);pointer-events:none}
#journey-scene[data-paper-phase="wave"] #fiber-glass::after{-webkit-mask-image:var(--passed-paper,linear-gradient(transparent,transparent));mask-image:var(--passed-paper,linear-gradient(transparent,transparent))}
#flat-network rect[pointer-events=all]{cursor:grab}</style></head>`);graphPage.compressed=null;
const guest=s=>s.replace(/<details id="semi-login">[\s\S]*?<\/details>/g,'<p>只读预览 · 此处不登录。</p>').replace('<header class="room-head">','<header class="room-head"><a class="reader-return" href="'+entry+'">← 返回菌丝网络</a>');
export {custom};
if(import.meta.main){const tenant=await openTenant();http.createServer(async(q,r)=>{try{
if(q.headers.host!=='127.0.0.1:14329'){r.writeHead(403).end();return}if(q.method!=='GET'){r.writeHead(405).end();return}
const u=new URL(q.url,'http://localhost'),p=u.pathname;let a=custom.get(p)||originalAsset(p);
if([entry,'/','/journey/','/journey/index.html','/v2/public'].includes(p)){
const query=u.searchParams.get('q')||'';if(query.length>120){r.writeHead(400).end();return}
const [rows,people,tasks,hits]=await Promise.all([tenant.rows(),tenant.people(),tenant.board(),tenant.search(query,null)]),args=[rows,false,true,people,{tasks,hits,q:query}];
const {discussion,sceneStyle}=await import('./direct-discussion.mjs');let body=p==='/v2/public'?discussion(guest(renderWorkspace(...args))):sceneStyle(custom.get(entry).body.toString()).replace(/(<template id="room-template">)[\s\S]*?<\/template>/,(_,t)=>t+discussion(guest(workspaceMarkup(...args)))+'</template>');a={headers:(p==='/v2/public'?custom.get(p):custom.get(entry)).headers,body};}
if(p==='/public-transcript.js')a={headers:{'Content-Type':'text/javascript'},body:readFileSync(new URL('../tenant/transcript.js',import.meta.url))};
if(!a){r.writeHead(404).end();return}const zip=/\bgzip\b/.test(q.headers['accept-encoding']||'');r.writeHead(200,{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',...a.headers,...(zip?{'Content-Encoding':'gzip'}:{})});r.end(zip?(a.compressed||gzipSync(a.body)):a.body)
}catch{if(!r.headersSent)r.writeHead(503);r.end()}}).listen(14329,'127.0.0.1');}
