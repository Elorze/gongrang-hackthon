import {workspaceMarkup} from '../workspace-service.mjs';
export async function roomPage(url,tenant,adapt,state={}){
 const q=url.searchParams.get('q')||'', post=url.searchParams.get('post'),older=url.searchParams.get('older'), after=url.searchParams.get('after');const section=url.searchParams.get('section')||'threads';
 if(!['directory','board','chat','threads','search'].includes(section)||q.length>120||[post,older].some(v=>v!==null&&!/^[1-9]\d{0,8}$/.test(v))||after!==null&&!(section==='directory'?/^[a-zA-Z0-9_-]{1,64}$/:/^[1-9]\d{0,8}$/).test(after))return null;
 let rows=[],people=[],tasks=[],hits=[],next=null;
 if(section==='chat'||section==='threads'){rows=await tenant.messagePage(after);if(rows.length>20){rows.pop();next=rows.at(-1).id}}
 if(section==='directory'){const page=await tenant.peoplePage(after);people=page.people;next=page.next}
 if(section==='board'){if(state.signed)rows=(await tenant.messagePage(null)).slice(0,20);tasks=await tenant.boardPage(after);if(tasks.length>5){tasks.pop();next=tasks.at(-1).id}}
 if(section==='search')hits=post?await tenant.source(post):await tenant.search(q,older);
 // The native renderer derives task permissions from actual pod membership, not merely a session.
 if(state.signed&&section!=='directory')people=await tenant.people();
 const html=adapt(workspaceMarkup(rows,!!state.signed,false,people,{tasks,hits,post,q,actor:state.actor},section));
 return next===null?html:html.replace('</section>',()=>'<a class="next-page" href="/v2/public?section='+section+'&amp;after='+encodeURIComponent(next)+'#'+section+'">下一页</a></section>');
}
