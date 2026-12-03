// lapTiming.js — Sector-validated 3-lap counter, live 1ST-4TH standings,
// best lap tracking, gap-to-leader computation, and photo-finish classification.

export function formatRaceTime(ms) {
  const clamped = Math.max(0, Math.round(ms));
  const totalSec = Math.floor(clamped / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const hundredths = Math.floor((clamped % 1000) / 10);
  return (
    String(mins).padStart(2, '0') +
    ':' +
    String(secs).padStart(2, '0') +
    '.' +
    String(hundredths).padStart(2, '0')
  );
}

export function formatOrdinal(place) {
  if (place === 1) return '1ST';
  if (place === 2) return '2ND';
  if (place === 3) return '3RD';
  return `${place}TH`;
}

export function updateLapTiming(cars, track, raceTimeMs, events = null) {
  const len = track.length;

  for (const car of cars) {
    if (car.finished) continue;

    const prevS = car._prevTrackS !== undefined ? car._prevTrackS : car.trackS;
    const currS = car.trackS;

    // Mark sectors crossed in forward order (4 sectors = bitmask 0b1111 = 15)
    const p = currS / len;
    for (let si = 0; si < track.sectors.length; si++) {
      const gate = track.sectors[si];
      if (p >= gate && p < gate + 0.18) {
        if (si === 0 || (car.sectorMask & (1 << (si - 1)))) {
          car.sectorMask |= 1 << si;
        }
      }
    }

    // Detect crossing Start/Finish line (wrapping from near end of spline to start)
    const crossedForward = prevS > len * 0.8 && currS < len * 0.2;
    if (crossedForward && (car.sectorMask & 0b0111) === 0b0111) {
      const lapDuration = Math.max(1000, raceTimeMs - car.lapStartMs);
      car.lapTimes.push(lapDuration);
      if (car.bestLapMs === null || lapDuration < car.bestLapMs) {
        car.bestLapMs = lapDuration;
      }
      car.lapStartMs = raceTimeMs;
      car.sectorMask = 0;

      if (car.lap >= track.laps) {
        car.finished = true;
        car.finishTimeMs = raceTimeMs;
        car.totalDistance = track.laps * len + currS;
        if (events?.onCarFinish) events.onCarFinish(car);
      } else {
        car.lap += 1;
        if (events?.onLapComplete) events.onLapComplete(car);
      }
    }

    if (!car.finished) {
      // Handle start-grid negative offset cleanly on Lap 1 before crossing s = 0
      const effectiveS =
        car.lap === 1 && car.sectorMask === 0 && currS > len * 0.72 ? currS - len : currS;
      car.totalDistance = (car.lap - 1) * len + effectiveS;
    }

    car._prevTrackS = currS;
  }

  // Sort live standings: finished cars by earliest finishTimeMs, active cars by greatest totalDistance
  const sorted = [...cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTimeMs - b.finishTimeMs;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.totalDistance - a.totalDistance;
  });

  sorted.forEach((car, idx) => {
    car.position = idx + 1;
  });

  return sorted;
}

export function buildFinishStandings(cars, track, raceTimeMs) {
  const sorted = [...cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTimeMs - b.finishTimeMs;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.totalDistance - a.totalDistance;
  });

  const leader = sorted[0];
  const leaderTime = leader.finishTimeMs ?? raceTimeMs;

  return sorted.map((car, index) => {
    let timeMs = car.finishTimeMs;
    if (timeMs === null) {
      const remainingDist = Math.max(0, track.laps * track.length - car.totalDistance);
      const estSpeed = Math.max(260, car.speed || 420);
      timeMs = raceTimeMs + (remainingDist / estSpeed) * 1000;
    }
    const gapMs = index === 0 ? 0 : Math.max(40, timeMs - leaderTime);
    return {
      position: index + 1,
      id: car.id,
      name: car.spec.name,
      number: car.spec.number,
      color: car.spec.primaryColor,
      accent: car.spec.accentColor,
      isPlayer: car.isPlayer,
      timeMs,
      gapMs,
      bestLapMs: car.bestLapMs,
      topSpeedKmh: car.topSpeedKmh,
    };
  });
}
