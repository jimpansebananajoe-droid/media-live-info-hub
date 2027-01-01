import fs from 'node:fs/promises';

const JSON_PATH = 'data/events.json';
// Kürzel anpassen, sobald die Liga 2027 bei OpenLigaDB angelegt ist (z.B. 'hwm27')
const OPENLIGADB_API_URL = 'https://api.openligadb.de/getmatchdata/hwm27';

function getCetIsoTimestamp() {
  const now = new Date();
  const berlinTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));
  const pad = (n) => String(n).padStart(2, '0');
  const year = berlinTime.getFullYear();
  const month = pad(berlinTime.getMonth() + 1);
  const day = pad(berlinTime.getDate());
  const hours = pad(berlinTime.getHours());
  const minutes = pad(berlinTime.getMinutes());
  const seconds = pad(berlinTime.getSeconds());
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}+01:00`;
}

async function fetchApiMatches() {
  try {
    const response = await fetch(OPENLIGADB_API_URL, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const payload = await response.json();
    return Array.isArray(payload) ? payload : [];
  } catch (err) {
    console.log(`API-Abruf fehlgeschlagen oder Liga noch nicht aktiv: ${err.message}`);
    return [];
  }
}

async function updateJson() {
  const rawData = await fs.readFile(JSON_PATH, 'utf-8');
  const data = JSON.parse(rawData);

  const apiMatches = await fetchApiMatches();
  if (!Array.isArray(apiMatches) || apiMatches.length === 0) {
    return;
  }

  let updated = false;

  for (const event of data.events ?? []) {
    if (event.id === 'handball-wm-2027-maenner') {
      for (const localMatch of event.matches ?? []) {
        for (const apiMatch of apiMatches) {
          const homeApi = apiMatch.team1?.teamName ?? '';
          const awayApi = apiMatch.team2?.teamName ?? '';

          if (homeApi.includes(localMatch.homeTeam) && awayApi.includes(localMatch.awayTeam)) {
            const results = apiMatch.matchResults ?? [];
            if (results.length > 0) {
              // resultOrderID / resultTypeID 2 = Endergebnis, ansonsten letzter verfügbarer Zwischenstand
              const finalRes = results.find((r) => (r.resultOrderID ?? r.resultTypeID) === 2) ?? results[results.length - 1];
              const newScore = `${finalRes.pointsTeam1}:${finalRes.pointsTeam2}`;
              const newStatus = apiMatch.matchIsFinished ? 'finished' : 'live';

              if (localMatch.score !== newScore || localMatch.status !== newStatus) {
                localMatch.score = newScore;
                localMatch.status = newStatus;
                updated = true;
              }
            }
          }
        }
      }
    }
  }

  if (updated) {
    data.updatedAt = getCetIsoTimestamp();
    await fs.writeFile(JSON_PATH, JSON.stringify(data, null, 2) + '\n', 'utf-8');
    console.log('JSON erfolgreich aktualisiert.');
  } else {
    console.log('Keine neuen Ergebnisse gefunden.');
  }
}

updateJson().catch((err) => {
  console.error('Fehler beim Aktualisieren:', err);
  process.exit(1);
});
