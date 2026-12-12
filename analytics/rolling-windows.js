'use strict';

// Calculate deltas only from two real snapshots from the same source.
// If the requested interval cannot be measured, return unavailable (null).
function windowDelta(snapshots, windowMinutes, now = Date.now()) {
  const windowMs = windowMinutes * 60 * 1000;
  if (!Array.isArray(snapshots) || !Number.isFinite(windowMs) || windowMs <= 0) return null;
  const valid = snapshots.filter(s => s && Number.isFinite(Number(s.value)) &&
    s.value !== null && s.provider && Number.isFinite(Date.parse(s.observedAt)))
    .sort((a, b) => Date.parse(a.observedAt) - Date.parse(b.observedAt));
  if (valid.length < 2) return null;
  const latest = [...valid].reverse().find(s => Date.parse(s.observedAt) <= now);
  if (!latest) return null;
  const start = [...valid].reverse().find(s =>
    s.provider === latest.provider && Date.parse(s.observedAt) <= now - windowMs);
  if (!start) return null;
  const elapsedMs = Date.parse(latest.observedAt) - Date.parse(start.observedAt);
  if (elapsedMs <= 0 || elapsedMs > windowMs * 1.5) return null;
  return {
    value: Number(latest.value) - Number(start.value),
    provider: latest.provider,
    from: start.observedAt,
    to: latest.observedAt,
    elapsedMinutes: Math.round(elapsedMs / 60000 * 10) / 10,
    exactWindow: elapsedMs === windowMs
  };
}

module.exports = { windowDelta };
