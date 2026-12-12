'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { windowDelta } = require('../analytics/rolling-windows');

test('rolling window uses real same-provider snapshots', () => {
  const result = windowDelta([
    { value: 4, provider: 'p1', observedAt: '2026-12-12T10:00:00Z' },
    { value: 7, provider: 'p1', observedAt: '2026-12-12T10:05:00Z' }
  ], 5, Date.parse('2026-12-12T10:05:00Z'));
  assert.equal(result.value, 3);
  assert.equal(result.provider, 'p1');
});

test('rolling window is unavailable when baseline is missing', () => {
  assert.equal(windowDelta([
    { value: 7, provider: 'p1', observedAt: '2026-12-12T10:05:00Z' }
  ], 5, Date.parse('2026-12-12T10:05:00Z')), null);
});

test('rolling window never mixes provider snapshots', () => {
  assert.equal(windowDelta([
    { value: 4, provider: 'p1', observedAt: '2026-12-12T10:00:00Z' },
    { value: 7, provider: 'p2', observedAt: '2026-12-12T10:05:00Z' }
  ], 5, Date.parse('2026-12-12T10:05:00Z')), null);
});
