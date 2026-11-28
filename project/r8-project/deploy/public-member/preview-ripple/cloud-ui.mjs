import {discussion,sceneStyle,memberDirectory} from './direct-discussion.mjs';
import {roomPage} from './room-page.mjs';
import {settledPaper} from './settled-paper.mjs';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {custom} from './guest-recovery.mjs';import {originalAsset} from '../original-assets.mjs';
const scenePaths=['/','/journey/','/journey/index.html','/journey/sage-honey.html'];
const scenes=new Map();
const routes=new Set(['GET /participate/public-3','GET /participate/public-3/ready','GET /v2/public','GET /public-transcript.js','GET /workspace-features.json','GET /workspace-release.json','GET /public-verification.json']);
// Graph-only promotion: leave the opening, reader template and their scripts intact.
custom.set('/journey/quartz-atlas-main.js',{body:readFileSync(new URL('./quartz-atlas-main.js',import.meta.url)),headers:{'Content-Type':'text/javascript; charset=utf-8'}});
// Recover the raster backend, not the simulation. Keep every deposited stroke,
// its ring-buffer indices, emitter RNG state, camera matrices and elapsed time.
const bundle=custom.get('/journey/opening.bundle.js');
function exact(s,a,b){if(s.split(a).length!==2)throw Error('Opening bundle changed: '+a);return s.replace(a,()=>b)}
let resilient=exact(bundle.body.toString(),'U=L3(w,G,E3,$3);',`U=L3(w,G,E3,$3);
 if(!w.dataset.raster)w.addEventListener('webglcontextlost',()=>{
   const surface=document.createElement('canvas');surface.width=w.width;surface.height=w.height;
   surface.dataset.raster='2d-recovery';U=paper2D(surface,G);w=surface;
 },{once:true});`);
resilient=exact(resilient,'return R(),{canvas:w,draw:R','return R(),{get canvas(){return w},draw:R');
custom.set('/journey/opening.bundle.js',{...bundle,body:resilient,compressed:gzipSync(resilient)});
function atlas(html){return settledPaper(html).replaceAll('opening.bundle.js?v=three-crest-1','opening.bundle.js?v=opening-recovery-2').replace('/journey/flat-network.js','/journey/quartz-atlas-main.js').replace('<small id="flat-help"></small>','<div data-atlas="gongrang-quartz-atlas-320-opening-recovery-2-veil-70-cluster-drift-2-orbit-default-1"></div>').replace('</head>','<style>#ink-motion{display:none}#journey-scene[data-paper-phase="foreground"] #ink-motion:not([hidden]){display:block;position:absolute;z-index:7;right:16px;top:calc(max(16px,env(safe-area-inset-top)) + 49px);padding:5px 9px;border:1px solid #a8b7a7;border-radius:16px;color:#345a4c;background:#fffef5ef}[data-atlas]{display:none}#journey-scene[data-paper-phase="foreground"]:not(.opening) [data-atlas]{display:block;position:absolute;inset:0;z-index:5}#journey-scene #flat-network{display:none!important}#journey-scene:not([data-paper-phase="clear"]):is([data-paper-phase="wave"],[data-paper-phase="frost"],[data-paper-phase="foreground"]) #fiber-glass{filter:blur(8px)}#journey-scene:is([data-paper-phase="wave"],[data-paper-phase="frost"],[data-paper-phase="foreground"]) #fiber-glass::after{background:rgba(255,254,249,.70);mask-image:none;-webkit-mask-image:none;-webkit-backdrop-filter:none;backdrop-filter:none}</style></head>');}
const marker='gongrang-navigation-lazy-1';
const roomCSS=sceneStyle('<link id="room-css" rel="stylesheet" href="/public-room.css" media="not all">').replace(/^<style[^>]*>|<\/style>$/g,'')+'\n'+readFileSync(new URL('./room-material.css',import.meta.url),'utf8');
custom.set('/journey/lazy-room.css',{body:roomCSS,compressed:gzipSync(roomCSS),headers:{'Content-Type':'text/css; charset=utf-8'}});
for(const [asset,file] of [['room-navigation','room-navigation'],['room-view','room-view']])custom.set('/journey/'+asset+'.js',{body:readFileSync(new URL('./'+file+'.js',import.meta.url)),headers:{'Content-Type':'text/javascript; charset=utf-8'}});
const [profiles,edges]=JSON.parse(readFileSync(new URL('./public-atlas-detail.json',import.meta.url)));
for(const [type,records] of [['profile',profiles],['edge',edges]])for(const [id,data] of Object.entries(records))custom.set('/journey/detail/'+type+'/'+id,{body:JSON.stringify(data),headers:{'Content-Type':'application/json; charset=utf-8'}});
const mount='<div id="lazy-room" hidden></div><script type="module" src="/journey/room-navigation.js"></script>';
function navScene(html){const start=html.indexOf('<template id="room-template">'),end=html.indexOf('</body>',start);if(start<0||end<start)throw Error('room boundary');return html.slice(0,start).replace('<head>','<head><meta name="gongrang-build" content="'+marker+'">').replace('<link id="room-css" rel="stylesheet" href="/public-room.css" media="not all">','')+mount+html.slice(end)}
scenes.roomPage=roomPage;scenes.directRoom='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>共壤交流空间</title><style>html{background:#f4f7f0 url(/journey-mycelium-frost.webp) center/cover fixed}body{margin:0;color:#345a4c;font:14px/1.6 system-ui}body>p{margin:12px}#lazy-room:not(:has(.room)){padding:12px}#lazy-room>a{color:inherit;display:inline-flex;align-items:center;min-height:44px}</style></head><body>'+mount.replace('<div id="lazy-room" hidden></div>','<div id="lazy-room"><a class="reader-return" href="/journey/sage-honey.html">← 返回菌丝网络</a></div>')+'</body></html>';
for(const path of scenePaths){const a=custom.get('/journey/sage-honey.html');if(!a.body.toString().includes('<template id="room-template">'))throw Error('Missing workspace mount');scenes.set(path,{lazy:true,body:navScene(atlas(a.body.toString())),headers:{...a.headers,'Content-Security-Policy':a.headers['Content-Security-Policy'].replace("'sha256-R0jLVlVJ2aX5oKSFk3bO0mkJcs+DCjlCZAALiVaJGfI='","'sha256-lHNRAivPhITJJ+wRk6WBfF1aS++TpVmf28HcjBQL5PU='").replace("form-action 'none'","form-action 'self' https://www.semi.im https://semi.im; media-src 'self'")}});routes.add('GET '+path);}
routes.add('GET /public-room.css');routes.add('GET /journey-mycelium-frost.webp');
scenes.guestReader=discussion;scenes.memberDirectory=memberDirectory;
export {scenes,routes,custom,originalAsset};
