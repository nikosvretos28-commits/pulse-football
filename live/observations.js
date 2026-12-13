'use strict';

const { fixtureKey } = require('./merge');

function mergeProviderObservations(records) {
  const matches = new Map();
  for (const record of records || []) {
    const fixture = record && record.fixture;
    if (!fixture) continue;
    const key = fixtureKey({
      homeName: fixture.homeName,
      awayName: fixture.awayName,
      competitionName: fixture.competitionName,
      kickoffAt: fixture.kickoffAt
    }) || (record.provider && record.providerFixtureId ? record.provider + ':' + record.providerFixtureId : null);
    if (!key) continue;
    let match = matches.get(key);
    if (!match) {
      match = { ...fixture, sources: [], observations: {} };
      matches.set(key, match);
    }
    if (record.provider && !match.sources.includes(record.provider)) match.sources.push(record.provider);
    for (const [stat, incoming] of Object.entries(record.observations || {})) {
      if (!incoming || incoming.value == null) continue;
      const current = match.observations[stat];
      if (!current) match.observations[stat] = [incoming];
      else if (!current.some(item => item.provider === incoming.provider && item.observedAt === incoming.observedAt)) current.push(incoming);
    }
  }
  return [...matches.values()];
}

function selectLatestObservation(observations) {
  return (Array.isArray(observations) ? observations : [])
    .filter(item => item && item.value != null && Number.isFinite(Date.parse(item.observedAt)))
    .sort((a, b) => Date.parse(b.observedAt) - Date.parse(a.observedAt))[0] || null;
}

module.exports = { mergeProviderObservations, selectLatestObservation };
