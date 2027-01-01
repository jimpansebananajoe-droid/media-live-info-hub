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
      return {
        group: { groupOrderID: Number(m?.group?.groupOrderID ?? m?.matchday ?? m?.RoundNumber ?? 1) || 1 },
        matchDateTimeLocal: isoDate,
        matchIsFinished: Boolean(m.matchIsFinished ?? m.finished ?? hasScore),
        team1: { teamName: m.team1?.teamName || m.home || m.HomeTeam || `Team A ${idx + 1}` },
        team2: { teamName: m.team2?.teamName || m.away || m.AwayTeam || `Team B ${idx + 1}` },
        tv: String(m.tv || 'RTL / RTL+ / DAZN').trim()
      };
    });
