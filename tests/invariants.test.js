'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeStats } = require('../providers/contract');
const { mergeObservations } = require('../live/merge');
const { buildCoverage } = require('../coverage/coverage');
const { getAlertPolicy } = require('../alerts/policy');

test('missing SOT remains null and explicit zero remains zero', () => {
  const stats = normalizeStats({ shotsOnTarget: 0 }, 'test-provider', new Date().toISOString());
  assert.equal(stats.shotsOnTarget.value, 0);
  assert.equal(stats.shots.value, null);
});

test('stat observations retain provenance', () => {
  const stats = normalizeStats({ shotsOnTarget: 3 }, 'provider-a', '2026-12-12T10:00:00Z');
  assert.equal(stats.shotsOnTarget.provider, 'provider-a');
  assert.equal(stats.shotsOnTarget.observedAt, '2026-12-12T10:00:00Z');
});

test('fixture merge keeps independent provider observations', () => {
  const merged = mergeObservations([
    { provider: 'a', providerFixtureId: '1', homeName: 'Alpha', awayName: 'Beta', competitionName: 'League', kickoffAt: '2026-12-12T10:00:00Z', observations: { shotsOnTarget: { value: 2, provider: 'a' } } },
    { provider: 'b', providerFixtureId: '1', homeName: 'Alpha', awayName: 'Beta', competitionName: 'League', kickoffAt: '2026-12-12T10:00:00Z', observations: { corners: { value: 4, provider: 'b' } } }
  ]);
  assert.equal(merged.length, 1);\n  assert.deepEqual(merged[0].sources, ['a', 'b']);\n  assert.equal(merged[0].observations.shotsOnTarget[0].value, 2);\n  assert.equal(merged[0].observations.corners[0].value, 4);
});

test('coverage reports statistic-level coverage', () => {
  const rows = buildCoverage([{ competitionName: 'League X', observations: {
    shotsOnTarget: { value: 2 }, corners: null
  } }]);
  assert.equal(rows[0].stats.shotsOnTarget.coveragePct, 100);
  assert.equal(rows[0].stats.corners.coveragePct, 0);
});

test('alerts remain disabled with no thresholds', () => {
  const policy = getAlertPolicy();
  assert.equal(policy.enabled, false);
  assert.deepEqual(policy.definitions, []);
});
