// Editorial examples for the guest graph only. No accounts or tenant records.
import {nodes as original, edges as originalEdges} from './network-data.js';
import {createProfiles as originalProfiles} from './person-data.mjs?v=5';
// Within each circle, each role works with its original counterpart and
// adjacent roles form three complementary pairs. Four named bridges follow.
const circles=[
 ['雨水收集员:雨量日志','堆肥温度记录员:温度曲线','物候观察员:萌芽日历','种袋绘制员:种袋图样','苗床轮值员:浇灌交班表','树叶拓印员:叶脉图谱'],
 ['路标绘制员:园区路标','口述校对员:口述校样','鸟鸣编目员:鸟声索引','光影采样员:林下光影册','旧布拼接员:拼布样片','展签撰写员:展签草稿'],
 ['地图制作者:步道底图','档案编目员:藏品索引','触读制图员:触感图例','水位制图员:水位图','工具标记员:工具标签','双语注释员:双语词条'],
 ['散步召集员:散步路线单','故事收集员:街坊故事卡','共读选篇员:共读选页','余料分类员:余料清单','静角布置员:安静角平面图','回访记录员:回访手记']
];
const samples=circles.flatMap((rows,circle)=>rows.map((row,i)=>{const id=original.length+circle*6+i,[role,resource]=row.split(':');return {id,circle,label:`示例角色${id+1}`,role,resource};}));
// Each existing role gains an editorial partner to document or teach its work.
const partners=[...originalProfiles(original),...samples].map((p,i)=>{
 const resource=i<24?p.resources[1].title:p.resource;
 return {id:48+i,circle:(i<24?original[i]:samples[i-24]).circle,label:`示例角色${49+i}`,
 role:`${resource}${i%2?'整理员':'导览员'}`,resource:`${resource}${i%2?'索引':'入门页'}`};
});
// Each two-person field team extends one existing example's resource:
// source → field tester → reviewer. One new tie per new person.
const prior=[...original,...samples,...partners];
const sources=[...samples,...partners].slice(0,52);
const teams=sources.flatMap((s,i)=>['试用员','复核员'].map((suffix,k)=>{
 const id=prior.length+i*2+k;
 return {id,circle:s.circle,label:`示例角色${id+1}`,role:s.resource+suffix,
 resource:s.resource+(k?'复核单':'试用手记')};
}));
export const nodes=[...prior,...teams];
export const edges=[...originalEdges,...samples.map((s,i)=>[i,s.id]),...samples.filter((_,i)=>i%2===0).map(s=>[s.id,s.id+1]),[24,39],[26,32],[30,42],[35,41],...partners.map(p=>[p.id-48,p.id]),...partners.filter((_,i)=>i%2===0).map(p=>[p.id,p.id+1]),...teams.map((p,i)=>[i%2?p.id-1:sources[i/2].id,p.id])];
export function createProfiles(){return [...originalProfiles(original),...[...samples,...partners,...teams].map(({id,label,role,resource})=>({id,label,role,notice:'虚构示例角色，非真实人物',contact:'无（示例）',bio:`尝试和伙伴一起制作${resource}。`,longBio:`在这个共学示例中，${role}把现场观察整理成${resource}，供下一位伙伴接续。`,experiences:[{title:'现场记录',text:`拟定${resource}的记录方式。`},{title:'交换手记',text:'与同组角色对照两份记录。'}],resources:[{title:'共同观察',text:'示例能力，不提供真实服务。'},{title:resource,text:'虚构的共学材料。'}]}))];}
