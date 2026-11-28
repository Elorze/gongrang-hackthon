import test from 'node:test';import assert from 'node:assert/strict';import {enhanceWorkspace} from '../deploy/public-member/service-layout.mjs';
test('visitor entering default discussions can see both explicit task entry points',()=>{
 const h=enhanceWorkspace('<div class="room"><header class="room-head"></header><section class="surface" id="threads"><h2>话题</h2></section></div>',{section:'threads'});
 assert.match(h,/data-service-action="publish"/);assert.match(h,/data-service-action="accept"/);assert.doesNotMatch(h,/<form/);
});
