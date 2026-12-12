# Pulse Football — independent platform scaffold

This project is separate from `goal-pulse` and does not modify the existing GoalMatrix deployment.

## Run locally

```bash
npm start
```

- `/` — interface scaffold
- `/healthz` — process health
- `/api/status` — provider connection/configuration status
- `/api/live` — verified live-match feed (currently empty until adapters are implemented and credentials are configured)

## Non-negotiable data rules

1. Missing, stale, or unsupported values remain `null`/unavailable; never convert them to `0`.
2. A displayed statistic must include provider/source and its update timestamp.
3. Provider adapters are independent. One provider's rate limit or outage must not block other providers.
4. Provider quotas, paid plans, keys, alert thresholds, and subscriptions are not changed without explicit approval.
5. The first integrations to evaluate are SportScore, PitchAPI, GOAL API and SoccerData. ESPN/SportAPI remain auxiliary candidates, not assumed coverage.
6. Competition coverage is measured by league and by statistic type, especially shots on target (SOT), rather than by fixture catalogue size alone.

## Planned modules

- `providers/`: independent provider adapters and normalizers
- `coverage/`: per-competition and per-statistic coverage audit
- `live/`: fixture merge, deduplication, refresh scheduler and cache
- `analytics/`: transparent Trends / Top Trends calculations with sample size and evidence
- `alerts/`: separate alert definitions, history and delivery; no thresholds until approved

No provider adapter is active in this scaffold. The empty live response is deliberate and safer than fabricated data.
