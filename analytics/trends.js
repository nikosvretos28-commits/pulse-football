'use strict';

// A trend is publishable only with a documented calculation and minimum evidence.
// Thresholds are deliberately not set here; they require product approval.
function summarizeTrend({ key, label, values, window, method }) {
  const valid = (values || []).filter(v => Number.isFinite(v) && v >= 0);
  if (!key || !label || !window || !method) throw new TypeError('Trend metadata is incomplete');
  if (valid.length < 1) return { key, label, status: 'insufficient_data', sampleSize: 0, window, method, value: null };
  const mean = valid.reduce((sum, value) => sum + value, 0) / valid.length;
  return {
    key, label, status: 'descriptive_only', sampleSize: valid.length,
    window, method, value: Math.round(mean * 100) / 100
  };
}

module.exports = { summarizeTrend };
