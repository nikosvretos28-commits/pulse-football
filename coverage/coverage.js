'use strict';

function buildCoverage(fixtures) {
  const result = new Map();
  for (const fixture of fixtures || []) {
    const competition = fixture.competitionId || fixture.competitionName || 'unknown';
    if (!result.has(competition)) result.set(competition, {
      competition,
      fixtures: 0,
      stats: Object.create(null)
    });
    const row = result.get(competition);
    row.fixtures += 1;
    for (const [key, observation] of Object.entries(fixture.observations || {})) {
      row.stats[key] ||= { available: 0, missing: 0 };
      if (observation && observation.value !== null && observation.value !== undefined) row.stats[key].available += 1;
      else row.stats[key].missing += 1;
    }
  }
  return [...result.values()].map(row => ({
    ...row,
    stats: Object.fromEntries(Object.entries(row.stats).map(([key, counts]) => [key, {
      ...counts,
      coveragePct: row.fixtures ? Math.round(counts.available / row.fixtures * 1000) / 10 : 0
    }]))
  }));
}

module.exports = { buildCoverage };
