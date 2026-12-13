'use strict';
function withTimeout(task,timeoutMs){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('provider_timeout')),timeoutMs);
  Promise.resolve().then(task).then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});
 });
}
async function runProviderCycle(adapters,timeoutMs=12000){
 const settled=await Promise.all(Object.entries(adapters||{}).map(async([provider,adapter])=>{
  try{
   const result=await withTimeout(adapter,timeoutMs);
   return {provider,status:result?.status||'ok',records:Array.isArray(result)?result:(result?.records||[]),detail:result?.detail||null};
  }catch(error){return {provider,status:error?.message==='provider_timeout'?'timeout':'error',error:error?.message==='provider_timeout'?'timeout':'provider_error',records:[]};}
 }));
 return {completedAt:new Date().toISOString(),providers:settled.map(({provider,status,error,detail,records})=>({provider,status,error:error||null,detail:detail||null,fixtures:records.length})),records:settled.flatMap(x=>x.records)};
}
module.exports={runProviderCycle,withTimeout};
