import fs from 'node:fs/promises';
import path from 'node:path';

const FEED_URL = process.env.UNL_FEED_URL || '';
const DATA_DIR = path.resolve('data');
const CURRENT_FILE = path.join(DATA_DIR, 'unl.json');
const SEASON_FILE = path.join(DATA_DIR, 'unl-season.json');
const STATUS_FILE = path.join(DATA_DIR, 'status.json');

function normalizeMatches(raw) {
  const list = Array.isArray(raw)
    ? raw
    : (Array.isArray(raw?.value) ? raw.value : (Array.isArray(raw?.matches) ? raw.matches : []));

  return list
    .filter(m => m && (m.team1?.teamName || m.home || m.HomeTeam) && (m.team2?.teamName || m.away || m.AwayTeam))
    .map((m, idx) => {
      const rawDate = m.matchDateTimeLocal || m.matchDateTime || m.date || m.DateUtc || '';
      const isoDate = String(rawDate).includes(' ') ? String(rawDate).replace(' ', 'T') : String(rawDate);
      const hasScore =
        m.HomeTeamScore !== null && m.HomeTeamScore !== undefined &&
        m.AwayTeamScore !== null && m.AwayTeamScore !== undefined;
      const matchResults = hasScore
        ? [{ resultOrderID: 2, pointsTeam1: Number(m.HomeTeamScore), pointsTeam2: Number(m.AwayTeamScore) }]
        : [];
      return {
        group: { groupOrderID: Number(m?.group?.groupOrderID ?? m?.matchday ?? m?.RoundNumber ?? 1) || 1 },
        matchDateTimeLocal: isoDate,
        matchIsFinished: Boolean(m.matchIsFinished ?? m.finished ?? hasScore),
        team1: { teamName: m.team1?.teamName || m.home || m.HomeTeam || `Team A ${idx + 1}` },
        team2: { teamName: m.team2?.teamName || m.away || m.AwayTeam || `Team B ${idx + 1}` },
        matchResults,
        tv: String(m.tv || 'RTL / RTL+ / DAZN').trim()
      };
    });
}

async function writeStatus(status, message) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    STATUS_FILE,
    JSON.stringify({ updatedAt: new Date().toISOString(), status, message }, null, 2) + '\n',
    'utf8'
  );
}

async function main() {
  if (!FEED_URL) {
    await writeStatus('error', 'UNL_FEED_URL nicht gesetzt – bestehende data/unl*.json beibehalten.');
    console.log('UNL_FEED_URL fehlt; überspringe Überschreiben.');
    return;
  }

  const res = await fetch(FEED_URL, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) {
    await writeStatus('error', `UNL-Feed HTTP ${res.status}`);
    throw new Error(`HTTP ${res.status}`);
  }

  const payload = await res.json();
  const seasonMatches = normalizeMatches(payload);
  if (!seasonMatches.length) {
    await writeStatus('error', 'UNL-Feed lieferte 0 Spiele – bestehende Daten geschützt.');
    throw new Error('Empty UNL match list');
  }

  const now = Date.now();
  const rounds = [...new Set(seasonMatches.map(m => m.group.groupOrderID))].sort((a, b) => a - b);
  const upcomingMatch = seasonMatches.find(m => {
    const t = Date.parse(m.matchDateTimeLocal || '');
    return !m.matchIsFinished && (!Number.isNaN(t) ? t >= now - 3 * 3600 * 1000 : true);
  });
  const activeRound = upcomingMatch ? upcomingMatch.group.groupOrderID : rounds[rounds.length - 1];
  const currentMatches = seasonMatches.filter(m => m.group.groupOrderID === activeRound);

  const updatedAt = new Date().toISOString();
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(SEASON_FILE, JSON.stringify({ updatedAt, value: seasonMatches }, null, 2) + '\n', 'utf8');
  await fs.writeFile(CURRENT_FILE, JSON.stringify({ updatedAt, value: currentMatches }, null, 2) + '\n', 'utf8');
  await writeStatus('ok', `UNL aktualisiert (${seasonMatches.length} Spiele, Spieltag ${activeRound})`);
}

main().catch(async err => {
  console.error(err);
  process.exitCode = 1;
});
