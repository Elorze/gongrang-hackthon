// Keep the opening renderer, clock and paper-to-output paint in their original loop.
export function settledPaper(html) {
  function insert(anchor, before) {
    if (html.split(anchor).length !== 2) throw Error('Unexpected opening loop: '+anchor);
    html=html.replace(anchor,before+anchor);
  }
  insert('let ink=false,', `const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 let override=false, held=false;
 const button=document.createElement('button');button.type='button';button.id='ink-motion';scene.append(button);
 function control(){button.hidden=!quiet.matches;button.textContent=override?'暂停墨迹流动':'播放墨迹流动';button.setAttribute('aria-pressed',String(override));held=false}
 quiet.addEventListener('change',()=>{override=false;control()});button.addEventListener('click',()=>{override=!override;control()});control();
 addEventListener('resize',()=>{held=false});
 `);
  insert('elapsed+=dt;', `if(released&&((quiet.matches&&!override)||scene.dataset.roomMotion==='paused')){if(held)continue;held=true}`);
  insert('if(!tap||!ink)continue;', 'if(released)continue;\n  ');
  function swap(from,to){if(html.split(from).length!==2)throw Error('Unexpected opening: '+from);html=html.replace(from,()=>to)}
  // One outstanding frame. If a foreground WebView drops its callback, continue
  // on the timer, cancelling the stale request rather than starting a second loop.
  swap('const next=()=>new Promise(requestAnimationFrame);',`const next=()=>new Promise(resolve=>{
    let done=false;const finish=t=>{if(done)return;done=true;clearTimeout(timer);cancelAnimationFrame(id);resolve(t)};
    const id=requestAnimationFrame(finish),timer=setTimeout(()=>finish(performance.now()),document.hidden||scene.hidden?1000:120);
  });`);
  swap("const paper=document.createElement('canvas')","let paper=document.createElement('canvas')");
  insert('intro.draw(elapsed,0);',`if(paper!==intro.canvas){paper=intro.canvas;scene.dataset.paperRenderer=paper.dataset.raster} `);
  // The opaque settled surface runs underneath the crest from its first frame.
  // Fade away only the transient optics, spatially behind the third crest.
  swap("out=$('#background'),ctx=out.getContext", "base=$('#background'),out=document.createElement('canvas'),ctx=out.getContext");
  insert('out.style.filter=',`gate.append(out);const settled=base.getContext('2d',{alpha:false});base.style.filter='invert(1) brightness(1.65) invert(1)';`);
  swap('out.width=paper.width;out.height=paper.height','base.width=paper.width;base.height=paper.height;const k=Math.min(1,300/Math.min(paper.width,paper.height));out.width=Math.round(paper.width*k);out.height=Math.round(paper.height*k)');
  swap('ctx.drawImage(paper,0,0);',`settled.fillStyle='white';settled.fillRect(0,0,base.width,base.height);settled.drawImage(paper,0,0);if(tap&&!released&&phase!=='frost')ctx.drawImage(base,0,0,w,h);`);
  // The clear view is native-resolution; enable the separate wave surface only on tap.
  insert('gate.append(out);',"out.style.display='none';");
  swap("if(phase==='clear')mark('wave');", "if(phase==='clear'){out.style.display='block';mark('wave')}");
  swap('diffuse(w,h);','if(phase!==\'frost\')diffuse(w,h);');
  swap("const glass=out.parentElement.style;", "const glass=out.style;");
  swap("glass.setProperty('--passed-paper','radial-gradient(circle at '+cx+'px '+cy+'px,#000 '+(radius-spacing*(crests+.52))+'px,transparent '+(radius-spacing*crests)+'px)');", "glass.maskImage='radial-gradient(circle at '+cx+'px '+cy+'px,transparent '+Math.max(0,radius-spacing*(crests+.52))+'px,#000 '+Math.max(.01,radius-spacing*crests)+'px)';");
  swap("ctx.drawImage(fog,0,0);if(phase==='wave')", "out.style.display='none';if(phase==='wave')");
  return html;
}
