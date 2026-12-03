// lapTiming.js — Sector-validated 3-lap counter (S1/S2/S3 splits), live standings, and photo-finish classification.

export function formatRaceTime(ms) {
  const c = Math.max(0, Math.round(ms)), s = Math.floor(c / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${String(Math.floor((c % 1000) / 10)).padStart(2, '0')}`;
}
export function formatSectorSec(ms) { return (Math.max(0, ms) / 1000).toFixed(2) + 's'; }
export function formatOrdinal(p) { return p === 1 ? '1ST' : p === 2 ? '2ND' : p === 3 ? '3RD' : `${p}TH`; }

export function validateSectorCheckpoints(cars, track, raceTimeMs, events = null) {
  const len = track.length;
  for (const car of cars) {
    if (car.finished) continue;
    const prevS = car._prevTrackS !== undefined ? car._prevTrackS : car.trackS, currS = car.trackS, p = currS / len;
    for (let si = 0; si < track.sectors.length; si++) {
      const gate = track.sectors[si];
      if (p >= gate && p < gate + 0.16 && (si === 0 || (car.sectorMask & (1 << (si - 1)))) && !(car.sectorMask & (1 << si))) {
        car.sectorMask |= 1 << si;
        if (si < 2) { car.sectorTimesMs[si] = Math.max(1000, raceTimeMs - car.sectorStartMs); car.sectorStartMs = raceTimeMs; }
      }
    }
    if (prevS > len * 0.8 && currS < len * 0.2 && (car.sectorMask & 0b011) === 0b011) {
      const lapDur = Math.max(1000, raceTimeMs - car.lapStartMs);
      car.sectorTimesMs[2] = Math.max(1000, raceTimeMs - car.sectorStartMs); car.sectorStartMs = raceTimeMs;
      car.lapTimes.push(lapDur);
      if (car.bestLapMs === null || lapDur < car.bestLapMs) car.bestLapMs = lapDur;
      car.lapStartMs = raceTimeMs; car.sectorMask = 0;
      if (car.lap >= track.laps) {
        car.finished = true; car.finishTimeMs = raceTimeMs; car.totalDistance = track.laps * len + currS;
        if (events?.onCarFinish) events.onCarFinish(car);
      } else { car.lap += 1; if (events?.onLapComplete) events.onLapComplete(car); }
    }
    if (!car.finished) car.totalDistance = (car.lap - 1) * len + (car.lap === 1 && car.sectorMask === 0 && currS > len * 0.7 ? currS - len : currS);
    car._prevTrackS = currS;
  }
  return computeLiveStandings(cars);
}

export function computeLiveStandings(cars) {
  const sorted = [...cars].sort((a, b) => (a.finished && b.finished) ? a.finishTimeMs - b.finishTimeMs : a.finished ? -1 : b.finished ? 1 : b.totalDistance - a.totalDistance);
  sorted.forEach((car, idx) => { car.position = idx + 1; });
  return sorted;
}
export const updateLapTiming = validateSectorCheckpoints;

export function buildPhotoFinishResults(cars, track, raceTimeMs) {
  const sorted = computeLiveStandings(cars), leaderTime = sorted[0].finishTimeMs ?? raceTimeMs;
  return sorted.map((car, index) => {
    let timeMs = car.finishTimeMs;
    if (timeMs === null) timeMs = raceTimeMs + (Math.max(0, track.laps * track.length - car.totalDistance) / Math.max(260, car.speed || 420)) * 1000;
    return {
      position: index + 1, id: car.id, name: car.spec.name, tag: car.spec.tag, number: car.spec.number,
      color: car.spec.primaryColor, accent: car.spec.accentColor, isPlayer: car.isPlayer,
      timeMs, gapMs: index === 0 ? 0 : Math.max(40, timeMs - leaderTime),
      bestLapMs: car.bestLapMs, topSpeedKmh: car.topSpeedKmh, driftScore: car.driftScore,
    };
  });
}
export const buildFinishStandings = buildPhotoFinishResults;
