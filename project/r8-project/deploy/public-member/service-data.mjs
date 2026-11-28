// Only coordinator-approved, minimally redacted public material. No raw private evidence imports.
import {readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const data=JSON.parse(readFileSync(new URL('./service-cases.json',import.meta.url),'utf8'));
const route=file=>'/case-media/'+file;
export const cases=data.cases.map(c=>{
 const primary=c.artifacts.find(a=>a.file===c.cover)||c.artifacts[0];
 const kind=primary.kind==='text'?'article':primary.kind;
 const artifact={type:kind,url:route(primary.file),label:primary.label,...(kind==='video'?{poster:route(primary.poster)}:{}),...(kind==='article'?{text:readFileSync(new URL('./service-assets/'+primary.file,import.meta.url),'utf8')}:{})};
 return {id:c.id,publicApproved:true,title:c.id==='stanley-guava-copy'?'Stanley · 三版朋友圈文案':c.title,agent:c.agent,kind,mode:c.mode,modeLabel:c.modeLabel,funds:c.fundsLabel,goal:c.requirement,summary:c.deliverable,conclusion:c.conclusion,acceptance:'未记录最终质量验收',delivery:c.outputLabel,sourceLabel:data.communicationNotice,communications:c.communication.map(n=>({summary:n.summary,source:n.stage+' · '+c.executionChannel})),artifact,artifacts:c.artifacts.map(a=>({type:a.kind==='text'?'article':a.kind,url:route(a.file),label:a.label})),userFeedback:c.userFeedback,contentNote:c.contentNote,contributors:c.contributors,executionChannel:c.executionChannel};
});
export const capabilities=data.cases.map(c=>({id:c.id,name:c.agent+' · '+c.agentRole,status:'已实测试用 · 自动调用未开放',input:c.input,action:c.capability,output:c.deliverable,invocation:c.invocation}));
const hashes=Object.fromEntries(data.cases.flatMap(c=>c.artifacts.map(a=>[a.file,a.sha256])));
hashes['hypit-guava-poster.jpg']='b06635d8a64e2bb77d1ee98b6e5f5fdea76fe8867b7a01f28f37349c094d164c';

// Owner-authorized deterministic preview derivatives; originals remain unchanged downloads.
hashes['gamma-guava-revision-384.webp']='0bd5ce173190c306c682f0ef0a460bcb15625e33ca698bcedf385f4228cd1f23';
hashes['gamma-guava-revision-768.webp']='776807039cdd4a3a484d7bc216032a6e08ca1b3060e2a05251b5326f0cd67c97';
export const media=Object.entries(hashes).map(([file,sha256])=>({url:route(file),file:fileURLToPath(new URL('./service-assets/'+file,import.meta.url)),sha256,publicApproved:true}));
