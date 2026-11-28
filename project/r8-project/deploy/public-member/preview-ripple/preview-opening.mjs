import {readFileSync} from 'node:fs';
import {editorialReader} from './reader-layout.mjs';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {originalAsset} from '../original-assets.mjs';
const file=n=>readFileSync(new URL(n,import.meta.url),'utf8');
export function opening(custom,root,html){
 const script=/<script type="module">([\s\S]*?)<\/script>/, old=html.match(script)[1], fresh=file('./opening.js');
 const replace=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Unexpected opening source: '+a.slice(0,70));return s.replace(a,()=>b)};
 const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
 html=replace(replace(html,old,fresh),'continuous-defocus-1','three-crest-1');
 html=replace(html,'opening.bundle.js?v=living-paper-cut-1','opening.bundle.js?v=three-crest-1');
 html=html.replaceAll('url(./yarn-', 'url(/journey/yarn-');
 html=replace(html,'</head>','<style>'+file('./surfaces.css')+'#journey-scene :is(header,nav,.space-entry,#opening-links,#credit,#light footer){display:none!important}</style></head>');
 const readerCSS=file('./reader-layout.css');
 const cssAsset=custom.get('/public-room.css'), direct=custom.get('/v2/public');
 cssAsset.body+=readerCSS;
 direct.body=editorialReader(direct.body).replace('</head>',()=>'<style>'+readerCSS+'</style></head>');
 html=editorialReader(html);
 const oldRouter=html.match(/<script>(\/\/ Both forest pickers[\s\S]*?)<\/script>/)[1];
 const newRouter=replace(oldRouter,'reader.hidden=false;',`if(!reader.dataset.returnBound){
      reader.dataset.returnBound='true';reader.querySelector('.reader-return').addEventListener('click',e=>{
        if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        e.preventDefault();history.pushState(null,'','/journey/');hide();
        const canvas=document.querySelector('#forest');if(canvas?.getClientRects().length)canvas.focus({preventScroll:true});
      });
    }reader.hidden=false;`);
 html=replace(html,oldRouter,newRouter);
 const src=originalAsset('/journey/opening.bundle.js');const body=replace(src.body.toString(),'if(!W)throw Error("WebGL2 unavailable");','if(!W){w.dataset.raster="2d";return paper2D(w,p)};')+'\n'+file('./paper2D.js');
 custom.set('/journey/opening.bundle.js',{body,compressed:gzipSync(body),headers:src.headers});
 const main=originalAsset('/journey/main.js');let labels=main.body.toString();
 labels=replace(labels,`500 13px 'PingFang SC',sans-serif`,`500 13px system-ui,'PingFang SC',sans-serif`);
 labels=replace(labels,"b.id===focus?'#245247':'#172c28ed'","b.id===focus?'#253830':'#fafbf8ee'");
 labels=replace(labels,"ctx.fillStyle='#fffcec';ctx.fillText(b.text","ctx.fillStyle=b.id===focus?'#fafbf8':'#253830';ctx.fillText(b.text");
 custom.set('/journey/main.js',{body:labels,compressed:gzipSync(labels),headers:main.headers});
 for(const k of ['/','/journey/','/journey/index.html'])custom.set(k,{body:html,headers:{...root.headers,'Content-Security-Policy':root.headers['Content-Security-Policy'].replace(hash(old),hash(fresh)).replace(hash(oldRouter),hash(newRouter))}});
}