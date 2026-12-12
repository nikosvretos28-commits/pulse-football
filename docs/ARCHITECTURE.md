# Pulse Football — architecture baseline

## Boundaries
- This repository and its deployment are independent from `goal-pulse` / GoalMatrix.
- No production provider is enabled by default.
- No provider plan, API quota, subscription, alert threshold, or paid feature is changed by code.

## Data flow
1. Fixture discovery runs independently per provider.
2. Each provider adapter emits normalized fixtures and only the statistics it explicitly returned.
3. The merger deduplicates fixtures by stable provider IDs first, then conservative team/competition/kickoff matching.
4. Every statistic is stored as a value plus provider, observed-at time, and source event ID.
5. The coverage service reports coverage by competition and statistic, including SOT. Fixture-catalogue coverage is never treated as statistics coverage.
6. Analytics consume only fresh, provenance-bearing observations and publish sample size, window, and calculation method.
7. Alerts remain disabled until their definitions, delivery, and evaluation rules are separately approved.

## Data invariants
- Missing is `null`, never zero.
- Zero is valid only when explicitly returned by a provider.
- No synthetic/interpolated SOT, shots, corners, xG, or rolling-window values.
- Provider timeout, rate limit, or outage cannot block other adapters.
- Preserve provider timestamps and report stale data rather than silently presenting it as current.
- Conflicting provider values are retained as observations; do not silently average or overwrite them.

## Provider evaluation order
SportScore, PitchAPI, GOAL API, SoccerData. ESPN and SportAPI are auxiliary candidates only.
The first stage is read-only capability and coverage verification. No API is activated until the exact endpoint, quota, freshness, and competition coverage are verified.

## Planned components
- `providers/`: provider contracts, config and independent adapters
- `live/`: scheduler, normalization, merge and freshness
- `coverage/`: competition x statistic coverage matrix
- `analytics/`: Trends and Top Trends with evidence and history
- `alerts/`: separate future rules, audit and delivery
- `tests/`: contract and invariant tests

## Product requirements carried forward
- Live Coupon lists competitions with flags inline with their matches.
- Every match card is itself expandable/actionable; no separate league picker or mandatory Analyze button.
- Trends and Top Trends must show evidence, sample size, method, and historical evaluation—not just labels.
- Alert protocols and thresholds are out of scope until explicitly approved.
