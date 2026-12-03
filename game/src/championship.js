// championship.js — 3-Cup Championship (12 layouts across 6 circuits x Forward/Reverse),
// points scoring table, early-brake corner grade aggregation, and personal-best ghost recorder.

export const CHAMPIONSHIP_CUPS = [
  {
    id: 'touge-cup',
    name: 'TOUGE CUP',
    rounds: [
      { trackId: 'kiri-no-mine', reverse: false, label: 'R1 · Kiri-no-Mine Pass' },
      { trackId: 'sakura-ridge', reverse: false, label: 'R2 · Sakura Ridge' },
      { trackId: 'yukiguni-alpine', reverse: false, label: 'R3 · Yukiguni Alpine' },
    ],
  },
  {
    id: 'coastal-cup',
    name: 'COASTAL CUP',
    rounds: [
      { trackId: 'harbor-expressway', reverse: false, label: 'R1 · Harbor Expressway' },
      { trackId: 'shinonome-bay', reverse: false, label: 'R2 · Shinonome Bay' },
      { trackId: 'akane-caldera', reverse: false, label: 'R3 · Akane Caldera' },
    ],
  },
  {
    id: 'akatsuki-final',
    name: 'AKATSUKI GRAND FINAL',
    rounds: [
      { trackId: 'kiri-no-mine', reverse: true, label: 'R1 · Kiri-no-Mine REV' },
      { trackId: 'sakura-ridge', reverse: true, label: 'R2 · Sakura Ridge REV' },
      { trackId: 'harbor-expressway', reverse: true, label: 'R3 · Harbor Viaduct REV' },
    ],
  },
];

export const POINTS_TABLE = [25, 18, 15, 12, 10, 8];

export function createChampionshipState() {
  return {
    cupIndex: 0,
    roundIndex: 0,
    standingsPoints: {},
    completedRounds: 0,
    ghostSamplesByTrack: new Map(),
    activeGhost: [],
    bestLapByTrack: new Map(),
  };
}

export function awardRacePoints(champ, finishStandings) {
  for (const row of finishStandings) {
    const pts = POINTS_TABLE[row.position - 1] ?? 6;
    champ.standingsPoints[row.id] = (champ.standingsPoints[row.id] || 0) + pts;
  }
  champ.completedRounds += 1;
}

export function getCupMeta(champ, trackId) {
  const cup = CHAMPIONSHIP_CUPS[champ.cupIndex] || CHAMPIONSHIP_CUPS[0];
  const rIdx = Math.max(0, cup.rounds.findIndex((r) => r.trackId === trackId));
  return {
    cupName: cup.name,
    roundNum: (rIdx >= 0 ? rIdx : champ.roundIndex) + 1,
    totalRounds: cup.rounds.length,
  };
}

export function evaluateCornerGrade(entryBrakeEarly, apexSpeedRatio, hitGuardrail) {
  if (hitGuardrail) return { grade: 'C', label: 'WIDE SCRAPE', boostBonus: 0, score: 62 };
  if (entryBrakeEarly && apexSpeedRatio >= 0.72) {
    return { grade: 'S', label: 'EARLY BRAKE', boostBonus: 22, score: 98 };
  }
  if (entryBrakeEarly || apexSpeedRatio >= 0.78) {
    return { grade: 'A', label: 'CLEAN APEX', boostBonus: 14, score: 88 };
  }
  return { grade: 'B', label: 'LATE ENTRY', boostBonus: 6, score: 76 };
}

export function sampleGhostAtTime(ghostSamples, lapTimeMs) {
  if (!ghostSamples || ghostSamples.length < 2) return null;
  let lo = 0;
  let hi = ghostSamples.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (ghostSamples[mid].t <= lapTimeMs) lo = mid;
    else hi = mid;
  }
  const a = ghostSamples[lo];
  const b = ghostSamples[hi];
  const span = Math.max(1, b.t - a.t);
  const f = Math.max(0, Math.min(1, (lapTimeMs - a.t) / span));
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    heading: a.heading + (b.heading - a.heading) * f,
  };
}
