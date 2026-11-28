import test from 'node:test';import assert from 'node:assert/strict';
import * as layout from '../deploy/public-member/service-layout.mjs';
const fixture={id:'fixture-only',publicApproved:true,title:'FIXTURE <img src=x onerror=alert(1)>',agent:'FIXTURE agent',kind:'article',mode:null,funds:'未资金结算',goal:'FIXTURE requirement',summary:'FIXTURE only, not a real case',conclusion:'未获用户认可',acceptance:'not-accepted',delivery:'exists',sourceLabel:'FIXTURE source, not transcript',communications:[{summary:'FIXTURE 摘要 <script>x</script>',source:'FIXTURE original reference'}],artifact:{type:'article',text:'# FIXTURE\n<script>bad()</script>',url:'/case-media/fixture.txt'}};
test('verified cases require approval, evidence and independent mode/funds/acceptance labels',()=>{
 assert.equal(typeof layout.validateCase,'function','case validator required');
 assert.throws(()=>layout.validateCase({...fixture,publicApproved:false}),/approval/);
 assert.throws(()=>layout.validateCase({...fixture,communications:[{summary:'no provenance'}]}),/source/);
 assert.throws(()=>layout.validateCase({...fixture,artifact:{...fixture.artifact,url:'javascript:alert(1)'}}),/media/);
 const html=layout.renderCase(fixture);
 assert.match(html,/形式待核对/);assert.match(html,/未资金结算/);assert.match(html,/未获用户认可/);
 assert.match(html,/查看任务过程/);assert.match(html,/沟通摘要，非逐字记录/);
 assert.doesNotMatch(html,/<script>|<img src=x/);assert.match(html,/&lt;script&gt;/);
 assert.match(html,/download/);
 const video=layout.renderCase({...fixture,kind:'video',mode:'commission',artifact:{type:'video',url:'/case-media/fixture.mp4',poster:'/case-media/fixture.png'}});
 assert.match(video,/<video[^>]*controls preload="none"/);assert.match(video,/形式：委托/);assert.doesNotMatch(video,/autoplay/);
 const stake=layout.renderCase({...fixture,mode:'stake',funds:'测试链演示，非 NT'});assert.match(stake,/形式：质押/);assert.match(stake,/测试链演示，非 NT/);
});
