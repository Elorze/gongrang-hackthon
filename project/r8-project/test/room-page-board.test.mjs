import test from 'node:test';
import assert from 'node:assert/strict';
import {roomPage} from '../deploy/public-member/preview-ripple/room-page.mjs';
test('signed native pod member gets actual source options on lazy board',async()=>{
 let calls=0;
 const tenant={boardPage:async()=>[],people:async()=>[{member:'1',name:'Fixture',handle:'@member-1'}],messagePage:async after=>{calls++;assert.equal(after,null);return [{id:3,member:'1',body:'FIXTURE SOURCE',created:'2026-11-01 00:00:00'}];}};
 const html=await roomPage(new URL('https://fixture.example/v2/public?section=board'),tenant,x=>x,{signed:true,actor:1});
 assert.match(html,/action="\/room-tasks\/create"/);assert.match(html,/<option value="3">/);assert.equal(calls,1);
});
test('guest board does not acquire a task creation control',async()=>{
 const tenant={boardPage:async()=>[],messagePage:async()=>{throw Error('guest must not fetch sources')}};
 const html=await roomPage(new URL('https://fixture.example/v2/public?section=board'),tenant,x=>x);
 assert.doesNotMatch(html,/action="\/room-tasks\/create"/);
});
