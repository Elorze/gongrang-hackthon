import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('current navigation state follows the rendered section instead of the default topic',()=>{
 const s=readFileSync(new URL('../deploy/public-member/preview-ripple/room-view.js',import.meta.url),'utf8');
 assert.match(s,/aria-current/);assert.match(s,/url.searchParams.get\('section'\)/);
});
test('reader pause controls both CSS and opening-backed paths without changing default motion',()=>{
 const n=readFileSync(new URL('../deploy/public-member/preview-ripple/room-navigation.js',import.meta.url),'utf8');
 const s=readFileSync(new URL('../deploy/public-member/preview-ripple/settled-paper.mjs',import.meta.url),'utf8');
 assert.match(n,/--mycelium-play/);assert.match(n,/roomMotion/);assert.match(n,/恢复背景动态/);assert.match(s,/scene.dataset.roomMotion==='paused'/);
});
test('video exposes verified visual text description without pretending audio captions',()=>{
 const h=renderCase(cases.find(c=>c.kind==='video'));assert.match(h,/aria-describedby="case-video-description-/);assert.match(h,/屏幕文案\/画面说明，非音轨转录/);assert.match(h,/音轨字幕尚待核对/);assert.match(h,/一口，切换度假模式/);assert.equal((h.match(/data-video-scene/g)||[]).length,10);
});
test('responsive previews keep original downloads and use exact-approved derived resources',()=>{
 const h=renderCase(cases.find(c=>c.kind==='image'));assert.match(h,/srcset=/);assert.match(h,/sizes=/);assert.match(h,/gamma-guava-revision.png\?download=1/);assert.match(h,/gamma-guava-revision-384.webp/);
});
import {enhanceWorkspace,renderCase,serviceCSS} from '../deploy/public-member/service-layout.mjs';
import {workspaceMarkup} from '../deploy/public-member/workspace-ui.mjs';
import {cases,capabilities} from '../deploy/public-member/service-data.mjs';
test('every transformed opening inline script retains an exact CSP hash without unsafe-inline',async()=>{
 const {scenes}=await import('../deploy/public-member/preview-ripple/cloud-ui.mjs');const {createHash}=await import('node:crypto');
 for(const path of ['/','/journey/sage-honey.html']){
  const row=scenes.get(path),csp=row.headers['Content-Security-Policy'];assert.doesNotMatch(csp.split('script-src')[1].split(';')[0],/unsafe-inline/);
  for(const m of String(row.body).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)){if(!m[1].trim())continue;const hash='sha256-'+createHash('sha256').update(m[1]).digest('base64');assert.ok(csp.includes(hash),'exact transformed opening hash required: '+hash)}
 }
});
test('real cases and capabilities precede native historical tasks in DOM reading order',()=>{
 const h=enhanceWorkspace(workspaceMarkup([],false,false,[],{tasks:[],hits:[]},'board'),{section:'board',cases,capabilities});
 assert.ok(h.indexOf('class="service-showcase"')<h.indexOf('id="native-tasks"'),'real case overview must precede historical native tasks');
 assert.ok(h.indexOf('class="service-catalog"')<h.indexOf('id="native-tasks"'),'capability inputs and outputs must precede native history');
 assert.match(h,/class="service-case-grid"/);assert.match(serviceCSS,/auto-fit/);assert.match(serviceCSS,/min\(100%,\s*19rem\)/);
});
test('independent disclosure names and native media reservations survive before metadata',()=>{
 const h=cases.map(c=>renderCase(c)).join('');
 for(const c of cases)assert.ok(h.includes('查看任务过程 · '+c.agent),'summary must identify its Agent');
 assert.match(h,/<video[^>]*width="960"[^>]*height="960"/);
 assert.match(h,/<video[^>]*preload="none"/);
 assert.doesNotMatch(h,/service-case-media"><img loading="lazy"/,'new above-fold image cannot stay lazy');
 assert.match(h,/<img[^>]*width="1024"[^>]*height="1280"/);
 assert.doesNotMatch(h,/<h4>Stanley · 三版朋友圈文案<\/h4><p>/,'preview must not duplicate the case heading');
});
