# Provider connection contract

Four providers are polled independently and concurrently. The adapter layer is intentionally configurable rather than guessing undocumented API URLs or response schemas.

For each provider configure its existing key plus:
- `*_BASE_URL`: API origin
- `*_LIVE_PATH`: live fixtures endpoint path
- `*_FIXTURES_PATH`: JSON path to fixture array (default `data`)
- optional `*_STATS_PATH`: per-fixture statistics endpoint path; receives `?fixture_id=<id>`
- optional `*_STATS_DATA_PATH`: JSON path to statistics payload (default `data`)

Prefixes: `SPORTSCORE`, `PITCH`, `GOAL_API`, `SOCCER_DATA`.

The generic adapter supports common fixture aliases and common SOT/corners fields. Provider-specific schemas must be verified against each provider's actual API response before enabling production polling. Keys are never returned by status endpoints or logged. A missing endpoint configuration means `not_configured`, not a fabricated empty live feed.

Do not paste API keys into GitHub files. Configure them as secret environment variables in the independent service only after confirming existing credentials can be reused without new charges.
