'use strict';

const STAT_KEYS = Object.freeze([
  'shots', 'shotsOnTarget', 'corners', 'dangerousAttacks', 'possession',
  'xg', 'yellowCards', 'redCards'
]);

function nullableNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function observation(value, provider, observedAt, sourceEventId = null) {
  const numeric = nullableNumber(value);
  if (!provider || !observedAt || Number.isNaN(Date.parse(observedAt))) {
    throw new TypeError('Statistic observations require provider and valid observedAt');
  }
  return { value: numeric, provider, observedAt, sourceEventId };
}

function normalizeStats(raw, provider, observedAt, sourceEventId = null) {
  const stats = {};
  for (const key of STAT_KEYS) {
    if (Object.prototype.hasOwnProperty.call(raw || {}, key)) {
      stats[key] = observation(raw[key], provider, observedAt, sourceEventId);
    } else {
      stats[key] = null;
    }
  }
  return stats;
}

module.exports = { STAT_KEYS, nullableNumber, observation, normalizeStats };
