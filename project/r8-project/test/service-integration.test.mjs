import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {enhanceWorkspace} from '../deploy/public-member/service-layout.mjs';
test('availability follows actual native reply/claimed fields, not made-up task status',()=>{
 const html=enhanceWorkspace('<section id="board" class="surface"><h2>任务看板</h2></section>',{section:'board',tasks:[{id:1,claimed:null,reply:null},{id:2,claimed:'fixture',reply:null},{id:3,claimed:'fixture',reply:9}]});assert.match(html,/本页有 1 项待领取任务/);
});
test('real lazy board uses shared enhanced native renderer and intent focuses native targets',async()=>{
 const base=new URL('../deploy/public-member/',import.meta.url);
 for(const file of ['original-room.mjs','preview-ripple/room-page.mjs','preview-ripple/direct-discussion.mjs'])assert.match(await readFile(new URL(file,base),'utf8'),/workspace-service\.mjs/);
 const view=await readFile(new URL('preview-ripple/room-navigation.js',base),'utf8');assert.match(view,/task-publish/);assert.match(view,/native-tasks/);assert.match(view,/intent/);
});
