'use strict';

const CORE_PROVIDERS = Object.freeze(['sportscore', 'pitchapi', 'goalapi', 'soccerdata']);

function validObservation(value) {
  return value && typeof value === 'object' &&
    typeof value.provider === 'string' &&
    typeof value.observedAt === 'string' && Number.isFinite(Date.parse(value.observedAt)) &&
    (value.value === null || (typeof value.value === 'number' && Number.isFinite(value.value) && value.value >= 0));
}

function normalizeProviderRecord(provider, record) {
  if (!record || typeof record !== 'object') return null;
  const fixture = record.fixture || {};
  if (!fixture.homeName || !fixture.awayName || !fixture.competitionName) return null;
  const observations = {};
  for (const [stat, value] of Object.entries(record.observations || {})) {
    if (value == null) continue;
    if (!validObservation(value) || value.provider !== provider) continue;
    observations[stat] = value;
  }
  return {
    fixture: {
      id: fixture.id == null ? null : String(fixture.id),
      homeName: String(fixture.homeName),
      awayName: String(fixture.awayName),
      competitionId: fixture.competitionId == null ? null : String(fixture.competitionId),
      competitionName: String(fixture.competitionName),
      countryCode: fixture.countryCode || null,
      kickoffAt: fixture.kickoffAt || null,
      minute: Number.isFinite(Number(fixture.minute)) ? Number(fixture.minute) : null,
      score: fixture.score || null
    },
    provider,
    providerFixtureId: record.providerFixtureId == null ? null : String(record.providerFixtureId),
    observations
  };
}

// No provider is a fallback for another. All four adapters start concurrently;
// one rejection or timeout is isolated and cannot delay the other three.
async function runIndependentProviders(adapters, { timeoutMs = 12000, now = () => Date.now() } = {}) {
  const startedAt = now();
  const results = await Promise.all(CORE_PROVIDERS.map(async provider => {
    const adapter = adapters && adapters[provider];
    if (typeof adapter !== 'function') {
      return { provider, status: 'not_configured', records: [], durationMs: 0 };
    }
    let timer;
    try {
      const payload = await Promise.race([
        Promise.resolve().then(() => adapter()),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), timeoutMs); })
      ]);
      const records = (Array.isArray(payload) ? payload : []).map(row => normalizeProviderRecord(provider, row)).filter(Boolean);
      return { provider, status: 'ok', records, durationMs: Math.max(0, now() - startedAt) };
    } catch (error) {
      return { provider, status: error && error.message === 'timeout' ? 'timeout' : 'error', records: [], durationMs: Math.max(0, now() - startedAt) };
    } finally {
      clearTimeout(timer);
    }
  }));
  return {
    startedAt: new Date(startedAt).toISOString(),
    completedAt: new Date(now()).toISOString(),
    providers: results.map(({ provider, status, durationMs }) => ({ provider, status, durationMs })),
    records: results.flatMap(result => result.records)
  };
}

module.exports = { CORE_PROVIDERS, normalizeProviderRecord, runIndependentProviders };
