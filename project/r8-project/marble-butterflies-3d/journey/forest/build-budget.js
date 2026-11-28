// Share the CPU with the opening and input during deterministic habitat construction.
let deadline=0;
export function overBudget(){return performance.now()>=deadline;}
export async function paintOpportunity(){if(globalThis.scheduler?.yield)await scheduler.yield();else await new Promise(r=>setTimeout(r,0));deadline=performance.now()+7;}
