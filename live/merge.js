'use strict';

function fixtureKey(fixture) {
  if (fixture.providerFixtureId) return `${fixture.provider}:${fixture.providerFixtureId}`;
  const parts = [fixture.homeName, fixture.awayName, fixture.competitionName, fixture.kickoffAt]
    .map(v => String(v || '').trim().toLowerCase());
  if (parts.some(v => !v)) return null;
  return parts.join('|');
}

function mergeObservations(records) {
  const matches = new Map();
  for (const record of records || []) {
    const key = fixtureKey(record);
    if (!key) continue;
    if (!matches.has(key)) matches.set(key, { ...record, sources: [record.provider] });
    else {
      const current = matches.get(key);
      current.sources = [...new Set([...current.sources, record.provider])];
      current.observations = { ...(current.observations || {}) };
      for (const [stat, value] of Object.entries(record.observations || {})) {
        if (value && value.value !== null) {
          current.observations[stat] ||= [];
          current.observations[stat].push(value);
        }
      }
    }
  }
  return [...matches.values()];
}

module.exports = { fixtureKey, mergeObservations };
