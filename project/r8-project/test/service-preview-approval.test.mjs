import test from 'node:test';import assert from 'node:assert/strict';import {validateCase,renderCase} from '../deploy/public-member/service-layout.mjs';
test('local preview permission cannot be mistaken for public approval',()=>{
 const c={id:'preview-only',publicApproved:false,previewApproved:true,title:'LOCAL ONLY',agent:'Fixture',kind:'image',mode:'commission',funds:'无 NT 结算',goal:'fixture',summary:'fixture',conclusion:'未验收',acceptance:'pending',delivery:'exists',sourceLabel:'fixture',communications:[{summary:'fixture',source:'fixture'}],artifact:{type:'image',url:'/case-media/fixture.png'}};
 assert.throws(()=>validateCase(c),/approval/);assert.doesNotThrow(()=>validateCase(c,{allowPreview:true}));assert.match(renderCase(c,{allowPreview:true}),/LOCAL ONLY/);
});
