// aiRacers.js — Competitive 5-rival spline AI with apex racing-line targeting,
// early-braking corner anticipation, slipstream overtaking, and tight pack pacing.

import { normalizeAngle } from './carPhysics.js';
import { sampleTrackAtS } from './trackCatalog.js';

export function computeCornerBrakingTarget(car, track) {
  const aheadA = sampleTrackAtS(track, car.trackS + 190);
  const aheadB = sampleTrackAtS(track, car.trackS + 340);
  const peakCurv = Math.max(Math.abs(aheadA.curvature), Math.abs(aheadB.curvature));
  let speedCap = car.spec.topSpeed;
  if (peakCurv > 0.00175) speedCap = 345;
  else if (peakCurv > 0.00118) speedCap = 430;
  else if (peakCurv > 0.00072) speedCap = 515;
  return { peakCurv, speedCap, aheadA };
}

export function applyPackRubberBanding(car, playerCar) {
  let pace = car.aiSkill;
  if (playerCar && !car.finished) {
    const gap = car.totalDistance - playerCar.totalDistance;
    if (gap > 360) pace *= 0.88;
    else if (gap > 160) pace *= 0.945;
    else if (gap < -380) pace *= 1.12;
    else if (gap < -160) pace *= 1.055;
  }
  return pace;
}

export function computeRivalRacingLine(car, track, allCars, playerCar, dt) {
  const speed = car.speed;
  const targetSample = sampleTrackAtS(track, car.trackS + 115 + speed * 0.34);
  const { peakCurv, speedCap, aheadA } = computeCornerBrakingTarget(car, track);

  let desiredLane = Math.abs(aheadA.curvature) > 0.00055
    ? Math.sign(aheadA.curvature) * (targetSample.width * 0.25)
    : ((car.gridIndex % 2 === 0 ? -1 : 1) * 32);

  for (const other of allCars) {
    if (other === car) continue;
    let ds = other.trackS - car.trackS;
    if (ds < -track.length * 0.5) ds += track.length;
    if (ds > track.length * 0.5) ds -= track.length;
    if (ds > 22 && ds < 180 && Math.abs(other.lateral - car.lateral) < 48) {
      desiredLane = (other.lateral >= 0 ? -1 : 1) * Math.min(targetSample.width * 0.32, 72);
    }
  }

  car.aiTargetLane += (desiredLane - car.aiTargetLane) * Math.min(1, dt * 3.8);
  const aimX = targetSample.x + targetSample.nx * car.aiTargetLane;
  const aimY = targetSample.y + targetSample.ny * car.aiTargetLane;
  const headingErr = normalizeAngle(Math.atan2(aimY - car.y, aimX - car.x) - car.heading);
  const steer = Math.max(-1, Math.min(1, headingErr * 2.15));

  const desiredSpeed = speedCap * applyPackRubberBanding(car, playerCar);
  let throttle = 1.0;
  let brake = 0.0;
  let handbrake = false;

  if (speed > desiredSpeed + 34) {
    throttle = 0.14;
    brake = Math.min(1, (speed - desiredSpeed) / 135);
  } else if (speed > desiredSpeed) {
    throttle = 0.66;
  }

  if (peakCurv > 0.00142 && Math.abs(headingErr) > 0.24 && speed > 290) {
    handbrake = true;
    throttle = 0.72;
    brake = 0.1;
  }

  const onStraight = peakCurv < 0.00045 && Math.abs(headingErr) < 0.16;
  const boost = onStraight && car.boostCharge > 66 && (!playerCar || car.totalDistance < playerCar.totalDistance + 190);
  return { throttle, brake, steer, handbrake, boost };
}

export const computeAiControls = computeRivalRacingLine;
