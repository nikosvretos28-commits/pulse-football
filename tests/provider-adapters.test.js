'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {parseStats,normalize}=require('../providers/adapters');
const {mergeObservations}=require('../live/merge');
const {buildCoverage}=require('../coverage/coverage');

test('provider-specific statistic shapes preserve real zero and missing side',()=>{
 const goal=parseStats({data:{match:{fullTime:[{type:'Shots on target',home:0,away:3},{type:'Corner Kicks',home:4,away:2}]}}},'goalapi','fixture-1','2026-12-13T03:00:00Z');
 assert.equal(goal.shotsOnTarget.home.value,0);
 assert.equal(goal.shotsOnTarget.away.value,3);
 assert.equal(goal.corners.home.value,4);
 const soccer=parseStats({data:{stats:{shots_on_target:{all:{home:2,away:0}},expected_goals:{all:{home:1.2,away:0.4}}}}},'soccerdata','fixture-2');
 assert.equal(soccer.shotsOnTarget.away.value,0);
 assert.equal(soccer.xg.home.value,1.2);
 const pitch=parseStats({data:{stats:{shots_on_target:{home:5,away:2}}}},'pitchapi','fixture-3');
 assert.equal(pitch.shotsOnTarget.home.value,5);
});

test('normalizer accepts documented live fixture shapes',()=>{
 const goal=normalize('goalapi',{id:'g1',homeTeamName:'Home FC',awayTeamName:'Away FC',leagueName:'League',countryName:'Country',kickoffUtc:'2026-12-13T02:00:00Z',matchElapsed:61});
 assert.equal(goal.homeName,'Home FC');assert.equal(goal.competitionName,'League');assert.equal(goal.minute,61);
 const soccer=normalize('soccerdata',{id:'s1',home_team:{name:'Home'},away_team:{name:'Away'},competition:{id:'c1',name:'League'},utc_date:'2026-12-13T02:00:00Z',status:'live'});
 assert.equal(soccer.awayName,'Away');assert.equal(soccer.competitionId,'c1');
});

test('runtime merge flattens fixture metadata and only marks SOT covered when both sides exist',()=>{
 const at='2026-12-13T03:00:00Z';
 const merged=mergeObservations([
  {provider:'pitchapi',providerFixtureId:'p1',homeName:'Home',awayName:'Away',competitionId:'c1',competitionName:'League',kickoffAt:at,observations:{shotsOnTarget:{provider:'pitchapi',observedAt:at,home:{value:0,provider:'pitchapi',observedAt:at},away:{value:2,provider:'pitchapi',observedAt:at}}}},
  {provider:'goalapi',providerFixtureId:'g1',homeName:'Home',awayName:'Away',competitionId:'c1',competitionName:'League',kickoffAt:at,observations:{corners:{provider:'goalapi',observedAt:at,home:{value:1,provider:'goalapi',observedAt:at},away:{value:3,provider:'goalapi',observedAt:at}}}}
 ]);
 assert.equal(merged.length,1);assert.equal(merged[0].homeName,'Home');assert.equal(merged[0].sources.length,2);
 const coverage=buildCoverage(merged)[0];assert.equal(coverage.stats.shotsOnTarget.available,1);
 assert.equal(merged[0].observations.shotsOnTarget[0].home.value,0);
});

test('one-sided SOT is missing coverage, not a complete match',()=>{
 const at='2026-12-13T03:00:00Z';
 const merged=mergeObservations([{provider:'sportscore',providerFixtureId:'s1',homeName:'Home',awayName:'Away',competitionName:'League',kickoffAt:at,observations:{shotsOnTarget:{provider:'sportscore',observedAt:at,home:{value:0,provider:'sportscore',observedAt:at}}}}]);
 const coverage=buildCoverage(merged)[0];assert.equal(coverage.stats.shotsOnTarget.available,0);assert.equal(coverage.stats.shotsOnTarget.missing,1);
});
