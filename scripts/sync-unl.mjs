const list = Array.isArray(raw)
    ? raw
    : (Array.isArray(raw?.value) ? raw.value : (Array.isArray(raw?.matches) ? raw.matches : []));

  return list
    .filter(m => m && (m.team1?.teamName || m.home) && (m.team2?.teamName || m.away))
    .map((m, idx) => ({
      group: { groupOrderID: Number(m?.group?.groupOrderID ?? m?.matchday ?? 1) || 1 },
      matchDateTimeLocal: m.matchDateTimeLocal || m.matchDateTime || m.date || '',
      matchIsFinished: Boolean(m.matchIsFinished ?? m.finished ?? false),
      team1: { teamName: m.team1?.teamName || m.home || `Team A ${idx + 1}` },
      team2: { teamName: m.team2?.teamName || m.away || `Team B ${idx + 1}` },
      tv: String(m.tv || 'RTL / RTL+ / DAZN').trim()
    }));
