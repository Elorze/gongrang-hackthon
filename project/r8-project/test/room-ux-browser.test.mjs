// Opt-in real Chromium check: default local fixture, or an explicitly selected read-only cloud origin.
// ROOM_UX_BROWSER_SPACE=<owned space> ROOM_UX_BROWSER_ORIGIN=http://43.161.203.31 node --test test/room-ux-browser.test.mjs
import test from 'node:test';
import {execFileSync} from 'node:child_process';
const space=process.env.ROOM_UX_BROWSER_SPACE;
const origin=process.env.ROOM_UX_BROWSER_ORIGIN||'http://127.0.0.1:17433';
test('desktop and 390px reader span viewport; prose stays bounded; chrome stays in flow',{skip:!space},()=>{
 if(!/^\d+$/.test(space))throw Error('Invalid task space');
 const url=new URL(origin);
 if(!['http:','https:'].includes(url.protocol)||url.origin!==origin)throw Error('Use an exact read-only origin');
 const expression="JSON.stringify((()=>{const s=document.querySelector('.v2-shell').getBoundingClientRect(),c=document.querySelector('.v2-chat').getBoundingClientRect();return {w:innerWidth,shell:{x:s.x,width:s.width},content:c.width,overflow:document.documentElement.scrollWidth>innerWidth,header:getComputedStyle(document.querySelector('.room-head')).position,nav:getComputedStyle(document.querySelector('.room-tabs')).position}})())";
 const script=`const p=(await taskSpace(${space})).page('p1');const current=new URL(await p.url());if(current.origin!==${JSON.stringify(origin)}||current.pathname!=='/v2/public')throw Error('Use the selected readonly room');try{for(const width of [1440,390]){await p.cdp('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:false});const result=await p.cdp('Runtime.evaluate',{expression:${JSON.stringify(expression)},returnByValue:true});const r=JSON.parse(result.result.value);console.log(r);if(r.w!==width||Math.abs(r.shell.x)>1||Math.abs(r.shell.width-r.w)>1||r.overflow||r.content>1280||r.header==='fixed'||r.nav==='fixed')throw Error('Reader width/flow contract failed');}}finally{await p.cdp('Emulation.clearDeviceMetricsOverride');}`;
 execFileSync('ego-browser',['nodejs','-e',script],{stdio:'inherit'});
});
