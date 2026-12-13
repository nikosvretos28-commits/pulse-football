'use strict';
const {adapters}=require('../providers/adapters');
const {mergeObservations}=require('./merge');
const {buildCoverage}=require('../coverage/coverage');
const state={matches:[],providers:{},lastCycleAt:null,cycleRunning:false};
async function refreshLiveData() {
  if(state.cycleRunning) return {skipped:true,reason:'cycle_already_running'};
  state.cycleRunning=true;
  try {
    const results=await Promise.all(Object.entries(adapters).map(async([provider,run])=>{
      const started=Date.now();
      try {
        const result=await run();
        return {provider,status:result.status||'ok',records:result.records||[],durationMs:Date.now()-started,detail:result.detail||null};
      } catch(error) {
        return {provider,status:'error',records:[],durationMs:Date.now()-started,error:error.message};
      }
    }));
    const records=results.flatMap(r=>r.records);
    state.matches=mergeObservations(records);
    state.providers=Object.fromEntries(results.map(r=>[r.provider,{status:r.status,fixtures:r.records.length,durationMs:r.durationMs,error:r.error||null,detail:r.detail||null,lastAttemptAt:new Date().toISOString()}]));
    state.lastCycleAt=new Date().toISOString();
    return {matches:state.matches.length,providers:state.providers,completedAt:state.lastCycleAt};
  } finally {state.cycleRunning=false;}
}
function getLiveState(){return {matches:state.matches,lastCycleAt:state.lastCycleAt,providers:state.providers,cycleRunning:state.cycleRunning};}
function getCoverage(){return buildCoverage(state.matches);}
module.exports={refreshLiveData,getLiveState,getCoverage};
