// Both forest pickers activate native anchors. Only handle the plain reader journey.
(() => {
  const scene=document.querySelector('#journey-scene');
  const template=document.querySelector('#room-template');
  const css=document.querySelector('#room-css');
  const title=document.title;
  const forestStyles=[...document.head.querySelectorAll('style,link[rel="stylesheet"]')].map(el=>[el,el.media]);
  let reader,returnFocus;
  function show() {
    if (reader&&!reader.hidden) return;
    scene.inert=true;scene.hidden=true;
    for(const [el] of forestStyles) el.media='not all';
    css.media='all';document.body.classList.add('v2-canvas');document.title='共壤交流空间';
    if (!reader) {
      reader=template.content.firstElementChild;
      document.body.append(reader);
      /*WORKSPACE_SEARCH*/
    }
    reader.hidden=false;
    const heading=reader.querySelector('h1');heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
  function hide() {
    if (!reader||reader.hidden) return;
    reader.hidden=true;css.media='not all';
    for(const [el,media] of forestStyles) el.media=media;
    document.body.classList.remove('v2-canvas');document.title=title;scene.hidden=false;scene.inert=false;
    (returnFocus?.getClientRects().length?returnFocus:document.querySelector(document.body.classList.contains('explore')?'#forest':'#light footer a')).focus({preventScroll:true});
  }
  scene.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||a.origin!==location.origin||a.pathname!=='/v2/public'||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
    e.preventDefault();returnFocus=a;history.pushState({publicRoom:true},'','/v2/public');show();
  });
  addEventListener('popstate',()=>location.pathname==='/v2/public'?show():hide());
})();
