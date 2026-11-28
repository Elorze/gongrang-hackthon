import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const source=readFileSync(new URL('../deploy/public-member/preview-ripple/quartz-atlas-main.js',import.meta.url),'utf8');
function mountedMarkup(){
  const root={}; const scene={};
  const host={closest:()=>scene,attachShadow:()=>root};
  // Stop after mounting, before graph initialization. Inspect real emitted markup.
  const prefix=source.slice(0,source.indexOf('\n'));
  vm.runInNewContext(prefix,{document:{querySelector:()=>host}});
  return root.innerHTML;
}
test('overview mounts no heading, instructions or camera toolbar, rather than hiding hit regions',()=>{
  const markup=mountedMarkup().replace(/<style>[\s\S]*?<\/style>/,'');
  assert.doesNotMatch(markup,/<(?:header|footer|nav|h1|output)\b|class="tips"|id=(?:"?)(?:orbit|plus|minus|home)\b/);
  assert.match(markup,/<svg\b/);assert.match(markup,/<aside hidden>/);
});
test('all 320 positions/roles and all 378 ordered relationship pairs remain byte-identical',()=>{
  const data=source.slice(source.indexOf('const [N,E]='),source.indexOf(',svg=root.querySelector'));
  assert.equal(createHash('sha256').update(data).digest('hex'),'161c437ec9a10c5076e06a4f385d6d4703a8c9a8c6922ec35d3d0ba1c7a9315d');
});
function renderer(){
  // Minimal DOM adapter: exercise the entire production script with no toolbar nodes.
  // Native browser gesture evidence is collected separately, not simulated by this unit test.
  class Element {
    constructor(){this.children=[];this.style={};this.dataset={};this.attrs={};this.clientWidth=1000;this.clientHeight=800;this.namespaceURI='http://www.w3.org/2000/svg';this.hidden=true;}
    append(c){if(c.parent)c.parent.children.splice(c.parent.children.indexOf(c),1);c.parent=this;this.children.push(c);}
    insertBefore(c,next){if(c.parent)c.parent.children.splice(c.parent.children.indexOf(c),1);c.parent=this;const i=this.children.indexOf(next);this.children.splice(i<0?this.children.length:i,0,c);}
    get firstElementChild(){return this.children[0]||null;}
    get nextElementSibling(){return this.parent?.children[this.parent.children.indexOf(this)+1]||null;}
    setAttribute(k,v){this.attrs[k]=String(v);}
    getAttribute(k){return this.attrs[k]??null;}
    getClientRects(){return [];}
    setPointerCapture(){}
  }
  const svg=new Element(),card=new Element(),root={querySelector:s=>s==='svg'?svg:s==='aside'?card:null};
  const scene={hidden:false,dataset:{paperPhase:'foreground'}};
  const host={closest:()=>scene,attachShadow:()=>root};
  const context=vm.createContext({document:{hidden:false,querySelector:s=>s==='[data-atlas]'?host:null,createElementNS:()=>new Element(),createElement:()=>({getContext:()=>({measureText:t=>({width:t.length*13})})})},matchMedia:()=>({matches:true,addEventListener(){}}),performance:{now:()=>10000},requestAnimationFrame(){},addEventListener(){},MutationObserver:class{observe(){}}});
  vm.runInContext(source,context);vm.runInContext('draw()',context);
  return {svg,run:s=>vm.runInContext(s,context)};
}
test('initialization, drawing, native-input handlers and default orbit require no deleted control',()=>{
  const {svg,run}=renderer();
  assert.equal(run('N.length'),320);assert.equal(run('E.length'),378);
  assert.equal(run('yaw'),.46);assert.equal(run('pitch'),-.24);
  svg.onpointerdown({clientX:100,clientY:100,pointerId:1,pointerType:'mouse',shiftKey:false});
  svg.onpointermove({clientX:200,clientY:130,pointerId:1,pointerType:'mouse'});
  svg.onpointerup({clientX:200,clientY:130,pointerId:1,pointerType:'mouse'});
  assert.ok(run('yaw')>1.3);assert.ok(run('pitch')>0);assert.equal(run('sel'),-1);
  let prevented=false;svg.onwheel({clientX:500,clientY:400,deltaY:-200,preventDefault(){prevented=true;}});
  assert.ok(prevented);assert.ok(run('z')>1.4);
});
