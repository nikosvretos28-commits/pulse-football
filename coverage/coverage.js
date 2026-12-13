'use strict';
function hasValue(value){
 if(value==null)return false;
 if(Array.isArray(value))return value.some(hasValue);
 if(typeof value!=='object')return false;
 if(Object.prototype.hasOwnProperty.call(value,'value'))return value.value!==null&&value.value!==undefined;
 if(Object.prototype.hasOwnProperty.call(value,'home')&&Object.prototype.hasOwnProperty.call(value,'away'))
  return hasValue(value.home)&&hasValue(value.away);
 return Object.values(value).some(hasValue);
}
function providerHasValue(value,provider){
 if(value==null)return false;
 if(Array.isArray(value))return value.some(item=>providerHasValue(item,provider));
 if(typeof value!=='object')return false;
 if(value.provider){
  if(value.provider!==provider)return false;
  if(Object.prototype.hasOwnProperty.call(value,'home')||Object.prototype.hasOwnProperty.call(value,'away'))
   return ['home','away'].some(side=>value[side]?.value!==null&&value[side]?.value!==undefined);
  return value.value!==null&&value.value!==undefined;
 }
 if(Object.prototype.hasOwnProperty.call(value,'home')&&Object.prototype.hasOwnProperty.call(value,'away'))
  return providerHasValue(value.home,provider)&&providerHasValue(value.away,provider);
 return Object.values(value).some(item=>providerHasValue(item,provider));
}
function completeSot(value){
 const list=Array.isArray(value)?value:[value];
 return list.some(item=>{
  if(!item||typeof item!=='object')return false;
  const hasSides=Object.prototype.hasOwnProperty.call(item,'home')||Object.prototype.hasOwnProperty.call(item,'away');
  return hasSides
   ? item.home?.value!==null&&item.home?.value!==undefined&&item.away?.value!==null&&item.away?.value!==undefined
   : hasValue(item);
 });
}
function providerHasCompleteSot(value,provider){
 const list=Array.isArray(value)?value:[value];
 return list.some(item=>{
  if(!item||item.provider!==provider)return false;
  const hasSides=Object.prototype.hasOwnProperty.call(item,'home')||Object.prototype.hasOwnProperty.call(item,'away');
  return hasSides
   ? item.home?.value!==null&&item.home?.value!==undefined&&item.away?.value!==null&&item.away?.value!==undefined
   : item.value!==null&&item.value!==undefined;
 });
}
function buildCoverage(fixtures){
 const result=new Map();
 for(const fixture of fixtures||[]){
  const competition=fixture.competitionId||fixture.competitionName||'unknown';
  if(!result.has(competition))result.set(competition,{competition,competitionName:fixture.competitionName||String(competition),country:fixture.country||null,flag:fixture.flag||null,fixtures:0,stats:Object.create(null),providers:Object.create(null)});
  const row=result.get(competition);row.fixtures++;
  const providerIds=new Set([...(fixture.sources||[]),...(fixture.provider?[fixture.provider]:[])]);
  for(const provider of providerIds){row.providers[provider]||={fixtures:0,stats:Object.create(null)};row.providers[provider].fixtures++;}
  for(const key of ['shots','shotsOnTarget','corners','dangerousAttacks','possession','xg']){
   const observation=fixture.observations?.[key];row.stats[key]||={available:0,missing:0};
   if(key==='shotsOnTarget'?completeSot(observation):hasValue(observation))row.stats[key].available++;else row.stats[key].missing++;
   for(const provider of providerIds){const p=row.providers[provider];p.stats[key]||={available:0,missing:0};if(key==='shotsOnTarget'?providerHasCompleteSot(observation,provider):providerHasValue(observation,provider))p.stats[key].available++;else p.stats[key].missing++;}
  }
 }
 return [...result.values()].map(row=>({...row,
  stats:Object.fromEntries(Object.entries(row.stats).map(([key,c])=>[key,{...c,coveragePct:row.fixtures?Math.round(c.available/row.fixtures*1000)/10:0}])),
  providers:Object.fromEntries(Object.entries(row.providers).map(([id,p])=>[id,{...p,stats:Object.fromEntries(Object.entries(p.stats).map(([key,c])=>[key,{...c,coveragePct:p.fixtures?Math.round(c.available/p.fixtures*1000)/10:0}]))}]))
 }));
}
module.exports={buildCoverage,hasValue,providerHasValue};
