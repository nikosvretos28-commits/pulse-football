'use strict';

function buildSotCoverage(matches) {
  const leagues = new Map();
  for (const match of matches || []) {
    const id = String(match.competitionId || match.competitionName || 'unknown');
    if (!leagues.has(id)) leagues.set(id, {
      competitionId: match.competitionId || null,
      competition: match.competitionName || 'Unknown competition',
      countryCode: match.countryCode || null,
      matches: 0, withSot: 0, withoutSot: 0, byProvider: {}
    });
    const row = leagues.get(id);
    row.matches++;
    const home = match.observations?.homeShotsOnTarget || match.observations?.shotsOnTargetHome;
    const away = match.observations?.awayShotsOnTarget || match.observations?.shotsOnTargetAway;
    const hasHome = Boolean(home && (Array.isArray(home) ? home.some(x => x?.value != null) : home.value != null));
    const hasAway = Boolean(away && (Array.isArray(away) ? away.some(x => x?.value != null) : away.value != null));
    if (hasHome && hasAway) row.withSot++;
    else row.withoutSot++;
    for (const provider of match.sources || []) {
      row.byProvider[provider] = (row.byProvider[provider] || 0) + 1;
    }
  }
  return [...leagues.values()].map(row => ({
    ...row,
    sotCoveragePct: row.matches ? Math.round(row.withSot / row.matches * 1000) / 10 : 0
  })).sort((a, b) => a.competition.localeCompare(b.competition));
}

module.exports = { buildSotCoverage };
