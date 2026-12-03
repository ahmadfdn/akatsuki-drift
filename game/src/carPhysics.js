// carPhysics.js — Four distinct original touge racers & tactile drift physics
// with early-braking apex reward, counter-steer stability, slipstream drafting, and turbo boost.

import { projectOntoTrack, sampleTrackAtS } from './trackCatalog.js';

export const SPEED_TO_KMH = 0.34; // Maps world units/sec to believable sports-car KM/H

export const CAR_ROSTER = [
  {
    id: 'kurogane-860',
    name: 'KUROGANE 860',
    tag: 'TOUGE DRIFT COUPE',
    bodyStyle: 'hatch860',
    primaryColor: '#f4efe2',
    secondaryColor: '#1b202b',
    accentColor: '#e63946',
    windowColor: '#1e2c40',
    dotColor: '#fff9eb',
    number: '86',
    topSpeed: 595,       // ~202 KM/H
    boostSpeed: 645,     // ~219 KM/H
    accel: 390,
    brakeForce: 540,
    turnRate: 3.15,
    baseGrip: 4.9,
    driftGrip: 1.55,
    driftSlipBoost: 1.24,
    length: 78,
    width: 36,
    hasPopUpHeadlights: true,
  },
  {
    id: 'shinku-gt',
    name: 'SHINKU GT',
    tag: 'WIDEBODY TURBO GT',
    bodyStyle: 'coupeGT',
    primaryColor: '#d92638',
    secondaryColor: '#161922',
    accentColor: '#ffae42',
    windowColor: '#1a2433',
    dotColor: '#ff4252',
    number: '07',
    topSpeed: 615,       // ~209 KM/H
    boostSpeed: 660,
    accel: 382,
    brakeForce: 525,
    turnRate: 2.95,
    baseGrip: 5.2,
    driftGrip: 1.85,
    driftSlipBoost: 1.12,
    length: 82,
    width: 38,
    hasPopUpHeadlights: false,
  },
  {
    id: 'sora-rx4',
    name: 'SORA RX-4',
    tag: 'ROTARY APEX RACER',
    bodyStyle: 'rotaryRX',
    primaryColor: '#226ee0',
    secondaryColor: '#dce8fa',
    accentColor: '#38e4ff',
    windowColor: '#111d30',
    dotColor: '#48a4ff',
    number: '14',
    topSpeed: 605,       // ~206 KM/H
    boostSpeed: 652,
    accel: 388,
    brakeForce: 545,
    turnRate: 3.22,
    baseGrip: 5.35,
    driftGrip: 1.72,
    driftSlipBoost: 1.18,
    length: 79,
    width: 37,
    hasPopUpHeadlights: false,
  },
  {
    id: 'hayabusa-rs',
    name: 'HAYABUSA RS',
    tag: 'RALLY TURBO SEDAN',
    bodyStyle: 'rallyRS',
    primaryColor: '#eba828',
    secondaryColor: '#1f2533',
    accentColor: '#ffffff',
    windowColor: '#192230',
    dotColor: '#ffcb47',
    number: '55',
    topSpeed: 590,       // ~200 KM/H
    boostSpeed: 640,
    accel: 410,
    brakeForce: 555,
    turnRate: 3.05,
    baseGrip: 5.5,
    driftGrip: 1.95,
    driftSlipBoost: 1.15,
    length: 80,
    width: 38,
    hasPopUpHeadlights: false,
  },
];

export function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function createRacerState(spec, track, gridSlotIndex, isPlayer) {
  const slot = track.startGrid[gridSlotIndex % track.startGrid.length];
  const sample = sampleTrackAtS(track, slot.sOffset);
  const heading = Math.atan2(sample.ty, sample.tx);
  const x = sample.x + sample.nx * slot.lateral;
  const y = sample.y + sample.ny * slot.lateral;
  const proj = projectOntoTrack(track, x, y, sample.index);

  return {
    id: spec.id,
    spec,
    isPlayer,
    gridIndex: gridSlotIndex,
    x,
    y,
    vx: 0,
    vy: 0,
    heading,
    angularVel: 0,
    steerInput: 0,
    throttleInput: 0,
    brakeInput: 0,
    handbrake: false,
    speed: 0,
    speedKmh: 0,
    rpm: 2100,
    gear: 1,
    slipAngle: 0,
    bodyRoll: 0,
    pitch: 0,
    isDrifting: false,
    driftTimer: 0,
    driftMultiplier: 1,
    driftScore: 0,
    boostCharge: 38,
    boostActive: false,
    boostTimer: 0,
    slipstream: 0,
    scraping: false,
    scrapeSide: 0,
    scrapeTimer: 0,
    trackIndex: proj.index,
    trackS: proj.s,
    lateral: proj.lateral,
    progress: proj.progress,
    lap: 1,
    sectorMask: 0,
    totalDistance: slot.sOffset,
    bestLapMs: null,
    lapStartMs: 0,
    lapTimes: [],
    topSpeedKmh: 0,
    finished: false,
    finishTimeMs: null,
    position: gridSlotIndex + 1,
    aiTargetLane: slot.lateral * 0.5,
    aiSkill: 0.94 + gridSlotIndex * 0.015,
    tailHistory: [],
  };
}

export function computeGearAndRpm(speedKmh, throttle, boostActive) {
  const bands = [0, 44, 82, 118, 152, 184, 228];
  let gear = 1;
  for (let g = 1; g < bands.length; g++) {
    if (speedKmh >= bands[g] && g < 6) {
      gear = g + 1;
    }
  }
  const low = bands[gear - 1];
  const high = bands[gear] || 228;
  const ratio = Math.max(0, Math.min(1, (speedKmh - low) / Math.max(12, high - low)));
  const baseRpm = 2100 + ratio * 6100 + (throttle > 0.2 ? 420 : 0) + (boostActive ? 550 : 0);
  return { gear, rpm: Math.min(9000, Math.round(baseRpm)) };
}

export function getRearWheelWorldPositions(car) {
  const cos = Math.cos(car.heading);
  const sin = Math.sin(car.heading);
  const backDist = car.spec.length * 0.34;
  const halfTrack = car.spec.width * 0.42;
  const rx = car.x - cos * backDist;
  const ry = car.y - sin * backDist;
  return {
    left: { x: rx - sin * halfTrack, y: ry + cos * halfTrack },
    right: { x: rx + sin * halfTrack, y: ry - cos * halfTrack },
  };
}

export function stepCarPhysics(car, controls, track, allCars, dt, raceActive, vfxCallbacks = null) {
  const spec = car.spec;
  const throttle = raceActive ? Math.max(0, Math.min(1, controls.throttle || 0)) : 0;
  const brake = raceActive ? Math.max(0, Math.min(1, controls.brake || 0)) : 0;
  const steer = raceActive ? Math.max(-1, Math.min(1, controls.steer || 0)) : 0;
  const handbrake = raceActive && Boolean(controls.handbrake);
  const wantBoost = raceActive && Boolean(controls.boost);

  car.steerInput += (steer - car.steerInput) * Math.min(1, dt * 13);
  car.throttleInput = throttle;
  car.brakeInput = brake;
  car.handbrake = handbrake;

  // Countdown launch revving on start grid
  if (!raceActive) {
    const revTarget = controls.throttle > 0 ? 6400 : 2200;
    car.rpm += (revTarget - car.rpm) * Math.min(1, dt * 8);
    car.speed = 0;
    car.speedKmh = 0;
    car.gear = 1;
    car.bodyRoll *= 0.85;
    return;
  }

  // Boost activation & drain
  if (wantBoost && car.boostCharge >= 16 && !car.boostActive) {
    car.boostActive = true;
    car.boostTimer = 0.15;
    if (vfxCallbacks?.onBoostStart) vfxCallbacks.onBoostStart(car);
  }
  if (car.boostActive) {
    car.boostCharge = Math.max(0, car.boostCharge - dt * 30);
    car.boostTimer += dt;
    if (car.boostCharge <= 0.5 || (!wantBoost && car.boostTimer > 0.42)) {
      car.boostActive = false;
    }
  }

  // Slipstream detection behind cars ahead
  let slipstreamGain = 0;
  const fwdX = Math.cos(car.heading);
  const fwdY = Math.sin(car.heading);
  if (car.speed > 210) {
    for (const other of allCars) {
      if (other === car) continue;
      const dx = other.x - car.x;
      const dy = other.y - car.y;
      const ahead = dx * fwdX + dy * fwdY;
      const side = Math.abs(-dx * fwdY + dy * fwdX);
      if (ahead > 55 && ahead < 290 && side < 46) {
        slipstreamGain = Math.max(slipstreamGain, 1 - ahead / 290);
      }
    }
  }
  car.slipstream += (slipstreamGain - car.slipstream) * Math.min(1, dt * 4.5);

  // Decompose velocity into car-local forward and lateral components
  const rightX = -fwdY;
  const rightY = fwdX;
  let vForward = car.vx * fwdX + car.vy * fwdY;
  let vLateral = car.vx * rightX + car.vy * rightY;

  const trackGrip = track.gripMultiplier || 1.0;
  const speedRatio = Math.min(1, Math.abs(vForward) / spec.topSpeed);

  // Determine drift entry: handbrake, trail-braking into turn, or carrying high lateral slip
  const wantsDrift =
    (handbrake && Math.abs(vForward) > 130) ||
    (brake > 0.25 && Math.abs(car.steerInput) > 0.42 && Math.abs(vForward) > 195) ||
    (Math.abs(vLateral) > 58 && Math.abs(vForward) > 135);

  // Turning authority scales smoothly with speed and deepens during controlled drift
  const lowSpeedScale = Math.min(1, Math.abs(vForward) / 95);
  const highSpeedDamp = 1 - speedRatio * 0.28;
  const driftTurnBonus = wantsDrift ? 1.28 : 1.0;
  const turnSign = vForward >= -10 ? 1 : -1;
  const targetAngVel =
    car.steerInput * spec.turnRate * lowSpeedScale * highSpeedDamp * driftTurnBonus * turnSign;
  car.angularVel += (targetAngVel - car.angularVel) * Math.min(1, dt * (wantsDrift ? 9.5 : 13.5));
  car.heading = normalizeAngle(car.heading + car.angularVel * dt);

  // Re-evaluate local axes after heading step
  const nFwdX = Math.cos(car.heading);
  const nFwdY = Math.sin(car.heading);
  const nRightX = -nFwdY;
  const nRightY = nFwdX;
  vForward = car.vx * nFwdX + car.vy * nFwdY;
  vLateral = car.vx * nRightX + car.vy * nRightY;

  // Longitudinal engine thrust, turbo boost, slipstream, and early-braking bite
  const effectiveTop =
    (car.boostActive ? spec.boostSpeed : spec.topSpeed) * (1 + car.slipstream * 0.085);
  let longForce = 0;
  if (throttle > 0) {
    const torqueCurve = Math.max(0.24, 1 - Math.max(0, vForward) / (effectiveTop * 1.08));
    const boostMul = car.boostActive ? 1.52 : 1.0;
    const slipMul = 1 + car.slipstream * 0.18;
    longForce += spec.accel * throttle * (0.48 + torqueCurve * 0.85) * boostMul * slipMul;
  }
  if (brake > 0) {
    if (vForward > 18) {
      longForce -= spec.brakeForce * brake;
    } else {
      longForce -= spec.accel * 0.45 * brake; // Gentle reverse
    }
  }
  if (handbrake && vForward > 30) {
    longForce -= 180;
  }

  // Aerodynamic drag + rolling resistance + drift scrubbing
  const drag = 0.00058 * vForward * Math.abs(vForward) + 0.24 * vForward;
  const driftScrub = wantsDrift ? Math.abs(vLateral) * 0.22 : 0;
  vForward += (longForce - drag - driftScrub) * dt;
  vForward = Math.max(-140, Math.min(effectiveTop, vForward));

  // Lateral tire friction — sharp grip on clean lines, lush progressive slip in touge drifts
  const lateralGrip = (wantsDrift ? spec.driftGrip : spec.baseGrip) * trackGrip;
  if (handbrake && Math.abs(car.steerInput) > 0.1) {
    // Kick rear out smoothly in opposite lateral direction of turn
    vLateral -= car.steerInput * Math.min(220, Math.abs(vForward) * 0.45) * dt * 2.2;
  }
  const latDecay = Math.exp(-lateralGrip * dt);
  vLateral *= latDecay;

  // Subtle corner-exit drive when holding a clean power slide
  if (wantsDrift && throttle > 0.45 && Math.abs(vLateral) > 45 && vForward > 160) {
    vForward += 24 * spec.driftSlipBoost * dt;
  }

  // Reconstruct world velocity
  car.vx = nFwdX * vForward + nRightX * vLateral;
  car.vy = nFwdY * vForward + nRightY * vLateral;

  // Advance position
  car.x += car.vx * dt;
  car.y += car.vy * dt;

  // Project onto track spline & enforce guardrails
  const proj = projectOntoTrack(track, car.x, car.y, car.trackIndex);
  const halfRoad = proj.width * 0.5 - spec.width * 0.46;
  car.scraping = false;
  car.scrapeSide = 0;

  if (Math.abs(proj.lateral) > halfRoad) {
    const sign = Math.sign(proj.lateral);
    const excess = Math.abs(proj.lateral) - halfRoad;
    // Push cleanly inside guardrail
    car.x -= proj.normalX * sign * excess;
    car.y -= proj.normalY * sign * excess;

    // Damp outward normal velocity & shed scrape friction
    const vn = car.vx * proj.normalX + car.vy * proj.normalY;
    if (vn * sign > 0) {
      car.vx -= proj.normalX * vn * 1.18;
      car.vy -= proj.normalY * vn * 1.18;
    }
    car.vx *= 0.982;
    car.vy *= 0.982;
    car.scraping = true;
    car.scrapeSide = sign;
    car.scrapeTimer = 0.18;

    if (vfxCallbacks?.onBarrierScrape && Math.hypot(car.vx, car.vy) > 90) {
      vfxCallbacks.onBarrierScrape(car, sign, proj);
    }
  } else if (car.scrapeTimer > 0) {
    car.scrapeTimer = Math.max(0, car.scrapeTimer - dt);
  }

  // Refresh projection after guardrail resolution
  const finalProj = projectOntoTrack(track, car.x, car.y, proj.index);
  car.trackIndex = finalProj.index;
  car.trackS = finalProj.s;
  car.lateral = finalProj.lateral;
  car.progress = finalProj.progress;

  // Compute speed, slip angle, body roll, drift multiplier, and boost charge
  car.speed = Math.hypot(car.vx, car.vy);
  car.speedKmh = Math.round(car.speed * SPEED_TO_KMH);
  if (car.speedKmh > car.topSpeedKmh) car.topSpeedKmh = car.speedKmh;

  const velAngle = car.speed > 18 ? Math.atan2(car.vy, car.vx) : car.heading;
  car.slipAngle = car.speed > 28 ? normalizeAngle(car.heading - velAngle) : 0;

  const targetRoll = Math.max(-1, Math.min(1, -car.steerInput * 0.65 - (vLateral / 240) * 0.6));
  car.bodyRoll += (targetRoll - car.bodyRoll) * Math.min(1, dt * 10);
  car.pitch += ((throttle * 0.4 - brake * 0.8 + (car.boostActive ? 0.5 : 0)) - car.pitch) * Math.min(1, dt * 8);

  const absSlip = Math.abs(car.slipAngle);
  car.isDrifting = absSlip > 0.16 && car.speedKmh > 56;
  if (car.isDrifting) {
    car.driftTimer += dt;
    car.driftMultiplier = car.driftTimer > 2.1 ? 3 : car.driftTimer > 0.95 ? 2 : 1;
    car.driftScore += Math.round(absSlip * car.speedKmh * car.driftMultiplier * dt * 2.4);
    car.boostCharge = Math.min(100, car.boostCharge + dt * (11 + car.driftMultiplier * 5.5));
  } else {
    car.driftTimer = Math.max(0, car.driftTimer - dt * 2.5);
    if (car.driftTimer <= 0.05) car.driftMultiplier = 1;
    // Gentle passive boost recharge while drafting
    if (car.slipstream > 0.25) {
      car.boostCharge = Math.min(100, car.boostCharge + dt * 9 * car.slipstream);
    }
  }

  const mech = computeGearAndRpm(car.speedKmh, throttle, car.boostActive);
  car.gear = mech.gear;
  car.rpm += (mech.rpm - car.rpm) * Math.min(1, dt * 14);

  // Record glowing tail-light ribbon trail history
  const cos = Math.cos(car.heading);
  const sin = Math.sin(car.heading);
  const tailBack = spec.length * 0.46;
  const tailHalf = spec.width * 0.34;
  car.tailHistory.push({
    lx: car.x - cos * tailBack - sin * tailHalf,
    ly: car.y - sin * tailBack + cos * tailHalf,
    rx: car.x - cos * tailBack + sin * tailHalf,
    ry: car.y - sin * tailBack - cos * tailHalf,
    braking: brake > 0.2 || car.isDrifting,
    boost: car.boostActive,
  });
  if (car.tailHistory.length > 18) {
    car.tailHistory.shift();
  }
}

export function resolveCarCollisions(cars, vfxCallbacks = null) {
  for (let i = 0; i < cars.length; i++) {
    for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i];
      const b = cars[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = 42;
      if (dist > 0.001 && dist < minDist) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = (minDist - dist) * 0.52;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;

        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const relNorm = rvx * nx + rvy * ny;
        if (relNorm < 0) {
          const impulse = -relNorm * 0.58;
          a.vx -= nx * impulse;
          a.vy -= ny * impulse;
          b.vx += nx * impulse;
          b.vy += ny * impulse;
          if (vfxCallbacks?.onCarBump && Math.abs(relNorm) > 45) {
            vfxCallbacks.onCarBump((a.x + b.x) * 0.5, (a.y + b.y) * 0.5);
          }
        }
      }
    }
  }
}
