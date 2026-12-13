'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {normalizeFixture}=require('../providers/http-adapter');
const {runProviderCycle}=require('../live/scheduler');
const {buildCoverage}=require('../coverage/coverage');
const {mergeObservations}=require('../live/merge');

test('provider fixture normalization never invents missing SOT',()=>{
 const f=normalizeFixture({id:1,home:{name:'A'},away:{name:'B'},league:{id:9,name:'League'},stats:{}},'demo');
 assert.equal(f.observations.shotsOnTarget,null);
 assert.equal(f.observations.corners,null);
});
test('independent providers settle without blocking each other',async()=>{
 const result=await runProviderCycle({fast:async()=>[{id:1}],broken:async()=>{throw new Error('offline')}});
 assert.equal(result.providers.find(x=>x.provider==='fast').status,'ok');
 assert.equal(result.providers.find(x=>x.provider==='broken').status,'error');
 assert.equal(result.records.length,1);
});
test('coverage reports SOT availability per competition',()=>{
 const rows=buildCoverage([{competitionId:'L1',observations:{shotsOnTarget:{value:1}}},{competitionId:'L1',observations:{shotsOnTarget:null}}]);
 assert.equal(rows[0].stats.shotsOnTarget.available,1);
 assert.equal(rows[0].stats.shotsOnTarget.missing,1);
 assert.equal(rows[0].stats.shotsOnTarget.coveragePct,50);
});
test('merge retains observations from separate sources',()=>{
 const rows=mergeObservations([
 {provider:'a',providerFixtureId:'1',homeName:'A',awayName:'B',competitionName:'L',kickoffAt:'2026-01-01',observations:{shotsOnTarget:{value:2}}},
 {provider:'b',providerFixtureId:'2',homeName:'A',awayName:'B',competitionName:'L',kickoffAt:'2026-01-01',observations:{corners:{value:4}}}
 ]);
 assert.equal(rows.length,1);
 assert.equal(rows[0].observations.shotsOnTarget.length,1);
 assert.equal(rows[0].observations.corners.length,1);
});
