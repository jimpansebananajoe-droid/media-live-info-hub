import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_PATH = path.resolve('data/preview.json');

const WATCHLIST = [
  {
    showId: 'joko-klaas',
    name: 'Joko & Klaas',
    channel: 'ProSieben',
    sourceType: 'private',
    url: 'https://www.prosieben.de/serien-shows/joko-klaas'
  },
  {
    showId: 'urban-priol',
    name: 'Urban Priol',
    channel: '3sat',
    sourceType: 'oerr',
    query: 'Urban Priol',
    url: 'https://www.3sat.de/'
  }
];

function isSignLanguage(item) {
  const txt = `${item?.topic || ''} ${item?.title || ''} ${item?.url_website || ''}`.toLowerCase();
  return /geba?rdensprache|audiodeskription|leichte sprache|einfache sprache|\bdgs\b/.test(txt);
}

async function fetchMvwFuture(query) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch('https://mediathekviewweb.de/api/query', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        queries: [{ fields: ['title', 'topic'], query }],
        sortBy: 'timestamp',
        sortOrder: 'asc',
        future: true,
        offset: 0,
        size: 10
      }),
      signal: ctrl.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return Array.isArray(json?.result?.results) ? json.result.results : [];
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const now = Date.now();
  const items = [];

  for (const show of WATCHLIST) {
    if (show.sourceType === 'oerr' && show.query) {
      try {
        const hits = (await fetchMvwFuture(show.query))
          .filter(it => Number(it?.timestamp) * 1000 >= now - 3600000 && !isSignLanguage(it))
          .slice(0, 3);

        if (hits.length) {
          for (const h of hits) {
            const d = new Date(Number(h.timestamp) * 1000);
            items.push({
              showId: show.showId,
              name: show.name,
              channel: h.channel || show.channel,
              sourceType: 'oerr',
              verified: true,
              date: d.toLocaleString('de-DE', {
                weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
                timeZone: 'Europe/Berlin'
              }) + ' Uhr',
              title: h.title || h.topic || show.name,
              url: h.url_website || show.url
            });
          }
          continue;
        }
      } catch {
        // Bei Fehler unten sauber als unverified markieren
      }
    }

    items.push({
      showId: show.showId,
      name: show.name,
      channel: show.channel,
      sourceType: show.sourceType,
      verified: false,
      date: 'Offen',
      title: show.sourceType === 'private'
        ? 'Kein automatischer EPG-Feed angebunden – Programm/Sondersendungen prüfen'
        : 'Keine MVW-Vorabeinträge gefunden',
      url: show.url
    });
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    items
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
