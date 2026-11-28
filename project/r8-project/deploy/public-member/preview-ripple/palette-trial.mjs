import {originalAsset} from '../original-assets.mjs';
import {topic,stableOrigin} from '../public-topic.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const dir='/journey/', entry=dir+'sage-honey.html';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function one(s,a,b){if(s.split(a).length!==2)throw Error('palette trial source mismatch: '+a);return s.replace(a,()=>b)}
export function paletteTrial(map,{baking=false,localLogin=false}={}){
 const asset=n=>map.get(dir+n)||originalAsset(dir+n);
 function module(name,edits){const a=asset(name);let s=a.body.toString();for(const [from,to] of edits)s=one(s,from,to);map.set(dir+'sage-'+name,{headers:a.headers,body:s})}
 module('main.js',[["'./network.js?v=19'","'./sage-network.js'"],['#aa8244','#A69B7C'],['#ffe5a2','#D8AA58'],
 ['post.render();frames++;await (await device)',`revealGraph(0);post.render();frames++;await (await device)`],
 ['if(session.light)await session.settled;',`if(session.light){let released=false;session.settled.then(()=>released=true);
  while(session.earlyAge()<.8)await new Promise(requestAnimationFrame);
  session.live();const since=performance.now();let last=since;
  do{const now=await new Promise(requestAnimationFrame);network.breathe((now-last)/1000,false,reduced.matches);last=now;post.render();frames++}while(!released||last-since<480);
 }`],
 ['finishIntro();drawLabels();session.ready();','finishIntro();revealGraph(0);drawLabels();session.ready();'],
 ["if(phase==='EXPLORE'){flowGold", "if(phase==='EXPLORE'){if(network.anchors[0].scale.x<1)revealGraph(Math.min(1,seconds/.85));flowGold"]]);
 module('network.js',[["'./mycelium-core.js?v=2'","'./sage-mycelium-core.js'"],["'./shell-growth.js?v=16'","'./sage-shell-growth.js'"],['#a6e8d7','#78A69A']]);
 // Keep the random draw in the original stroke generator so every later vertex is identical.
 module('shell-growth.js',[['const thickness=',"ink.set('#A69B7C');\n const thickness="]]);
 module('mycelium-core.js',[['strands[(tree*17)%strands.length].clone()',"new T.Color(terminal && fibers%13===0 ? '#D8AA58' : level>=depth-2 ? '#92B8AA' : '#43877D')"],['leaf.r*.48,leaf.ink','leaf.r*.48,new T.Color(0x92B8AA)']]);
 const a=asset(''),before=a.body.toString();let html=before.replace('id="journey-scene"','data-palette-trial="sage-honey-1" id="journey-scene"').replaceAll('/journey/main.js?v=living-paper-cut-1','/journey/sage-main.js').replaceAll('/journey/yarn-','/journey/sage-yarn-').replaceAll('stroke="#bd944f"','stroke="#A69B7C"').replaceAll('stroke="#b87a1c"','stroke="#D8AA58"').replace("history.pushState(null,'','/journey/')",`history.pushState(null,'','${entry}')`).replace(/(class="reader-return"[^>]*href=")\/journey\//g,'$1'+entry);
 // This glass is reconstructed from live ink, not opacity over the white base.
 // Keep a compact softened footprint so nearby strokes cohere into moving bands.
 html=one(html,'data-palette-trial="sage-honey-1" id=', 'data-glass="live-ink-bands-1" data-palette-trial="sage-honey-1" id=');
 html=one(html,'scale=64/Math.min','scale=144/Math.min');
 html=one(html,'for(const r of [7,8,10])','for(const r of [1,1,2])');
 html=one(html,'253-(k===2?1:0)-2.35*(top+(bot-top)*t)','255-138*(1-Math.exp(-3.9*(top+(bot-top)*t)/138))');
 // Cold/lightweight pass traces the same seeded mesh instead of fading a plate.
 const pass=readFileSync(new URL('./sage-stem-pass.js',import.meta.url),'utf8').replace('__STEMS__',readFileSync(new URL('./palette-plates/sage-stems.i16',import.meta.url)).toString('base64'));
 html=one(html,'data-palette-trial="sage-honey-1"','data-palette-trial="sage-honey-1" data-core-timing="living-stems-2"');
 html=one(html,'function mark(name)',pass+'\nfunction mark(name)');
 html=one(html,'elapsed+=dt;','elapsed+=dt;stemFrame(now);');
 html=one(html,'#journey-scene.opening > :not(#fiber-glass):not(#intro)', '#journey-scene.opening > :not(#fiber-glass):not(#intro):not(.live-core > #forest)');
 html=one(html,'#startup a{color:inherit}',`#startup a{color:inherit}
 #fiber-glass canvas+canvas{pointer-events:none;transition:opacity .48s linear}
 #journey-scene.live-core #fiber-glass canvas+canvas{opacity:0}
 #journey-scene.opening.live-core>#forest{visibility:visible!important;opacity:1;pointer-events:none!important}
 #journey-scene #light::before{background-image:none}`);
 html=one(html,'light:true,settled,check()',`light:true,settled,earlyAge:()=>stemStart===null?0:(performance.now()-stemStart)/1000,live(){scene.classList.add('live-core');$('#forest').animate([{opacity:0},{opacity:1}],{duration:480});performance.mark('live-core')},check()`);
 html=one(html,"fade([$('#forest'),$('#labels')])","fade([$('#labels')])");
 html=one(html,"catch(e){await settled;const light=","catch(e){scene.classList.remove('live-core');await settled;const light=");
 if(localLogin&&!baking){
  const m=map.get(dir+'sage-main.js');let src=m.body;
  src=one(src,'network.graph.visible=t>0','network.graph.visible=false');
  src=one(src,'function drawLabels(){','function drawLabels(){return;');
  src=one(src,'return network.pick(ndcAt(x,y),camera,null);',"return network.overCore(ndcAt(x,y),camera)?{kind:'core'}:null;");
  src=one(src,"const spaceEntry=$('.space-entry');","document.querySelector('#journey-scene').flatDialog=personDialog;const spaceEntry=$('.space-entry');");
  m.body=src;
  map.set(dir+'flat-network.js',{body:readFileSync(new URL('./flat-network.js',import.meta.url)),headers:m.headers});
  html=one(html,'</head>',`<style>
#flat-network,#flat-help{display:none}#journey-scene[data-paper-phase="foreground"]:not(.opening) #flat-network{display:block;position:absolute;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;touch-action:manipulation;font-family:system-ui,sans-serif}
#flat-network [role=button],#flat-network .flat-pill{cursor:pointer}#flat-network .flat-pill{pointer-events:all}#flat-network :focus:not(:focus-visible){outline:none}
#journey-scene[data-paper-phase="foreground"]:not(.opening) #flat-help{display:block;position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);white-space:nowrap;z-index:5;font:12px system-ui;color:#455a50;background:#fffef8da;padding:5px 10px;border-radius:16px;pointer-events:none}
#journey-scene #light::after,#journey-scene #light svg,#journey-scene #labels{display:none!important}</style><script type="module" src="/journey/flat-network.js"></script></head>`);
  html=one(html,'<canvas id="forest"','<svg id="flat-network" data-build="gongrang-flat-1" role="group" aria-label="示例人物关系网络"></svg><small id="flat-help"></small><canvas id="forest"');
  html=html.replace(/<svg class="wide" aria-hidden="true"[\s\S]*?<\/svg><svg class="tall" aria-hidden="true"[\s\S]*?<\/svg>/,'');
  html=one(html,"for(const n of ['core','graph'])","for(const n of ['core'])");
 }
 const scripts=s=>[...s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>! /\bsrc=/.test(m[1])).map(m=>m[2]);let csp=a.headers['Content-Security-Policy'];const old=scripts(before);scripts(html).forEach((s,i)=>{if(s!==old[i])csp=one(csp,hash(old[i]),hash(s))});map.set(entry,{body:html,headers:{...a.headers,'Content-Security-Policy':csp}});
 // Only show a link if this reader's network can reach the named public topic.
 const notice=html.match(/<details id="semi-login">[\s\S]*?<\/details>/)?.[0];
 if(!notice)throw Error('Missing guest notice');
 if(!localLogin){
 const probe=`(async()=>{const box=document.getElementById('public-topic-handoff')||document.querySelector('#room-template').content.querySelector('#public-topic-handoff');try{const r=await fetch('${stableOrigin+topic.ready}',{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000)});if(!r.ok||await r.text()!=='public-3')return;const a=document.createElement('a');a.href='${stableOrigin+topic.path}';a.rel='noreferrer';a.textContent='阅读公开话题 #3 · 使用 Semi 参与';box.replaceChildren(a)}catch{}})();`;
 html=one(html,notice,'<p id="public-topic-handoff" role="status">当前为只读预览。正式公开话题 #3 需连接正式站点；此处不登录。</p>');
 html=one(html,'</body>','<script>'+probe+'</script></body>');
 csp=one(one(csp,"script-src 'self'","script-src 'self' "+hash(probe)),"connect-src 'self'","connect-src 'self' "+stableOrigin+topic.ready);
 map.set(entry,{body:html,headers:{...a.headers,'Content-Security-Policy':csp}});
 }
 if(!baking)for(const k of ['wide','tall'])for(const p of ['core','graph']){const n=`sage-yarn-${k}-${p}.webp`;map.set(dir+n,{body:readFileSync(new URL('./palette-plates/'+n,import.meta.url)),headers:asset(`yarn-${k}-${p}.webp`).headers})}
}
