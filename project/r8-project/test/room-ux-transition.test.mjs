import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=()=>readFileSync(new URL('../deploy/public-member/preview-ripple/room-navigation.js',import.meta.url),'utf8');
function harness(){
 let finish,calls=0;const ready=new Promise(r=>finish=r),listeners={},classes=new Set();
 const scene={hidden:false,inert:false,contains:()=>true,dataset:{}};
 const mount={hidden:true,contains:()=>false,replaceChildren(){},append(){},addEventListener(){},querySelector(){return null},dataset:{}};
 const original={media:''},css={media:'not all'};
 const document={title:'graph',head:{querySelectorAll:()=>[original]},body:{classList:{toggle(k,on){on?classes.add(k):classes.delete(k)}}},querySelector:s=>s==='#journey-scene'?scene:s==='#lazy-room'?mount:s==='#lazy-room-style'?css:null,createElement:()=>({setAttribute(){},focus(){},remove(){}}),addEventListener:(k,f)=>listeners[k]=f};
 const context=vm.createContext({document,location:{pathname:'/journey/',origin:'http://local'},history:{pushState(){}},AbortController,URL,URLSearchParams,FormData,addEventListener(){},renderRoomFixture:async()=>{calls++;await ready}});
 vm.runInContext(source().replace("import('/journey/room-view.js')","Promise.resolve({render:renderRoomFixture})"),context);
 return {scene,mount,original,css,context,finish,calls:()=>calls,route:path=>vm.runInContext(`location.pathname=${JSON.stringify(path)};route()`,context)};
}
test('pending room navigation keeps the actual graph and paper visible until content is ready',async()=>{const h=harness();assert.equal(h.calls(),0,'graph visitors must not fetch room content');const pending=h.route('/v2/public');assert.equal(h.scene.hidden,false,'loader must not hide source canvas');assert.equal(h.original.media,'','loader must not disable source styles');assert.equal(h.mount.hidden,true);h.finish();await pending;assert.equal(h.scene.hidden,false);assert.equal(h.scene.inert,true);assert.equal(h.scene.dataset.roomBackground,'true');assert.equal(h.mount.hidden,false);assert.equal(h.css.media,'all');});
test('return restores source styles and input without replacing the scene',async()=>{const h=harness();const pending=h.route('/v2/public');h.finish();await pending;const scene=h.scene;assert.equal(h.original.media,'not all');await h.route('/journey/');assert.equal(h.scene,scene);assert.equal(h.scene.hidden,false);assert.equal(h.scene.inert,false);assert.equal(h.original.media,'');assert.equal(h.css.media,'not all');assert.equal(h.mount.hidden,true);});
test('return during a pending request cannot reopen the reader later',async()=>{const h=harness();const pending=h.route('/v2/public');await h.route('/journey/');h.finish();await pending;assert.equal(h.mount.hidden,true);assert.equal(h.scene.inert,false);assert.equal(h.original.media,'');});
test('unexpected complete document is an inline error, never a second document navigation',async()=>{const css={sheet:{}};let navigations=0;const context=vm.createContext({document:{querySelector:()=>css},location:{href:'http://local/v2/public#threads',assign(){navigations++}},fetch:async()=>({ok:true,text:async()=>'<!doctype html><html></html>'}),URL});const view=readFileSync(new URL('../deploy/public-member/preview-ripple/room-view.js',import.meta.url),'utf8');vm.runInContext(view.replace('export async function render','async function render'),context);context.signal=new AbortController().signal;await assert.rejects(vm.runInContext('render({},signal)',context),/Expected room fragment/);assert.equal(navigations,0);});
