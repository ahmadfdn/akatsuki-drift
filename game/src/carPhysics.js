// carPhysics.js — Early-braking touge drift dynamics, Gutter-Hook (Mizo-Otoshi) apex rail slingshot,
// fragile x5 clean combo chain, slipstream drafting, ceramic brake glow, and 6-speed gearbox.

import { CAR_CLASSES, SPEED_TO_KMH } from './carCatalog.js';
import { evaluateCornerGrade } from './championship.js';
import { projectCarToTrack, sampleTrackAtS } from './trackCatalog.js';

export { CAR_CLASSES, SPEED_TO_KMH };
export const CAR_ROSTER = CAR_CLASSES;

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
  const x = sample.x + sample.nx * slot.lateral, y = sample.y + sample.ny * slot.lateral;
  const proj = projectCarToTrack(track, x, y, sample.index);
  return {
    id: spec.id, spec, isPlayer, gridIndex: gridSlotIndex,
    x, y, vx: 0, vy: 0, heading, angularVel: 0,
    steerInput: 0, throttleInput: 0, brakeInput: 0, handbrake: false,
    speed: 0, speedKmh: 0, rpm: 2150, gear: 1, slipAngle: 0, bodyRoll: 0, brakeGlow: 0, rotorHeat: 0,
    isDrifting: false, driftTimer: 0, driftMultiplier: 1, driftScore: 0,
    gutterHooked: false, gutterSide: 0, gutterTimer: 0, gutterChain: 1, maxGutterChain: 1, slingshotTimer: 0, chainWipedTimer: 0,
    boostCharge: 40, boostActive: false, boostTimer: 0, slipstream: 0, draftSourceCar: null,
    scraping: false, scrapeSide: 0, scrapeTimer: 0,
    trackIndex: proj.index, trackS: proj.s, lateral: proj.lateral, progress: proj.progress,
    lap: 1, sectorMask: 0, sectorTimesMs: [null, null, null], sectorStartMs: 0,
    totalDistance: slot.sOffset, bestLapMs: null, lapStartMs: 0, lapTimes: [], topSpeedKmh: 0,
    finished: false, finishTimeMs: null, position: gridSlotIndex + 1,
    aiTargetLane: slot.lateral * 0.5, aiSkill: 0.935 + (gridSlotIndex % 5) * 0.014, tailHistory: [],
    inCornerZone: false, brakedEarlyInZone: false, hookedInZone: false, scrapedInZone: false,
    cornerGrade: 'S', cornerGradeLabel: 'GUTTER HOOK ×4 · EARLY BRAKE', cornerGradeTimer: 0,
    cornerScores: [], apexMasteryPct: 96,
  };
}

export function computeGearAndRpm(speedKmh, throttle, boostActive) {
  const bands = [0, 46, 86, 124, 158, 190, 238];
  let gear = 1;
  for (let g = 1; g < bands.length; g++) if (speedKmh >= bands[g] && g < 6) gear = g + 1;
  const low = bands[gear - 1], high = bands[gear] || 238;
  const ratio = Math.max(0, Math.min(1, (speedKmh - low) / Math.max(12, high - low)));
  return { gear, rpm: Math.min(9100, Math.round(2100 + ratio * 6150 + (throttle > 0.2 ? 420 : 0) + (boostActive ? 560 : 0))) };
}

export function getRearWheelWorldPositions(car) {
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  const rx = car.x - cos * car.spec.length * 0.34, ry = car.y - sin * car.spec.length * 0.34;
  const ht = car.spec.width * 0.44;
  return { left: { x: rx - sin * ht, y: ry + cos * ht }, right: { x: rx + sin * ht, y: ry - cos * ht } };
}

export function computeSlipstreamDraft(car, allCars, track) {
  let gain = 0, source = null;
  if (car.speed > 200) {
    const fwdX = Math.cos(car.heading), fwdY = Math.sin(car.heading);
    for (const other of allCars) {
      if (other === car) continue;
      const dx = other.x - car.x, dy = other.y - car.y;
      const ahead = dx * fwdX + dy * fwdY, side = Math.abs(-dx * fwdY + dy * fwdX);
      if (ahead > 50 && ahead < 290 && side < 54 && other.speed > 170) {
        const g = (1 - ahead / 290) * (1 - side / 54) * (track.draftMultiplier || 1.15);
        if (g > gain) { gain = g; source = other; }
      }
    }
  }
  return { gain: Math.min(1.0, gain), source };
}

export function computeEarlyBrakingGrip(spec, track, vForward, brake, wantsDrift, curvature, gutterHooked = false) {
  const surfaceGrip = track.gripMultiplier || 1.0;
  let grip = (wantsDrift ? spec.driftGrip : spec.baseGrip) * surfaceGrip;
  if (brake > 0.15 && Math.abs(curvature) > 0.00085 && vForward > 140) grip *= 1.38;
  if (gutterHooked) grip *= 1.44;
  return grip;
}

export function evaluateGutterHook(car, proj, dt, vfxCallbacks = null) {
  const steep = Math.abs(proj.curvature) > 0.00105;
  const insideSide = proj.curvature > 0 ? 1 : -1;
  const gutterInnerEdge = proj.width * 0.5 - 68;
  const hooked = steep && (proj.lateral * insideSide) > gutterInnerEdge && car.speedKmh > 64 && !car.scraping;
  if (hooked) {
    car.gutterHooked = true; car.gutterSide = insideSide; car.gutterTimer += dt;
    car.boostCharge = Math.min(100, car.boostCharge + dt * (24 + car.gutterChain * 4));
    car.driftScore += Math.round(car.speedKmh * car.gutterChain * dt * 4.2);
    if (vfxCallbacks?.onGutterSplash) vfxCallbacks.onGutterSplash(car, insideSide);
  } else {
    if (car.gutterHooked && car.gutterTimer > 0.18) {
      car.slingshotTimer = 0.85;
      car.boostCharge = Math.min(100, car.boostCharge + 10 + car.gutterChain * 2);
    }
    car.gutterHooked = false; car.gutterTimer = 0;
  }
  if (car.slingshotTimer > 0) car.slingshotTimer = Math.max(0, car.slingshotTimer - dt);
  if (car.chainWipedTimer > 0) car.chainWipedTimer = Math.max(0, car.chainWipedTimer - dt);
}

export function resolveGuardrailScrape(car, proj, vfxCallbacks = null) {
  const halfTrack = proj.width * 0.5 - car.spec.width * 0.44 - 5;
  car.scraping = false;
  if (Math.abs(proj.lateral) > halfTrack) {
    const sign = Math.sign(proj.lateral), excess = Math.abs(proj.lateral) - halfTrack;
    car.x -= proj.normalX * sign * excess; car.y -= proj.normalY * sign * excess;
    const vn = car.vx * proj.normalX + car.vy * proj.normalY;
    if (vn * sign > 0) { car.vx -= proj.normalX * vn * 1.18; car.vy -= proj.normalY * vn * 1.18; }
    car.vx *= 0.98; car.vy *= 0.98;
    car.scraping = true; car.scrapeSide = sign; car.scrapeTimer = 0.2;
    if (car.gutterChain > 1) { car.gutterChain = 1; car.chainWipedTimer = 1.6; }
    if (vfxCallbacks?.onBarrierScrape && Math.hypot(car.vx, car.vy) > 90) vfxCallbacks.onBarrierScrape(car, sign, proj);
  }
}

export function stepVehicleDynamics(car, controls, track, allCars, dt, raceActive, vfxCallbacks = null) {
  const spec = car.spec;
  const throttle = raceActive ? Math.max(0, Math.min(1, controls.throttle || 0)) : 0;
  const brake = raceActive ? Math.max(0, Math.min(1, controls.brake || 0)) : 0;
  const steer = raceActive ? Math.max(-1, Math.min(1, controls.steer || 0)) : 0;
  const handbrake = raceActive && Boolean(controls.handbrake);
  const wantBoost = raceActive && Boolean(controls.boost);

  car.steerInput += (steer - car.steerInput) * Math.min(1, dt * 13);
  car.throttleInput = throttle; car.brakeInput = brake; car.handbrake = handbrake;
  car.brakeGlow += ((brake > 0.25 || handbrake ? 1 : 0) - car.brakeGlow) * Math.min(1, dt * 9);
  car.rotorHeat = Math.max(0, Math.min(1, car.rotorHeat + ((brake > 0.2 && car.speedKmh > 70) ? dt * 2.4 : -dt * 0.7)));

  if (!raceActive) {
    car.rpm += ((controls.throttle > 0 ? 6600 : 2250) - car.rpm) * Math.min(1, dt * 8);
    car.speed = 0; car.speedKmh = 0; car.gear = 1; car.bodyRoll *= 0.85; return;
  }

  if (wantBoost && car.boostCharge >= 16 && !car.boostActive) {
    car.boostActive = true; car.boostTimer = 0.15;
    if (vfxCallbacks?.onBoostStart) vfxCallbacks.onBoostStart(car);
  }
  if (car.boostActive) {
    car.boostCharge = Math.max(0, car.boostCharge - dt * 29); car.boostTimer += dt;
    if (car.boostCharge <= 0.5 || (!wantBoost && car.boostTimer > 0.42)) car.boostActive = false;
  }

  const draft = computeSlipstreamDraft(car, allCars, track);
  car.slipstream += (draft.gain - car.slipstream) * Math.min(1, dt * 4.5);
  car.draftSourceCar = draft.source;

  const fwdX = Math.cos(car.heading), fwdY = Math.sin(car.heading), rightX = -fwdY, rightY = fwdX;
  let vForward = car.vx * fwdX + car.vy * fwdY, vLateral = car.vx * rightX + car.vy * rightY;
  const speedRatio = Math.min(1, Math.abs(vForward) / spec.topSpeed);
  const wantsDrift = (handbrake && Math.abs(vForward) > 130) || (brake > 0.25 && Math.abs(car.steerInput) > 0.4 && Math.abs(vForward) > 190) || (Math.abs(vLateral) > 56 && Math.abs(vForward) > 135);

  const targetAngVel = car.steerInput * spec.turnRate * Math.min(1, Math.abs(vForward) / 95) * (1 - speedRatio * 0.26) * (wantsDrift ? 1.28 : 1.0) * (vForward >= -10 ? 1 : -1);
  car.angularVel += (targetAngVel - car.angularVel) * Math.min(1, dt * (wantsDrift ? 9.5 : 13.5));
  car.heading = normalizeAngle(car.heading + car.angularVel * dt);
  const nFwdX = Math.cos(car.heading), nFwdY = Math.sin(car.heading), nRightX = -nFwdY, nRightY = nFwdX;
  vForward = car.vx * nFwdX + car.vy * nFwdY; vLateral = car.vx * nRightX + car.vy * nRightY;
  const effectiveTop = (car.boostActive ? spec.boostSpeed : spec.topSpeed) * (1 + car.slipstream * 0.095) * (car.slingshotTimer > 0 ? 1.06 : 1.0);
  let longForce = throttle > 0 ? spec.accel * throttle * (0.48 + Math.max(0.24, 1 - Math.max(0, vForward) / (effectiveTop * 1.08)) * 0.85) * (car.boostActive ? 1.54 : 1.0) * (1 + car.slipstream * 0.2) * (car.slingshotTimer > 0 ? 1.18 : 1.0) : 0;
  if (brake > 0) longForce -= vForward > 18 ? spec.brakeForce * brake : spec.accel * 0.45 * brake;
  if (handbrake && vForward > 30) longForce -= 175;
  vForward = Math.max(-140, Math.min(effectiveTop, vForward + (longForce - (0.00056 * vForward * Math.abs(vForward) + 0.23 * vForward) - (wantsDrift ? Math.abs(vLateral) * 0.21 : 0)) * dt));
  const currProj = projectCarToTrack(track, car.x, car.y, car.trackIndex);
  const lateralGrip = computeEarlyBrakingGrip(spec, track, vForward, brake, wantsDrift, currProj.curvature, car.gutterHooked);
  if (handbrake && Math.abs(car.steerInput) > 0.1) vLateral -= car.steerInput * Math.min(220, Math.abs(vForward) * 0.45) * dt * 2.2;
  vLateral *= Math.exp(-lateralGrip * dt);
  if (wantsDrift && throttle > 0.45 && Math.abs(vLateral) > 45 && vForward > 155) vForward += 25 * spec.driftSlipBoost * dt;
  car.vx = nFwdX * vForward + nRightX * vLateral; car.vy = nFwdY * vForward + nRightY * vLateral; car.x += car.vx * dt; car.y += car.vy * dt;

  const proj = projectCarToTrack(track, car.x, car.y, car.trackIndex);
  resolveGuardrailScrape(car, proj, vfxCallbacks);
  if (!car.scraping && car.scrapeTimer > 0) car.scrapeTimer = Math.max(0, car.scrapeTimer - dt);

  const finalProj = projectCarToTrack(track, car.x, car.y, proj.index);
  car.trackIndex = finalProj.index; car.trackS = finalProj.s; car.lateral = finalProj.lateral; car.progress = finalProj.progress;
  evaluateGutterHook(car, finalProj, dt, vfxCallbacks);

  // Early-braking + Gutter-Hook corner mastery grading & fragile x5 chain
  const inSteepCorner = Math.abs(finalProj.curvature) > 0.0012;
  if (car.isPlayer) {
    if (car.cornerGradeTimer > 0) car.cornerGradeTimer = Math.max(0, car.cornerGradeTimer - dt);
    if (!car.inCornerZone && inSteepCorner) {
      car.inCornerZone = true; car.brakedEarlyInZone = brake > 0.18 || handbrake || car.speedKmh < 162;
      car.hookedInZone = car.gutterHooked; car.scrapedInZone = false;
    } else if (car.inCornerZone) {
      if (car.gutterHooked) car.hookedInZone = true;
      if (car.scraping) car.scrapedInZone = true;
      if (!inSteepCorner) {
        const nextChain = car.scrapedInZone ? 1 : Math.min(5, car.gutterChain + (car.hookedInZone || car.brakedEarlyInZone ? 1 : 0));
        const res = evaluateCornerGrade(car.brakedEarlyInZone, Math.min(1, car.speed / 380), car.scrapedInZone, car.hookedInZone, nextChain);
        car.gutterChain = res.chainReset ? 1 : nextChain;
        if (car.gutterChain > car.maxGutterChain) car.maxGutterChain = car.gutterChain;
        car.cornerGrade = res.grade; car.cornerGradeLabel = res.label; car.cornerGradeTimer = 2.8;
        car.boostCharge = Math.min(100, car.boostCharge + res.boostBonus);
        car.cornerScores.push(res.score);
        car.apexMasteryPct = Math.round(car.cornerScores.reduce((a, b) => a + b, 0) / car.cornerScores.length);
        car.inCornerZone = false;
      }
    }
  }

  car.speed = Math.hypot(car.vx, car.vy); car.speedKmh = Math.round(car.speed * SPEED_TO_KMH);
  if (car.speedKmh > car.topSpeedKmh) car.topSpeedKmh = car.speedKmh;
  const velAngle = car.speed > 18 ? Math.atan2(car.vy, car.vx) : car.heading;
  car.slipAngle = car.speed > 28 ? normalizeAngle(car.heading - velAngle) : 0;
  car.bodyRoll += (Math.max(-1, Math.min(1, -car.steerInput * 0.65 - (vLateral / 240) * 0.6)) - car.bodyRoll) * Math.min(1, dt * 10);

  const absSlip = Math.abs(car.slipAngle);
  car.isDrifting = absSlip > 0.16 && car.speedKmh > 56;
  if (car.isDrifting) {
    car.driftTimer += dt;
    car.driftMultiplier = car.driftTimer > 2.0 ? 3 : car.driftTimer > 0.9 ? 2 : 1;
    car.driftScore += Math.round(absSlip * car.speedKmh * car.driftMultiplier * car.gutterChain * (track.driftBonus || 1) * dt * 2.4);
    car.boostCharge = Math.min(100, car.boostCharge + dt * (12 + car.driftMultiplier * 5.5));
  } else {
    car.driftTimer = Math.max(0, car.driftTimer - dt * 2.5);
    if (car.driftTimer <= 0.05) car.driftMultiplier = 1;
    if (car.slipstream > 0.22) car.boostCharge = Math.min(100, car.boostCharge + dt * 10 * car.slipstream);
  }

  const mech = computeGearAndRpm(car.speedKmh, throttle, car.boostActive);
  car.gear = mech.gear; car.rpm += (mech.rpm - car.rpm) * Math.min(1, dt * 14);
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading), tb = spec.length * 0.46, th = spec.width * 0.34;
  car.tailHistory.push({
    lx: car.x - cos * tb - sin * th, ly: car.y - sin * tb + cos * th,
    rx: car.x - cos * tb + sin * th, ry: car.y - sin * tb - cos * th,
    braking: brake > 0.2 || car.isDrifting, boost: car.boostActive || car.slingshotTimer > 0,
  });
  if (car.tailHistory.length > 18) car.tailHistory.shift();
}

export const stepCarPhysics = stepVehicleDynamics;

export function resolveCarCollisions(cars, vfxCallbacks = null) {
  for (let i = 0; i < cars.length; i++) {
    for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i], b = cars[j], dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy), minDist = 42;
      if (dist > 0.001 && dist < minDist) {
        const nx = dx / dist, ny = dy / dist, ov = (minDist - dist) * 0.52;
        a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
        const relNorm = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (relNorm < 0) {
          const imp = -relNorm * 0.56;
          a.vx -= nx * imp; a.vy -= ny * imp; b.vx += nx * imp; b.vy += ny * imp;
          if (vfxCallbacks?.onCarBump && Math.abs(relNorm) > 45) vfxCallbacks.onCarBump((a.x + b.x) * 0.5, (a.y + b.y) * 0.5);
        }
      }
    }
  }
}
