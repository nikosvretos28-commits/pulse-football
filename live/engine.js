'use strict';
const {adapters}=require('../providers/adapters');
const {runProviderCycle}=require('./scheduler');
const {mergeObservations}=require('./merge');
const {buildCoverage}=require('../coverage/coverage');
const state={matches:[],providers:{},lastCycleAt:null,cycleRunning:false};
async function refreshLiveData(){
 if(state.cycleRunning)return {skipped:true,reason:'cycle_already_running'};
 state.cycleRunning=true;
 try{
  const result=await runProviderCycle(adapters,12000);
  const successful=result.records;
  // Retain the last known verified observations when one provider times out or is unavailable.
  const previous=state.matches;
  state.matches=mergeObservations([...previous,...successful]);
  state.providers=Object.fromEntries(result.providers.map(p=>[p.provider,{status:p.status,fixtures:p.fixtures,error:p.error,detail:p.detail,lastAttemptAt:result.completedAt}]));
  state.lastCycleAt=result.completedAt;
  return {matches:state.matches.length,providers:state.providers,completedAt:state.lastCycleAt};
 }finally{state.cycleRunning=false;}
}
function getLiveState(){return {matches:state.matches,lastCycleAt:state.lastCycleAt,providers:state.providers,cycleRunning:state.cycleRunning};}
function getCoverage(){return buildCoverage(state.matches);}
module.exports={refreshLiveData,getLiveState,getCoverage};
