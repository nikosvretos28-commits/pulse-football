'use strict';

// Each adapter runs independently. A timeout/failure is isolated and does not
// prevent successful providers from contributing their verified observations.
function withTimeout(task, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('provider_timeout')), timeoutMs);
    Promise.resolve().then(task).then(
      value => { clearTimeout(timer); resolve(value); },
      error => { clearTimeout(timer); reject(error); }
    );
  });
}

async function runProviderCycle(adapters, timeoutMs = 12000) {
  const entries = Object.entries(adapters || {});
  const settled = await Promise.all(entries.map(async ([provider, adapter]) => {
    try {
      const result = await withTimeout(adapter, timeoutMs);
      return { provider, status: 'ok', records: Array.isArray(result) ? result : [] };
    } catch (error) {
      return { provider, status: 'error', error: error && error.message === 'provider_timeout' ? 'timeout' : 'provider_error', records: [] };
    }
  }));
  return {
    completedAt: new Date().toISOString(),
    providers: settled.map(({ provider, status, error }) => ({ provider, status, error: error || null })),
    records: settled.flatMap(item => item.records)
  };
}

module.exports = { runProviderCycle };
