# Pulse Football — independent live football intelligence

This project is separate from `goal-pulse` / GoalMatrix.

## Current implementation
- Four independent provider adapters: SportScore, PitchAPI, GOAL API and SoccerData.
- Concurrent provider polling with isolated 12-second timeouts.
- Provider-attributed, timestamped statistic observations.
- Missing values remain `null`; explicit provider zeroes remain valid.
- League-level coverage for SOT, shots, corners, possession and xG, with a provider breakdown.
- Live UI reads the verified API feed; no demo fixtures are presented as live.

## Run locally
```bash
npm start
npm test
npm run check
```

## API
- `/healthz` — health
- `/api/status` — provider readiness and last cycle
- `/api/live` — merged live fixtures and source observations
- `/api/coverage` — league/stat/provider coverage

## Provider setup
See [provider connection contract](docs/PROVIDER-CONNECTION.md) and `.env.example`.
The adapters intentionally require explicit, verified endpoint configuration. They do not guess undocumented endpoints or enable a source merely because a key exists. Provider-specific response paths must be confirmed before production use.

## Non-negotiable safeguards
1. No invented fixtures or statistics. Missing SOT is not zero.
2. Every observation carries provider, observed-at time and source event ID.
3. Providers run concurrently; one provider's failure does not block the others.
4. No new paid source, subscription, API quota change, or alert-threshold change.
5. Alert delivery remains disabled until its rules and history are separately approved.
