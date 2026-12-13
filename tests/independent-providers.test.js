'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { runIndependentProviders, CORE_PROVIDERS } = require('../providers/independent-runner');
const { mergeProviderObservations } = require('../live/observations');
const { buildSotCoverage } = require('../coverage/sot-coverage');

test('all four providers are invoked independently in the same cycle', async () => {
  const called = [];
  const adapters = Object.fromEntries(CORE_PROVIDERS.map(name => [name, async () => {
    called.push(name);
    return [];
  }]));
  const result = await runIndependentProviders(adapters);
  assert.deepEqual(new Set(called), new Set(CORE_PROVIDERS));
  assert.equal(result.providers.length, 4);
});

test('one failed provider does not block the other providers', async () => {
  const adapters = Object.fromEntries(CORE_PROVIDERS.map(name => [name, async () => {
    if (name === 'sportscore') throw new Error('provider down');
    return [{ fixture: { homeName: 'A', awayName: 'B', competitionName: 'League', kickoffAt: '2026-12-13T12:00:00Z' }, providerFixtureId: name, observations: {} }];
  }]));
  const result = await runIndependentProviders(adapters);
  assert.equal(result.providers.find(x => x.provider === 'sportscore').status, 'error');
  assert.equal(result.records.length, 3);
});

test('missing SOT remains missing and league coverage is explicit', () => {
  const matches = mergeProviderObservations([
    { provider: 'pitchapi', providerFixtureId: '1', fixture: { homeName: 'A', awayName: 'B', competitionName: 'League', kickoffAt: '2026-12-13T12:00:00Z' }, observations: {} },
    { provider: 'goalapi', providerFixtureId: '1', fixture: { homeName: 'A', awayName: 'B', competitionName: 'League', kickoffAt: '2026-12-13T12:00:00Z' }, observations: { homeShotsOnTarget: [{ provider: 'goalapi', value: 0, observedAt: '2026-12-13T12:01:00Z' }], awayShotsOnTarget: [{ provider: 'goalapi', value: 2, observedAt: '2026-12-13T12:01:00Z' }] } }
  ]);
  const coverage = buildSotCoverage(matches)[0];
  assert.equal(coverage.matches, 1);
  assert.equal(coverage.withSot, 1);
  assert.equal(coverage.sotCoveragePct, 100);
  assert.equal(matches[0].observations.homeShotsOnTarget[0].value, 0);
});

test('no SOT observation is fabricated when providers return none', () => {
  const coverage = buildSotCoverage([{ competitionName: 'No data league', sources: [], observations: {} }])[0];
  assert.equal(coverage.withSot, 0);
  assert.equal(coverage.withoutSot, 1);
  assert.equal(coverage.sotCoveragePct, 0);
});
