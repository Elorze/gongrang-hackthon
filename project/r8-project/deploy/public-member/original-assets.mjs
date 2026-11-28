import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {extname} from 'node:path';
import {createHash} from 'node:crypto';
import {client} from './workspace-ui.mjs';
const router=readFileSync(new URL('./room-router.js',import.meta.url),'utf8').replace('/*WORKSPACE_SEARCH*/',()=>client);
import files from './original-allowlist.json' with {type:'json'};
const root=new URL('../../marble-butterflies-3d/journey/',import.meta.url),assets=new Map();
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const additions=['fiber-glass.webp','glass-post.js'];
const plates=['wide','tall'].flatMap(k=>['wood','core','graph'].map(p=>`yarn-${k}-${p}.webp`));
for(const file of [...files,...plates,...additions]){
 let body=readFileSync(file==='index.html'?new URL('./clear-paper.html',import.meta.url):[...additions,...plates,'mycelium-core.js','opening.bundle.js','opening-worker.bundle.js','main.js','filament-shaders.js'].includes(file)?new URL('./bundle-public/'+file,import.meta.url):new URL(file,root));const ext=extname(file),hashes=[];
 if(['.html','.js','.mjs','.css'].includes(ext)){
  const text=body.toString().replace('/*PUBLIC_ROOM_ROUTER*/',()=>router).replaceAll('//127.0.0.1:3196/v2/public','/v2/public');body=Buffer.from(text);
  if(ext==='.html')for(const m of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/\bsrc=/.test(m[1]))hashes.push(`'sha256-${createHash('sha256').update(m[2]).digest('base64')}'`);
 }
 const headers={'Content-Type':types[ext],'Content-Security-Policy':`default-src 'none'; script-src 'self' ${hashes.join(' ')}; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`};
 const compressed=/html|javascript|css|json/.test(types[ext])?gzipSync(body):null;
 assets.set('/journey/'+file,{body,headers,compressed});
}
assets.set('/journey/',assets.get('/journey/index.html'));
assets.set('/',assets.get('/journey/index.html'));
export const originalAsset=path=>assets.get(path);
