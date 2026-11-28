import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {cases,capabilities,media} from '../deploy/public-member/service-data.mjs';import {renderCase,serviceCSS} from '../deploy/public-member/service-layout.mjs';
test('approved exact three supplier cases preserve outputs, modes and non-acceptance, never invent current calling',()=>{
 assert.equal(cases.length,3,'three approved cases must be installed');assert.equal(media.length,7);
 assert.deepEqual(cases.map(c=>c.agent),['Stanley','Gamma','Hypit 视频制作工作流']);
 for(const row of media)assert.equal(createHash('sha256').update(readFileSync(row.file)).digest('hex'),row.sha256);
 const h=cases.map(c=>renderCase(c)).join('');
 assert.match(h,/直接委托 · 试用/);assert.match(h,/官网后续修改稿/);assert.match(h,/接口试用原稿/);assert.match(h,/gamma-guava-api.png/);assert.match(h,/gamma-guava-revision.png/);
 assert.match(h,/MiniMax H3/);assert.match(h,/平台未核验相关产品资质/);assert.doesNotMatch(h,/已验收成功|已质押完成|@stanley|@gamma/);
 assert.ok(capabilities.every(c=>c.invocation.includes('尚未开放')||c.invocation.includes('不会自动')));
});
test('production media bridge and CSP expose only exact media while preserving HEAD semantics',()=>{
 const base=new URL('../deploy/public-member/',import.meta.url);
 const source=readFileSync(new URL('preview-ripple/cloud-production.mjs',base),'utf8');assert.match(source,/createCaseMedia/);assert.match(source,/caseMedia\(q,r\)/);
 const policy=readFileSync(new URL('preview-ripple/production-policy.mjs',base),'utf8');assert.match(policy,/originalMethod/);
 const css=readFileSync(new URL('preview-ripple/cloud-ui.mjs',base),'utf8');assert.match(css,/media-src 'self'/);
});

test('video reserves native control space before slow or background metadata loads',()=>{assert.match(serviceCSS,/\.service-case video\{aspect-ratio:1 \/ 1;height:auto;min-height:120px/);});
