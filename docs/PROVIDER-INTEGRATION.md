# Live provider integration

This repository now has four provider-specific read-only adapters. They run concurrently through `live/scheduler.js`; a timeout or provider error is isolated from the other sources.

## Connections

| Provider | Live fixture catalogue | Live statistics | Authentication |
|---|---|---|---|
| SportScore | `GET https://sportscore.com/api/widget/matches/?sport=football&limit=50` | `GET /api/widget/match/?sport=football&id=...` | Public; no API key |
| PitchAPI | `GET https://api.pitchapi.dev/v1/date/{UTC_DATE}?status=all` | `GET /v1/matches/{id}/live` | `X-API-KEY` |
| GOAL API | `GET https://api.goal-api.com/v1/fixtures/live` | `GET /fixtures/{id}/statistics` | `Authorization: Bearer` |
| Soccer Data | `GET https://api.soccer-data.co/v1/matches?status=live&per_page=100` | `GET /matches/{id}/live-stats` | `X-Api-Key` |

The adapters only normalize explicitly named statistics. Unknown or absent values remain unavailable; a numeric zero is retained only when returned by the source. Provider and observation timestamp are preserved.

## Required server environment

- `PITCH_API_KEY`
- `GOAL_API_KEY`
- `SOCCER_DATA_API_KEY`

SportScore is public and does not require a key. Its developer terms require visible attribution for the free attribution tier; the site footer now includes a dofollow SportScore link. Because the project may be commercial, confirm the applicable SportScore terms before production use.

Never commit credentials or expose them to the browser. The keys must be added as server-side environment variables in the eventual hosting service. This PR does not create a hosting service or change any provider subscription.

## Existing request guardrails

- PitchAPI: at most 25 live snapshots per 30-second collection cycle (50/minute), below the documented 60/minute live-snapshot allowance.
- GOAL API: at most 300 requests per UTC day, counting failed attempts.
- Soccer Data: at most 40 requests per UTC day, counting failed attempts; fixture catalogue is refreshed every two hours and one match's live stats are sampled on a rotating 50-minute cadence.
- SportScore: one catalogue lookup per minute and at most two match-detail lookups per 30-second cycle.

No provider plan is upgraded. No alert rules or thresholds are enabled or changed.

## Activation status

The adapters are code-connected, but real authenticated requests require the three server-side API keys above. No production deployment has been made. Validate the keys and response coverage in a secured runtime before describing any league or statistic as covered.
