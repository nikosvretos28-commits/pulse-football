'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const startedAt = new Date().toISOString();

// Provider adapters are intentionally not activated until credentials and coverage
// are verified. Never substitute missing provider fields with zero.
const providerNames = ['sportscore', 'pitchapi', 'goalapi', 'soccerdata'];
const providers = Object.fromEntries(providerNames.map(name => [name, {
  configured: Boolean(process.env[`${name.toUpperCase()}_API_KEY`]),
  enabled: false,
  status: 'not_connected',
  lastSuccessAt: null,
  lastError: null
}]));

function send(res, status, payload, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(type.startsWith('application/json') ? JSON.stringify(payload) : payload);
}
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method !== 'GET') return send(res, 405, { error: 'method_not_allowed' });
  if (url.pathname === '/healthz') return send(res, 200, { ok: true, service: 'pulse-football', startedAt });
  if (url.pathname === '/api/status') return send(res, 200, {
    service: 'pulse-football', mode: 'independent_scaffold', liveFeedConnected: false,
    providers, dataPolicy: { missingValue: null, zeroOnlyWhenProviderReportsZero: true, requireSourceAndTimestamp: true }
  });
  if (url.pathname === '/api/live') return send(res, 200, {
    matches: [], updatedAt: null, feedStatus: 'not_connected', message: 'No verified live feed connected.'
  });
  if (url.pathname === '/' || url.pathname === '/index.html') {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'));
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
    return res.end(html);
  }
  return send(res, 404, { error: 'not_found' });
});
server.listen(PORT, '0.0.0.0', () => process.stdout.write(`Pulse listening on ${PORT}\n`));
