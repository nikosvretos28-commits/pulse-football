'use strict';
function normalizedFixtureKey(fixture){
 const values=[fixture.homeName,fixture.awayName,fixture.competitionName,fixture.kickoffAt].map(v=>String(v||'').trim().toLowerCase());
 if(values.some(v=>!v))return null;return values.join('|');
}
function fixtureKey(fixture){return normalizedFixtureKey(fixture)||(fixture.provider&&fixture.providerFixtureId?`${fixture.provider}:${fixture.providerFixtureId}`:null);}
function providerOf(value){
 if(!value||typeof value!=='object')return null;
 if(value.provider)return value.provider;
 for(const child of Object.values(value)){const found=providerOf(child);if(found)return found;}
 return null;
}
function addObservation(list,value){
 const incoming=Array.isArray(value)?value:[value];
 for(const item of incoming){
  if(item==null)continue;
  const provider=providerOf(item);
  if(provider){const index=list.findIndex(existing=>providerOf(existing)===provider);if(index>=0)list.splice(index,1);}
  list.push(item);
 }
}
function mergeObservations(records){
 const matches=new Map();
 for(const record of records||[]){
  const key=fixtureKey(record);if(!key)continue;
  if(!matches.has(key)){
   const observations={};
   for(const [stat,value] of Object.entries(record.observations||{})){observations[stat]=[];addObservation(observations[stat],value);}
   matches.set(key,{...record,observations,sources:[...new Set([...(record.sources||[]),...(record.provider?[record.provider]:[])])],
    providerFixtureIds:{...(record.providerFixtureIds||{}),...(record.provider&&record.providerFixtureId?{[record.provider]:record.providerFixtureId}:{})}});
   continue;
  }
  const current=matches.get(key);
  current.sources=[...new Set([...current.sources,...(record.sources||[]),...(record.provider?[record.provider]:[])])];
  if(record.provider&&record.providerFixtureId)current.providerFixtureIds[record.provider]=record.providerFixtureId;
  for(const [stat,value] of Object.entries(record.observations||{})){current.observations[stat]||=[];addObservation(current.observations[stat],value);}
  for(const field of ['minute','score','country','flag'])if(record[field]!=null)current[field]=record[field];
 }
 return [...matches.values()];
}
module.exports={fixtureKey,mergeObservations,providerOf};
