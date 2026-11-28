// Entirely fictional demonstration fixture; no claims about real people.
// Four six-person circles; adjacent collaborations, paired exchanges,
// and six cross-circle bridges. Positions and membership never randomize.
const centers=[[-1.02,2.63,.05],[.9,2.72,-.12],[-.88,1.45,.18],[.96,1.4,.1]];
export const nodes=centers.flatMap((c,g)=>Array.from({length:6},(_,i)=>{
 const a=i*Math.PI/3+.2*g;return {id:g*6+i,label:`示例成员${String(g*6+i+1).padStart(2,'0')}`,circle:g,position:[c[0]+Math.cos(a)*.57,c[1]+Math.sin(a)*.41,c[2]+Math.sin(a*2+g)*.29]};
}));
export const edges=[];
for(let g=0;g<4;g++){for(let i=0;i<6;i++)edges.push([g*6+i,g*6+(i+1)%6]);for(let i=0;i<3;i++)edges.push([g*6+i,g*6+i+3]);}
edges.push([0,9],[4,13],[10,19],[15,22],[7,16],[2,21]);
