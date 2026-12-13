'use strict';
function readPath(value,path){return String(path||'').split('.').filter(Boolean).reduce((v,k)=>v==null?undefined:v[k],value);}
function first(obj,keys){for(const key of keys){if(!key)continue;const value=readPath(obj,key);if(value!==undefined&&value!==null)return value;}return null;}
function asArray(value){return Array.isArray(value)?value:value==null?[]:[value];}
function numberOrNull(value){if(value===null||value===undefined||value==='')return null;const n=Number(String(value).replace('%','').replace(',','.'));return Number.isFinite(n)&&n>=0?n:null;}
function teamLabel(value){return typeof value==='string'?value:first(value,['name','displayName','display_name','shortName'])||'';}
function sideObservation(home,away,provider,observedAt,id){
 if(home===null&&away===null)return null;
 return {home:home===null?null:{value:home,provider,observedAt,sourceEventId:String(id)},away:away===null?null:{value:away,provider,observedAt,sourceEventId:String(id)}};
}
function extractSides(stats,aliases){
 let home=null,away=null;
 for(const alias of aliases){
  home=numberOrNull(first(stats,[`home.${alias}`,`${alias}.home`,`all.home.${alias}`]));
  away=numberOrNull(first(stats,[`away.${alias}`,`${alias}.away`,`all.away.${alias}`]));
  if(home!==null||away!==null)break;
 }
 return {home,away};
}
function normalizeFixture(row,provider,map={}){
 const home=first(row,[map.home,'home','home_team','homeTeam','home_name']);
 const away=first(row,[map.away,'away','away_team','awayTeam','away_name']);
 const comp=first(row,[map.competition,'competition','league','tournament']);
 const id=first(row,[map.id,'id','fixture_id','match_id','event_id']);
 if(!teamLabel(home)||!teamLabel(away)||id==null)return null;
 const stats=first(row,[map.stats,'stats','statistics'])||{};
 const observedAt=first(row,[map.observedAt,'updated_at','updatedAt','last_updated'])||new Date().toISOString();
 const fields={
  shotsOnTarget:extractSides(stats,['shots_on_target','shotsOnTarget','sot','shots_on_goal']),
  corners:extractSides(stats,['corner_kicks','corners']),
  shots:extractSides(stats,['total_shots','shots']),
  possession:extractSides(stats,['ball_possession','possession']),
  xg:extractSides(stats,['expected_goals','xg'])
 };
 const observations={};
 for(const [key,sides] of Object.entries(fields))observations[key]=sideObservation(sides.home,sides.away,provider,observedAt,id);
 return {
  provider,providerFixtureId:String(id),homeName:teamLabel(home),awayName:teamLabel(away),
  competitionId:String(first(comp,['id','competition_id'])||comp||'unknown'),
  competitionName:teamLabel(comp)||String(comp||'Unknown competition'),
  country:first(row,['country.name','country','country_name'])||first(comp,['country.name','country','country_name'])||null,
  flag:first(row,['country_flag','flag'])||first(comp,['flag','country_flag'])||null,
  kickoffAt:first(row,[map.kickoff,'kickoff','kickoff_at','start_time','date','time_utc'])||null,
  minute:numberOrNull(first(row,['minute','elapsed','elapsed_minutes'])),
  score:first(row,['score','scores'])||null,observations
 };
}
function createHttpAdapter({id,envPrefix,apiKeyEnv,defaultHeaders={}}){
 return async function fetchProvider(){
  const base=process.env[envPrefix+'_BASE_URL'],fixturesPath=process.env[envPrefix+'_LIVE_PATH'],statsPath=process.env[envPrefix+'_STATS_PATH'],key=process.env[apiKeyEnv];
  if(!base||!fixturesPath||!key)return {status:'not_configured',records:[],detail:'base_url_or_live_path_or_key_missing'};
  const headers={...defaultHeaders,authorization:'Bearer '+key,'x-api-key':key,accept:'application/json'};
  const get=async url=>{const response=await fetch(url,{headers,signal:AbortSignal.timeout(10000)});if(!response.ok)throw new Error('http_'+response.status);return response.json();};
  const payload=await get(new URL(fixturesPath,base));
  const rows=asArray(readPath(payload,process.env[envPrefix+'_FIXTURES_PATH']||'data'));
  const records=[];
  for(const row of rows){
   const item=normalizeFixture(row,id);if(!item)continue;
   if(statsPath){
    try{
     const url=new URL(statsPath,base);url.searchParams.set('fixture_id',item.providerFixtureId);
     const statsPayload=await get(url);
     const stats=readPath(statsPayload,process.env[envPrefix+'_STATS_DATA_PATH']||'data');
     const normalized=normalizeFixture({...row,stats},id);
     if(normalized)item.observations=normalized.observations;
    }catch(error){item.statsFetchError=error.message;}
   }
   records.push(item);
  }
  return {status:'ok',records};
 };
}
module.exports={createHttpAdapter,normalizeFixture,readPath,numberOrNull,extractSides};
