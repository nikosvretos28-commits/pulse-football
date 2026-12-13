'use strict';
const { normalizeStats } = require('./contract');

function readPath(value, path) {
  return String(path || '').split('.').filter(Boolean).reduce((v, k) => v == null ? undefined : v[k], value);
}
function asArray(value) { return Array.isArray(value) ? value : value == null ? [] : [value]; }
function numberOrNull(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).replace('%','').replace(',','.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
}
function first(obj, keys) {
  for (const k of keys) if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
  return null;
}
function teamLabel(v) { return typeof v === 'string' ? v : first(v,['name','displayName','display_name','shortName']) || ''; }
function normalizeFixture(row, provider, map = {}) {
  const home = first(row,[map.home,'home','home_team','homeTeam','home_name']);
  const away = first(row,[map.away,'away','away_team','awayTeam','away_name']);
  const comp = first(row,[map.competition,'competition','league','tournament']);
  const id = first(row,[map.id,'id','fixture_id','match_id','event_id']);
  if (!teamLabel(home) || !teamLabel(away) || id == null) return null;
  const rawStats = first(row,[map.stats,'stats','statistics']) || {};
  const rawSotHome = first(rawStats,['home.shots_on_target','shots_on_target.home','home.sot','home.shotsOnTarget']);
  const rawSotAway = first(rawStats,['away.shots_on_target','shots_on_target.away','away.sot','away.shotsOnTarget']);
  const observedAt = first(row,[map.observedAt,'updated_at','updatedAt','last_updated']) || new Date().toISOString();
  const flat = {
    shots: numberOrNull(first(rawStats,['shots','total_shots'])),
    shotsOnTarget: rawSotHome !== null || rawSotAway !== null ? {home:numberOrNull(rawSotHome),away:numberOrNull(rawSotAway)} : null,
    corners: numberOrNull(first(rawStats,['corners','corner_kicks']))
  };
  const observations = {};
  for (const [k,v] of Object.entries(flat)) {
    if (k === 'shotsOnTarget') {
      observations[k] = v ? {
        home: v.home === null ? null : {value:v.home,provider,observedAt,sourceEventId:String(id)},
        away: v.away === null ? null : {value:v.away,provider,observedAt,sourceEventId:String(id)}
      } : null;
    } else observations[k] = v === null ? null : {value:v,provider,observedAt,sourceEventId:String(id)};
  }
  return {
    provider, providerFixtureId:String(id), homeName:teamLabel(home), awayName:teamLabel(away),
    competitionId:String(first(comp,['id','competition_id']) || comp || 'unknown'),
    competitionName:teamLabel(comp) || String(comp || 'Unknown competition'),
    country: first(row,['country','country_name']) || first(comp,['country','country_name']) || null,
    flag: first(row,['country_flag','flag']) || first(comp,['flag','country_flag']) || null,
    kickoffAt:first(row,['kickoff','kickoff_at','start_time','date','time_utc']) || null,
    minute:numberOrNull(first(row,['minute','elapsed','elapsed_minutes'])),
    score:first(row,['score','scores']) || null,
    observations
  };
}
function createHttpAdapter({id, envPrefix, apiKeyEnv, defaultHeaders = {}}) {
  return async function fetchProvider() {
    const base = process.env[envPrefix + '_BASE_URL'];
    const fixturesPath = process.env[envPrefix + '_LIVE_PATH'];
    const statsPath = process.env[envPrefix + '_STATS_PATH'];
    const key = process.env[apiKeyEnv];
    if (!base || !fixturesPath || !key) return {status:'not_configured',records:[],detail:'base_url_or_live_path_or_key_missing'};
    const headers = {...defaultHeaders, authorization: 'Bearer ' + key, 'x-api-key': key, accept:'application/json'};
    const get = async (url) => {
      const response = await fetch(url,{headers,signal:AbortSignal.timeout(10000)});
      if (!response.ok) throw new Error('http_' + response.status);
      return response.json();
    };
    const fixturePayload = await get(new URL(fixturesPath,base));
    const rows = asArray(readPath(fixturePayload,process.env[envPrefix+'_FIXTURES_PATH'] || 'data'));
    const records = [];
    for (const row of rows) {
      const item = normalizeFixture(row,id);
      if (!item) continue;
      if (statsPath) {
        try {
          const url = new URL(statsPath,base);
          url.searchParams.set('fixture_id',item.providerFixtureId);
          const statsPayload = await get(url);
          const statRow = readPath(statsPayload,process.env[envPrefix+'_STATS_DATA_PATH'] || 'data');
          const normalized = normalizeFixture({...row,stats:statRow},id);
          if (normalized) item.observations = normalized.observations;
        } catch (error) { item.statsFetchError = error.message; }
      }
      records.push(item);
    }
    return {status:'ok',records};
  };
}
module.exports = {createHttpAdapter,normalizeFixture,readPath,numberOrNull};
