'use strict';

function normalizedFixtureKey(fixture) {
  const values = [fixture.homeName, fixture.awayName, fixture.competitionName, fixture.kickoffAt]
    .map(value => String(value || '').trim().toLowerCase());
  if (values.some(value => !value)) return null;
  return values.join('|');
}

function fixtureKey(fixture) {
  return normalizedFixtureKey(fixture) || (fixture.provider && fixture.providerFixtureId
    ? `${fixture.provider}:${fixture.providerFixtureId}` : null);
}

function mergeObservations(records) {
  const matches = new Map();
  for (const record of records || []) {
    const key = fixtureKey(record);
    if (!key) continue;
    if (!matches.has(key)) {
      const observations = {};
      for (const [stat, value] of Object.entries(record.observations || {})) {
        observations[stat] = value == null ? [] : [value];
      }
      matches.set(key, {
        ...record,
        observations,
        sources: record.provider ? [record.provider] : [],
        providerFixtureIds: record.provider && record.providerFixtureId
          ? { [record.provider]: record.providerFixtureId } : {}
      });
      continue;
    }
    const current = matches.get(key);
    current.sources = [...new Set([...current.sources, ...(record.provider ? [record.provider] : [])])];
    if (record.provider && record.providerFixtureId) {
      current.providerFixtureIds[record.provider] = record.providerFixtureId;
    }
    for (const [stat, value] of Object.entries(record.observations || {})) {
      current.observations[stat] ||= [];
      if (value !== null && value !== undefined) current.observations[stat].push(value);
    }
  }
  return [...matches.values()];
}

module.exports = { fixtureKey, mergeObservations };
