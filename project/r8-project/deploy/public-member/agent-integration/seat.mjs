export const seat=Object.freeze({userId:'676f6e6772616e67626f7431',podId:'7075626c6963726f6f6d3031',instanceId:'gongrang-public-1',agentName:'gongrang'});
// PG2-native equivalent of the three eligibility predicates, behind one read-only function.
export function publicSeat(pool){return {async resolveMention(h){if(h!=='@gongrang')return null;const {rows}=await pool.query({text:'select public.agent_eligible() ok',query_timeout:1000});return rows[0]?.ok?seat:null;},async roster(){return await this.resolveMention('@gongrang')?[{handle:'@gongrang',kind:'agent'}]:[];}};}
export const publicMember=id=>id===seat.userId?'@gongrang':id;
