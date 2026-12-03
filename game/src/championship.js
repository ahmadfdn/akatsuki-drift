// championship.js — 4-Cup / 12-Round Championship (24 layouts across 12 circuits x Forward/Reverse),
// Gutter-Hook (Mizo-Otoshi) corner mastery grading, x5 clean chain scoring, and ghost playback.

const cup = (id, name, list) => ({ id, name, rounds: list.map(([trackId, reverse]) => ({ trackId, reverse: Boolean(reverse) })) });

export const CHAMPIONSHIP_CUPS = [
  cup('touge-cup', 'TOUGE CUP', [['kiri-no-mine'], ['sakura-ridge'], ['tengu-switchback']]),
  cup('coastal-cup', 'COASTAL CUP', [['harbor-expressway'], ['shinonome-bay'], ['minato-loop']]),
  cup('alpine-cup', 'ALPINE CUP', [['yukiguni-alpine'], ['akane-caldera'], ['hakuba-ridge']]),
  cup('akatsuki-final', 'AKATSUKI GRAND FINAL', [['kiri-no-mine', 1], ['harbor-expressway', 1], ['fuji-obsidian']]),
];

export const POINTS_TABLE = [25, 18, 15, 12, 10, 8, 6, 4];

export function createChampionshipState() {
  return { cupIndex: 0, roundIndex: 0, standingsPoints: {}, completedRounds: 0, ghostSamplesByTrack: new Map(), activeGhost: [], bestLapByTrack: new Map() };
}

export function awardRacePoints(champ, finishStandings) {
  for (const row of finishStandings) champ.standingsPoints[row.id] = (champ.standingsPoints[row.id] || 0) + (POINTS_TABLE[row.position - 1] ?? 4);
  champ.completedRounds += 1;
}

export function getCupMeta(champ, trackId) {
  const c = CHAMPIONSHIP_CUPS[champ.cupIndex] || CHAMPIONSHIP_CUPS[0], rIdx = c.rounds.findIndex((r) => r.trackId === trackId);
  return { cupName: c.name, roundNum: (rIdx >= 0 ? rIdx : champ.roundIndex) + 1, totalRounds: c.rounds.length };
}

export function evaluateCornerGrade(entryBrakeEarly, apexSpeedRatio, hitGuardrail, gutterHooked = false, chain = 1) {
  if (hitGuardrail) return { grade: 'C', label: 'CHAIN WIPED · SCRAPE', boostBonus: 0, score: 58, chainReset: true };
  if (gutterHooked && entryBrakeEarly) return { grade: 'S', label: `GUTTER HOOK ×${Math.min(5, chain)} · EARLY BRAKE`, boostBonus: 26 + chain * 3, score: 99, chainStep: 1 };
  if (entryBrakeEarly && apexSpeedRatio >= 0.7) return { grade: 'S', label: 'EARLY BRAKE · CLEAN APEX', boostBonus: 22, score: 96, chainStep: 1 };
  if (gutterHooked || entryBrakeEarly || apexSpeedRatio >= 0.78) return { grade: 'A', label: gutterHooked ? 'GUTTER SLINGSHOT' : 'CLEAN APEX', boostBonus: 14, score: 88, chainStep: 0 };
  return { grade: 'B', label: 'LATE ENTRY', boostBonus: 6, score: 75, chainStep: 0 };
}

export function sampleGhostAtTime(ghostSamples, lapTimeMs) {
  if (!ghostSamples || ghostSamples.length < 2) return null;
  let lo = 0, hi = ghostSamples.length - 1;
  while (lo < hi - 1) { const mid = (lo + hi) >> 1; if (ghostSamples[mid].t <= lapTimeMs) lo = mid; else hi = mid; }
  const a = ghostSamples[lo], b = ghostSamples[hi], f = Math.max(0, Math.min(1, (lapTimeMs - a.t) / Math.max(1, b.t - a.t)));
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, heading: a.heading + (b.heading - a.heading) * f };
}
