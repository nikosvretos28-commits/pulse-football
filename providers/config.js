'use strict';

// Explicit environment mapping. These names match the existing provider accounts.
// Keys are read only by the process and must never be logged or returned by APIs.
const PROVIDERS = Object.freeze({
  sportscore: { envKey: 'SPORTSCORE_API_KEY', priority: 1, role: 'primary' },
  pitchapi: { envKey: 'PITCH_API_KEY', priority: 2, role: 'primary' },
  goalapi: { envKey: 'GOAL_API_KEY', priority: 3, role: 'primary' },
  soccerdata: { envKey: 'SOCCER_DATA_API_KEY', priority: 4, role: 'primary' },
  espn: { envKey: null, priority: 90, role: 'auxiliary' },
  sportapi: { envKey: 'SPORTAPI_API_KEY', priority: 91, role: 'auxiliary' }
});

function providerConfig(env = process.env) {
  return Object.fromEntries(Object.entries(PROVIDERS).map(([id, meta]) => [id, {
    ...meta,
    configured: Boolean(meta.envKey && env[meta.envKey]),
    enabled: false
  }]));
}

module.exports = { PROVIDERS, providerConfig };
